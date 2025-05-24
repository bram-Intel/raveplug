# rave-plug - Real-time Event Ticketing Platform in Nigeria

A modern, real-time event ticketing platform built with Next.js 14, Convex, Clerk, and paystack Connect. Features a sophisticated queue system, real-time updates, and secure payment processing.

## Features

### For Event Attendees

- 🎫 Real-time ticket availability tracking
- ⚡ Smart queuing system with position updates
- 🕒 Time-limited ticket offers
- 📱 Mobile-friendly ticket management
- 🔒 Secure payment processing with paystack
- 📲 Digital tickets with QR codes
- 💸 Automatic refunds for cancelled events

### For Event Organizers

- 💰 Direct payments via paystack Connect
- 📊 Real-time sales monitoring
- 🎯 Automated queue management
- 📈 Event analytics and tracking
- 🔄 Automatic ticket recycling
- 🎟️ Customizable ticket limits
- ❌ Event cancellation with automatic refunds
- 🔄 Bulk refund processing

### Technical Features

- 🚀 Real-time updates using Convex
- 👤 Authentication with Clerk
- 💳 Payment processing with paystack Connect
- 🌐 Server-side and client-side rendering
- 🎨 Modern UI with Tailwind CSS and shadcn/ui
- 📱 Responsive design
- 🛡️ Rate limiting for queue joins and purchases
- 🔒 Automated fraud prevention
- 🔔 Toast notifications for real-time feedback
- ✨ Beautiful, accessible components with shadcn/ui

### UI/UX Features

- 🎯 Instant feedback with toast notifications
- 🎨 Consistent design system using shadcn/ui
- ♿ Fully accessible components
- 🎭 Animated transitions and feedback
- 📱 Responsive design across all devices
- 🔄 Loading states and animations
- 💫 Micro-interactions for better engagement

## Getting Started

### Prerequisites

- Node.js 18+
- npm/yarn
- paystack Account
- Clerk Account
- Convex Account

### Environment Variables

Create a `.env.local` file with:

```bash
NEXT_PUBLIC_CONVEX_URL=your_convex_url
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_key
CLERK_SECRET_KEY=your_clerk_secret
paystack_SECRET_KEY=your_paystack_secret
paystack_WEBHOOK_SECRET=your_webhook_secret
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Installation

```bash
# Clone the repository
git clone https://github.com/sonnysangha/ticket-marketplace-saas-nextjs15-convex-clerk-paystack-connect

# Install dependencies
npm install

# Start the development server
npm run dev

# In a separate terminal, start Convex
npx convex dev
```

### Setting up Clerk

1. [Create a Clerk application by Clicking here!](https://go.clerk.com/34AwsuT)
2. Configure authentication providers
3. Set up redirect URLs
4. Add environment variables

### Setting up Convex

1. [Create a Convex account by Clicking here!](https://convex.dev/c/sonnysangha)
2. Create a new project
3. Install the Convex CLI:
   ```bash
   npm install convex
   ```
4. Initialize Convex in your project:
   ```bash
   npx convex init
   ```
5. Copy your deployment URL from the Convex dashboard and add it to your `.env.local`:
   ```bash
   NEXT_PUBLIC_CONVEX_URL=your_deployment_url
   ```
6. Start the Convex development server:
   ```bash
   npx convex dev
   ```

Note: Keep the Convex development server running while working on your project. It will sync your backend functions and database schema automatically.

### Setting up paystack

1. Create a paystack account
2. Enable paystack Connect
3. Set up webhook endpoints
4. Configure payment settings

### Setting up paystack Webhooks for Local Development

1. Install the paystack CLI:

   ```bash
   # macOS
   brew install paystack/paystack-cli/paystack

   # Windows (using scoop)
   scoop install paystack

   # Linux
   curl -s https://packages.paystack.dev/api/security/keypair/paystack-cli-gpg/public | gpg --dearmor | sudo tee /usr/share/keyrings/paystack.gpg
   echo "deb [signed-by=/usr/share/keyrings/paystack.gpg] https://packages.paystack.dev/paystack-cli-debian-local stable main" | sudo tee -a /etc/apt/sources.list.d/paystack.list
   sudo apt update
   sudo apt install paystack
   ```

2. Login to paystack CLI:

   ```bash
   paystack login
   ```

3. Start webhook forwarding:

   ```bash
   paystack listen --forward-to localhost:3000/api/webhooks/paystack
   ```

4. Copy the webhook signing secret that is displayed after running the listen command and add it to your `.env.local`:

   ```bash
   paystack_WEBHOOK_SECRET=whsec_xxxxx
   ```

5. Keep the webhook forwarding running while testing payments locally. The CLI will forward all webhook events to your local endpoint.

Note: Make sure your webhook endpoint (`/api/webhooks/paystack`) is properly configured to handle incoming webhook events.

### Setting up UI Components

1. Install shadcn/ui CLI:

   ```bash
   npx shadcn-ui@latest init
   ```

2. Install required components:

   ```bash
   npx shadcn-ui@latest add toast
   npx shadcn-ui@latest add button
   npx shadcn-ui@latest add card
   npx shadcn-ui@latest add dialog
   ```

3. Configure toast notifications in your layout:
   ```bash
   npx shadcn-ui@latest add toaster
   ```

## Architecture

### Database Schema

- Events
- Tickets
- Waiting List
- Users

### Key Components

- Real-time queue management
- Rate limiting
- Automated offer expiration
- Payment processing
- User synchronization

## Usage

### Creating an Event

1. Sign up as an event organizer
2. Complete paystack Connect onboarding
3. Create event with details and ticket quantity
4. Publish event

### Purchasing Tickets

1. Browse available events
2. Join queue for desired event
3. Receive ticket offer
4. Complete purchase within time limit
5. Access digital ticket with QR cod

## Join the worlds best developer course & community Zero to Full Stack Hero! 🚀

### Want to Master Modern Web Development?

This project was built as part of the [Zero to Full Stack Hero 2.0](https://www.papareact.com/course) course, taught by Sonny Sangha. Join thousands of developers and learn how to build projects like this and much more!

#### What You'll Get:

- 📚 Comprehensive Full Stack Development Training
- 🎯 50+ Real-World Projects
- 🤝 Access to the PAPAFAM Developer Community
- 🎓 Weekly Live Coaching Calls with Sonny
- 🤖 AI & SaaS Development Modules
- 💼 Career Guidance & Interview Prep

#### Course Features:

- Lifetime Access to All Content
- Live Coaching Sessions
- Private Discord Community
- AI Mastery Module
- SaaS Development Track
- And much more!

[Join Zero to Full Stack Hero Today!](https://www.papareact.com/course)

## Support

For support, email team@papareact.com

---

Built with ❤️ for the PAPAFAM

### Handling Refunds and Cancellations

1. Event organizers can cancel events from their dashboard
2. System automatically processes refunds for all ticket holders
3. Refund status can be tracked in user dashboard

### User Experience

1. Real-time Feedback

   - Instant purchase confirmations
   - Queue position updates
   - Error notifications
   - Success page
   - Ticket status

2. Interactive Elements
   - Animated buttons and cards
   - Loading states
   - Progress indicators
   - Skeleton loaders
   - Smooth transitions
