import { IsString, IsOptional, IsEnum, IsInt, Min, Max } from 'class-validator';
import { MaturityRating } from '@prisma/client';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  @IsEnum(MaturityRating)
  maturityRating?: MaturityRating;

  @IsOptional()
  @IsInt()
  @Min(30)
  @Max(1440)
  viewingTimeLimit?: number;
}
