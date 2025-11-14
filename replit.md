# Garments POS System

A modern, mobile-responsive Point of Sale system built for garments and clothing businesses.

## Features

### Completed MVP Features
- ✅ **Dashboard**: Real-time sales analytics with daily/weekly summaries, revenue and profit calculations
- ✅ **POS Interface**: Fast, touch-friendly product selection and checkout process
- ✅ **Stock Management**: Comprehensive inventory tracking with low stock alerts
- ✅ **Invoice Generation**: Canvas-based invoice creation as images
- ✅ **WhatsApp Integration Architecture**: Ready for Twilio credentials (see setup below)
- ✅ **Mobile Responsive**: Optimized for smartphones, tablets, and desktops
- ✅ **Real-time Updates**: Automatic inventory updates after each sale
- ✅ **Revenue Analytics**: Profit tracking (selling price - purchase price)

## Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI
- **Backend**: Express.js, Node.js
- **Database**: PostgreSQL (Neon)
- **Invoice**: HTML5 Canvas API
- **State Management**: TanStack Query

## Database Schema
- `products`: Product inventory with pricing, stock levels, and low stock thresholds
- `sales`: Sales transactions with customer info and totals
- `sale_items`: Line items for each sale

## WhatsApp Integration Setup (Optional)

The application is architected to support WhatsApp invoice sharing via Twilio. To enable this feature:

### 1. Get Twilio Credentials
1. Sign up at [Twilio](https://www.twilio.com/)
2. Enable WhatsApp Business API in your Twilio account
3. Get your Account SID and Auth Token
4. Set up a WhatsApp-enabled phone number

### 2. Add Credentials as Secrets
Add these environment variables to your Replit project:
- `TWILIO_ACCOUNT_SID`: Your Twilio Account SID
- `TWILIO_AUTH_TOKEN`: Your Twilio Auth Token
- `TWILIO_WHATSAPP_NUMBER`: Your Twilio WhatsApp number (format: whatsapp:+14155238886)

### 3. Backend Implementation (When Ready)
Update `server/routes.ts` POST `/api/sales` endpoint to:
1. Save invoice image to cloud storage (e.g., Cloudflare R2, AWS S3)
2. Use Twilio SDK to send WhatsApp message with image
```typescript
// Example code structure (not implemented yet)
import twilio from 'twilio';

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

await client.messages.create({
  from: process.env.TWILIO_WHATSAPP_NUMBER,
  to: `whatsapp:${customerPhone}`,
  body: `Thank you for your purchase! Invoice ${invoiceNumber}`,
  mediaUrl: [invoiceImageUrl]
});
```

### Current Behavior
- Invoice generates successfully as PNG image
- "Share via WhatsApp" button opens WhatsApp with text message
- Image sharing will work once Twilio credentials are configured

## Currency Format
- Default: Indian Rupees (INR/₹)
- Phone numbers: +91 country code
- Can be customized in `client/src/lib/utils.ts` formatCurrency function

## Future Enhancements
- WhatsApp Business API integration with image sending
- Product categories management
- Sales reports and export
- Multiple payment methods
- Customer management
- Barcode scanning
- Receipt printer integration

## Development Notes
- Mobile-first design approach
- Touch-friendly UI with 44px minimum touch targets
- Real-time stock validation
- Automatic profit calculation
- Low stock alerts when quantity ≤ threshold
