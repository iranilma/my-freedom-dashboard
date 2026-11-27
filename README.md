# My Freedom Dashboard 2031 (MVP)

A private personal command center designed to track the journey towards:
1. **Financial Freedom** (Target: US$10,000 monthly personal net income by Dec 2027)
2. **Geographical Freedom** (International bases, annual Brazil family visits, East Asia journeys)
3. **Intentional Lifestyle Freedom** (Living on your own terms, clear quarterly execution)

---

## 🏛 Approved Technology Stack

* **Frontend**: Next.js 14 (App Router), React, TypeScript
* **UI & Styling**: Tailwind CSS, Warm Ivory Palette, Playfair Display serif typography, Lucide Icons, Recharts
* **Backend & Database**: Supabase & PostgreSQL with Row Level Security (RLS)
* **Hosting**: Vercel ready

---

## 📁 System Architecture & Directory Layout

```
my-freedom-dashboard/
├── .env.example                       # Documented environment variables (no secrets)
├── .env.local                         # Local environment configuration
├── supabase/
│   └── migrations/
│       └── 20261128000000_my_freedom_dashboard_init.sql # Complete PostgreSQL DDL with RLS
├── src/
│   ├── app/
│   │   ├── layout.tsx                 # Root layout with Warm Ivory theme & Inter/Playfair fonts
│   │   ├── page.tsx                   # Module 01: Command Center
│   │   ├── login/page.tsx             # Secure login & password recovery
│   │   ├── financial-freedom/
│   │   │   ├── business/page.tsx      # Module 02-A: Business Finance
│   │   │   └── personal/page.tsx      # Module 02-B: Personal Finance & Internal Draws
│   │   ├── business-sales/page.tsx    # Module 03: Digital Solutions CRM & Retainers
│   │   ├── goals-execution/page.tsx   # Module 04: Vision 2031 & 90-Day Sprint (Dec-Feb)
│   │   ├── travel-experiences/page.tsx# Module 05: Travel Wishlist & Budget Tracking
│   │   ├── home-lifestyle/page.tsx    # Module 06: Global Home Base Explorer
│   │   ├── journal-reviews/page.tsx   # Module 07: Life Journal & Monthly Recalibration
│   │   └── settings/page.tsx          # Module 08: Multi-Currency & System Preferences
│   ├── components/
│   │   ├── auth/AuthContext.tsx       # Auth provider with session handling
│   │   └── layout/
│   │       ├── AppShell.tsx           # Route protection shell
│   │       └── Sidebar.tsx            # Persistent navigation sidebar & mobile drawer
│   ├── services/
│   │   ├── currencyEngine.ts          # Multi-currency engine (USD/GBP/THB) with manual fallback
│   │   ├── dataRepository.ts          # Business logic, transfer handling & calculations
│   │   └── mockData.ts                # Verified initial starting state
│   ├── types/
│   │   └── index.ts                   # Strongly-typed models
│   └── lib/
│       ├── supabase.ts                # Supabase client adapter
│       └── utils.ts                   # Formatting & Tailwind helpers
```

---

## 🚀 Quickstart & Local Installation

### 1. Requirements
* Node.js v18+ or v20+
* `pnpm` (recommended) or `npm`

### 2. Install Dependencies
```bash
cd my-freedom-dashboard
pnpm install
```

### 3. Environment Configuration
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Configure your Supabase credentials:
```env
NEXT_PUBLIC_APP_NAME="My Freedom Dashboard 2031"
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://<your-project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
NEXT_PUBLIC_DEMO_MODE=false
```

### 4. Database Setup (Supabase)
Run the SQL migration in your Supabase SQL Editor:
`supabase/migrations/20261128000000_my_freedom_dashboard_init.sql`

This creates all required tables (`accounts`, `business_transactions`, `personal_transactions`, `transfers`, `exchange_rates`, `leads`, `clients`, `services`, `goals`, `tasks`, `destinations`, `home_options`, `journal_entries`, `life_reviews`) with active Row Level Security.

### 5. Running the Application
```bash
# Development mode
pnpm dev

# Production build and run
pnpm build
pnpm start -p 3000
```
Open [http://localhost:3000](http://localhost:3000).

---

## 🛡️ Critical Financial Accounting Rules

1. **Strict Business & Personal Separation**:
   Business revenue is **never automatically counted as personal income**.
2. **Double-Counting Prevention**:
   Owner drawings and capital distributions are performed via explicit **Internal Transfers** (`transfers`). The system records the transfer without artificially inflating consolidated revenues.
3. **Multi-Currency Preservation**:
   Every transaction stores:
   - `original_amount`
   - `original_currency` (USD, GBP, THB)
   - `exchange_rate_applied`
   - `converted_usd_amount`
   - `exchange_rate_source` (automatic API, manual entry, user override)
   - `exchange_rate_retrieval_date`
   Historical transactions never rewrite when exchange rates update.
