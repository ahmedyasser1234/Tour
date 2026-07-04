import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;
  private readonly logger = new Logger(EmailService.name);
  private isTestAccount = false;
  private fromEmail = '"South Sinai Tourism" <info@southsinai.com>';

  constructor() {
    this.initTransporter();
  }

  private async initTransporter() {
    try {
      if (process.env.SMTP_HOST && process.env.SMTP_HOST !== 'smtp.sendgrid.net') {
        this.transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT || '587', 10),
          secure: process.env.SMTP_PORT === '465',
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });
        this.fromEmail = process.env.SMTP_FROM || this.fromEmail;
        this.logger.log(`SMTP Email configured for ${process.env.SMTP_HOST}`);
      } else {
        this.isTestAccount = true;
        const account = await nodemailer.createTestAccount();
        this.transporter = nodemailer.createTransport({
          host: account.smtp.host,
          port: account.smtp.port,
          secure: account.smtp.secure,
          auth: {
            user: account.user,
            pass: account.pass,
          },
        });
        this.logger.log(`Ethereal Email account created: ${account.user}`);
      }
    } catch (error) {
      this.logger.warn(`Failed to initialize email transporter: ${error.message}. Emails will be skipped.`);
    }
  }

  async sendActivationEmail(to: string, activationLink: string): Promise<void> {
    if (!this.transporter) throw new Error('Transporter not ready');
    const info = await this.transporter.sendMail({
      from: this.fromEmail,
      to,
      subject: 'Account Activation Required',
      html: `<h2>Welcome to South Sinai Tourism</h2><p>Please click the link below to activate your account:</p><a href="${activationLink}">Activate Account</a>`,
    });
    if (this.isTestAccount) this.logger.log(`Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
  }

  async sendPasswordResetEmail(to: string, resetLink: string): Promise<void> {
    if (!this.transporter) throw new Error('Transporter not ready');
    const info = await this.transporter.sendMail({
      from: this.fromEmail,
      to,
      subject: 'Password Reset Request',
      html: `<h2>Password Reset</h2><p>Click the link below to set a new password:</p><a href="${resetLink}">Reset Password</a>`,
    });
    if (this.isTestAccount) this.logger.log(`Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
  }

  async sendBookingInvoice(to: string, bookingId: number, pdfBuffer: Buffer): Promise<void> {
    if (!this.transporter) throw new Error('Transporter not ready');
    const info = await this.transporter.sendMail({
      from: this.fromEmail,
      to,
      subject: `Booking Confirmation & Invoice #BKG-${bookingId}`,
      text: 'Thank you for your booking! Please find your invoice attached.',
      html: `<h2>Booking Confirmed</h2><p>Thank you for choosing South Sinai Tourism. Your booking invoice is attached to this email.</p>`,
      attachments: [
        {
          filename: `Invoice-BKG-${bookingId}.pdf`,
          content: pdfBuffer,
          contentType: 'application/pdf',
        },
      ],
    });
    this.logger.log(`Invoice email sent for booking ${bookingId}`);
    if (this.isTestAccount) this.logger.log(`Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
  }
}
