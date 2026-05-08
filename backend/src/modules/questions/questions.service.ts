import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpsertAnswersDto } from './dto/upsert-answers.dto';

@Injectable()
export class QuestionsService {
  constructor(private prisma: PrismaService) {}

  async create(quizId: string, dto: CreateQuestionDto, userId: string) {
    const quiz = await this.prisma.quiz.findUnique({ where: { id: quizId } });
    if (!quiz) throw new NotFoundException('Quiz not found');
    if (quiz.organizerId !== userId) throw new ForbiddenException('Not the quiz owner');
    return this.prisma.question.create({
      data: { ...dto, quizId },
      include: { answers: true },
    });
  }

  async findByQuiz(quizId: string) {
    return this.prisma.question.findMany({
      where: { quizId },
      orderBy: { order: 'asc' },
      include: { answers: true },
    });
  }

  async update(id: string, dto: Partial<CreateQuestionDto>, userId: string) {
    const question = await this.prisma.question.findUnique({
      where: { id },
      include: { quiz: true },
    });
    if (!question) throw new NotFoundException('Question not found');
    if (question.quiz.organizerId !== userId) throw new ForbiddenException('Not the quiz owner');
    return this.prisma.question.update({
      where: { id },
      data: dto,
      include: { answers: true },
    });
  }

  async remove(id: string, userId: string) {
    const question = await this.prisma.question.findUnique({
      where: { id },
      include: { quiz: true },
    });
    if (!question) throw new NotFoundException('Question not found');
    if (question.quiz.organizerId !== userId) throw new ForbiddenException('Not the quiz owner');
    await this.prisma.question.delete({ where: { id } });
    return { deleted: true };
  }

  async upsertAnswers(questionId: string, dto: UpsertAnswersDto, userId: string) {
    const question = await this.prisma.question.findUnique({
      where: { id: questionId },
      include: { quiz: true },
    });
    if (!question) throw new NotFoundException('Question not found');
    if (question.quiz.organizerId !== userId) throw new ForbiddenException('Not the quiz owner');

    const answers = await this.prisma.$transaction(async (tx) => {
      await tx.answer.deleteMany({ where: { questionId } });
      return tx.question.update({
        where: { id: questionId },
        data: {
          answers: {
            create: dto.answers.map(({ id: _id, ...a }) => a),
          },
        },
        include: { answers: true },
      });
    });
    return answers;
  }
}
