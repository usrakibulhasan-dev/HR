# Jisr HR - Saudi HR & Payroll Platform

A complete, production-ready, bilingual (English LTR / Arabic RTL) SaaS HR & Payroll web application that replicates the core functionality, UI/UX polish, and Saudi regulatory compliance of **Jisr (جسر)**.

## 🚀 Features

### Core Modules
- **Dashboard** - Executive HR dashboard with KPIs, charts, and document expiry tracking
- **Employee Directory** - Complete employee management with digital profiles
- **Attendance & Shifts** - Time tracking, shift management, geofence clock-in
- **Leave Management** - Saudi Labor Law compliant leave policies and approval workflows
- **Payroll & WPS** - Interactive payroll wizard with Mudad WPS .SIF/CSV export
- **Saudi Compliance & EOSB** - Government sync monitoring and End-of-Service Benefits calculator
- **Company Settings** - Multi-branch, multi-department configuration

### Saudi Labor Law Compliance Engine
- **GOSI Calculation** - Saudi nationals (9.75% employee, 11.75% employer) / Expats (2% employer only)
- **Overtime (Article 107)** - 1.5x basic hourly rate, Ramadan 6-hour day support
- **EOSB/Gratuity (Articles 84 & 85)** - Full calculation with resignation reductions
- **Nitaqat/Saudization** - Real-time percentage with band classification
- **Mudad WPS** - Valid .SIF and CSV file generation for bank submission

### Technical Stack
- **Framework**: Next.js 15 (App Router), React 19, TypeScript (Strict)
- **Styling**: Tailwind CSS, Shadcn/UI, Lucide React icons
- **Charts**: Recharts for analytics
- **Database**: PostgreSQL with Prisma ORM
- **Forms**: React Hook Form + Zod validation
- **Tables**: TanStack Table for sortable/filterable data grids
- **i18n**: Full bilingual support (English/Arabic RTL) with next-intl
- **State**: Zustand for global state, React Hook Form for forms

## 📁 Project Structure

```
jisr-hr/
├── prisma/
│   ├── schema.prisma          # Complete database schema
│   └── seed.ts                # Realistic Saudi seed data (12 employees)
├── src/
│   ├── app/
│   │   ├── [locale]/          # Internationalized routes
│   │   │   ├── dashboard/     # Executive dashboard
│   │   │   ├── employees/     # Employee directory & profiles
│   │   │   ├── attendance/    # Time tracking & shifts
│   │   │   ├── leaves/        # Leave management
│   │   │   ├── payroll/       # Payroll & WPS
│   │   │   ├── compliance/    # Saudi compliance & EOSB
│   │   │   └── settings/      # Company configuration
│   │   ├── globals.css        # Global styles with CSS variables
│   │   └── layout.tsx         # Root layout
│   ├── components/
│   │   ├── ui/                # Shadcn/UI components
│   │   └── ...                # Feature components
│   ├── lib/
│   │   ├── saudi-hr-engine.ts # Core compliance engine
│   │   └── utils.ts           # Utility functions
│   ├── hooks/
│   │   └── use-toasts.ts      # Toast notifications
│   ├── messages/
│   │   ├── en.json            # English translations
│   │   └── ar.json            # Arabic translations
│   └── middleware.ts          # Locale routing middleware
├── tailwind.config.ts         # Tailwind with Jisr brand colors
├── next.config.ts             # Next.js configuration
└── package.json               # Dependencies
```

## 🛠️ Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- pnpm (recommended) or npm

### Installation

```bash
# Clone and navigate
cd jisr-hr

# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database URL

# Generate Prisma client
pnpm db:generate

# Push schema to database
pnpm db:push

# Seed with realistic Saudi data
pnpm db:seed

# Start development server
pnpm dev
```

Visit `http://localhost:3000` - you'll be redirected to `/en/dashboard`

## 🌐 Internationalization

The application supports full bilingual operation:
- **English (LTR)** - Default locale
- **Arabic (RTL)** - Complete RTL support with mirrored layouts

Switch languages instantly via the header toggle. All UI text, dates, numbers, and currencies are localized.

## 💰 Saudi Compliance Details

### GOSI Rates (Monthly Cap: SAR 45,000)
| Category | Employee | Employer |
|----------|----------|----------|
| Saudi Nationals | 9.75% (9% Annuities + 0.75% SANED) | 11.75% (9% Annuities + 0.75% SANED + 2% Occupational Hazards) |
| Non-Saudi Expats | 0% | 2% (Occupational Hazards only) |

### Overtime (Article 107)
- Hourly Rate = Basic Salary / 30 / 8 (standard) or /6 (Ramadan for Muslims)
- Overtime Pay = Basic Hourly Rate × 1.5 × Overtime Hours

### End-of-Service Benefits
**Article 84 (Employer Termination/Contract Expiry):**
- First 5 years: 0.5 month's base wage per year
- After 5 years: 1 month's base wage per year

**Article 85 (Resignation Reductions):**
- < 2 years: 0% of award
- 2-5 years: 33.33% of award
- 5-10 years: 66.67% of award
- ≥ 10 years: 100% of award

### Leave Entitlements (Saudi Labor Law)
- **Annual**: 21 days (<5 years), 30 days (≥5 years)
- **Sick**: 30 days full pay, 60 days 75% pay, 30 days unpaid
- **Hajj**: 10-15 days (once per service)
- **Marriage**: 5 days
- **Paternity**: 3 days
- **Bereavement**: 5 days
- **Maternity**: 10 weeks

## 🏗️ Database Schema

The Prisma schema includes comprehensive models for:
- Companies, Branches, Departments (hierarchical)
- Employees with full Saudi legal fields
- Shifts (including Ramadan shifts)
- Attendance with GPS/geofence support
- Leave policies, balances, and requests
- Payroll runs with detailed line items
- EOSB calculations with audit trail
- Asset management
- Government sync logs (Qiwa, GOSI, Mudad, Muqeem)
- Notifications, Audit logs, Users

## 📦 Seed Data

The seed script creates:
- **1 Company**: Al-Yamamah Group (Saudi corporate entity)
- **3 Branches**: Riyadh HQ, Jeddah Plant, Dammam Sales
- **9 Departments** across branches
- **12 Employees**: 6 Saudi nationals, 6 expats (Indian, Egyptian, Pakistani, Filipino, Bangladeshi)
- **9 Leave Policies** compliant with Saudi Labor Law
- **5 Shifts** including Ramadan shifts
- **Attendance records** for 30 days
- **Leave balances** and sample requests
- **Government sync logs**
- **Assets** and assignments
- **Notifications** for expiring documents

## 🎨 UI/UX Features

- **Jisr-inspired design**: Clean white cards, slate canvas, Indigo/Teal brand colors
- **Responsive**: Mobile-first with collapsible sidebar (auto-flips in RTL)
- **Accessible**: Semantic HTML, ARIA labels, keyboard navigation
- **Dark mode ready**: CSS variable-based theming
- **Print-optimized**: Payslips with @media print styles

## 🔧 Available Scripts

```bash
pnpm dev          # Start dev server with Turbopack
pnpm build        # Production build
pnpm start        # Start production server
pnpm lint         # Run ESLint
pnpm db:generate  # Generate Prisma client
pnpm db:push      # Push schema to DB
pnpm db:migrate   # Run migrations
pnpm db:seed      # Seed database
pnpm db:studio    # Open Prisma Studio
```

## 📄 License

This project is a demonstration of Saudi HR & Payroll compliance implementation. Not for production use without proper licensing and security review.

---

Built with ❤️ for Saudi Arabia's HR technology ecosystem.