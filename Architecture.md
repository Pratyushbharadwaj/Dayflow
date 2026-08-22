# Dayflow — Architecture

## 1. Architecture Principles

Dayflow should be built as a modular HRMS with clear separation between:

```text
UI
 ↓
Application / Server Actions
 ↓
Validation + Authorization
 ↓
Business Services
 ↓
Data Access
 ↓
PostgreSQL / Supabase
```

The UI must never be the authority for permissions, payroll, attendance, or leave approval.

---

# 2. Proposed Technical Stack

The source requirements do not mandate a technology stack. The following is the proposed implementation stack:

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui

### Backend / Data
- Supabase Auth
- PostgreSQL
- Supabase Row Level Security

### Validation / Forms
- Zod
- React Hook Form

### Utilities
- date-fns

### Charts
- Recharts

### Testing
- Vitest
- Playwright

Do not add a library merely because a reference UI uses a feature that Dayflow does not require.

---

# 3. System Architecture

```text
                    ┌─────────────────────┐
                    │      Browser        │
                    │ Next.js / React UI  │
                    └──────────┬──────────┘
                               │
                               v
                    ┌─────────────────────┐
                    │ Server Actions /    │
                    │ Route Handlers      │
                    └──────────┬──────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
              v                v                v
        Authorization      Validation       Business Rules
              │                │                │
              └────────────────┼────────────────┘
                               v
                    ┌─────────────────────┐
                    │ Data Access Layer   │
                    └──────────┬──────────┘
                               v
                    ┌─────────────────────┐
                    │ Supabase/Postgres   │
                    └─────────────────────┘
```

---

# 4. Suggested Folder Structure

```text
dayflow/
├── app/
│   ├── (auth)/
│   │   ├── sign-in/
│   │   ├── sign-up/
│   │   ├── verify-email/
│   │   └── change-password/
│   │
│   ├── (dashboard)/
│   │   ├── employee/
│   │   │   ├── page.tsx
│   │   │   ├── profile/
│   │   │   ├── attendance/
│   │   │   ├── time-off/
│   │   │   └── payroll/
│   │   │
│   │   └── admin/
│   │       ├── page.tsx
│   │       ├── employees/
│   │       ├── attendance/
│   │       ├── time-off/
│   │       └── payroll/
│   │
│   ├── api/
│   ├── layout.tsx
│   └── globals.css
│
├── components/
│   ├── ui/
│   ├── shell/
│   ├── dashboard/
│   ├── employees/
│   ├── profile/
│   ├── attendance/
│   ├── time-off/
│   └── payroll/
│
├── lib/
│   ├── auth/
│   ├── permissions/
│   ├── validation/
│   ├── services/
│   ├── repositories/
│   ├── payroll/
│   ├── attendance/
│   └── utils/
│
├── types/
├── tests/
├── supabase/
│   ├── migrations/
│   └── seed/
│
├── public/
│
├── PRD.md
├── Architecture.md
├── Rules.md
├── Phases.md
├── Design.md
└── Memory.md
```

---

# 5. Domain Model

## User/Auth

```text
auth_user
 └── employee_profile
```

## Employee

Core fields include:

```text
Employee
├── employee_id
├── auth_user_id
├── login_id
├── role
├── name
├── email
├── phone
├── department
├── job_position
├── manager
├── company
├── location
├── date_of_joining
├── date_of_birth
├── address
├── personal_email
├── gender
├── nationality
├── marital_status
├── PAN
├── UAN
├── profile_picture
├── resume
├── skills
└── certifications
```

Sensitive fields should have stronger authorization boundaries.

## Bank Details

```text
BankDetails
├── employee_id
├── account_number
├── bank_name
└── IFSC_code
```

## Attendance

```text
Attendance
├── employee_id
├── date
├── check_in
├── check_out
├── work_hours
├── break_time
├── extra_hours
└── status
```

Status:
- Present
- Absent
- Half-day
- Leave

## Time-Off

```text
TimeOffRequest
├── employee_id
├── type
├── start_date
├── end_date
├── remarks
├── attachment
├── status
├── reviewer_id
├── reviewer_comment
└── created_at
```

Types:
- Paid
- Sick
- Unpaid

## Salary

```text
SalaryStructure
├── employee_id
├── wage
├── wage_type
├── basic
├── HRA
├── standard_allowance
├── performance_bonus
├── LTA
├── fixed_allowance
├── professional_tax
├── employee_pf
├── employer_pf
└── effective_date
```

---

# 6. Authentication Architecture

The system must support:

```text
Sign In
   ↓
Validate session
   ↓
Load employee/profile
   ↓
Resolve role
   ↓
Employee Dashboard OR Admin Dashboard
```

Email verification is required by the formal PDF.

The provisioning flow has an unresolved source conflict:

- PDF describes self-registration.
- Excalidraw describes HR/Admin-created accounts.

Implement the final flow only after this decision is confirmed.

---

# 7. Role Authorization

## Employee

Can query:
- Own profile
- Own attendance
- Own leave
- Own payroll/salary view

Cannot:
- View other employee sensitive information
- Approve leave
- Edit another employee
- Edit salary structure

## Admin/HR

Can:
- Manage employees
- View attendance
- Manage leave approvals
- View payroll
- Update salary structure

Authorization should exist in:
1. Server application layer.
2. Database/RLS layer where applicable.

---

# 8. Attendance Service

```text
checkIn(employeeId)
    ↓
verify authenticated employee
    ↓
verify no invalid duplicate check-in
    ↓
create attendance record
    ↓
return active attendance
```

```text
checkOut(employeeId)
    ↓
verify active attendance
    ↓
record check-out
    ↓
calculate work duration
    ↓
return completed attendance
```

Attendance calculations must use configured working schedule/break rules.

---

# 9. Payable-Day Pipeline

```text
Attendance
    +
Approved Leave
    +
Working Schedule
    ↓
Payable Day Calculation
    ↓
Payroll Computation
```

The source specifically requires unpaid leave or missing attendance to reduce payable days.

Do not implement unspecified weekend/holiday rules by assumption.

---

# 10. Payroll Calculation Architecture

Salary calculations should be isolated in a dedicated service:

```text
calculateSalaryStructure(wage, configuration)
```

Example source-derived relationship:

```text
Basic = Wage × BasicRate

HRA = Basic × HRARate

Other configured components
        ↓
Fixed Allowance = Wage - other components
```

Validation:

```text
sum(all components) <= Wage
```

PF:

```text
Employee PF = Basic × EmployeePFRate
Employer PF = Basic × EmployerPFRate
```

Professional Tax should be a configurable deduction.

Never put payroll calculations directly inside UI components.

---

# 11. Profile Architecture

The profile page should support:

```text
Profile
├── Main Information
├── Private Information
├── Resume
├── Skills
├── Certifications
├── Bank Details
└── Salary Info
```

Salary Info:
- Admin-only in the Excalidraw flow.
- Read-only for employees where the formal payroll requirement applies.

---

# 12. Dashboard Architecture

## Admin

```text
Sidebar
 ├── Dashboard
 ├── Employees
 ├── Attendance
 ├── Time Off
 ├── Payroll
 └── Settings

Dashboard
 ├── KPI cards
 ├── Attendance analytics
 ├── Employee overview
 ├── Leave approvals
 └── Employee table
```

## Employee

```text
Sidebar
 ├── Dashboard
 ├── My Profile
 ├── Attendance
 ├── Time Off
 └── Payroll / Salary View

Dashboard
 ├── Profile
 ├── Attendance
 ├── Leave
 └── Recent Activity
```

---

# 13. UI Component Architecture

Reusable components:

```text
AppShell
Sidebar
Topbar
GlobalSearch
ProfileMenu
NotificationButton
KpiCard
ChartCard
AttendanceCard
EmployeeCard
EmployeeTable
StatusBadge
DateSelector
FilterBar
DataTable
Pagination
Modal
Drawer
FormField
FileUpload
EmptyState
LoadingState
ErrorState
```

---

# 14. Data Consistency

Important invariants:

### Employee isolation
Employee A cannot query Employee B's private/salary data.

### Leave
Approved/rejected state must persist and be reflected in employee records.

### Attendance
Check-in/check-out must not create contradictory records.

### Payroll
Payroll must use the stored attendance/payable-day result.

### Salary
Salary components must recalculate when wage/configuration changes.

---

# 15. Deployment

Recommended:

```text
Git Repository
      |
      v
CI / Tests
      |
      v
Next.js Deployment
      |
      +---- Supabase Auth
      |
      +---- PostgreSQL
```

Secrets:
- Never commit.
- Use deployment environment variables.
- Rotate credentials when compromised.

