import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { AdminService } from './admin.service';

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('analytics')
  getAnalytics() {
    return this.adminService.getAnalytics();
  }

  // Content
  @Get('content')
  getAllContent(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string
  ) {
    return this.adminService.getAllContent(page, limit, search);
  }

  @Post('content')
  createContent(@Body() body: any) {
    return this.adminService.createContent(body);
  }

  @Patch('content/:id')
  updateContent(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateContent(id, body);
  }

  @Delete('content/:id')
  deleteContent(@Param('id') id: string) {
    return this.adminService.deleteContent(id);
  }

  // Seasons & Episodes
  @Post('content/:id/seasons')
  createSeason(@Param('id') id: string, @Body() body: any) {
    return this.adminService.createSeason(id, body);
  }

  @Post('seasons/:id/episodes')
  createEpisode(@Param('id') id: string, @Body() body: any) {
    return this.adminService.createEpisode(id, body);
  }

  @Patch('episodes/:id')
  updateEpisode(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateEpisode(id, body);
  }

  // Users
  @Get('users')
  getUsers(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string
  ) {
    return this.adminService.getUsers(page, limit, search);
  }

  @Patch('users/:id/role')
  updateUserRole(@Param('id') id: string, @Body('role') role: string) {
    return this.adminService.updateUserRole(id, role);
  }

  // Genres
  @Post('genres')
  createGenre(@Body('name') name: string) {
    return this.adminService.createGenre(name);
  }

  @Delete('genres/:id')
  deleteGenre(@Param('id') id: string) {
    return this.adminService.deleteGenre(id);
  }

  // Transcode Jobs
  @Get('transcode-jobs')
  getTranscodeJobs(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.adminService.getTranscodeJobs(page, limit);
  }
}
