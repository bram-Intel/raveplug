# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Rave Plug is a real-time event ticketing platform for Nigeria built with Next.js 15, Convex (backend), Clerk (auth), and Paystack (payments). The system features a sophisticated queue-based ticket purchasing system with time-limited offers, real-time updates, and automated refund processing.

## Development Commands

### Starting the Development Environment

```bash
# Start Next.js dev server (clears .next cache)
npm run dev

# In a separate terminal: Start Convex backend (REQUIRED - keep running)
npx convex dev
```

Both servers must be running simultaneously. The Convex dev server syncs backend functions and database schema automatically.

### Other Commands

```bash
npm run build    # Build production bundle
npm start        # Start production server
npm run lint     # Run ESLint
```

### Local Payment Testing

For testing Paystack webhooks locally, use the Paystack CLI (see README.md setup section):

```bash
paystack listen --forward-to localhost:3000/api/webhooks/paystack
```

## Architecture

### Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, Tailwind CSS, shadcn/ui
- **Backend**: Convex (real-time database + serverless functions)
- **Auth**: Clerk with automatic user sync to Convex
- **Payments**: Paystack with Connect for seller payouts
- **Email**: Resend for ticket delivery and notifications

### Database Schema (Convex)

The database schema is defined in `convex/schema.ts` with the following core tables:

- **events**: Event details, venue info, cancellation status, featured flag
  - Indexes: `by_category`, `by_date`, `by_featured`, `by_seller`
  - Search index on event name with category/city filters

- **tickets**: Ticket types per event (standard/vip/premium) with pricing and quantity
  - Indexes: `by_event`, `by_event_and_type`

- **purchases**: Completed ticket purchases with payment info and status
  - Status: `valid`, `used`, `refunded`, `cancelled`
  - Indexes: `by_event`, `by_user`, `by_user_event`, `by_payment_intent`, `by_seller`

- **waitingList**: Queue system for ticket purchasing
  - Status: `waiting`, `offered`, `purchased`, `expired`
  - Ticket offers expire after 30 minutes (DURATIONS.TICKET_OFFER)
  - Indexes: `by_event_status`, `by_user_event`, `by_user`

- **users**: Synced from Clerk,
  - Indexes: `by_user_id`, `by_email`

- **payouts**: Seller payout requests to Paystack
  - Status: `pending`, `processing`, `completed`, `failed`
  - Indexes: `by_user`, `by_status`, `by_user_status`

- **saved**: User-saved events (bookmarks)
  - Indexes: `by_user_event`, `by_user`

### Queue System Architecture

The waiting list system is the core differentiator:

1. **Queue Entry** (`convex/events.ts`): Users join queue for sold-out events with rate limiting (3 joins per 30 minutes via `@convex-dev/rate-limiter`)

2. **Offer Management** (`convex/waitingList.ts`):
   - When tickets become available, next user in queue receives a time-limited offer
   - Offers expire after 30 minutes (minimum Paystack checkout expiry)
   - Position tracking shows user's place in line

3. **Automated Cleanup** (`convex/crons.ts`):
   - Cron job runs every 1 minute via `cleanupExpiredOffers`
   - Expired offers are marked and recycled to next in queue

4. **State Transitions**:
   - `waiting` → `offered` (when tickets available)
   - `offered` → `purchased` (on successful payment)
   - `offered` → `expired` (after 30 min timeout)

### Payment Flow

1. **Seller Onboarding**:
   - Sellers adds account number

2. **Purchase Flow**:
   - User receives offer from queue
   - Payment processed via Paystack with split payments (platform fee + seller earnings)
   - Webhook at `app/api/paystack/route.ts` confirms payment
   - Ticket created in `purchases` table with status `valid`

3. **Refunds**:
   - Event cancellation triggers automatic refunds for all purchases
   - Payouts processed via `convex/payouts.ts` and `app/actions/initiatePaystackTransfer.ts`

### File Structure

```
app/
├── (root pages)           # Public pages (events, search, contact)
├── seller/                # Seller dashboard and event management
│   ├── page.tsx           # Seller dashboard (requires Paystack setup)
│   ├── events/            # Event CRUD
│   ├── new-event/         # Event creation
│   └── payouts/           # Payout management
├── tickets/               # User tickets view
├── scanner/               # QR code ticket scanner
├── actions/               # Server actions for Paystack operations
└── api/
    ├── paystack/          # Paystack webhook handler
    ├── scanner/           # Ticket scanning API
    └── email/             # Email sending via Resend

components/
├── (UI components)        # Feature-specific React components
└── ui/                    # shadcn/ui base components

convex/
├── schema.ts              # Database schema definition
├── events.ts              # Event queries/mutations + queue join
├── waitingList.ts         # Queue management logic
├── purchases.ts           # Ticket purchase queries
├── payouts.ts             # Payout processing
├── users.ts               # User sync from Clerk
├── tickets.ts             # Ticket type management
├── storage.ts             # Image upload handling
├── crons.ts               # Scheduled tasks (offer cleanup)
└── constants.ts           # Shared constants (durations, status enums)

lib/
├── convex.ts              # Convex client setup
├── email-service.tsx      # Email sending utilities
└── utils.ts               # Tailwind cn() helper
```

### Authentication Flow

1. Clerk handles all auth (signup/login/session management)
2. `SyncUserWithConvex` component (in root layout) automatically creates/updates Convex user records
3. Middleware (`middleware.ts`) protects all routes except static assets and public pages
4. Seller routes require account number setup

### Real-time Updates

Convex provides automatic real-time subscriptions:

- Use `useQuery()` for reactive data (e.g., queue position, ticket availability)
- Use `useMutation()` for write operations (e.g., join queue, purchase ticket)
- All components automatically re-render when underlying data changes

### UI Components (shadcn/ui)

The project uses shadcn/ui for consistent, accessible components. Components are in `components/ui/` and can be added via:

```bash
npx shadcn-ui@latest add <component-name>
```

Key components used: toast, button, card, dialog, tabs, select, label

## Development Guidelines

### Working with Convex

- **Schema changes**: Edit `convex/schema.ts`, Convex dev server auto-migrates
- **Functions**: Export `query`, `mutation`, or `action` from convex/*.ts files
- **Rate limiting**: Use `rateLimiter` from `@convex-dev/rate-limiter` (see `convex/events.ts`)
- **Internal functions**: Use `internalMutation`/`internalQuery` for cron jobs or server-only calls
- **Type safety**: Import types from `convex/_generated/dataModel` and `convex/_generated/api`

### Adding New Event Features

When modifying event logic:

1. Update schema in `convex/schema.ts` if adding fields
2. Add/modify queries/mutations in `convex/events.ts`
3. Consider impact on queue system (`convex/waitingList.ts`)
4. Update ticket purchase flow if needed (`convex/purchases.ts`)
5. Test with Convex dev dashboard (accessible at deployment URL)

### Payment Integration

All Paystack operations are in `app/actions/`:

- Use server actions (not API routes) for Paystack API calls
- Webhook handling is in `app/api/paystack/route.ts`
- Never expose `PAYSTACK_SECRET_KEY` to client
- Test locally with Paystack CLI webhook forwarding

### Constants

Status values and durations are defined in `convex/constants.ts`:

- `WAITING_LIST_STATUS`: Queue status enum
- `TICKET_STATUS`: Purchase status enum
- `DURATIONS.TICKET_OFFER`: 30 minutes (Paystack minimum)

Always use these constants instead of hardcoded strings.

### Email Notifications

Email templates are React components in `app/api/email/_components/`:

- `ticket-qr-code.tsx`: Ticket confirmation with QR code
- `contact-email.tsx`: Contact form emails
- `email-list.tsx`: Newsletter emails
- `services-email.tsx`: Services inquiry emails

Send via `lib/email-service.tsx` using Resend API.

## Environment Variables

Required variables (see README.md for setup):

```bash
NEXT_PUBLIC_CONVEX_URL=          # From Convex dashboard
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
PAYSTACK_SECRET_KEY=             # Paystack API key
PAYSTACK_WEBHOOK_SECRET=         # From paystack listen command
NEXT_PUBLIC_APP_URL=             # For webhooks (e.g., http://localhost:3000)
```

## Common Tasks

### Add a New Ticket Type

1. Update `convex/schema.ts` tickets type union
2. Modify `ManageTicketsForm.tsx` to include new type option
3. Update ticket display components to handle new type

### Modify Queue Behavior

- Queue join rate limiting: `convex/events.ts` (rateLimiter config)
- Offer expiration time: `convex/constants.ts` (DURATIONS.TICKET_OFFER)
- Cleanup frequency: `convex/crons.ts` (interval setting)
- Offer recycling logic: `convex/waitingList.ts` (cleanupExpiredOffers)

### Add Event Search Filters

1. Update search index in `convex/schema.ts` (filterFields array)
2. Modify search queries in `convex/events.ts`
3. Update search UI in relevant components

### Troubleshooting

- **Convex functions not updating**: Ensure `npx convex dev` is running
- **Webhook failures**: Check Paystack CLI is forwarding to correct port
- **Auth issues**: Verify Clerk domain in `convex/auth.config.ts` matches dashboard
- **Queue not processing**: Check cron job logs in Convex dashboard
- **Payment failures**: Verify webhook secret matches between Paystack CLI and .env.local
