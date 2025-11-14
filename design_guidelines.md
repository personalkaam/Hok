# Brain Games Party App - Design Guidelines

## Design Approach
**Reference-Based Approach** drawing from gaming applications that balance playfulness with clarity:
- **Kahoot**: Vibrant energy and competitive multiplayer elements
- **Duolingo**: Gamification patterns and progress tracking
- **Peak/Lumosity**: Clean game interfaces with clear visual feedback

**Core Principle**: Create an energetic party atmosphere that maintains clarity during gameplay - excitement without chaos.

## Typography System
**Font Families** (Google Fonts):
- Primary: "Poppins" (headings, game titles, scores) - Bold 700, SemiBold 600
- Secondary: "Inter" (UI elements, instructions, body text) - Regular 400, Medium 500

**Hierarchy**:
- Game Titles: text-5xl to text-6xl, font-bold, tracking-tight
- Scores/Numbers: text-4xl to text-7xl, font-bold (large, celebratory)
- Instructions: text-lg, font-medium, leading-relaxed
- Buttons/CTAs: text-base to text-lg, font-semibold, uppercase tracking-wide
- Body/Rules: text-base, leading-relaxed

## Layout & Spacing System
**Tailwind Units**: Use 4, 6, 8, 12, 16, 20 for consistency
- Component padding: p-6 to p-8
- Section spacing: py-12 to py-20
- Card gaps: gap-6 to gap-8
- Button padding: px-8 py-4

**Grid Systems**:
- Memory cards: grid-cols-4 (mobile: grid-cols-2)
- Leaderboard: Single column with max-w-2xl
- Game selection: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Stats dashboard: grid-cols-2 lg:grid-cols-4

## Component Library

### Navigation
**Top Bar**: Fixed header with logo, daily streak counter, user score, and profile avatar. Include a hamburger menu for mobile. Height: h-16 to h-20.

### Game Cards (Selection Screen)
Large, interactive cards with:
- Icon representation (Heroicons for consistency)
- Game name and brief description
- Difficulty indicator (dots or stars)
- "Play Now" CTA
- Hover state: subtle lift effect (transform translate-y-1)

### Game Interface Layouts

**Memory Match Game**:
- Centered grid (max-w-4xl) with card flip animations
- Top bar: Timer, moves counter, hint button (right-aligned)
- Cards: Rounded-2xl with generous padding, aspect-square
- Match feedback: Pulsing glow animation

**Pattern Recognition**:
- Sequence display area (centered, max-w-3xl)
- Input recreation zone below
- Progress bar showing sequence position
- Clear "Submit" and "Hint" CTAs

**Number Sequence**:
- Large number display (text-8xl) center stage
- Input field with number pad below
- Time progress indicator as circular ring
- Strike indicators (3 chances visualization)

### Feedback & Animations
**Success States**:
- Confetti particle burst (canvas-confetti library)
- Score counter with counting animation (number ticks up)
- Celebratory modal with stats and share button

**Error States**:
- Gentle shake animation (animate-shake)
- Visual feedback without punishment (encouraging tone)

**Loading States**:
- Pulsing skeleton loaders for cards
- Animated dots for "Generating puzzle..."

### Hint System
**Progressive Reveal Button**:
- Positioned top-right in game area
- Icon: lightbulb (Heroicons)
- Counter showing remaining hints (e.g., "2 hints left")
- Modal overlay with semi-transparent backdrop when activated
- Hint content: Highlighted portion of solution or strategic tip
- Cost indicator: "-10 points" visible before activation

### Multiplayer Elements
**Turn Indicator**: 
Large banner showing active player with avatar and name, slide transition between turns

**Leaderboard**:
- Player cards with rank number, avatar, name, score
- Current player highlighted with subtle glow
- Top 3 with podium-style elevation differences
- Live score updates with smooth transitions

### Modals & Overlays
**Game Complete Modal**:
- Frosted glass effect (backdrop-blur-lg)
- Large score display
- Performance metrics (time, accuracy, streak)
- Social share buttons
- "Play Again" and "Next Challenge" CTAs

**Daily Challenge Banner**:
- Prominent card on dashboard (max-w-2xl)
- Countdown timer until next challenge
- Preview of today's challenge type
- Completion badge when finished

## Icons
**Library**: Heroicons (via CDN)
- Brain icon for memory games
- Lightning bolt for quick challenges
- Trophy for achievements
- Users for multiplayer
- Light bulb for hints
- Chart bar for stats

## Accessibility
- All interactive game elements minimum 44px touch target
- Clear focus states with visible outlines (ring-4)
- ARIA labels for icon-only buttons
- Sufficient contrast ratios for game elements
- Keyboard navigation for all interactions
- Screen reader announcements for score changes and game state

## Images
**Hero Section Image**: Vibrant group of friends gathered around a tablet/phone, laughing and engaged. Should convey party atmosphere and social gaming. Place as background with overlay gradient for text readability.

**Game Type Illustrations**: Simple, colorful icons representing each game type - abstract brain patterns, numbered sequences, matching cards. These appear on selection cards.

**Achievement Badges**: Trophy and medal graphics for milestones. Small, celebratory icons throughout the UI.

This design creates an energetic, party-ready experience that maintains focus and clarity during gameplay while celebrating successes with flair.