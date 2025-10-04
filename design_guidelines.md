# Design Guidelines: Event Management Platform

## Design Approach
**Hybrid Professional System** - Combining enterprise-grade usability patterns with the client's specified bold color palette. Drawing inspiration from **Linear** (clean interfaces, strong typography) and **Stripe** (form design, status indicators) while maintaining the distinctive red-black-white brand identity.

### Key Design Principles
- **Age-Appropriate Clarity**: Large touch targets (min 44px), readable typography (16px+ body text), high contrast
- **Role-Based Visual Hierarchy**: Clear differentiation between admin, user, and volunteer interfaces
- **Process Transparency**: Multi-step flows with clear progress indicators
- **Trust & Professionalism**: Clean layouts that inspire confidence in event management

## Core Design Elements

### A. Color Palette

**Dark Mode Primary**
- Primary Red: 0 85% 60% (CTAs, active states, accents)
- Background Black: 0 0% 8% (main background)
- Surface Dark: 0 0% 12% (cards, elevated surfaces)
- White Text: 0 0% 98% (primary text)
- Gray-400: 0 0% 60% (secondary text)

**Light Mode Primary**
- Primary Red: 0 75% 50% (CTAs, active states)
- Background White: 0 0% 100%
- Surface Light: 0 0% 96% (cards)
- Black Text: 0 0% 10%
- Gray-600: 0 0% 45% (secondary text)

**Accent Colors (Use Sparingly)**
- Dark Blue: 200 70% 45% (information badges, links)
- Green: 142 70% 45% (success states, confirmations)
- Yellow: 45 95% 55% (warnings, pending states)

**Role Color Coding** (for badges/indicators only)
- Admin/Super Admin: Red tones
- VIP roles: Dark Blue accent
- Standard roles: Neutral gray
- Volunteer: Green accent

### B. Typography

**Font Families**
- Primary: 'Inter' (Google Fonts) - UI, forms, body text
- Headings: 'Inter' with tighter letter-spacing (-0.02em)

**Type Scale**
- H1: text-4xl font-bold (36px) - Page titles
- H2: text-2xl font-semibold (24px) - Section headers
- H3: text-xl font-semibold (20px) - Card headers
- Body: text-base (16px) - Default text
- Small: text-sm (14px) - Secondary info, captions
- Buttons: text-sm font-medium (14px, 500 weight)

### C. Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, 8, 12, 16** (e.g., p-4, gap-6, mb-8)

**Container Widths**
- Admin Dashboard: max-w-7xl (full workspace)
- Forms/Onboarding: max-w-2xl (focused content)
- User Dashboard: max-w-6xl

**Grid Systems**
- Admin tables: Single column, full-width with horizontal scroll
- Role cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Dashboard widgets: grid-cols-1 lg:grid-cols-2 with gap-6

### D. Component Library

**Navigation**
- Top bar: Fixed, h-16, with logo left, user menu right, backdrop-blur
- Admin sidebar: w-64, collapsible to icons on mobile
- User navigation: Horizontal tabs for dashboard sections

**Forms & Inputs**
- Large input fields: h-12 with rounded-lg borders
- Clear labels above fields (text-sm font-medium mb-2)
- Validation messages: text-sm below field with appropriate color
- Multi-step progress: Numbered circles with connecting lines
- File upload: Drag-drop zone with dashed border, min-h-32

**Cards & Surfaces**
- Standard card: rounded-xl, p-6, shadow-sm with border
- Elevated cards: shadow-md for important items (tickets, payment)
- Status cards: Left border-l-4 with status color

**Buttons**
- Primary: Red background, white text, h-11, px-6, rounded-lg
- Secondary: White/transparent with red border, hover:bg-red-50
- Ghost: Text only for tertiary actions
- Icon buttons: p-2, rounded-md for utility actions

**Data Display**
- Tables: Striped rows with hover states, sticky header
- Badges: px-3 py-1 rounded-full with role colors
- QR codes: Centered in white container, shadow-lg, max-w-xs
- Status indicators: Colored dot + text label

**Modals & Overlays**
- Confirmation dialogs: max-w-md, centered, with action buttons right-aligned
- Full-screen modals: For QR scanner (volunteer view)
- Toast notifications: top-right, auto-dismiss, appropriate status color

### E. Page-Specific Patterns

**Landing/Registration Page**
- Hero: gradient overlay on dark background, h-screen with centered content
- Registration form: White card elevated on dark background
- Role selection: Large cards with icons, hover:scale-105 transition

**Admin Dashboard**
- KPI cards: 4-column grid showing key metrics with icons
- Action bar: Sticky top with filters and "Create Event" CTA
- Participant table: Full-width with search, filters, status indicators
- Event settings: Tabbed interface for different configuration areas

**User Dashboard**
- Ticket display: Centered large QR code in elevated card
- Event info: Timeline view with date indicators
- Profile editor: Two-column layout (form left, preview right)

**Onboarding Flow**
- Step indicator: Horizontal progress bar with numbered steps
- Forms: Single column, max-w-2xl, generous vertical spacing (space-y-6)
- Navigation: "Back" and "Next/Submit" buttons at bottom
- Confirmation screens: Centered content with success icon

**Volunteer Scanner Interface**
- Camera viewfinder: Full-screen with scan frame overlay
- Participant list: Searchable, scrollable with quick filters
- Validation result: Full-screen green/red feedback with participant info

### F. Responsive Behavior

**Breakpoints**
- Mobile (<768px): Stack all columns, full-width cards, hamburger menu
- Tablet (768-1024px): 2-column grids, collapsed sidebar
- Desktop (>1024px): Full layouts with sidebar navigation

**Mobile Optimizations**
- Bottom navigation for main actions on user views
- Swipe gestures for onboarding progression
- Larger tap targets (min 48px height)
- Simplified admin tables with horizontal scroll

### G. Images

**Event Header Image**: Full-width hero image (1920x600px) on user dashboard - professional event photography with dark gradient overlay for text readability

**Role Icons**: Custom SVG icons for each role type in navigation/badges (use placeholders: <!-- ICON: [role name] -->)

**Empty States**: Illustration placeholders for "No events", "No participants" states

**Logo**: Client logo in header (max-h-8), white version for dark backgrounds

No large decorative images needed - focus on functional clarity with accent imagery only where it aids comprehension.