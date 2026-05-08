import { IsArray, IsBoolean, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class AnswerDto {
  @IsOptional()
  @IsString()
  id?: string;

  @IsString()
  text: string;

  @IsBoolean()
  isCorrect: boolean;
}

export class UpsertAnswersDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AnswerDto)
  answers: AnswerDto[];
}
