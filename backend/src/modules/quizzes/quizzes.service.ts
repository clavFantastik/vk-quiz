import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { UpdateQuizDto } from './dto/update-quiz.dto';

@Injectable()
export class QuizzesService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateQuizDto, organizerId: string) {
    return this.prisma.quiz.create({
      data: { ...dto, organizerId },
    });
  }

  async findAll(organizerId?: string) {
    return this.prisma.quiz.findMany({
      where: organizerId ? { organizerId } : undefined,
      include: {
        _count: { select: { questions: true, sessions: true } },
        organizer: { select: { id: true, name: true, email: true } },
        sessions: {
          where: { status: { in: ['WAITING', 'ACTIVE'] } },
          select: { id: true, status: true },
          take: 1,
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id },
      include: {
        questions: {
          orderBy: { order: 'asc' },
          include: { answers: true },
        },
        organizer: { select: { id: true, name: true, email: true } },
      },
    });
    if (!quiz) throw new NotFoundException('Quiz not found');
    return quiz;
  }

  async update(id: string, dto: UpdateQuizDto, userId: string) {
    const quiz = await this.prisma.quiz.findUnique({ where: { id } });
    if (!quiz) throw new NotFoundException('Quiz not found');
    if (quiz.organizerId !== userId) throw new ForbiddenException('Not the quiz owner');
    return this.prisma.quiz.update({ where: { id }, data: dto });
  }

  async remove(id: string, userId: string) {
    const quiz = await this.prisma.quiz.findUnique({ where: { id } });
    if (!quiz) throw new NotFoundException('Quiz not found');
    if (quiz.organizerId !== userId) throw new ForbiddenException('Not the quiz owner');
    await this.prisma.quiz.delete({ where: { id } });
    return { deleted: true };
  }
}
