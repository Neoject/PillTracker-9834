# MedTrack Task

## Status
- [x] app_init
- [x] design.md
- [x] Better Auth install
- [x] auth.ts
- [x] auth-schema generated
- [x] schema.ts (medications, schedules, intake_logs)
- [x] db:push
- [x] middleware/auth.ts
- [x] routes/medications.ts
- [x] routes/schedules.ts
- [x] routes/intake-logs.ts
- [x] api/index.ts updated
- [ ] Frontend: lib/auth.ts, lib/api.ts
- [ ] Frontend: Install fonts (Playfair Display + Poppins)
- [ ] Frontend: styles.css (dark theme CSS vars)
- [ ] Frontend: Pages (dashboard, medications, history, login, register)
- [ ] Frontend: Components (layout, sidebar, navbar)
- [ ] Frontend: Service Worker for push notifications
- [ ] bun run build check
- [ ] deliver

## Pages
- /sign-in
- /sign-up
- / (dashboard - today's schedule)
- /medications (list + add)
- /history (history + missed)

## Notes
- Auth: email/password via BetterAuth
- Push notifications: Web Notifications API + setTimeout scheduler
- Colors: teal #14b8a6, purple #8b5cf6, dark bg #0a0a0f
- Fonts: Playfair Display + Poppins (Google Fonts)
