import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  Optional,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ContentService } from './content.service';

type ContentType = 'MOVIE' | 'SERIES';
type MaturityRating = 'G' | 'PG' | 'PG13' | 'R' | 'NC17';

@ApiTags('content')
@Controller('content')
export class ContentController {
  constructor(private contentService: ContentService) {}

  @Get()
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'type', required: false, enum: ['MOVIE', 'SERIES'] })
  @ApiQuery({ name: 'genre', required: false })
  @ApiQuery({ name: 'search', required: false })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('type') type?: ContentType,
    @Query('genre') genre?: string,
    @Query('search') search?: string,
    @Query('maturityRating') maturityRating?: MaturityRating,
    @Query('year') year?: number,
    @Query('sortBy') sortBy?: string
  ) {
    return this.contentService.findAll({ page, limit, type, genre, search, maturityRating, year, sortBy });
  }

  @Get('featured')
  getFeatured() {
    return this.contentService.getFeatured();
  }

  @Get('trending')
  getTrending(@Query('limit') limit?: number) {
    return this.contentService.getTrending(limit);
  }

  @Get('new-releases')
  getNewReleases(@Query('limit') limit?: number) {
    return this.contentService.getNewReleases(limit);
  }

  @Get('genres')
  getGenres() {
    return this.contentService.getGenres();
  }

  @Get(':slug')
  findBySlug(@Param('slug') slug: string) {
    return this.contentService.findBySlug(slug);
  }

  @Get(':id/similar')
  getSimilar(@Param('id') id: string, @Query('limit') limit?: number) {
    return this.contentService.getSimilar(id, limit);
  }

  // Protected routes (require profile)
  @Post(':id/rate')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  rateContent(
    @Param('id') id: string,
    @Request() req: any,
    @Body() body: { thumbs?: 'UP' | 'DOWN'; stars?: number; review?: string }
  ) {
    const profileId = req.headers['x-profile-id'];
    return this.contentService.rateContent(profileId, id, body);
  }

  @Post(':id/my-list')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  addToMyList(@Param('id') id: string, @Request() req: any) {
    const profileId = req.headers['x-profile-id'];
    return this.contentService.addToMyList(profileId, id);
  }

  @Delete(':id/my-list')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  removeFromMyList(@Param('id') id: string, @Request() req: any) {
    const profileId = req.headers['x-profile-id'];
    return this.contentService.removeFromMyList(profileId, id);
  }

  @Get('my-list/all')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  getMyList(@Request() req: any) {
    const profileId = req.headers['x-profile-id'];
    return this.contentService.getMyList(profileId);
  }
}
