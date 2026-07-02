# 🎓 Sharpvisions — Multi-School ERP

## Database setup (Neon / PostgreSQL)

This app runs on PostgreSQL. The easiest free host is **Neon**.

1. Create a project at https://neon.tech and copy the **pooled** connection
   string (its host contains `-pooler`).
2. Locally, create `.env.local` from `.env.example` and set:
   - `DATABASE_URL` = your Neon pooled string
   - `JWT_SECRET`   = any long random string (`openssl rand -base64 32`)
3. Create the tables and load demo data:
   ```bash
   npm install
   npm run db:push   # creates all tables
   npm run seed      # loads demo schools, users, students, fees, exam
   ```
4. Run it: `npm run dev`

### Deploying to Vercel
Add `DATABASE_URL` and `JWT_SECRET` (and optionally the Razorpay/Google keys)
in **Project → Settings → Environment Variables**, then redeploy. Run
`npm run db:push` and `npm run seed` once against the Neon URL (locally, with
`.env.local` pointing at Neon) to initialise the database.

### Demo logins (after seeding)
| Role | Email | Password |
|------|-------|----------|
| Super Admin | super@sharpvisions.in | super1234 |
| School Admin | admin@greenwood.test | admin1234 |
| Teacher | teacher@greenwood.test | teacher1234 |
| Student | student@greenwood.test | student1234 |
| Parent | parent@greenwood.test | parent1234 |


A multi-tenant school management platform built on a **feature-entitlement engine**.
Super Admin sells membership plans → each plan defines which modules a school gets →
the School Admin decides which of those modules each role (Teacher / Student / Parent)
can use. Change a plan's modules and **every school on that plan updates instantly**.

Built with **Next.js 14 (App Router) + MongoDB/Mongoose + Tailwind**. Deploys to
`sharpvisions.in` on Vercel (or a Hostinger VPS).

---

## How the entitlement model works

```
Super Admin            School Admin                 End user (teacher/student/parent)
────────────           ────────────                 ──────────────────────────────────
defines PLANS    →     buys a PLAN for the school →  sees: PLAN modules
toggles modules        toggles which of the                 ∩ admin-allowed-for-role
per plan               plan's modules each                  ∩ modules valid for that role
                       role may use
```

- **Only schools buy memberships.** Teachers/students/parents never purchase anything.
- Effective features are **computed live** from the plan — nothing is copied — so editing
  a plan cascades to all schools on it immediately.
- The sidebar **and** every page are gated by the same `effectiveFeatures()` function
  (`lib/features.js`). Disabled modules can't even be reached by deep-link.

## Roles & what they see

| Role | Highlights |
|------|------------|
| 👑 **Super Admin** | Schools, Memberships (plan editor), Users, Revenue, System, platform announcements |
| 🏫 **School Admin** | All plan modules + Teachers, Staff, **Role Access** (per-role toggles), **Membership** (buy/upgrade) |
| 👩‍🏫 **Teacher** | My Students, Attendance, Marks Entry, Study Material, Assignments, Messages, Timetable |
| 🎒 **Student** | Self-scoped dashboard, Results + report card, Fees, Material, Assignments, Timetable, Messages |
| 👨‍👩‍👧 **Parent** | Child's progress, Results, Fee payment, Messages |

## Modules

Real CRUD: students, attendance, **exams → marks → results → printable report card**,
fees (admin collect / student-parent pay), teachers, messaging, announcements, plans,
role permissions, memberships, schools.

Generic resource engine (real persistence + gating): library, transport, hostel,
timetable, study materials, assignments, staff.

---

## Run locally

```bash
npm install
cp .env.example .env.local        # then fill in the values
npm run seed                      # creates demo plans, schools, users, exam, etc.
npm run dev                       # http://localhost:3000
```

`.env.local`:
```
DATABASE_URL=postgresql://USER:PASSWORD@ep-xxxx-pooler.REGION.aws.neon.tech/DBNAME?sslmode=require
JWT_SECRET=any-long-random-string
```
Then create the tables and demo data:
```
npm run db:push
npm run seed
```

### Demo logins (created by the seed)

| Role | Email | Password |
|------|-------|----------|
| 👑 Super Admin | super@sharpvisions.in | super1234 |
| 🏫 School Admin | admin@greenwood.test | admin1234 |
| 👩‍🏫 Teacher | teacher@greenwood.test | teacher1234 |
| 🎒 Student | student@greenwood.test | student1234 |
| 👨‍👩‍👧 Parent | parent@greenwood.test | parent1234 |

Greenwood High is on the **Premium** plan (all modules). Try logging in as the School
Admin → **Role Access** and turning a module off for students, then log in as the student
to see it disappear. Or log in as Super Admin → **Memberships**, remove a module from
Premium, and watch it vanish for Greenwood everywhere.

---

## Deploy

**Vercel:** push to GitHub → import → set `DATABASE_URL` (your Neon **pooled**
string) and `JWT_SECRET` → deploy → add the domain `sharpvisions.in`. Run
`npm run db:push` and `npm run seed` once locally with `.env.local` pointing at
the Neon URL to initialise the database and demo logins.

**Hostinger VPS:** `npm run build` → run with `pm2 start npm --name sharpvisions -- start`
→ nginx reverse proxy to port 3000 → `certbot` for HTTPS. Use Atlas or a local `mongod`.

## Tech

Next.js 14 · React 18 · MongoDB/Mongoose 8 · Tailwind 3 · JWT (httpOnly cookie) · Recharts.
JavaScript (no TypeScript). Auth cookie: `sv_token`.

— Built by Nexify Street

---

## Academic structure (classes → subjects → teacher → timetable → attendance)

The school's academic spine is now fully structured:

1. **Subjects** — School Admin defines the subjects taught (Maths, Science…).
2. **Classes** — create a class (e.g. Grade 10 / Section A → "10-A"), set a **class teacher**,
   and on each class map every **subject to a specific teacher**.
3. **Students** are enrolled into a class (the Add Student form picks from real classes;
   the Students list filters by class).
4. **Timetable** — School Admin builds the weekly grid per class; each cell only offers the
   subject-teacher pairs actually assigned to that class. Teachers see their own combined
   schedule; students see their class schedule. Filter by day.
5. **Attendance** — a teacher only sees the **classes they are assigned to teach** (enforced
   on the server, not just the UI). They pick a class + date (+ optional subject), get the
   real enrolled roster, mark present/absent, and save. Re-opening a saved date reloads the
   marks. Admins can mark any class. A teacher's "classes today" shortcut is derived from the
   timetable. Each student's attendance % recomputes automatically.

Filters are applied wherever they help: classes in students/attendance/timetable, teacher in
the timetable, subject within a class, and day in the timetable.

---

## This release — premium UI + the requested feature set

**Design.** All emojis are gone. The app uses a hand-built SVG icon set, a dark
gold-accented sidebar, Fraunces display type, and a warm ivory canvas. Cards,
pills (status dots), buttons and inputs share one refined token system.

**Authentication & onboarding**
- Email + password sign-in, plus **Continue with Google** (works once you set
  `GOOGLE_CLIENT_ID` / `NEXT_PUBLIC_GOOGLE_CLIENT_ID`; otherwise it explains it's not configured).
- Public **/signup** — a new school self-registers on a 14-day trial and lands in its dashboard.

**Super admin**
- Creating a school **auto-generates its admin login** and shows the credentials once.
- **Users page** has search + role + school filters.
- Memberships are sold to schools via **Razorpay**: real Checkout when keys are present,
  a safe **demo activation** when they aren't (no fake charges).

**School admin**
- Adding a student **auto-creates a student login**; the credentials show immediately and
  every student row has a **Login** action to change the username or reset the password.
- **Teachers** are created with the **subjects/classes they teach** in the same step
  (these assignments drive attendance, timetable and marks).
- **Exams**: pick a class and only that class's subjects appear to choose from.

**Teacher**
- Attendance lists **only the classes they're assigned to** (enforced server-side); a
  "classes today" shortcut comes from the timetable.
- **Marks entry shows only their own subjects** for the exam's class; the server drops any
  others and merges scores so co-teachers don't overwrite each other.
- The timetable read-view shows their own lectures.

**Student / Parent**
- **Fees**: pay any amount up to the balance (partial supported). Every payment produces a
  **printable school receipt** — school name, student, standard, term, amount paid and
  **remaining balance** — downloadable via the browser's print/save-as-PDF.
- **Attendance**: students and parents see an attendance summary and recent day-by-day history.
- Exam results with a downloadable report card.

### Payments / Google — going live
Add the keys in `.env.local` (see `.env.example`). Razorpay: set `RAZORPAY_KEY_ID`,
`RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`. The Buy flow then opens real Checkout
and the server verifies the payment signature before activating the plan.

---

## Landing page & motion

The public site (`/`) is a fully animated marketing page: an animated gradient hero
with a floating live-dashboard mock and growing chart bars, count-up statistics,
scroll-reveal sections, a five-role showcase, an animated pricing teaser, and a
glowing call-to-action. Inside the app, every route gets a subtle entrance animation,
stat cards lift on hover, and buttons have press feedback. All motion is pure CSS +
tiny IntersectionObserver helpers (no animation library), and it fully respects
`prefers-reduced-motion` for accessibility.
#   s h a r p v i s i o n  
 #   s h a r p v i s i o n 1  
 #   s h a r p v i s i o n 1  
 #   s h a r p v i s i o n 1  
 #   s h a r p v i s i o n 1  
 