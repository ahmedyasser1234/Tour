import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import { Buffer } from 'buffer';

@Injectable()
export class InvoiceService {
  async generateInvoice(booking: any): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: 50 });
        const buffers: Buffer[] = [];

        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => {
          const pdfData = Buffer.concat(buffers);
          resolve(pdfData);
        });

        // Header
        doc.fillColor('#0B3D91')
           .fontSize(24)
           .text('SOUTH SINAI TOURISM', { align: 'center' });
        
        doc.moveDown();
        doc.fillColor('#C5A059')
           .fontSize(16)
           .text('INVOICE / BOOKING CONFIRMATION', { align: 'center' });
        
        doc.moveDown(2);

        // Booking Details
        doc.fillColor('#333333').fontSize(12);
        
        doc.text(`Booking Reference: BKG-${booking.id.toString().padStart(4, '0')}`);
        doc.text(`Date: ${new Date().toLocaleDateString()}`);
        doc.moveDown();

        doc.text(`Customer Details:`);
        doc.text(`Name: ${booking.user?.firstName || ''} ${booking.user?.lastName || ''}`);
        doc.text(`Email: ${booking.user?.email || ''}`);
        doc.moveDown();

        doc.text(`Service Details:`);
        doc.text(`Service: ${booking.service?.name || 'Custom Transfer'}`);
        doc.text(`Date of Service: ${new Date(booking.date).toLocaleDateString()} ${booking.time || ''}`);
        doc.text(`Passengers: ${booking.passengers}`);
        
        if (booking.pickup) doc.text(`Pickup Location: ${booking.pickup}`);
        if (booking.dropoff) doc.text(`Dropoff Location: ${booking.dropoff}`);

        doc.moveDown(2);

        // Total
        doc.fontSize(16)
           .fillColor('#0B3D91')
           .text(`Total Paid: $${booking.totalPrice}`, { align: 'right' });
        
        doc.moveDown(4);
        
        // Footer
        doc.fontSize(10)
           .fillColor('#888888')
           .text('Thank you for choosing South Sinai Tourism. Have a wonderful trip!', { align: 'center' });

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }
}
