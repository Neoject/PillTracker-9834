# MedTrack — Design System

## Inspiration
Dark editorial/scientific aesthetic. Bold serif headlines, dark background with card grid layout,
clean white cards, minimal teal/purple accents, professional feel inspired by medical/health dashboard.

## Color Palette
```
--bg-primary:    #0a0a0f      /* near-black background */
--bg-surface:    #111118      /* slightly lighter surface */
--bg-card:       #16161f      /* card backgrounds */
--bg-elevated:   #1e1e2a      /* elevated/hover states */
--border:        #2a2a3a      /* subtle borders */
--text-primary:  #f0f0f5      /* main text */
--text-secondary:#9090a8      /* muted text */
--accent-teal:   #14b8a6      /* primary accent (teal) */
--accent-purple: #8b5cf6      /* secondary accent (purple) */
--accent-teal-muted: #0d9488  /* teal hover */
--success:       #22c55e
--warning:       #f59e0b
--danger:        #ef4444
```

## Typography
- **Display/Headlines:** Playfair Display (serif, bold, dramatic)
- **Body/UI:** Poppins (clean, modern, readable)
- Scale: 12px / 14px / 16px / 18px / 24px / 32px / 48px / 64px
- Headlines are heavy (700-800), body is regular (400) or medium (500)

## Spacing
8px base unit. 8 / 16 / 24 / 32 / 48 / 64px

## Components

### Cards
- Background: `--bg-card`
- Border: 1px solid `--border`
- Border-radius: 12px
- Padding: 24px
- Hover: background shifts to `--bg-elevated`, subtle border glow in teal

### Buttons
- Primary: teal background, white text, slight glow on hover
- Secondary: transparent with teal border
- Danger: red tinted
- All: 8px radius, 500 weight, Poppins

### Badges/Pills
- Small rounded pills for medication status (taken / missed / upcoming)
- Colors: success green (taken), red (missed), teal (upcoming)

### Navigation
- Left sidebar on desktop, dark bg, teal active indicator
- Logo with serif "MedTrack" branding

## Layout
- Sidebar (240px) + main content area
- Main content: max-width 1200px, padded 32px
- Cards in responsive grid (1 col mobile, 2 col tablet, 3 col desktop)
- Dark hero strip at top of dashboard

## Motion
- Page load: staggered fade-in reveals
- Card hover: subtle translateY(-2px) + shadow
- Button interactions: scale(0.98) on press

## UX Patterns
- Always show loading skeletons (dark shimmer)
- Empty states: illustrated with teal icon + helpful message
- Toasts for success/error (bottom-right, dark with colored border)
- Modals: centered, dark overlay, card-style panel
