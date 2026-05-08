import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import Redis from 'ioredis';

export interface RoomState {
  sessionId: string;
  quizId: string;
  status: 'WAITING' | 'ACTIVE' | 'FINISHED';
  currentQuestionIndex: number;
  currentQuestionStartedAt: number | null;
  participants: Record<string, { name: string; socketId: string; userId: string }>;
  answeredUserIds: string[];
}

@Injectable()
export class SessionsService {
  constructor(
    private prisma: PrismaService,
    @Inject('REDIS_CLIENT') private redis: Redis,
  ) {}

  private generateCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  async create(quizId: string, userId: string) {
    const quiz = await this.prisma.quiz.findUnique({ where: { id: quizId } });
    if (!quiz) throw new NotFoundException('Quiz not found');
    if (quiz.organizerId !== userId) throw new ForbiddenException('Not the quiz owner');

    let code = this.generateCode();
    let exists = await this.prisma.quizSession.findUnique({ where: { code } });
    while (exists) {
      code = this.generateCode();
      exists = await this.prisma.quizSession.findUnique({ where: { code } });
    }

    const session = await this.prisma.quizSession.create({
      data: { quizId, code },
      include: { quiz: { select: { title: true } } },
    });

    // Initialize room state in Redis
    const roomState: RoomState = {
      sessionId: session.id,
      quizId: session.quizId,
      status: 'WAITING',
      currentQuestionIndex: -1,
      currentQuestionStartedAt: null,
      participants: {},
      answeredUserIds: [],
    };
    await this.redis.set(`room:${code}`, JSON.stringify(roomState));

    return session;
  }

  async findByCode(code: string) {
    const session = await this.prisma.quizSession.findUnique({
      where: { code },
      include: {
        quiz: {
          include: {
            _count: { select: { questions: true } },
          },
        },
        _count: { select: { participants: true } },
      },
    });
    if (!session) throw new NotFoundException('Session not found');
    return session;
  }

  async findById(id: string) {
    const session = await this.prisma.quizSession.findUnique({
      where: { id },
      include: {
        quiz: {
          include: {
            questions: {
              orderBy: { order: 'asc' },
              include: { answers: true },
            },
          },
        },
        participants: {
          orderBy: { totalScore: 'desc' },
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
    });
    if (!session) throw new NotFoundException('Session not found');
    return session;
  }

  async getLeaderboard(sessionId: string) {
    return this.prisma.sessionParticipant.findMany({
      where: { sessionId },
      orderBy: { totalScore: 'desc' },
      include: { user: { select: { id: true, name: true } } },
    });
  }

  async getMyHistory(userId: string) {
    const asOrganizer = await this.prisma.quizSession.findMany({
      where: { quiz: { organizerId: userId } },
      include: {
        quiz: { select: { title: true, id: true } },
        _count: { select: { participants: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const asParticipant = await this.prisma.sessionParticipant.findMany({
      where: { userId },
      include: {
        session: {
          include: { quiz: { select: { title: true, id: true } } },
        },
      },
      orderBy: { joinedAt: 'desc' },
    });

    return { asOrganizer, asParticipant };
  }

  async initRedisRoom(sessionId: string, quizId: string, code: string): Promise<void> {
    const state: RoomState = {
      sessionId,
      quizId,
      status: 'WAITING',
      currentQuestionIndex: -1,
      currentQuestionStartedAt: null,
      participants: {},
      answeredUserIds: [],
    };
    await this.redis.set(`room:${code}`, JSON.stringify(state), 'EX', 3600);
  }

  async getRoomState(code: string): Promise<RoomState | null> {
    const raw = await this.redis.get(`room:${code}`);
    if (!raw) return null;
    return JSON.parse(raw) as RoomState;
  }

  async updateRoomState(code: string, state: RoomState): Promise<void> {
    await this.redis.set(`room:${code}`, JSON.stringify(state), 'EX', 3600);
  }
}
