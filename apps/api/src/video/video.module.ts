import { Module } from '@nestjs/common';
import { VideoService } from './video.service';
import { VideoController } from './video.controller';
import { TranscodeProcessor } from './transcode.processor';
import { StorageModule } from '../storage/storage.module';

@Module({
  imports: [StorageModule],
  providers: [VideoService, TranscodeProcessor],
  controllers: [VideoController],
  exports: [VideoService],
})
export class VideoModule {}
