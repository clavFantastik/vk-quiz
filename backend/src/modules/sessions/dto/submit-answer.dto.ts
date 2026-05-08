import { IsArray, IsString } from 'class-validator';

export class SubmitAnswerDto {
  @IsString()
  sessionId: string;

  @IsString()
  questionId: string;

  @IsArray()
  @IsString({ each: true })
  answerIds: string[];
}
