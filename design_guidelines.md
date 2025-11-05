# Design Guidelines: الخطّابة الذكية (Smart Matchmaker AI)

## Design Approach

**Reference-Based Approach** drawing inspiration from:
- **Muzmatch**: Cultural sensitivity, trust-building layouts, clear information hierarchy
- **Bumble**: Clean cards, soft geometric shapes, approachable interface
- **LinkedIn**: Professional credibility, structured data presentation
- **Hinge**: Personality-first matching, conversation-focused design

**Core Principle**: Build trust through clarity, professionalism, and cultural appropriateness while maintaining warmth and approachability.

---

## RTL (Right-to-Left) Implementation

- All layouts flow from right to left
- Navigation menus align right
- Form labels and inputs flow RTL
- Icons and arrows reverse direction appropriately
- Text alignment: right-aligned for Arabic content
- Maintain logical visual hierarchy in RTL context

---

## Typography

**Font Family**: 
- Primary: 'Cairo' or 'Tajawal' from Google Fonts (modern Arabic typefaces with excellent readability)
- Fallback: 'Noto Sans Arabic', system-ui

**Type Scale**:
- Hero Headlines: text-5xl to text-6xl (48-60px), font-bold
- Page Titles: text-4xl (36px), font-bold
- Section Headers: text-2xl to text-3xl (24-30px), font-semibold
- Card Titles: text-xl (20px), font-semibold
- Body Text: text-base (16px), font-normal, leading-relaxed
- Captions/Meta: text-sm (14px), font-normal
- Small Labels: text-xs (12px), font-medium

**Hierarchy Principles**:
- Use weight variation (font-medium, font-semibold, font-bold) for emphasis
- Generous line-height (leading-relaxed, leading-loose) for Arabic readability
- Clear distinction between interactive and static text

---

## Layout System

**Spacing Primitives** (Tailwind units):
- **Micro spacing**: 1, 2 (borders, tight gaps)
- **Standard spacing**: 4, 6, 8 (component padding, card gaps)
- **Section spacing**: 12, 16, 20 (section padding, large gaps)
- **Macro spacing**: 24, 32 (page sections, hero padding)

**Grid System**:
- Desktop: max-w-7xl container, 3-4 column grids for match cards
- Tablet: max-w-4xl, 2 column grids
- Mobile: max-w-full px-4, single column stack

**Vertical Rhythm**:
- Section padding: py-16 to py-24 on desktop, py-12 on mobile
- Card spacing: space-y-6 for stacked content
- Form fields: space-y-4 for inputs, space-y-8 between sections

---

## Core Components

### Navigation
- Fixed top navigation bar with right-aligned logo
- Right-side menu items (Dashboard, Matches, Profile, Settings)
- Notification badge for new matches
- User avatar dropdown on left side
- Mobile: hamburger menu (right-aligned) with slide-out drawer
- Height: h-16, subtle shadow

### Hero Section (Authentication/Landing)
**Layout**: Split-screen on desktop (60/40), stacked on mobile
- Right side: Welcome message, value proposition, CTA buttons
- Left side: Decorative illustration or abstract pattern (NOT photos of people for cultural sensitivity)
- Image Description: Modern, abstract geometric Islamic patterns or soft gradient shapes conveying connection and harmony
- Buttons with blurred backgrounds when over images
- Height: min-h-screen on desktop, auto on mobile

### Authentication Forms
- Centered card layout: max-w-md mx-auto
- Card padding: p-8 on desktop, p-6 on mobile
- Form groups with space-y-6
- Input fields: h-12, rounded-lg, full width
- Submit buttons: w-full, h-12, rounded-lg, font-semibold
- Social login options: Grid layout with icon + text
- Link to switch between login/register: text-sm, underlined

### AI Matchmaker Interview Interface
**Layout**: Chat-style interface with avatar representation
- Fixed header: AI matchmaker name, status indicator
- Scrollable message area: space-y-4 between messages
- AI messages: Aligned right, rounded bubble, max-w-lg
- User responses: Aligned left, different bubble style, max-w-lg
- Avatar representation: Icon or illustrated character (right side)
- Input area: Fixed bottom, h-16, rounded input with send button
- Progress indicator: Top of screen showing interview completion

### Profile Creation Form
**Multi-step wizard layout**:
- Step indicator: Horizontal progress bar with numbered steps
- Form sections grouped by category with clear headers
- Two-column layout on desktop for related fields
- Single column on mobile
- Field groups: space-y-4 within sections, space-y-8 between sections
- Validation: Inline error messages below fields
- Navigation: Back/Next buttons, fixed bottom on mobile

**Form Field Types**:
- Text inputs: h-12, rounded-lg, border, px-4
- Select dropdowns: h-12, custom styled with arrow icon
- Radio groups: Space-y-2, larger touch targets (h-10)
- Checkboxes: Custom styled, larger touch targets
- File upload: Dashed border area, drag-and-drop zone

### Match Discovery Dashboard
**Card-based grid layout**:
- Grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3, gap-6
- Match cards: Vertical layout, rounded-xl, shadow-md, hover:shadow-lg
- Card structure (top to bottom):
  - Compatibility score badge: Absolute top-right, rounded-full
  - Profile header: Name, age, location (icon + text)
  - Key attributes: Icon-based grid (2x3), text-sm
  - AI insight snippet: Italic, text-sm, bg-accent, rounded, p-3
  - Match reason: "لماذا هذا الشخص؟" expandable section
  - Action buttons: Grid of 2 (Accept/Skip), h-10, rounded-lg

**Empty States**:
- Centered illustration + message
- CTA to complete profile or adjust preferences

### AI Matchmaker Chat
**Floating chat interface**:
- Can be modal overlay or sidebar panel
- Fixed header with matchmaker avatar and name
- Message history: Scrollable, space-y-4
- Quick action chips: Horizontal scroll of suggested questions
- Text input: Multi-line support, auto-expand, max-height
- Send button: Icon button, right-aligned

### Match Status Cards
**Different states with clear visual distinction**:
- Pending match: Standard card, "في الانتظار" badge
- Mutual interest: Enhanced card with success indicators
- Frozen match: Muted treatment, lock icon, "مجمد" label
- Payment required: CTA-focused card with prominent unlock button

### Payment Modal
**Centered modal overlay**:
- max-w-md, rounded-xl, p-8
- Clear pricing display: Large text-4xl for amount
- Feature list: Checkmarks with text-sm descriptions
- Stripe Elements integration: Styled to match design system
- Submit button: w-full, h-12, prominent
- Security badges: Small icons with "آمن ومشفر" text

---

## Interaction Patterns

### Cards
- Base: rounded-xl, shadow-sm, p-6
- Hover: shadow-lg, subtle scale (scale-[1.02])
- Active matches: Border treatment for emphasis
- Clickable areas: cursor-pointer, entire card interactive

### Buttons
**Primary Actions**:
- Large touch targets: min-h-12
- Rounded: rounded-lg
- Full width on mobile for major CTAs
- Icon + text for clarity

**Secondary Actions**:
- Outlined style with border-2
- Same sizing as primary

**Icon Buttons**:
- Square: w-10 h-10
- Centered icon
- Rounded: rounded-lg

### Icons
**Library**: Heroicons (outline for UI, solid for emphasis)
- Consistent sizing: w-5 h-5 for inline, w-6 h-6 for standalone
- RTL-aware: Flip arrows and directional icons
- Key icons: heart (matches), chat (messages), lock (locked content), check (verified), star (compatibility)

### Loading States
- Skeleton screens for content loading
- Spinner for actions: Centered, w-8 h-8
- Progress bars: Rounded-full, h-2
- Shimmer effect for card placeholders

### Modals & Overlays
- Full-screen on mobile
- Centered cards on desktop: max-w-2xl
- Backdrop: Semi-transparent overlay
- Close button: Top-left (RTL), rounded-full, w-10 h-10
- Padding: p-6 to p-8

---

## Key Screens Layout

### Dashboard (Post-Login)
- Top: Welcome header with user stats (matches found, profile completion)
- Main area: Tab navigation (New Matches, Active Conversations, Frozen)
- Grid of match cards below tabs
- Sidebar: AI matchmaker quick access, filter controls
- Mobile: Stacked layout, bottom tab navigation

### Profile Page
- Header: Cover area with edit button
- Profile summary card: Key stats, verification status
- Tabbed sections: About, Preferences, Settings
- Edit mode: Inline editing with save/cancel

### Settings
- List-based layout with grouped sections
- Toggle switches for preferences
- Navigation to sub-pages (Privacy, Notifications, Payment History)

---

## Images

**Hero Section Image**:
- Abstract geometric patterns with Islamic art inspiration
- Soft gradients creating sense of connection and warmth
- No photographs of people to maintain cultural appropriateness
- Placement: Left side of split screen (40% width) on desktop
- Mobile: Background pattern with content overlay

**Placeholder Images**:
- Profile placeholders: Gender-appropriate silhouettes
- Empty state illustrations: Custom Arabic-friendly graphics
- Success/completion: Celebratory but modest imagery

---

## Accessibility & Cultural Considerations

- High contrast ratios for text readability
- Keyboard navigation support with visible focus states
- Screen reader support with proper ARIA labels in Arabic
- Gender-appropriate imagery and language
- Privacy-first design: No public profiles, mutual consent required
- Clear data handling messaging: "لن نشارك معلوماتك"

---

## Animation Guidelines

**Minimal, purposeful animations only**:
- Page transitions: Subtle fade (200ms)
- Card hover: Transform scale-[1.02], 150ms ease
- Modal entry: Fade + slight slide, 200ms
- Loading spinners: Smooth rotation
- NO: Elaborate scroll animations, parallax, or distracting effects

---

This design creates a trustworthy, professional matchmaking experience that respects cultural values while providing modern, intuitive functionality. The Arabic-first approach with RTL layouts ensures a natural, comfortable experience for users throughout their journey from registration to finding their match.