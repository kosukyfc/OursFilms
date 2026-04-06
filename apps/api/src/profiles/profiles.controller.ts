import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ProfilesService } from './profiles.service';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

@ApiTags('profiles')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('profiles')
export class ProfilesController {
  constructor(private profilesService: ProfilesService) {}

  @Get()
  findAll(@Request() req: any) {
    return this.profilesService.findAll(req.user.id);
  }

  @Get(':id')
  findOne(@Request() req: any, @Param('id') id: string) {
    return this.profilesService.findOne(req.user.id, id);
  }

  @Post()
  create(@Request() req: any, @Body() dto: CreateProfileDto) {
    return this.profilesService.create(req.user.id, dto);
  }

  @Patch(':id')
  update(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateProfileDto) {
    return this.profilesService.update(req.user.id, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  delete(@Request() req: any, @Param('id') id: string) {
    return this.profilesService.delete(req.user.id, id);
  }

  @Post(':id/pin')
  setPin(@Request() req: any, @Param('id') id: string, @Body('pin') pin: string) {
    return this.profilesService.setPin(req.user.id, id, pin);
  }

  @Post(':id/pin/verify')
  @HttpCode(HttpStatus.OK)
  async verifyPin(@Param('id') id: string, @Body('pin') pin: string) {
    const valid = await this.profilesService.verifyPin(id, pin);
    return { valid };
  }

  @Delete(':id/pin')
  removePin(@Request() req: any, @Param('id') id: string) {
    return this.profilesService.removePin(req.user.id, id);
  }
}
