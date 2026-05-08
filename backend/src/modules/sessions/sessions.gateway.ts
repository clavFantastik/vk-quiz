import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { SessionsService, RoomState } from './sessions.service';
import { PrismaService } from '../../prisma/prisma.service';

const RESULTS_DISPLAY_MS = 3000;

@WebSocketGateway({ cors: { origin: '*' } })
export class SessionsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private timers = new Map<string, NodeJS.Timeout>();
  private autoAdvanceTimers = new Map<string, NodeJS.Timeout>();
  private questionEndedSet = new Set<string>();
  private roomQuestions = new Map<string, any[]>();
  private clientRooms = new Map<string, string>();
  private participantCurrentQuestion = new Map<string, number>();

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
    private sessionsService: SessionsService,
    private prisma: PrismaService,
  ) {}

  async handleConnection(client: Socket) {
    const token = client.handshake.auth?.token;
    if (!token) {
      client.disconnect();
      return;
    }
    try {
      const payload = this.jwtService.verify(token, {
        secret: this.configService.get<string>('jwtSecret'),
      });
      client.data = { id: payload.sub, email: payload.email, role: payload.role };
    } catch {
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    const code = this.clientRooms.get(client.id);
    if (!code) return;
    this.clientRooms.delete(client.id);

    const roomState = await this.sessionsService.getRoomState(code);
    if (!roomState) return;

    const userId = client.data?.id;
    if (userId && roomState.participants[userId]) {
      delete roomState.participants[userId];
      await this.sessionsService.updateRoomState(code, roomState);
      this.server.to(code).emit('participant-left', { userId });
    }
  }

  @SubscribeMessage('join-room')
  async handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { code: string },
  ) {
    const { code } = payload;
    const roomState = await this.sessionsService.getRoomState(code);
    if (!roomState) {
      client.emit('error', { message: 'Room not found' });
      return;
    }

    client.join(code);
    this.clientRooms.set(client.id, code);

    const userId = client.data?.id;
    const role = client.data?.role;

    const sessionWithQuiz = await this.prisma.quizSession.findUnique({
      where: { id: roomState.sessionId },
      include: { quiz: { select: { title: true } } },
    });
    const quizTitle = sessionWithQuiz?.quiz?.title || '';

    let activeQuestionData: any = null;
    let joinQuestions: any[] | undefined;

    if (roomState.status === 'ACTIVE') {
      joinQuestions = this.roomQuestions.get(code);
      if (!joinQuestions || joinQuestions.length === 0) {
        const sessionFull = await this.prisma.quizSession.findUnique({
          where: { id: roomState.sessionId },
          include: {
            quiz: {
              include: {
                questions: { orderBy: { order: 'asc' }, include: { answers: true } },
              },
            },
          },
        });
        if (sessionFull) {
          joinQuestions = sessionFull.quiz.questions;
          this.roomQuestions.set(code, joinQuestions);
        }
      }

      const currentQ = joinQuestions?.[roomState.currentQuestionIndex];
      if (currentQ) {
        const elapsed = Math.floor((Date.now() - (roomState.currentQuestionStartedAt || Date.now())) / 1000);
        const remaining = Math.max(0, currentQ.timeLimit - elapsed);
        activeQuestionData = {
          question: this.stripCorrectAnswers(currentQ),
          timeLimit: currentQ.timeLimit,
          remainingTime: remaining,
          index: roomState.currentQuestionIndex,
          total: joinQuestions!.length,
        };
      }
    }

    let finishedLeaderboard: any[] | null = null;
    if (roomState.status === 'FINISHED') {
      finishedLeaderboard = await this.getLiveLeaderboard(roomState.sessionId);
    }

    if (role === 'PARTICIPANT') {
      let participant = await this.prisma.sessionParticipant.findUnique({
        where: { sessionId_userId: { sessionId: roomState.sessionId, userId } },
        include: { user: { select: { name: true } } },
      });

      if (!participant) {
        participant = await this.prisma.sessionParticipant.create({
          data: { sessionId: roomState.sessionId, userId },
          include: { user: { select: { name: true } } },
        });
      }

      const userName = participant.user.name;
      if (roomState.status !== 'FINISHED') {
        roomState.participants[userId] = { name: userName, socketId: client.id, userId };
        await this.sessionsService.updateRoomState(code, roomState);
      }

      let pAnsweredCount = 0;
      if (roomState.status === 'ACTIVE' && joinQuestions && joinQuestions.length > 0) {
        pAnsweredCount = await this.prisma.participantAnswer.count({
          where: { sessionParticipant: { sessionId: roomState.sessionId, userId } },
        });
        const pKey = `${code}:${userId}`;
        if (pAnsweredCount >= joinQuestions.length) {
          this.participantCurrentQuestion.set(pKey, joinQuestions.length - 1);
          activeQuestionData = null;
        } else {
          this.participantCurrentQuestion.set(pKey, pAnsweredCount);
          if (pAnsweredCount > 0) {
            const pQ = joinQuestions[pAnsweredCount];
            const elapsed = Math.floor((Date.now() - (roomState.currentQuestionStartedAt || Date.now())) / 1000);
            const remaining = Math.max(0, pQ.timeLimit - elapsed);
            activeQuestionData = {
              question: this.stripCorrectAnswers(pQ),
              timeLimit: pQ.timeLimit,
              remainingTime: remaining,
              index: pAnsweredCount,
              total: joinQuestions.length,
            };
          }
        }
      }

      client.emit('room-state', {
        session: { id: roomState.sessionId, status: roomState.status, quiz: { title: quizTitle } },
        participants: Object.values(roomState.participants),
        activeQuestion: activeQuestionData,
        leaderboard: finishedLeaderboard,
      });

      if (roomState.status !== 'FINISHED') {
        client.to(code).emit('participant-joined', { userId, name: userName, socketId: client.id });
      }

      if (roomState.status === 'ACTIVE' && joinQuestions && joinQuestions.length > 0 && pAnsweredCount >= joinQuestions.length) {
        const leaderboard = await this.getLiveLeaderboard(roomState.sessionId);
        client.emit('session-ended', { leaderboard });
      }
    } else if (role === 'ORGANIZER') {
      client.emit('room-state', {
        session: { id: roomState.sessionId, status: roomState.status, quiz: { title: quizTitle } },
        participants: Object.values(roomState.participants),
        activeQuestion: activeQuestionData,
        leaderboard: finishedLeaderboard,
      });
    }
  }

  @SubscribeMessage('start-session')
  async handleStartSession(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { sessionId: string },
  ) {
    if (client.data?.role !== 'ORGANIZER') {
      client.emit('error', { message: 'Only organizers can start sessions' });
      return;
    }

    const { sessionId } = payload;
    const session = await this.prisma.quizSession.findUnique({
      where: { id: sessionId },
      include: {
        quiz: {
          include: {
            questions: {
              orderBy: { order: 'asc' },
              include: { answers: true },
            },
          },
        },
      },
    });

    if (!session) {
      client.emit('error', { message: 'Session not found' });
      return;
    }

    const code = session.code;
    const questions = session.quiz.questions;
    this.roomQuestions.set(code, questions);

    await this.prisma.quizSession.update({
      where: { id: sessionId },
      data: { status: 'ACTIVE', startedAt: new Date(), currentQuestionIndex: 0 },
    });

    const roomState = await this.sessionsService.getRoomState(code);
    if (!roomState) return;

    roomState.status = 'ACTIVE';
    roomState.currentQuestionIndex = 0;
    roomState.currentQuestionStartedAt = Date.now();
    roomState.answeredUserIds = [];
    await this.sessionsService.updateRoomState(code, roomState);

    const firstQuestion = this.stripCorrectAnswers(questions[0]);
    this.server.to(code).emit('question-started', {
      question: firstQuestion,
      timeLimit: questions[0].timeLimit,
      index: 0,
      total: questions.length,
    });

    this.startTimer(code, questions[0].timeLimit);
  }

  @SubscribeMessage('end-session')
  async handleEndSession(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { sessionId: string },
  ) {
    if (client.data?.role !== 'ORGANIZER') {
      client.emit('error', { message: 'Only organizers can end sessions' });
      return;
    }

    const { sessionId } = payload;
    const session = await this.prisma.quizSession.findUnique({ where: { id: sessionId } });
    if (!session) return;

    this.clearTimer(session.code);
    this.clearAutoAdvanceTimer(session.code);
    await this.endSession(session.code, sessionId);
  }

  @SubscribeMessage('submit-answer')
  async handleSubmitAnswer(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { code: string; questionId: string; answerIds: string[] },
  ) {
    const { code, questionId, answerIds } = payload;
    const userId = client.data?.id;

    const roomState = await this.sessionsService.getRoomState(code);
    if (!roomState || roomState.status !== 'ACTIVE') {
      client.emit('error', { message: 'Session not active' });
      return;
    }

    const sessionId = roomState.sessionId;

    const participant = await this.prisma.sessionParticipant.findUnique({
      where: { sessionId_userId: { sessionId, userId } },
    });
    if (!participant) {
      client.emit('error', { message: 'Not a participant of this session' });
      return;
    }

    const existing = await this.prisma.participantAnswer.findUnique({
      where: { sessionParticipantId_questionId: { sessionParticipantId: participant.id, questionId } },
    });
    if (existing) {
      client.emit('error', { message: 'Already answered this question' });
      return;
    }

    const question = await this.prisma.question.findUnique({
      where: { id: questionId },
      include: { answers: true },
    });
    if (!question) {
      client.emit('error', { message: 'Question not found' });
      return;
    }

    const timeElapsed = Date.now() - (roomState.currentQuestionStartedAt || Date.now());
    const timeFraction = Math.min(timeElapsed / (question.timeLimit * 1000), 1);
    const isCorrect = this.checkCorrectness(question, answerIds);
    const earnedPoints = isCorrect
      ? Math.max(0, Math.round(question.points * (1 - timeFraction * 0.5)))
      : 0;

    await this.prisma.$transaction(async (tx) => {
      await tx.participantAnswer.create({
        data: {
          sessionParticipantId: participant.id,
          questionId,
          earnedPoints,
          selectedOptions: { create: answerIds.map((answerId) => ({ answerId })) },
        },
      });
      await tx.sessionParticipant.update({
        where: { id: participant.id },
        data: { totalScore: { increment: earnedPoints } },
      });
    });

    client.emit('answer-received', { questionId, earnedPoints, isCorrect });

    const freshRoomState = await this.sessionsService.getRoomState(code);
    if (freshRoomState) {
      const questions = this.roomQuestions.get(code) || [];
      const pKey = `${code}:${userId}`;

      const foundIdx = questions.findIndex((q: any) => q.id === questionId);
      const participantQIdx = foundIdx !== -1 ? foundIdx : freshRoomState.currentQuestionIndex;
      this.participantCurrentQuestion.set(pKey, participantQIdx);
      const isLastQuestion = participantQIdx >= questions.length - 1;

      const isRoomQuestion = participantQIdx === freshRoomState.currentQuestionIndex;
      if (!freshRoomState.answeredUserIds) freshRoomState.answeredUserIds = [];
      if (isRoomQuestion && !freshRoomState.answeredUserIds.includes(userId)) {
        freshRoomState.answeredUserIds.push(userId);
        await this.sessionsService.updateRoomState(code, freshRoomState);
      }

      const answeredCount = freshRoomState.answeredUserIds.length;
      const totalCount = Object.keys(freshRoomState.participants).length;

      const liveLeaderboard = await this.getLiveLeaderboard(sessionId);
      this.server.to(code).emit('participant-answered', { answeredCount, totalCount, liveLeaderboard });

      const correctAnswerIds = question.answers
        .filter((a: any) => a.isCorrect)
        .map((a: any) => a.id);
      const scores = await this.getQuestionScores(sessionId, questionId);

      client.emit('question-ended', {
        questionIndex: participantQIdx,
        correctAnswerIds,
        scores,
        nextIn: isLastQuestion ? null : RESULTS_DISPLAY_MS / 1000,
      });

      if (isRoomQuestion && answeredCount >= totalCount && !isLastQuestion) {
        this.clearTimer(code);
        await this.handleQuestionTimeUp(code);
      }

      if (isLastQuestion && questions.length > 0) {
        setTimeout(async () => {
          const leaderboard = await this.getLiveLeaderboard(sessionId);
          client.emit('session-ended', { leaderboard });
        }, RESULTS_DISPLAY_MS);

        const lastQuestion = questions[questions.length - 1];
        const answeredLastCount = await this.prisma.participantAnswer.count({
          where: { questionId: lastQuestion.id, sessionParticipant: { sessionId } },
        });
        if (answeredLastCount >= totalCount) {
          this.clearTimer(code);
          this.clearAutoAdvanceTimer(code);
          const endTimer = setTimeout(async () => {
            await this.endSession(code, sessionId);
          }, RESULTS_DISPLAY_MS);
          this.autoAdvanceTimers.set(code, endTimer);
        }
      }
    }
  }

  @SubscribeMessage('next-question')
  async handleNextQuestion(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { code: string; fromIndex?: number },
  ) {
    const { code, fromIndex } = payload;
    const userId = client.data?.id;

    const roomState = await this.sessionsService.getRoomState(code);
    if (!roomState) return;

    const key = `${code}:${userId}`;
    const currentIdx = this.participantCurrentQuestion.get(key) ?? roomState.currentQuestionIndex;

    if (fromIndex !== undefined && fromIndex !== currentIdx) return;

    const nextIdx = currentIdx + 1;

    let questions = this.roomQuestions.get(code);
    if (!questions || questions.length === 0) {
      const sessionFull = await this.prisma.quizSession.findUnique({
        where: { id: roomState.sessionId },
        include: {
          quiz: {
            include: {
              questions: { orderBy: { order: 'asc' }, include: { answers: true } },
            },
          },
        },
      });
      if (sessionFull) {
        questions = sessionFull.quiz.questions;
        this.roomQuestions.set(code, questions);
      }
    }

    if (!questions || nextIdx >= questions.length) {
      const totalQCount = questions?.length ?? 0;
      const answeredCount = await this.prisma.participantAnswer.count({
        where: { sessionParticipant: { sessionId: roomState.sessionId, userId } },
      });
      if (totalQCount > 0 && answeredCount >= totalQCount) {
        const leaderboard = await this.getLiveLeaderboard(roomState.sessionId);
        client.emit('session-ended', { leaderboard });
      }
      return;
    }

    const answeredCount = await this.prisma.participantAnswer.count({
      where: { sessionParticipant: { sessionId: roomState.sessionId, userId } },
    });
    if (answeredCount < nextIdx) return;

    this.participantCurrentQuestion.set(key, nextIdx);
    const nextQuestion = questions[nextIdx];
    client.emit('question-started', {
      question: this.stripCorrectAnswers(nextQuestion),
      timeLimit: nextQuestion.timeLimit,
      index: nextIdx,
      total: questions.length,
    });
  }

  private async handleQuestionTimeUp(code: string) {
    const roomState = await this.sessionsService.getRoomState(code);
    if (!roomState) return;

    const questionKey = `${code}:${roomState.currentQuestionIndex}`;
    if (this.questionEndedSet.has(questionKey)) return;
    this.questionEndedSet.add(questionKey);

    const questions = this.roomQuestions.get(code) || [];
    const currentQuestion = questions[roomState.currentQuestionIndex];
    if (!currentQuestion) return;

    const correctAnswerIds = currentQuestion.answers
      .filter((a: any) => a.isCorrect)
      .map((a: any) => a.id);

    const scores = await this.getQuestionScores(roomState.sessionId, currentQuestion.id);
    const isLastQuestion = roomState.currentQuestionIndex >= questions.length - 1;

    this.server.to(code).emit('question-ended', {
      questionIndex: roomState.currentQuestionIndex,
      correctAnswerIds,
      scores,
      nextIn: isLastQuestion ? null : RESULTS_DISPLAY_MS / 1000,
    });

    if (isLastQuestion) {
      const autoTimer = setTimeout(async () => {
        await this.endSession(code, roomState.sessionId);
      }, RESULTS_DISPLAY_MS);
      this.autoAdvanceTimers.set(code, autoTimer);
    } else {
      const autoTimer = setTimeout(async () => {
        await this.autoAdvanceToNext(code, roomState.sessionId);
      }, RESULTS_DISPLAY_MS);
      this.autoAdvanceTimers.set(code, autoTimer);
    }
  }

  private async autoAdvanceToNext(code: string, sessionId: string) {
    const roomState = await this.sessionsService.getRoomState(code);
    if (!roomState || roomState.status !== 'ACTIVE') return;

    const questions = this.roomQuestions.get(code) || [];
    const nextIndex = roomState.currentQuestionIndex + 1;

    if (nextIndex >= questions.length) {
      await this.endSession(code, sessionId);
      return;
    }

    this.questionEndedSet.delete(`${code}:${roomState.currentQuestionIndex}`);

    roomState.currentQuestionIndex = nextIndex;
    roomState.currentQuestionStartedAt = Date.now();
    roomState.answeredUserIds = [];
    await this.sessionsService.updateRoomState(code, roomState);

    await this.prisma.quizSession.update({
      where: { id: sessionId },
      data: { currentQuestionIndex: nextIndex },
    });

    const nextQuestion = questions[nextIndex];
    const payload = {
      question: this.stripCorrectAnswers(nextQuestion),
      timeLimit: nextQuestion.timeLimit,
      index: nextIndex,
      total: questions.length,
    };

    for (const participant of Object.values(roomState.participants)) {
      const pKey = `${code}:${(participant as any).userId}`;
      const participantIdx = this.participantCurrentQuestion.get(pKey) ?? -1;
      if (participantIdx < nextIndex) {
        this.participantCurrentQuestion.set(pKey, nextIndex);
        this.server.to((participant as any).socketId).emit('question-started', payload);
      }
    }

    const sockets = await this.server.in(code).fetchSockets();
    for (const s of sockets) {
      if (s.data?.role === 'ORGANIZER') {
        s.emit('question-started', payload);
      }
    }

    this.startTimer(code, nextQuestion.timeLimit);
  }

  private async endSession(code: string, sessionId: string) {
    this.clearTimer(code);
    this.clearAutoAdvanceTimer(code);
    this.roomQuestions.delete(code);
    for (const key of this.participantCurrentQuestion.keys()) {
      if (key.startsWith(`${code}:`)) this.participantCurrentQuestion.delete(key);
    }

    await this.prisma.quizSession.update({
      where: { id: sessionId },
      data: { status: 'FINISHED', finishedAt: new Date() },
    });

    const roomState = await this.sessionsService.getRoomState(code);
    if (roomState) {
      roomState.status = 'FINISHED';
      await this.sessionsService.updateRoomState(code, roomState);
    }

    const participants = await this.prisma.sessionParticipant.findMany({
      where: { sessionId },
      orderBy: { totalScore: 'desc' },
      include: { user: { select: { id: true, name: true } } },
    });

    const leaderboard = participants.map((p, index) => ({
      rank: index + 1,
      userId: p.userId,
      name: p.user.name,
      totalScore: p.totalScore,
    }));

    this.server.to(code).emit('session-ended', { leaderboard });
  }

  private startTimer(code: string, timeLimit: number) {
    let remaining = timeLimit;
    this.server.to(code).emit('timer-tick', { remaining });

    const interval = setInterval(async () => {
      remaining -= 1;
      this.server.to(code).emit('timer-tick', { remaining });

      if (remaining <= 0) {
        this.clearTimer(code);
        await this.handleQuestionTimeUp(code);
      }
    }, 1000);

    this.timers.set(code, interval);
  }

  private clearTimer(code: string) {
    const timer = this.timers.get(code);
    if (timer) {
      clearInterval(timer);
      this.timers.delete(code);
    }
  }

  private clearAutoAdvanceTimer(code: string) {
    const timer = this.autoAdvanceTimers.get(code);
    if (timer) {
      clearTimeout(timer);
      this.autoAdvanceTimers.delete(code);
    }
  }

  private async getQuestionScores(sessionId: string, questionId: string) {
    const answers = await this.prisma.participantAnswer.findMany({
      where: { sessionParticipant: { sessionId }, questionId },
      include: {
        sessionParticipant: {
          include: { user: { select: { id: true, name: true } } },
        },
      },
    });
    return answers.map((a) => ({
      userId: a.sessionParticipant.userId,
      name: a.sessionParticipant.user.name,
      score: a.sessionParticipant.totalScore,
      delta: a.earnedPoints,
    }));
  }

  private async getLiveLeaderboard(sessionId: string) {
    const participants = await this.prisma.sessionParticipant.findMany({
      where: { sessionId },
      orderBy: { totalScore: 'desc' },
      include: { user: { select: { id: true, name: true } } },
    });
    return participants.map((p, i) => ({
      rank: i + 1,
      userId: p.userId,
      name: p.user.name,
      totalScore: p.totalScore,
    }));
  }

  private stripCorrectAnswers(question: any) {
    return {
      ...question,
      answers: question.answers.map(({ isCorrect: _, ...answer }: any) => answer),
    };
  }

  private checkCorrectness(question: any, answerIds: string[]): boolean {
    const correctIds = question.answers.filter((a: any) => a.isCorrect).map((a: any) => a.id).sort();
    const submittedIds = [...answerIds].sort();
    if (correctIds.length !== submittedIds.length) return false;
    return correctIds.every((id: string, i: number) => id === submittedIds[i]);
  }
}
