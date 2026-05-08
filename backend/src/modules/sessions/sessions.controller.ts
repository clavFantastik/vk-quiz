import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { SessionsService } from './sessions.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles, Role } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('sessions')
@UseGuards(JwtAuthGuard)
export class SessionsController {
  constructor(private sessionsService: SessionsService) {}

  @UseGuards(RolesGuard)
  @Roles(Role.ORGANIZER)
  @Post()
  async create(@Body() dto: CreateSessionDto, @CurrentUser() user: any) {
    const session = await this.sessionsService.create(dto.quizId, user.id);
    await this.sessionsService.initRedisRoom(session.id, session.quizId, session.code);
    return { session, code: session.code };
  }

  @Get('my')
  getMyHistory(@CurrentUser() user: any) {
    return this.sessionsService.getMyHistory(user.id);
  }

  @Get('join/:code')
  findByCode(@Param('code') code: string) {
    return this.sessionsService.findByCode(code);
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.sessionsService.findById(id);
  }
}
