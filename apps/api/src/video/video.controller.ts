import {
  Controller,
  Get,
  Post,
  Param,
  UseGuards,
  Request,
  UseInterceptors,
  UploadedFile,
  Body,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { VideoService } from './video.service';

@ApiTags('player')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('videos')
export class VideoController {
  constructor(private videoService: VideoService) {}

  @Get(':id/stream')
  getStreamUrl(@Param('id') id: string, @Request() req: any) {
    const profileId = req.headers['x-profile-id'];
    return this.videoService.getStreamUrl(id, profileId);
  }

  @Get(':id/transcode-status')
  getTranscodeStatus(@Param('id') id: string) {
    return this.videoService.getTranscodeStatus(id);
  }

  @Post('upload')
  @UseGuards(AdminGuard)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  uploadVideo(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { contentId?: string; episodeId?: string }
  ) {
    return this.videoService.uploadVideo(file, body);
  }

  @Post(':id/subtitles')
  @UseGuards(AdminGuard)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  uploadSubtitle(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { language: string; label: string; isDefault?: boolean }
  ) {
    return this.videoService.uploadSubtitle(id, file, body.language, body.label, body.isDefault || false);
  }
}
