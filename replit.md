# الخطّابة الذكية (Smart Matchmaker AI)

## Overview

الخطّابة الذكية is an AI-powered matchmaking platform designed for Arabic-speaking users seeking marriage partners. The application uses artificial intelligence to conduct personalized interviews, analyze user profiles, and generate intelligent matches based on deep psychological and value-based compatibility.

The platform emphasizes cultural sensitivity, trust-building, and privacy while leveraging modern AI technologies to create meaningful connections. The entire user interface is in Arabic with full RTL (Right-to-Left) support.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server
- Wouter for client-side routing (lightweight React Router alternative)
- TanStack Query (React Query) for server state management and data fetching
- Shadcn/ui component library built on Radix UI primitives for accessible, composable UI components

**UI/UX Design:**
- Full RTL (Right-to-Left) layout support for Arabic language
- Mobile-first responsive design approach
- Design inspiration drawn from Muzmatch, Bumble, LinkedIn, and Hinge
- Custom Tailwind CSS configuration with Arabic-optimized typography (Cairo, Tajawal, Noto Sans Arabic fonts)
- Custom color system using CSS variables for themeable interface
- Neutral color scheme (baseColor: "neutral") with shadcn's "new-york" style

**Key Frontend Patterns:**
- Component composition using Radix UI primitives for accessibility
- Form handling with React Hook Form and Zod validation (@hookform/resolvers)
- Utility-first CSS with Tailwind and class variance authority (CVA) for variant management
- Toast notifications for user feedback
- Dialog and modal patterns for confirmations and payments

### Backend Architecture

**Server Framework:**
- Express.js running on Node.js with TypeScript
- ESM (ES Modules) format for modern JavaScript
- Custom middleware for request logging and JSON parsing
- Stripe webhook support with raw body preservation for signature verification

**Development & Production:**
- Development: tsx for TypeScript execution with hot reload
- Production: esbuild for fast, optimized bundling
- Vite middleware integration in development for HMR (Hot Module Replacement)
- Single-page application (SPA) serving with fallback routing

**API Structure:**
- RESTful API endpoints under `/api` prefix
- Resource-based routing for users, profiles, interviews, preferences, matches, payments, conversations, and messages
- Storage abstraction layer for future database integration (currently mock implementation)

### Data Storage Solutions

**Database Technology:**
- PostgreSQL via Neon serverless database (@neondatabase/serverless)
- WebSocket-based connection pooling for serverless environments
- Drizzle ORM for type-safe database operations and migrations

**Schema Design:**
The database follows a normalized relational model with the following core entities:

1. **Users** - Authentication and basic identity (email, name, gender, completion status)
2. **Profiles** - Detailed user information including demographics, physical attributes, education, career, religious commitment, lifestyle preferences
3. **Interviews** - AI interview transcripts and extracted personality insights
4. **Preferences** - Partner preference criteria for matching algorithm
5. **Matches** - Match records with compatibility scores, AI insights, and status tracking
6. **Payments** - Transaction records for unlocking contact details
7. **Conversations** - Communication channels between matched users
8. **Messages** - Individual messages within conversations

**Data Validation:**
- Zod schemas generated from Drizzle table definitions
- Type-safe insert/update operations
- Runtime validation for API requests

### Authentication and Authorization

**Current State:**
- ✅ Replit OIDC authentication fully implemented
- Session-based architecture with connect-pg-simple for PostgreSQL session storage
- User identification via OIDC claims (sub, email, name)
- Profile completion and interview completion flags for flow control
- Secure session cookies with httpOnly, sameSite: 'lax'
- Automatic token refresh handling

**Planned Implementation:**
- Identity verification for Saudi users via Nafath API integration
- ID upload and face verification for non-Saudi users
- JWT or session-based authentication
- Role-based access control for user/admin separation

### External Dependencies

**AI & Machine Learning:**
- OpenAI GPT-4o-mini integration for interview conversation and personality analysis (✅ IMPLEMENTED)
- AI matchmaker conducts personalized interviews through chat interface
- Analyzes interview responses to extract personality traits, values, and deal-breakers
- **Voice Interview System (✅ IMPLEMENTED)** - Cost-effective alternative to avatar solutions (~$0.10/min):
  - ChatGPT generates contextual questions using GPT-4o-mini
  - OpenAI TTS converts questions to natural Arabic speech
  - Users record themselves on video while answering (MediaRecorder API)
  - OpenAI Whisper transcribes audio to text with manual editing capability
  - No expensive avatar service needed - users record themselves
  - Full n8n integration for enhanced analysis and notifications
- **AI Chat Assistant (✅ IMPLEMENTED)** - "الخطّاب الذكي" support system:
  - Dedicated AI assistant for user support and guidance (POST /api/chat)
  - Specialized Arabic system prompt for matchmaking advice
  - Helps users with communication tips, compatibility evaluation, and relationship guidance
  - Available to all users after profile completion (interview not required)
  - Security: Server-side validation prevents prompt injection (only user/assistant roles allowed, max 100 messages, max 5000 chars/message)
  - Graceful error handling for API key issues (503 responses)
- LangChain and vector databases (Pinecone or Supabase Vector) planned for semantic profile matching

**Payment Processing:**
- Stripe integration (@stripe/stripe-js, @stripe/react-stripe-js) for secure payment handling
- Webhook verification for payment confirmation
- Contact detail unlocking mechanism requiring payment

**Infrastructure Services:**
- Neon serverless PostgreSQL for scalable database hosting
- Replit-specific development plugins for IDE integration and error handling
- WebSocket support for real-time features (using 'ws' package)

**Identity Verification (Planned):**
- Nafath API for Saudi Arabian identity verification
- Face recognition APIs (AWS Rekognition, Face++, or AnyVision) for non-Saudi users
- OCR for ID document processing

**Communication & Automation:**
- n8n workflow automation (✅ INTEGRATED) for:
  - Interview completion notifications (webhook: https://sakeh.app.n8n.cloud/webhook/interview-webhook)
  - Enhanced AI analysis pipeline (sends interview data to n8n, receives processed analysis back)
  - Voice interview processing and transcription enhancement
  - Profile completion notifications
  - Match creation notifications
  - Payment completion notifications
  - Future: Email/WhatsApp notifications, re-matching automation

**UI Component Libraries:**
- Radix UI primitives for 30+ accessible, unstyled components
- Lucide React for iconography
- date-fns for date manipulation
- cmdk for command palette pattern
- react-day-picker for calendar/date selection
- vaul for mobile-friendly drawer components
- embla-carousel-react for carousels
- recharts for data visualization (planned usage)

**Development Tools:**
- TypeScript for type safety across frontend and backend
- Drizzle Kit for database migrations
- PostCSS with Tailwind and Autoprefixer
- Path aliases (@/, @shared/, @assets/) for clean imports