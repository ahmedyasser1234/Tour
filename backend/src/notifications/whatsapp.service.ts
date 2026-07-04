import { Injectable, Logger } from '@nestjs/common';
import twilio from 'twilio';

@Injectable()
export class WhatsappService {
  private client: twilio.Twilio;
  private readonly logger = new Logger(WhatsappService.name);
  private fromNumber: string;

  constructor() {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    this.fromNumber = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886';

    if (accountSid && authToken && accountSid !== 'your_twilio_account_sid') {
      this.client = twilio(accountSid, authToken);
    }
  }

  async sendBookingConfirmation(to: string, bookingId: number, serviceName: string, date: string, time: string) {
    if (!this.client) {
      this.logger.warn(`WhatsApp notification skipped for Booking #${bookingId}. Twilio not configured.`);
      return;
    }

    try {
      // Ensure the 'to' number has 'whatsapp:' prefix
      const toNumber = to.startsWith('whatsapp:') ? to : `whatsapp:${to}`;
      
      const message = await this.client.messages.create({
        body: `Hello from South Sinai Tourism! 🌴\nYour booking #${bookingId} for ${serviceName} on ${date} at ${time || 'TBD'} is CONFIRMED.\nThank you!`,
        from: this.fromNumber,
        to: toNumber
      });
      
      this.logger.log(`WhatsApp message sent: ${message.sid}`);
    } catch (error) {
      this.logger.error(`Failed to send WhatsApp message: ${error.message}`);
    }
  }
}
