import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { PrismaService } from '../prisma/prisma.service';

const PLAN_PRICE_IDS: Record<string, string> = {
  BASIC: process.env.STRIPE_BASIC_PRICE_ID || 'price_basic',
  PREMIUM: process.env.STRIPE_PREMIUM_PRICE_ID || 'price_premium',
  ULTRA_4K: process.env.STRIPE_4K_PRICE_ID || 'price_4k',
};

@Injectable()
export class BillingService {
  private stripe: Stripe;

  constructor(
    private prisma: PrismaService,
    private config: ConfigService
  ) {
    this.stripe = new Stripe(config.get('STRIPE_SECRET_KEY', ''));
  }

  async createCheckoutSession(userId: string, plan: string, successUrl: string, cancelUrl: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new BadRequestException('User not found');

    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await this.stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: { userId },
      });
      customerId = customer.id;
      await this.prisma.user.update({
        where: { id: userId },
        data: { stripeCustomerId: customerId },
      });
    }

    const priceId = PLAN_PRICE_IDS[plan];
    if (!priceId) throw new BadRequestException('Invalid plan');

    const session = await this.stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: { userId, plan },
    });

    return { url: session.url, sessionId: session.id };
  }

  async handleWebhook(payload: Buffer, signature: string) {
    const webhookSecret = this.config.get('STRIPE_WEBHOOK_SECRET', '');
    let event: Stripe.Event;

    try {
      event = this.stripe.webhooks.constructEvent(payload, signature, webhookSecret);
    } catch {
      throw new BadRequestException('Invalid webhook signature');
    }

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const { userId, plan } = session.metadata || {};
        if (userId && plan) {
          await this.prisma.user.update({
            where: { id: userId },
            data: {
              subscriptionPlan: plan as any,
              subscriptionStatus: 'ACTIVE',
              stripeSubId: session.subscription as string,
            },
          });
        }
        break;
      }
      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription;
        await this.prisma.user.updateMany({
          where: { stripeSubId: sub.id },
          data: { subscriptionStatus: 'CANCELLED', subscriptionPlan: 'FREE' },
        });
        break;
      }
      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        if (invoice.subscription) {
          await this.prisma.user.updateMany({
            where: { stripeSubId: invoice.subscription as string },
            data: { subscriptionStatus: 'INACTIVE' },
          });
        }
        break;
      }
    }

    return { received: true };
  }

  async getSubscription(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { subscriptionPlan: true, subscriptionStatus: true, trialEndsAt: true, stripeSubId: true },
    });
    return user;
  }

  async cancelSubscription(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.stripeSubId) throw new BadRequestException('No active subscription');

    await this.stripe.subscriptions.cancel(user.stripeSubId);
    await this.prisma.user.update({
      where: { id: userId },
      data: { subscriptionStatus: 'CANCELLED' },
    });
    return { message: 'Subscription cancelled' };
  }
}
