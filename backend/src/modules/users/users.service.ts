import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { Role } from '../../common/decorators/roles.decorator';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    email: string;
    passwordHash: string;
    name: string;
    role: Role;
  }) {
    try {
      const user = await this.prisma.user.create({ data });
      const { passwordHash, ...result } = user;
      return result;
    } catch (error: any) {
      if (error.code === 'P2002') {
        throw new ConflictException('User with this email already exists');
      }
      throw error;
    }
  }

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    const { passwordHash, ...result } = user;
    return result;
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async update(id: string, dto: UpdateUserDto) {
    const user = await this.prisma.user.update({
      where: { id },
      data: dto,
    });
    const { passwordHash, ...result } = user;
    return result;
  }

  async getMyHistory(userId: string, role: Role) {
    const asOrganizer =
      role === Role.ORGANIZER
        ? await this.prisma.quizSession.findMany({
            where: { quiz: { organizerId: userId } },
            include: {
              quiz: { select: { title: true, id: true } },
              _count: { select: { participants: true } },
            },
            orderBy: { createdAt: 'desc' },
          })
        : [];

    const asParticipant =
      role === Role.PARTICIPANT
        ? await this.prisma.sessionParticipant.findMany({
            where: { userId },
            include: {
              session: {
                include: { quiz: { select: { title: true, id: true } } },
              },
            },
            orderBy: { joinedAt: 'desc' },
          })
        : [];

    return { asOrganizer, asParticipant };
  }
}
