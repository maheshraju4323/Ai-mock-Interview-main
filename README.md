# AI Mock Interview

An AI-powered mock interview platform for engineering students and job seekers. Create branch-specific interviews, answer AI-generated questions by voice or text, and get instant feedback, ratings, and performance reports.

**Repository:** [https://github.com/maheshraju4323/Ai-mock-Interview-main](https://github.com/maheshraju4323/Ai-mock-Interview-main)

---

## Overview

AI Mock Interview is a full-stack Next.js application that simulates a real interview experience. Users choose an engineering branch, an interview type, and their target role. Google Gemini then generates a tailored set of interview questions with reference answers. Answers are recorded in the browser, transcribed with AI, evaluated, and stored so the user can review detailed feedback and track progress over time.

The platform also includes a question bank, HR question bank, gamified practice, and a weekly leaderboard.

## Features

### AI mock interviews

- AI-generated interview questions with model answers (5 questions per session).
- Branch-aware question generation for CSE, ECE, and Mechanical Engineering.
- Suggested job roles based on the selected branch, with support for a custom role.
- Four interview types: Technical, HR, Behavioral, and Coding.
- Three question difficulty levels: Beginner, Intermediate, and Advanced.
- Job description / tech stack and years of experience (0–50) are used to tailor questions.
- Voice answers with AI transcription, plus optional webcam preview during practice.
- Per-answer AI feedback and a rating out of 10.
- Overall interview score with a question-by-question breakdown.
- Interview history and dashboard statistics.
- Performance reports with average rating, rating distribution, daily activity, interview streak, and recent interviews.
- Rate limiting on interview creation (5 new interviews per minute per user).

### Practice and learning

- Question bank filtered by course, topic, and difficulty, with correct answers and explanations.
- HR question bank with suggested answers and tips.
- Gamified learning area with courses, units, lessons, and challenges.
- Points, hearts, daily streaks, weekly competition, leaderboard, awards, and competition history.

### Platform

- Clerk authentication with protected dashboard routes.
- Account menu for profile management and logout from the landing page, dashboard sidebar, and mobile menu.
- Responsive landing page with hero, features, how-it-works, interview types, stats, contact, and footer sections.
- Light and dark theme support.
- Pricing page with monthly and yearly plans:
  - **₹149 / month**
  - **₹1,499 / year**
- Current checkout buttons use Stripe test-mode payment links.

## Supported Engineering Branches

| Branch | Full Name | Focus Areas |
| --- | --- | --- |
| CSE | Computer Science Engineering | Programming, Data Structures, Algorithms, DBMS, Operating Systems, Computer Networks |
| ECE | Electronics and Communication Engineering | Digital Electronics, Analog Electronics, Communication Systems, Microprocessors, Embedded Systems, Signals and Systems |
| Mechanical | Mechanical Engineering | Thermodynamics, Manufacturing, Machine Design, Fluid Mechanics, Strength of Materials |

## Interview Types

| Type | Description |
| --- | --- |
| Technical | Role-specific technical and subject questions based on the selected branch and job description. |
| HR | Background, skills, communication, culture fit, and general professional competencies. |
| Behavioral | STAR-style questions about past experiences, problem solving, leadership, teamwork, and adaptability. |
| Coding | Programming problems, algorithms, data structures, debugging, and optimization questions with model solutions. |

## Question Difficulty Levels

| Level | What the AI generates |
| --- | --- |
| Beginner | Basic concepts, fundamental knowledge, and simple questions suitable for freshers and beginners. |
| Intermediate | Moderate questions requiring practical knowledge, applied understanding, and problem-solving scenarios. |
| Advanced | Challenging questions requiring in-depth knowledge, advanced concepts, complex problem-solving, and real-world scenarios. |

The selected difficulty is stored with the interview, passed to the AI question-generation prompt, and shown in interview history, the interview session, the feedback report, and performance reports.

## Complete Interview Workflow

1. **Sign in** with Clerk from the landing page or dashboard.
2. Open the **Dashboard** and click **Add New Interview**.
3. **Select a branch** — CSE, ECE, or Mechanical.
4. **Select an interview type** — Technical, HR, Behavioral, or Coding.
5. **Enter interview details** — choose the question difficulty level (Beginner, Intermediate, or Advanced), then enter the job role (suggested roles are shown per branch, or type your own), job description / tech stack, and years of experience.
6. **Generate the interview** — the app validates the request, generates five questions and reference answers with Gemini, saves the interview, and redirects to the interview page.
7. **Start the interview** and answer each question. Answers can be typed or recorded with the microphone and transcribed automatically; the webcam preview is optional.
8. **Receive per-answer feedback** — each submitted answer is evaluated and rated out of 10.
9. **View the feedback report** — overall score, question breakdown, your answers, model answers, and AI feedback.
10. **Track progress** — the dashboard shows interview history and stats, while the performance page shows ratings, activity, streak, and recent interviews.

## Technology Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 14 (App Router) |
| UI | React 18, Tailwind CSS, Radix UI, shadcn-style components, lucide-react, Framer Motion |
| Authentication | Clerk (`@clerk/nextjs`) |
| AI | Google Gemini via `@google/generative-ai` |
| Database | Neon serverless PostgreSQL |
| ORM | Drizzle ORM + Drizzle Kit |
| Payments | Stripe payment links |
| Notifications | sonner |
| Tooling | JavaScript / TypeScript, ESLint, PostCSS, Tailwind |

## System Architecture

```text
Browser (React client components)
        │
        ▼
Next.js 14 App Router
├── Public landing page (/)
├── Protected dashboard (/dashboard)
│   ├── Interview creation and practice
│   ├── Feedback and performance reports
│   ├── Question bank and HR questions
│   └── Gamified courses and leaderboard
└── API route handlers (/api/*)
        ├── Clerk .............. authentication and route protection
        ├── Google Gemini ...... question generation and audio transcription
        ├── Neon PostgreSQL .... interviews, answers, question bank, progress
        └── Stripe ............. pricing / checkout links
```

### Route protection

`middleware.js` uses `clerkMiddleware` and protects `/dashboard/*`. Public routes include the landing page, sign-in, sign-up, privacy, terms, and the webhook endpoint.

### Data model

Key tables defined in `utils/schema.js`:

- `mockInterview` — interview sessions, including branch and interview type.
- `userAnswer` — submitted answers, model answers, AI feedback, and ratings.
- `questionBank` — course/topic/difficulty-based practice questions with explanations.
- `hrQuestions` — HR question bank with suggested answers and tips.
- `userProgress`, `dailyProgress` — points, hearts, streaks, and daily activity.
- `courses`, `units`, `lessons`, `challenges`, `challengeProgress` — gamified learning content.
- `weeklyCompetition`, `weeklyCompetitionHistory`, `pointsLog` — weekly leaderboard and points history.
- `Newsletter` — contact/newsletter submissions.

### Project structure

```text
app/
├── _components/              Landing page sections
├── (auth)/                   Clerk sign-in and sign-up routes
├── api/                      API route handlers
├── dashboard/                Protected application area
│   ├── _components/          Dashboard widgets and interview flow
│   ├── interview/[id]/       Interview, start, and feedback pages
│   ├── performance/          Performance reports
│   ├── question/             Question bank
│   ├── technical/, hr/       Practice sections
│   └── upgrade/              Pricing page
components/                   Shared UI components
utils/                        Database, schema, AI, rate limiting, points
scripts/                      Database checks and question-bank seed scripts
actions/                      Server actions
```

## Installation

### Prerequisites

- Node.js 18.17 or later
- npm
- A [Clerk](https://clerk.com) account
- A [Google AI Studio](https://aistudio.google.com) Gemini API key
- A [Neon](https://neon.tech) PostgreSQL database

### Steps

```bash
git clone https://github.com/maheshraju4323/Ai-mock-Interview-main.git
cd Ai-mock-Interview-main
npm install
```

Create the environment file described below, sync the database schema, then start the development server:

```bash
npm run db:push
npm run dev
```

Open **http://localhost:3001** in your browser. The development script is configured to use port 3001.

For a production build:

```bash
npm run build
npm run start
```

## Environment Variable Setup

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
GEMINI_API_KEY=your_gemini_api_key
DRIZZLE_DB_URL=your_neon_postgresql_connection_string
EMAILJS_SERVICE_ID=your_emailjs_service_id
EMAILJS_TEMPLATE_ID=your_emailjs_template_id
EMAILJS_PUBLIC_KEY=your_emailjs_public_key
EMAILJS_PRIVATE_KEY=your_emailjs_private_key
CONTACT_RECEIVER_EMAIL=dmaheshraju8@gmail.com
```

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk frontend key used by the app. |
| `CLERK_SECRET_KEY` | Clerk server key used by middleware and API routes. |
| `GEMINI_API_KEY` | Google Gemini key for question generation, feedback, and transcription. |
| `DRIZZLE_DB_URL` | Neon PostgreSQL connection string used by Drizzle ORM. |
| `EMAILJS_SERVICE_ID` | EmailJS service ID used by the contact form API route (server-only). |
| `EMAILJS_TEMPLATE_ID` | EmailJS template ID for contact form notifications (server-only). |
| `EMAILJS_PUBLIC_KEY` | EmailJS public key used by the server-side REST API call. |
| `EMAILJS_PRIVATE_KEY` | EmailJS private key (optional, sent as `accessToken` for server-side sends). |
| `CONTACT_RECEIVER_EMAIL` | Optional receiver override; defaults to `dmaheshraju8@gmail.com`. |

> `.env.local` is ignored by Git. Never commit environment files, API keys, passwords, or Clerk secrets. EmailJS variables are only read inside `app/api/newsletter/route.js` and are never exposed to the browser.

### Contact form email setup (EmailJS)

1. Create a free account at [emailjs.com](https://www.emailjs.com) and connect an email service (for example Gmail) in **Email Services**; copy its **Service ID** into `EMAILJS_SERVICE_ID`.
2. Create an email template in **Email Templates** with **To Email** set to `{{to_email}}` (or `dmaheshraju8@gmail.com`), **Reply To** set to `{{reply_to}}`, and body content using `{{name}}`, `{{email}}`, `{{subject}}`, and `{{message}}`. Copy its **Template ID** into `EMAILJS_TEMPLATE_ID`.
3. Copy the account **Public Key** into `EMAILJS_PUBLIC_KEY`, and the **Private Key** into `EMAILJS_PRIVATE_KEY` (needed if "Allow non-browser applications" / server-side sending is enabled in EmailJS).
4. Set `CONTACT_RECEIVER_EMAIL=dmaheshraju8@gmail.com` (or omit it to use this default) and restart the dev/production server.
5. Run `npm run db:push` once so the `newsletter` table includes the `newSubject` column.

### Database setup

Apply the Drizzle schema to the configured Neon database:

```bash
npm run db:push
```

Open Drizzle Studio to inspect data:

```bash
npm run db:studio
```

Optional question-bank seeding scripts are available in `scripts/` and can be run individually after configuring the database, for example:

```bash
node scripts/seed-java.js
```

## Usage

1. **Create an account** or sign in with Clerk.
2. **Create a mock interview** from the dashboard.
3. **Choose a branch** (CSE, ECE, or Mechanical).
4. **Choose an interview type** (Technical, HR, Behavioral, or Coding).
5. **Enter the target role, job description, and experience**, or pick a suggested role for the branch.
6. **Answer the AI-generated questions** by typing or recording your voice; enable the webcam if you want to practise on camera.
7. **Review your feedback** after completing the interview: overall score out of 10, per-question ratings, model answers, and improvement notes.
8. **Track your progress** on the performance page and revisit previous interviews from the dashboard.
9. **Practise further** with the question bank, HR questions, and gamified learning sections.
10. **Manage your account** from the Clerk user menu or log out from any navigation menu.

## Pricing

| Plan | Price |
| --- | --- |
| Monthly | ₹149 / month |
| Yearly | ₹1,499 / year |

Pricing is displayed on the `/dashboard/upgrade` page. The current checkout buttons use Stripe test-mode payment links.

## Contributing

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes with a clear message.
4. Open a pull request describing the change.

## License

This project is intended for educational and portfolio use. Add a license file if you plan to distribute it under specific terms.

---

**GitHub:** [maheshraju4323/Ai-mock-Interview-main](https://github.com/maheshraju4323/Ai-mock-Interview-main)
