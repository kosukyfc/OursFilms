import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RecommendationsService } from './recommendations.service';

@ApiTags('recommendations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('recommendations')
export class RecommendationsController {
  constructor(private recommendationsService: RecommendationsService) {}

  @Get()
  getRecommendations(@Request() req: any, @Query('limit') limit?: number) {
    const profileId = req.headers['x-profile-id'];
    return this.recommendationsService.getForProfile(profileId, limit);
  }

  @Get('home')
  getHomeRows(@Request() req: any) {
    const profileId = req.headers['x-profile-id'];
    return this.recommendationsService.getHomeRows(profileId);
  }
}
