import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { ContentModule } from '../content/content.module';

@Module({
  imports: [ContentModule],
  providers: [AdminService],
  controllers: [AdminController],
})
export class AdminModule {}
