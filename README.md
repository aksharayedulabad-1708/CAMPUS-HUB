# 🎓 CampusHub: AI-Powered Student Resource & Guidance Platform

[![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-1.5_Flash-8E75B2?logo=google&logoColor=white)](https://ai.google.dev/)
[![Test Suite](https://img.shields.io/badge/Tests-315%2F315%20Passed-brightgreen)](scripts/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**CampusHub** is an all-in-one academic operating system for universities. It unifies peer-verified academic resource sharing, AI-assisted curriculum guidance, automated semester study timetable planning, collegiate club event management, smart campus venue reservations with concurrency-protected conflict prevention, and an interactive 3D WebGL Campus Navigator for Anurag University.

---

## 📑 Table of Contents

- [Key Features](#-key-features)
  - [1. Academic Resource Library](#1-academic-resource-library)
  - [2. AI Academic Advisor & Document Q&A](#2-ai-academic-advisor--document-qa)
  - [3. Smart Campus Venue Booking](#3-smart-campus-venue-booking)
  - [4. AI Study Planner](#4-ai-study-planner)
  - [5. Collegiate Clubs & Events](#5-collegiate-clubs--events)
  - [6. Senior & Admin Moderation](#6-senior--admin-moderation)
  - [7. 3D Anurag University Campus Navigator](#7-3d-anurag-university-campus-navigator)
- [System Architecture](#-system-architecture)
- [Database Schema & Constraints](#-database-schema--constraints)
- [Security & Zero-Leak Architecture](#-security--zero-leak-architecture)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Setup](#environment-setup)
  - [Running the App](#running-the-app)
- [Automated Testing Suite](#-automated-testing-suite)
- [Production Deployment](#-production-deployment)
  - [Deploy to Vercel](#deploy-to-vercel)
  - [Deploy to Netlify](#deploy-to-netlify)
  - [Deploy via Docker](#deploy-via-docker)
- [Directory Structure](#-directory-structure)
- [License](#-license)

---

## 🌟 Key Features

### 1. Academic Resource Library
- **Peer-Shared Courseware**: Verified lecture notes, 5-year solved Previous Question Papers (PYQs), official semester timetables, and university curriculum syllabi.
- **Parametric Filtering**: Search and filter by academic branch (CSE, ECE, MECH, etc.), academic year (1st to 4th Year), semester (1 to 8), subject codes, and custom tags.
- **Interactive Multi-Mode PDF Viewer**: Embedded iframe viewer, distraction-free reader mode, responsive zoom levels, bookmarking, and local PDF downloads.
- **Engagement Metrics**: Dynamic upvote counters, five-star peer ratings, and view tracking.

### 2. AI Academic Advisor & Document Q&A
- **Google Gemini 1.5 Flash Grounding**: Connected securely via server-side proxy (`/api/ai/chat`) with timeout guards and zero client-side secret key exposure.
- **Autonomous Local Fallback**: Seamless fallback to the built-in *CampusHub Academic Grounding Engine* when offline or running without external API keys.
- **Smart Recommendations Sidebar**: Contextually discovers library resources matching conversation topics and the student's exact branch/year/semester.
- **Document Summarizer Tool**: One-click extraction of structured unit breakdowns, core mathematical formulas, exam traps, and preparation checklists directly on resource pages.
- **In-Doc Q&A**: Ask targeted technical questions against any uploaded PDF with instant AI answers citing syllabus units.
- **In-Chat Quick PDF Preview**: Click any cited resource card inside the chat to inspect documents immediately without losing conversation state.

### 3. Smart Campus Venue Booking
- **Venue Directory**: Classrooms, high-capacity seminar halls, AI/computing labs, executive conference rooms, and workshop suites.
- **Interval Overlap Conflict Engine**: Enforces the mathematical interval conflict rule on the server:
  $$\text{existing\_start} < \text{requested\_end} \quad\land\quad \text{existing\_end} > \text{requested\_start}$$
- **Concurrency & Double-Booking Protection**: In-memory locking queue and PostgreSQL GiST range exclusion constraints (`tsrange`) prevent simultaneous submissions from creating duplicate confirmations.
- **Student Portal**: Live availability check, booking requests with attendee counts and purpose, history dashboard, and cancellation of eligible bookings.
- **Reviewer Command Center**: Role-protected (`admin`, `faculty`) management interface to approve/reject requests with mandatory rejection feedback and venue activation toggles.

### 4. AI Study Planner
- **Automated Timetable Generation**: Generates comprehensive 4-week study plans distributed across selected subjects, daily study hours, and target exam deadlines.
- **Thematic Progression**: Automatically sequences phases: *Foundations & Theorems*, *Deep Dive & Problem Solving*, *Practical Case Studies*, and *Revision & PYQ Drills*.
- **Integrated Library Links**: Automatically attaches relevant syllabus notes and question papers to study days.
- **Persistent Progress**: Check off daily modules with state saved to browser storage.

### 5. Collegiate Clubs & Events
- **Campus Organizations**: Directory of campus technical chapters (ACM, GDSC, IEEE, Open Source Guild, AI Society).
- **Academic & Social Events**: RSVP management for 48-hour hackathons, coding sprints, exam weeks, and hardware bootcamps with real-time attendee counters.

### 6. Senior & Admin Moderation
- **Submission Workflow**: Student uploads enter a secure `pending` queue.
- **Peer Moderation**: 4th Year Seniors and College Admins review uploads, inspect file integrity, and approve or reject submissions with actionable feedback.

### 7. 3D Anurag University Campus Navigator
- **WebGL 3D Interactive Campus Canvas**: Built with Three.js (`three` + `OrbitControls`), rendering realistic conceptual 3D building models matching the campus aerial photo layout at 60 FPS.
- **Spatial Landmark Coverage (15 Locations)**: Mapped across all 15 blocks and facilities:
  * **A Block**: 4-story administrative & engineering quadrangle surrounding an open courtyard with red roof borders and grand entrance portico.
  * **B Block**: 3-story wing housing the 24/7 Campus Health Centre (Ground Floor) with emergency ambulance bay.
  * **C Block**: Oldest academic wing with CSE & IT departments and specialized IT library.
  * **D Block**: 300+ seat University Convention Centre and smart lecture halls.
  * **E Block**: 3-floor Central University Library (30,000 sq.ft., 550+ reading capacity, digital section) and multi-cuisine Food Court.
  * **F Block**: School of Pharmacy and Agricultural Sciences with chemistry research labs.
  * **G Block**: School of Business Management (MBA/BBA) & 1st-Year Freshman Academy.
  * **H Block**: High-rise academic tower (tallest tower on campus, 7 stories, panoramic rooftop).
  * **I Block**: Innovation & Incubation Complex with makerspaces and start-up pods.
  * **APJ Auditorium**: Dr. A.P.J. Abdul Kalam Memorial Auditorium with curved theatrical barrel roof.
  * **Main Gate**: Campus entry portal with stone pylons, security checkpoint, and turnstiles.
  * **Parking**: Paved asphalt vehicle parking with canopy shelter bays.
  * **Bus Parking**: University transit fleet staging terminal with passenger waiting shelters.
  * **Football Court**: Full-size green turf field with boundary markings and goalposts.
  * **Volleyball Court**: Outdoor clay/sand sports court with center net and boundary lines.
- **Dijkstra's Pathfinding Engine**: Calculates the optimal walking path along 28 verified pedestrian junctions and 32 walkway edges. Never cuts straight lines through buildings or lawns.
- **3D Walking Route Ribbon & Animated Flow**: Highlights active routes with a 3D glowing path ribbon, waypoint junction discs, emerald start beacon, ruby destination beacon, and animated pulse indicators.
- **Step-by-Step Guided Navigation Mode**: Flight controller that smoothly flies the 3D camera to track and frame each step waypoint along the journey.
- **Camera Perspectives**: Instant switches between 3D Overview Isometric, Bird's-Eye Top-Down, Ground-Level Pedestrian Eye-Level, and Focus on Selected Building.
- **View Mode Toggle**: Allows visitors to toggle between the 3D Realistic Three.js Canvas and the 2D Architectural Schematic Diagram.
- **Data-Driven Architecture & Calibration Disclaimer**: Isolated in `src/data/campus3DData.ts` and `src/data/campusMapData.ts` with explicit verification flags (`verified`, `approximate`, `pending_verification`).

---

## 🏗 System Architecture

```mermaid
flowchart TD
    subgraph Client["Frontend Client (React 19 + Vite)"]
        UI["Tailwind CSS + Lucide Icons UI"]
        RC["React Contexts (Auth, Resources, Venues)"]
        PDF["Interactive PDF Viewer & Studio"]
    end

    subgraph Middleware["Server Proxy Layer (Node.js / Express Middleware)"]
        AI_SVC["AI Service (/api/ai/*)\n- Gemini API Proxy\n- Local Grounding Fallback\n- Document Summarizer"]
        VENUE_SVC["Venue Service (/api/venues/*)\n- Concurrency Queue Lock\n- Interval Conflict Rule\n- Reviewer Approval Revalidation"]
    end

    subgraph External["External Cloud Services"]
        GEMINI["Google Gemini 1.5 Flash API\n(Secured with Server-Side Key)"]
        SUPABASE["Supabase BaaS\n(PostgreSQL 15 + RLS + GiST)"]
    end

    UI --> RC
    RC --> PDF
    RC -->|Secure REST Requests| AI_SVC
    RC -->|Secure REST Requests| VENUE_SVC
    AI_SVC -->|HTTPS API Call| GEMINI
    VENUE_SVC -->|PostgreSQL Wire Protocol| SUPABASE
    RC -.->|Direct Supabase Client (RLS)| SUPABASE
```

---

## 🗄 Database Schema & Constraints

CampusHub uses PostgreSQL with Supabase Row Level Security (RLS) and GiST exclusion constraints:

### 1. `venues` Table
```sql
CREATE TABLE public.venues (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    venue_type TEXT NOT NULL CHECK (venue_type IN ('Classroom', 'Seminar Hall', 'Conference Room', 'Laboratory', 'Meeting Room')),
    building TEXT NOT NULL,
    room_number TEXT NOT NULL,
    capacity INTEGER NOT NULL CHECK (capacity > 0),
    facilities TEXT[] DEFAULT '{}',
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    permitted_start_time TIME NOT NULL DEFAULT '08:00',
    permitted_end_time TIME NOT NULL DEFAULT '21:00',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### 2. `venue_bookings` Table & Exclusion Constraint
```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE public.venue_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,
    booked_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    purpose TEXT NOT NULL,
    attendee_count INTEGER NOT NULL CHECK (attendee_count > 0),
    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
    reviewed_by UUID REFERENCES public.profiles(id),
    rejection_reason TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT valid_booking_interval CHECK (start_time < end_time),
    -- GiST Exclusion Constraint: Guarantees zero overlapping approved reservations
    CONSTRAINT no_overlapping_approved_bookings EXCLUDE USING gist (
        venue_id WITH =,
        booking_date WITH =,
        tsrange(
            (booking_date + start_time), 
            (booking_date + end_time)
        ) WITH &&
    ) WHERE (status = 'approved')
);
```

---

## 🔒 Security & Zero-Leak Architecture

1. **Zero Client Secret Exposure**: `GEMINI_API_KEY` is loaded exclusively inside the server middleware (`server/aiService.ts`). The frontend never receives, stores, or transmits raw API keys.
2. **Key Masking**: Backend status endpoints (`/api/ai/status`) mask keys (`AIzaSy...4xK9`) and never return raw secret characters.
3. **Role-Protected Operations**: Reviewer actions (`/api/venues/bookings/:id/approve`, `/reject`) and venue management endpoints (`/api/venues/manage`) strictly verify reviewer roles (`admin`, `faculty`), immediately rejecting student elevation attempts with `HTTP 403 Forbidden`.
4. **Row Level Security (RLS)**: Public users can read approved resources and active venues; students can create their own bookings and manage their own submissions; only administrators and faculty can perform status transitions.

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) v18.0.0 or higher
- [npm](https://www.npmjs.com/) v9.0.0 or higher
- Modern web browser (Chrome, Edge, Firefox, Safari)

### Installation
```bash
# Clone the repository
git clone https://github.com/your-username/campushub.git
cd campushub

# Install project dependencies
npm install
```

### Environment Setup
Create a `.env` file in the project root based on `.env.example`:

```bash
cp .env.example .env
```

Configure your environment variables:
```env
# 1. Supabase Client Configuration (Optional for cloud sync)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key-here

# 2. Google Gemini API Key (Optional: Server-side secret)
GEMINI_API_KEY=your-gemini-api-key-here
```

> **Note**: CampusHub runs out-of-the-box with complete offline mock data and the local grounding AI engine if API keys are omitted.

### Running the App
```bash
# Start the local development server (Client + API Middleware)
npm run dev
```

Visit `http://localhost:5173` in your browser.

---

## 🧪 Automated Testing Suite

CampusHub includes a complete automated test harness verifying all 15 acceptance criteria and platform workflows across **95 automated assertions**:

```bash
# Run all test suites
npm test
```

### Individual Test Suites
```bash
# 1. Master E2E Workflow Verification (40 assertions)
# Library search, AI Q&A, Study Planner, Clubs, Venues, Role Permissions
npm run test:workflows

# 2. Smart Campus Venue Booking Acceptance Suite (31 assertions)
# Interval overlap rules, GiST concurrency, reviewer actions, cancellation
npm run test:venues

# 3. AI Assistant & Recommendations Suite (24 assertions)
# Gemini API ping, key masking, contextual recommendations, doc summarizer
npm run test:ai

# 4. Anurag University 2D Campus Navigator Suite (88 assertions)
# Graph integrity, Dijkstra shortest paths, turn-by-turn steps, multi-entrances
npm run test:navigator

# 5. 3D Anurag University Campus Navigator Suite (132 assertions)
# Three.js 3D models, camera presets, 3D path coordinates, flight guidance
npm run test:navigator-3d

# Run code linter
npm run lint

# Run production build
npm run build
```

---

## 🌐 Production Deployment

### Deploy to Vercel
CampusHub includes a pre-configured `vercel.json` with Single Page Application (SPA) routing rewrites:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

1. Push your repository to GitHub.
2. Import the project into Vercel.
3. Set the Framework Preset to **Vite**.
4. Configure Environment Variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `GEMINI_API_KEY`).
5. Click **Deploy**.

### Deploy to Netlify
Includes `netlify.toml` configured for Vite publish directory (`dist`) and 200 SPA redirect rules:

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start)

```bash
# Manual deploy using Netlify CLI
npm run build
netlify deploy --prod --dir=dist
```

### Deploy via Docker
```dockerfile
# Dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY <<EOF /etc/nginx/conf.d/default.conf
server {
    listen 80;
    location / {
        root /usr/share/nginx/html;
        try_files \$uri \$uri/ /index.html;
    }
}
EOF
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

Build and run the container:
```bash
docker build -t campushub .
docker run -p 8080:80 campushub
```

---

## 📁 Directory Structure

```text
campushub/
├── .env.example                  # Environment variable configuration template
├── netlify.toml                  # Netlify SPA redirect & caching rules
├── vercel.json                   # Vercel deployment rewrites & header policies
├── package.json                  # Scripts, test runners, dependencies
├── vite.config.ts                # Vite config with backend API middleware
├── scripts/                      # Automated verification test suites
│   ├── verify-all-workflows.mjs  # Master E2E workflow suite (40 tests)
│   ├── verify-campus-navigator.mjs# Campus Navigator spatial suite (88 tests)
│   ├── verify-venue-booking.mjs  # Smart venue booking suite (31 tests)
│   └── verify-ai-assistant.mjs   # AI assistant & recommendation suite (24 tests)
├── server/                       # Backend API service middleware
│   ├── aiService.ts              # Gemini API proxy & document summarizer
│   └── venueService.ts           # Concurrency-locked venue booking engine
├── src/
│   ├── App.tsx                   # Master routing & provider hierarchy
│   ├── main.tsx                  # Application bootstrap entry point
│   ├── components/               # Reusable UI & layout components
│   │   ├── common/               # ProtectedRoute, badges, modal dialogs
│   │   └── layout/               # Navbar, Sidebar, Footer, AppLayout
│   ├── context/                  # State management providers
│   │   ├── AuthContext.tsx       # Student/Admin session & role switching
│   │   ├── ResourceContext.tsx   # Library catalog & moderation state
│   │   └── VenueContext.tsx      # Venue directory & booking lifecycle
│   ├── data/
│   │   ├── campusMapData.ts      # Anurag University map graph & locations
│   │   └── mockData.ts           # Academic resources, clubs, venues seed data
│   ├── lib/
│   │   └── supabase.ts           # Supabase client & connection status
│   ├── pages/                    # Core application views
│   │   ├── LandingPage.tsx       # Public showcase & hero section
│   │   ├── DashboardPage.tsx     # Student home & quick action shortcuts
│   │   ├── LibraryPage.tsx       # Resource search & parametric filters
│   │   ├── ResourceDetailPage.tsx# PDF viewer & AI document study tool
│   │   ├── AiAssistantPage.tsx   # Conversational AI advisor & PDF previews
│   │   ├── CampusNavigatorPage.tsx# Interactive campus walking guide & map
│   │   ├── StudyPlannerPage.tsx  # Dynamic semester routine generator
│   │   ├── ClubsEventsPage.tsx   # Collegiate chapters & hackathon RSVP
│   │   ├── VenueBookingPage.tsx  # Venue directory & booking portal
│   │   ├── AdminVenueManagementPage.tsx # Reviewer approval dashboard
│   │   ├── AdminModerationPage.tsx # Resource approval queue
│   │   ├── ProfilePage.tsx       # Student profile & academic preferences
│   │   ├── LoginPage.tsx         # Account authentication
│   │   └── RegisterPage.tsx      # New student onboarding
│   ├── types/                    # TypeScript interfaces & domain models
│   └── utils/
│       ├── campusRouter.ts       # Dijkstra shortest path & turn guidance
│       └── pdfGenerator.ts       # Client-side academic PDF generator
└── supabase/
    ├── schema.sql                # Complete PostgreSQL database schema
    └── migrations/
        └── 20261009_venue_booking.sql # Venue booking & GiST migration
```

---

## 📜 License

Distributed under the **MIT License**. See `LICENSE` for more information.

---

<p align="center">
  Built with ❤️ for student academic excellence and campus collaboration.
</p>
