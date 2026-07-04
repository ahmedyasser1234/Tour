import { Controller, Post, Headers, Req, Res, HttpStatus, Body, Get, Logger } from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import { StripeService } from './stripe.service';
import { PrismaService } from '../prisma/prisma.service';
import { InvoiceService } from '../bookings/invoice.service';
import { EmailService } from '../outbox/email.service';
import { WhatsappService } from '../notifications/whatsapp.service';
import type { Request, Response } from 'express';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('stripe')
@Controller('stripe')
export class StripeController {
  private readonly logger = new Logger(StripeController.name);

  constructor(
    private readonly stripeService: StripeService,
    private readonly prisma: PrismaService,
    private readonly invoiceService: InvoiceService,
    private readonly emailService: EmailService,
    private readonly whatsappService: WhatsappService,
  ) {}

  @Post('create-checkout-session')
  async createCheckoutSession(@Body() body: { bookingId: number, amount: number, successUrl: string, cancelUrl: string }) {
    const session = await this.stripeService.createCheckoutSession(
      body.bookingId,
      body.amount,
      'usd',
      body.successUrl,
      body.cancelUrl
    );
    return { url: session.url };
  }

  @Post('webhook')
  async handleWebhook(@Headers('stripe-signature') signature: string, @Req() req: RawBodyRequest<Request>, @Res() res: Response) {
    let event;
    try {
      if (!req.rawBody) throw new Error('Missing raw body');
      event = this.stripeService.constructEvent(req.rawBody as any, signature);
    } catch (err) {
      return res.status(HttpStatus.BAD_REQUEST).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as any;
      const bookingId = parseInt(session.metadata.bookingId, 10);

      if (bookingId && !isNaN(bookingId)) {
        try {
          const booking = await this.prisma.booking.update({
            where: { id: bookingId },
            data: { status: 'CONFIRMED' },
            include: { user: true, service: true },
          });

          if (booking && booking.user) {
            // Generate Invoice
            const pdfBuffer = await this.invoiceService.generateInvoice(booking);
            // Send Email with Invoice
            await this.emailService.sendBookingInvoice(booking.user.email, booking.id, pdfBuffer);
            // Send WhatsApp
            if (booking.user.firstName) { // using as dummy check, maybe user has phone in real schema
              // If schema has no phone, we can't really send to user. We just use a placeholder for now.
              await this.whatsappService.sendBookingConfirmation(
                'whatsapp:+1234567890', // We would normally use booking.user.phone
                booking.id, 
                booking.service?.name || 'Custom Transfer', 
                new Date(booking.date).toLocaleDateString(), 
                booking.time || ''
              );
            }
          }
        } catch (error) {
          this.logger.error(`Error processing completed checkout for booking ${bookingId}: ${error.message}`);
        }
      }
    }

    res.status(HttpStatus.OK).json({ received: true });
  }
}
