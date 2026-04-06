import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Headers,
  RawBodyRequest,
  Req,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { BillingService } from './billing.service';

@ApiTags('billing')
@Controller('billing')
export class BillingController {
  constructor(private billingService: BillingService) {}

  @Post('checkout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  createCheckout(
    @Request() req: any,
    @Body() body: { plan: string; successUrl: string; cancelUrl: string }
  ) {
    return this.billingService.createCheckoutSession(
      req.user.id,
      body.plan,
      body.successUrl,
      body.cancelUrl
    );
  }

  @Get('subscription')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  getSubscription(@Request() req: any) {
    return this.billingService.getSubscription(req.user.id);
  }

  @Delete('subscription')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  cancelSubscription(@Request() req: any) {
    return this.billingService.cancelSubscription(req.user.id);
  }

  @Post('webhook')
  handleWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('stripe-signature') signature: string
  ) {
    return this.billingService.handleWebhook(req.rawBody as Buffer, signature);
  }
}
