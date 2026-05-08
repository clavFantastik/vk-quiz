import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Put,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { QuestionsService } from './questions.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpsertAnswersDto } from './dto/upsert-answers.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles, Role } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('quizzes/:quizId/questions')
export class QuestionsController {
  constructor(private questionsService: QuestionsService) {}

  @Get()
  findByQuiz(@Param('quizId') quizId: string) {
    return this.questionsService.findByQuiz(quizId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ORGANIZER)
  @Post()
  create(
    @Param('quizId') quizId: string,
    @Body() dto: CreateQuestionDto,
    @CurrentUser() user: any,
  ) {
    return this.questionsService.create(quizId, dto, user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ORGANIZER)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: Partial<CreateQuestionDto>,
    @CurrentUser() user: any,
  ) {
    return this.questionsService.update(id, dto, user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ORGANIZER)
  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.questionsService.remove(id, user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ORGANIZER)
  @Put(':id/answers')
  upsertAnswers(
    @Param('id') id: string,
    @Body() dto: UpsertAnswersDto,
    @CurrentUser() user: any,
  ) {
    return this.questionsService.upsertAnswers(id, dto, user.id);
  }
}
