# Dayflow — Design System & Visual Specification

## 1. Design Direction

The supplied UI references show several premium HR/work-management products with a common visual language:

- Modern SaaS dashboard.
- Strong sidebar navigation.
- Data-dense but organized layouts.
- Rounded cards.
- KPI/metric cards.
- Analytics charts.
- Employee avatars.
- Status indicators.
- Tables.
- Search and filters.
- Calendar/time-grid views.
- Responsive tablet/mobile dashboards.
- Both dark and soft-light visual treatments.

### Dayflow Direction

**Primary:** premium dark-first HR SaaS interface.

**Secondary:** light theme can be supported later.

The design should feel:
- Professional
- Modern
- Clean
- Data-rich
- Calm
- Fast to scan
- Enterprise-ready

---

# 2. Application Shell

```text
┌──────────────────────────────────────────────────────────────┐
│ SIDEBAR │ TOPBAR: Search | Date | Notifications | Avatar    │
│         ├────────────────────────────────────────────────────┤
│         │                                                    │
│         │ Page title                                         │
│         │                                                    │
│         │ KPI / Summary cards                               │
│         │                                                    │
│         │ Charts / Tables / Activity                         │
│         │                                                    │
└─────────┴────────────────────────────────────────────────────┘
```

---

# 3. Sidebar

Core Dayflow items:

- Dashboard
- Employees
- Attendance
- Time Off
- Payroll where authorized
- My Profile
- Settings
- Help/Support if enabled
- Logout

Use:
- Icon + label.
- Active-state background.
- Collapsible behavior on tablet.
- Drawer behavior on mobile.

---

# 4. Top Bar

Include:
- Global search.
- Date/context control where useful.
- Notification button.
- User avatar.
- User role/name.

Avatar dropdown:
- My Profile
- Log Out

This is directly specified in the Excalidraw flow.

---

# 5. Color System

## Dark Theme

```text
Background:        #0B0C0E
Sidebar:           #101113
Surface:           #151618
Elevated Surface:  #1B1D20
Border:            #282B30

Primary Text:      #F5F5F5
Secondary Text:    #9A9DA3
Muted Text:        #6F737A

Brand:             #6C63FF
Brand Hover:       #7A73FF

Success:           #35C77A
Warning:           #F4B740
Danger:            #EF5B6A
Info:              #48A9FF
```

Use status colors semantically, not decoratively.

---

# 6. Typography

Preferred:
- Inter

Hierarchy:

```text
Page title       24–32px / Semibold
Section title    18–22px / Semibold
Card title       14–16px / Medium
Body             14px
Metadata         12–13px
KPI              26–36px / Semibold
```

---

# 7. Cards

Cards should be:
- Rounded.
- Low-noise.
- Clearly separated from background.
- Border-led rather than shadow-heavy.

Recommended radius:
- Dashboard containers: 16–24px.
- Cards: 12–18px.
- Inputs: 10–12px.

---

# 8. Dashboard KPI Cards

Use compact cards like the supplied references.

Examples based on actual Dayflow data:
- Total Employees
- Present Today
- Pending Time-Off
- Attendance Rate

Do not show a metric unless the backend can define and calculate it.

---

# 9. Charts

Use:
- Attendance trend.
- Attendance distribution.
- Time-Off distribution.
- Employee overview.

Chart rules:
- One visual focus per card.
- Clear labels.
- Small date/filter selector.
- Tooltip.
- Real data in production.
- Empty state when data does not exist.

---

# 10. Employee Table

Suggested columns:

```text
Employee
Employee ID
Department
Job Position
Attendance/Status
Employment Type (only if defined)
Actions
```

Features:
- Search.
- Filter.
- Sort where useful.
- Pagination.
- Row action menu.
- Avatar.

Keep rows compact but readable.

---

# 11. Employee Card

Reference pattern:

```text
┌───────────────────────────────────┐
│ Avatar  Name                  ●   │
│         Employee ID              │
│         Department / Position    │
│                                   │
│ Status                     View → │
└───────────────────────────────────┘
```

Status:
- Green dot = Present.
- Airplane = Leave.
- Yellow = Absent.

Add text labels for accessibility.

Clicking the card opens the employee information page in view-only mode where specified.

---

# 12. Profile Design

```text
Profile Header
├── Avatar
├── Employee Name
├── Employee ID
├── Department / Job Position
└── Actions

Tabs
├── My Profile
├── Private Info
├── Resume
├── Salary Info
└── Documents / related content
```

The actual final tabs should follow the source requirements.

### Salary Info
- Admin-only according to Excalidraw.
- Read-only to employee where salary visibility is enabled.

---

# 13. Attendance Design

Recommended layout:

```text
Header
├── Date
├── Day / Week / Month
└── Search / Filters

Summary
├── Working Days
├── Days Present
├── Leave Count
└── Attendance Rate

Attendance Table / Calendar
```

Table:

```text
Date | Day | Employee | Check In | Check Out | Work Hours | Extra Hours
```

Employee:
- Own records.

Admin/HR:
- All employee records.

---

# 14. Attendance Status Visuals

Use source-defined status language:

```text
Present    → Green
Absent     → Yellow/Warning
Half-day   → Amber
Leave      → Blue/Info / Airplane icon
```

Important:
- Do not rely only on color.
- Use labels/icons.

---

# 15. Time-Off Design

Employee page:

```text
Available Allocation
├── Paid Time Off
└── Sick Time Off

Request History
├── Date
├── Type
├── Duration
├── Status
└── Actions

+ New Time-Off Request
```

Request form:

```text
Time-Off Type
Start Date
End Date
Remarks
Attachment
Submit
Discard
```

Admin:

```text
Pending Requests
├── Employee
├── Type
├── Period
├── Attachment
├── Status
└── Approve / Reject
```

---

# 16. Payroll Design

## Employee

If salary visibility is enabled:

```text
Salary Overview
Monthly Wage
Annual Wage

Salary Components
Basic
HRA
Standard Allowance
Performance Bonus
LTA
Fixed Allowance

Deductions
PF
Professional Tax
```

Read-only.

## Admin

Editable salary structure with:
- Wage type.
- Wage.
- Component configuration.
- Rates.
- Calculation preview.
- Validation.

---

# 17. Forms

Form requirements:
- Visible labels.
- Compact spacing.
- Inline validation.
- Helpful error messages.
- Disabled/loading submit state.
- Cancel/discard option where appropriate.
- Sensitive fields visually protected.

---

# 18. Search & Filters

Use compact controls for:
- Employee search.
- Department.
- Status.
- Date.
- Time-Off type.
- Employment type where supported.

Filters should be:
- Clearable.
- Understandable.
- Responsive.

---

# 19. Responsive Behavior

## Desktop
- Full sidebar.
- Multi-column cards.
- Full table.

## Tablet
- Collapsible sidebar.
- Two-column content where possible.

## Mobile
- Drawer navigation.
- Single-column cards.
- Horizontal table scrolling or responsive card conversion.
- Full-width forms.
- Sticky important actions where appropriate.

---

# 20. Motion

Use subtle:
- Hover.
- Focus.
- Expand/collapse.
- Drawer/modal transitions.
- Skeleton loading.

Avoid excessive animations.

---

# 21. Visual Reference Rules

The six supplied screenshots are inspiration for:
- Composition.
- Spacing.
- Information density.
- Dashboard hierarchy.
- Charts.
- Tables.
- Attendance grids.
- Employee cards.
- Profile layouts.

They are not requirements for:
- Projects
- Tasks
- Hiring
- Recruitment
- Generic workflow boards
- Other modules shown by reference products

Do not copy third-party logos, names, artwork, employee identities, or exact UI text.

