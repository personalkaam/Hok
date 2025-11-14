# Garments POS System - Design Guidelines

## Design Approach
**Modern POS Interface** inspired by retail and transaction-focused applications:
- **Square POS**: Clean, touch-friendly interface optimized for speed
- **Shopify POS**: Intuitive product selection and checkout flow
- **Modern Retail**: Professional, trustworthy appearance for business operations

**Core Principle**: Fast, efficient transactions with clear visual feedback - professional yet approachable.

## Color Scheme
- Primary: Purple/Violet (#8B5CF6 - professional, modern)
- Success: Green for completed sales
- Warning: Amber for low stock alerts
- Background: Clean white/light gray
- Cards: Subtle elevation with minimal shadows

## Typography
- Primary Font: Inter (clean, professional, excellent readability)
- Headings: font-semibold to font-bold
- Numbers/Prices: font-bold, tabular-nums for alignment
- Body: font-normal, leading-relaxed

## Layout Principles
### Mobile-First (Primary Focus)
- Single column layouts on mobile
- Large touch targets (min 44px)
- Bottom sheet modals for actions
- Sticky headers and action buttons
- Full-width buttons on mobile

### Desktop Enhancements
- Two-column layouts (products + cart)
- Sidebar navigation
- Modal dialogs instead of bottom sheets

## Component Specifications

### Dashboard
- **Metrics Cards**: 2x2 grid on mobile, 4 columns on desktop
- **Chart Area**: Full width, responsive height
- **Quick Actions**: Large, icon-led buttons
- **Recent Sales**: List with clear visual hierarchy

### POS Interface
- **Product Grid**: 2 columns mobile, 3-4 on tablet/desktop
- **Product Cards**: Image, name, price, stock indicator, quick add button
- **Cart Panel**: Fixed bottom on mobile, sidebar on desktop
- **Cart Items**: Product name, quantity controls, price, remove button
- **Checkout Button**: Sticky, prominent, shows total

### Stock Management
- **Product List**: Card-based with all key info visible
- **Low Stock Badges**: Amber with warning icon
- **Add/Edit Forms**: Clean, organized fields
- **Bulk Actions**: Multi-select with action bar

### Invoice
- **Canvas-based**: Professional business invoice layout
- **Elements**: Company header, invoice number, date, itemized list, totals
- **Branding**: Clean typography, organized spacing
- **Mobile Preview**: Full-width display with download/share options

## Interaction Patterns
- **Add to Cart**: Immediate visual feedback with cart badge update
- **Quantity Adjust**: +/- buttons with number display
- **Payment**: Clear confirmation dialog before finalizing
- **Success**: Toast notifications with success icon
- **Loading**: Skeleton loaders for data, spinners for actions

## Accessibility
- Minimum 44px touch targets on all interactive elements
- Clear focus states with ring-2 outlines
- Color not sole indicator (icons + text for status)
- ARIA labels on icon-only buttons
- Keyboard navigation support

## Responsive Breakpoints
- Mobile: < 640px (sm)
- Tablet: 640px - 1024px (sm to lg)
- Desktop: > 1024px (lg+)
