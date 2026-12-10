# FORGE HOUSE — Gym Management System (Frontend)

A multi-page gym management web application built with **React, Vite, Tailwind CSS v4, React Router, Motion, Recharts, and `vite-plugin-pwa`**, modeled directly on the **`gym_management_system`** MySQL Workbench schema.

## Key Features
- **Interactive Home Hub**: Looping background gym reel (`/videos/forge-hero.mp4`), chalk-particle canvas, **Live Floor Telemetry Console**, **Training Mode Intensity Simulator**, and **Your Training Path** visualizer (`Goal → Plan → Trainer → Schedule`).
- **11+ Dedicated Pages**:
  - `/` — Home Club Hub & Live Floor Telemetry
  - `/programs` — Workout & Diet Plans (`workout_plans`, `dietplans`), BMI/Calorie Calculator & Olympic Barbell Plate Loader
  - `/trainers` & `/trainers/:trainerId` — Searchable Coach Roster & Individual Dossiers
  - `/membership` — Discounted Pricing Tiers & Side-by-Side Comparison (up to 3 plans)
  - `/schedule` — Weekly Trainer Shifts & Floor Area Timetable (`trainer_schedule`)
  - `/events` & `/events/:eventId` — Club Events, Live Seats Counter, Registration & `.ICS` Calendar Export
  - `/facilities` — 6-Zone Photo Gallery with Lightbox & Live Equipment Readiness (`equipment`)
  - `/join` — 3-Step Validated Enrollment Form with Auto-Saved Draft Recovery
  - `/find-my-path` — 4-Step Diagnostic Quiz matching Plan, Coach, Workout & Diet
  - `/payments` — Dedicated Payment & Plan Renewal Checkout with Downloadable Receipts & Login-Gated Ledger
  - `/member` — Demo Member Login & Portal (Expiry Alerts, Floor Check-In, 14-Day Streak Calendar, Workout Checklist, Diet/Protein Tracker, PR Logbook, QR Pass & Downloadable Receipts)
  - `/admin` — Role-Based Staff Login (Gym Trainers, Reception Staff, Dietitians, Club Admin) & Operations Console (Add/Edit/Delete/Search across Members, Payments, Attendance, Activities, Assignments, Diet Plans & Equipment; Revenue & Peak-Hour Charts; Equipment Service Reminders; CSV Export; Reset Demo Data)
- **Local Persistence & Offline PWA**: Relational sample data cached safely via `useCachedData` (`localStorage` with memory fallback) and `vite-plugin-pwa` asset caching.

## MySQL Schema Alignment (`gym_management_system`)
Tables modeled in `src/data/gymData.js`:
`members`, `trainers`, `membership_plan`, `equipment`, `member_membership`, `workout_plans`, `dietplans`, `members_diets`, `trainer_schedule`, `events`, `Payment`, `Attendance`, `member_workouts`, `activities`.

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```
