import { Controller, Get, Post, Delete, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { WatchService } from './watch.service';

@ApiTags('watch')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('watch')
export class WatchController {
  constructor(private watchService: WatchService) {}

  @Post('progress')
  updateProgress(
    @Request() req: any,
    @Body()
    body: {
      contentId: string;
      episodeId?: string;
      position: number;
      duration: number;
    }
  ) {
    const profileId = req.headers['x-profile-id'];
    return this.watchService.updateProgress(profileId, body);
  }

  @Get('progress')
  getProgress(
    @Request() req: any,
    @Query('contentId') contentId: string,
    @Query('episodeId') episodeId?: string
  ) {
    const profileId = req.headers['x-profile-id'];
    return this.watchService.getProgress(profileId, contentId, episodeId);
  }

  @Get('continue')
  getContinueWatching(@Request() req: any, @Query('limit') limit?: number) {
    const profileId = req.headers['x-profile-id'];
    return this.watchService.getContinueWatching(profileId, limit);
  }

  @Get('history')
  getHistory(@Request() req: any, @Query('page') page?: number, @Query('limit') limit?: number) {
    const profileId = req.headers['x-profile-id'];
    return this.watchService.getWatchHistory(profileId, page, limit);
  }

  @Delete('history')
  clearHistory(@Request() req: any) {
    const profileId = req.headers['x-profile-id'];
    return this.watchService.clearHistory(profileId);
  }
}
