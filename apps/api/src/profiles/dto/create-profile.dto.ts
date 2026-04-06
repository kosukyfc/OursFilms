import { IsString, IsBoolean, IsOptional, IsEnum, IsInt, Min, Max } from 'class-validator';
import { MaturityRating } from '@prisma/client';

export class CreateProfileDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @IsOptional()
  @IsBoolean()
  isKid?: boolean;

  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  @IsEnum(MaturityRating)
  maturityRating?: MaturityRating;
}
