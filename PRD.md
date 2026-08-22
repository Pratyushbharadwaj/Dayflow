# Dayflow — Product Requirements Document (PRD)

> **Product:** Dayflow — Human Resource Management System (HRMS)  
> **Tagline:** Every workday, perfectly aligned.

## 0. Source of Truth

This PRD consolidates the supplied project materials:

1. **Dayflow — Human Resource Management System.pdf** — formal product requirements.
2. **Human Resource Management System - 8 hours.excalidraw** — detailed product-flow, form, attendance, leave, profile, login, and salary reference.
3. **Six uploaded HR dashboard UI screenshots** — visual references for layout, density, navigation, cards, charts, tables, calendars, and overall product quality.
4. The supplied Excalidraw URL referenced by the PDF.

The screenshots are **visual references**, not a source for adding unrelated HR features.

Where the PDF and Excalidraw differ, the conflict is explicitly recorded instead of silently guessing.

---

# 1. Product Vision

Dayflow is an HRMS intended to digitize and streamline:

- Employee onboarding and management
- Authentication and role-based access
- Employee profile management
- Attendance tracking
- Check-in/check-out
- Leave / Time-Off management
- HR/Admin approval workflows
- Salary and payroll visibility
- Attendance-based payable-day information
- Future notifications and HR reports

The formal requirements describe two primary user classes:

| User | Purpose |
|---|---|
| Admin / HR Officer | Manages employees, approves leave and attendance, views payroll details |
| Employee | Views personal profile and attendance, applies for leave, views salary details |

---

# 2. Goals

## 2.1 Primary Goals

1. Provide secure authentication.
2. Separate employee and HR/Admin permissions.
3. Give employees a clear profile and work-information view.
4. Allow employees to record attendance using Check In / Check Out.
5. Allow employees to request time off.
6. Allow HR/Admin to review and approve/reject requests.
7. Provide controlled payroll/salary visibility.
8. Use attendance information as an input to payable-day/payslip processing.
9. Present the system as a polished modern HR SaaS dashboard.

## 2.2 Non-Goals for the Initial MVP

Do not automatically add:
- Recruitment management
- Project management
- Task management
- Performance management
- Generic CRM features
- Features copied from reference screenshots but not defined by Dayflow requirements

Those may be future products/features only if explicitly requested.

---

# 3. User Roles & Permissions

## 3.1 Employee

Employee can:

- Sign in.
- Access their dashboard.
- View their own profile.
- View personal/job information.
- View salary information where permitted by the formal requirement.
- View documents/profile picture.
- Edit limited profile fields:
  - Address
  - Phone/Mobile
  - Profile picture
- Check In.
- Check Out.
- View their own attendance.
- View their own Time-Off records.
- Apply for:
  - Paid Time Off
  - Sick Leave
  - Unpaid Leave
- Add remarks to leave requests.
- Upload a sick-leave certificate where required by the Excalidraw flow.
- View request status.
- Change the system-generated first password.
- Log out.

## 3.2 Admin / HR Officer

Admin/HR can:

- Access management dashboard.
- Manage employee records.
- Create employees/users.
- View employee information.
- Switch between employees.
- View attendance of all employees.
- View Time-Off records for all employees.
- Approve/reject Time-Off.
- Add approval/rejection comments.
- View payroll for all employees.
- Update salary structure.
- Manage salary configuration.
- Ensure payroll accuracy.
- Access Admin-only Salary Info.
- View relevant HR analytics/reports when implemented.

---

# 4. Authentication & User Provisioning

## 4.1 Formal Requirement

The PDF states that users can register with:

- Employee ID
- Email
- Password
- Role: Employee / HR

Password security rules and email verification are required.

Sign In uses:
- Email
- Password

Incorrect credentials must show an error.
Successful login redirects to the dashboard.

## 4.2 Excalidraw Requirement

The Excalidraw flow additionally states:

- Normal employees cannot register themselves.
- HR Officer/Admin creates a new employee/user.
- Login ID is automatically generated.
- Initial password is automatically generated.
- Employee logs in using the generated credentials.
- Employee can change the system-generated password.

## 4.3 Requirement Conflict — Must Be Resolved

The two source materials conflict:

| PDF | Excalidraw |
|---|---|
| Allows user registration with Employee ID, Email, Password, Role | Says normal user cannot register and HR/Admin creates users |

**Implementation rule:** do not silently decide this conflict.

Recommended product decision to confirm:
> HR/Admin provisioning is the production flow; public self-registration may be disabled.

---

# 5. Employee Login ID

The Excalidraw specifies automatic generation:

`OI + first two letters of first name + first two letters of last name + joining year + joining serial`

Example:

`OIJODO20220001`

Meaning:
- `OI` = Odoo India / company prefix shown in the reference
- `JODO` = first two letters of first and last name
- `2022` = joining year
- `0001` = serial number for joining that year

The exact company prefix should be configurable rather than hard-coded if Dayflow is intended for organizations other than the reference company.

The serial number must be unique for the relevant joining year.

---

# 6. Employee Profile

## 6.1 Profile View

The Excalidraw profile reference includes:

### Main Profile
- Name
- Mobile
- Email
- Department
- Job Position
- Manager
- Company
- Location
- Date of Joining
- Date of Birth
- Residing Address
- Personal Email
- Gender
- Nationality
- Marital Status

### Private Information
- PAN No
- UAN No
- Employee Code / Emp Code
- Resume
- Skills
- Certifications
- Additional profile information

### Bank Details
- Account Number
- Bank Name
- IFSC Code

### Salary Info
Salary Info is explicitly marked as **Admin-only** in the Excalidraw.

### Profile Content
The reference also contains:
- About
- What I love about my job
- My interests and hobbies

The lorem ipsum text in the Excalidraw is placeholder content and must not be treated as actual business data.

## 6.2 Editing Permissions

Employee:
- Address
- Phone/Mobile
- Profile picture

Admin:
- All employee details, subject to security rules.

## 6.3 Employee Cards

The Excalidraw specifies employee cards should:

- Show profile picture.
- Show basic employee information.
- Show attendance/work status at the top-right.
- Be clickable.
- Open employee information in view-only/non-editable mode.

Status indicators:
- Green dot = present in office.
- Airplane icon = on leave.
- Yellow dot = absent without approved time off.

Color alone must not be the only accessibility indicator.

---

# 7. Dashboard

## 7.1 Employee Dashboard

The formal PDF requires quick-access cards for:
- Profile
- Attendance
- Leave Requests
- Logout

It also shows:
- Recent activity or alerts.

## 7.2 Admin / HR Dashboard

The formal PDF requires:
- Employee list
- Attendance records
- Leave approvals
- Ability to switch between employees

## 7.3 Visual Direction

The supplied UI references show a premium HR SaaS dashboard pattern:

- Persistent sidebar
- Top search/header
- User avatar/profile menu
- Notification control
- KPI cards
- Charts
- Attendance overview
- Employee table/cards
- Search/filter controls
- Calendar/time-grid views
- Responsive dashboard layouts

Use these references for visual quality and composition, not for adding unrelated modules.

---

# 8. Attendance Management

## 8.1 Check In / Check Out

Employees can mark attendance using Check In / Check Out.

After successful Check In:
- Red status indicator changes to green.

The attendance UI should clearly expose:
- Check In
- Check Out
- Current status

## 8.2 Attendance Views

Formal PDF:
- Daily view
- Weekly view

Excalidraw additionally depicts:
- Current-month/day-wise attendance
- Attendance list view
- Monthly count information

Employee:
- Sees only their own attendance.

Admin/HR:
- Can see attendance for all employees.
- Reference flow shows current-day attendance for Admin/Time-Off officers.

## 8.3 Attendance Fields

The Excalidraw includes:
- Date
- Day
- Employee
- Check In
- Check Out
- Work Hours
- Extra Hours

It also shows:
- Total working days
- Count of days present
- Leaves count

The exact overtime/extra-hours calculation policy is not formally defined and must not be invented.

## 8.4 Working Schedule

The reference includes configuration for:
- Number of working days in a week
- Break time
- Assigned attendance/working schedule

Exact organization-wide attendance policy remains configurable/undefined unless separately specified.

---

# 9. Attendance → Payroll Relationship

The Excalidraw explicitly states:

- Attendance data serves as the basis for payslip generation.
- Attendance records determine total payable days.
- Unpaid leave or missing attendance days should reduce payable days during payslip computation.

Therefore:

```text
Attendance Records
        |
        v
Payable Days
        |
        v
Payroll / Payslip Computation
```

This dependency must be enforced consistently.

The exact definition of a "missing attendance day" and treatment of weekends/public holidays is not fully specified and must not be guessed.

---

# 10. Leave / Time-Off

## 10.1 Leave Types

Required types:
- Paid Time Off
- Sick Leave
- Unpaid Leave

## 10.2 Employee Request

Employee selects:
- Time-Off type
- Start date
- End date
- Remarks

The request has:
- Pending
- Approved
- Rejected

The Excalidraw also shows:
- Allocation
- Validity period
- Available days
- Sick leave attachment/certificate

## 10.3 Example Allocation Shown in Reference

The Excalidraw displays:
- Paid Time Off — 24 days available
- Sick Time Off — 07 days available

These are **reference example values**, not necessarily universal Dayflow defaults.

## 10.4 Admin / HR Approval

Admin/HR can:
- View all requests.
- Approve.
- Reject.
- Add comments.

Changes should reflect immediately in employee records.

For sick leave:
- Supporting certificate/attachment may be required according to the reference flow.

---

# 11. Payroll & Salary

## 11.1 Access

Employee:
- Payroll/salary data is read-only.
- Salary Info tab must not be editable.
- Excalidraw marks Salary Info as Admin-only in the profile navigation.

Admin:
- Can view payroll of all employees.
- Can update salary structures.
- Can configure salary components.
- Must maintain payroll accuracy.

## 11.2 Wage Type

Reference:
- Fixed wage.

## 11.3 Salary Components

The Excalidraw defines:

- Basic Salary
- House Rent Allowance (HRA)
- Standard Allowance
- Performance Bonus
- Leave Travel Allowance (LTA)
- Fixed Allowance

Each component can have:
- Computation type
- Fixed amount or percentage
- Value

Salary components should update automatically when wage changes.

The total of components must not exceed defined wage.

## 11.4 Reference Calculation Rules

The Excalidraw provides this example:

If monthly wage = ₹50,000:

### Basic
Basic = 50% of wage

`₹50,000 × 50% = ₹25,000`

### HRA
HRA = 50% of Basic

`₹25,000 × 50% = ₹12,500`

### Standard Allowance
Reference example:
- ₹4,167

### Performance Bonus
Reference example:
- 8.33% of basic/wage basis as defined by the configuration.

### LTA
Reference example:
- 8.33% of basic/wage basis as defined by configuration.

### Fixed Allowance
Reference says:
> Fixed allowance = wage − total of all other salary components.

The exact calculation basis for every percentage component must be explicitly configured and validated before production payroll is finalized.

## 11.5 PF

Reference specifies:
- PF is calculated based on Basic Salary.
- Employee contribution: 12%.
- Employer contribution: 12%.

These are source-derived requirements and should be implemented as configurable rates rather than immutable constants.

## 11.6 Professional Tax

Reference example/configuration:
- Professional Tax = ₹200/month.

Treat this as a configurable field. Do not assume ₹200 is universal.

## 11.7 Payroll Safety

Do not invent:
- Income-tax calculations
- Statutory rules
- Regional tax rules
- Public-holiday rules
- Overtime rules
- Other deductions

unless the project owner explicitly defines them.

---

# 12. Profile Avatar Menu

The Excalidraw specifies:

Clicking the user profile picture/avatar opens a dropdown containing:
- My Profile
- Log Out

The menu should be accessible from the main application shell.

---

# 13. Navigation

Core Dayflow navigation shown in the supplied flow:

- Company Logo / Brand
- Employees
- Attendance
- Time Off
- My Profile
- Settings
- Logout

Payroll/Salary should be exposed according to role permissions.

---

# 14. Notifications & Reports

Formal requirements list as future/extended capabilities:

- Email alerts
- Notification alerts
- Analytics dashboard
- Reports
- Salary slips
- Attendance reports

These should be implemented only after the core MVP is stable.

---

# 15. UX Requirements

- Clear role-specific navigation.
- Search where employee lists are large.
- Filters for attendance and leave.
- Responsive tables.
- View-only mode where required.
- Confirmation for destructive actions.
- Loading states.
- Empty states.
- Error states.
- Success feedback.
- Accessible status indicators.
- Secure treatment of sensitive personal, bank, and salary data.

---

# 16. Acceptance Criteria

### Authentication
- Correct credentials log in successfully.
- Incorrect credentials show errors.
- Email verification is supported as required.
- Unauthorized routes are protected.

### Profiles
- Employee can see their own profile.
- Employee cannot edit restricted fields.
- Admin can manage employee details.
- Sensitive fields are permission-protected.

### Attendance
- Check In creates/updates attendance.
- Check Out records checkout.
- Employee sees only their attendance.
- Admin/HR can see employee attendance.
- Status updates correctly.
- Work hours are derived from recorded timestamps according to the configured rules.

### Leave
- Employee can submit a request.
- Request has correct status.
- Admin/HR can approve/reject.
- Comments persist.
- Approved/rejected state appears to employee.
- Sick-leave attachment flow works when required.

### Payroll
- Employee cannot edit salary.
- Admin can edit salary structure.
- Component calculations update from wage.
- Components cannot exceed wage.
- Attendance/payable-day data feeds payroll.

---

# 17. Open Decisions

These must be resolved before the affected production feature is finalized:

1. Self-registration vs HR/Admin-only provisioning.
2. Exact first-password generation and reset policy.
3. Exact company prefix for generated Login ID.
4. Exact percentage basis for Performance Bonus and LTA.
5. Weekend/public holiday attendance treatment.
6. Exact missing-attendance rule.
7. Overtime/extra-hours calculation.
8. Exact leave-allocation policy.
9. Exact sick-leave certificate requirement.
10. Complete statutory payroll/tax rules.
