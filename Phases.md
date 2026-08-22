# Dayflow — Implementation Phases

## Execution Rule

The AI must work **one phase at a time**.

```text
Plan
 ↓
Implement
 ↓
Test
 ↓
Verify
 ↓
Update Memory.md
 ↓
Next Phase
```

Do not attempt the whole HRMS in one generation.

---

# Phase 0 — Requirements Lock

### Tasks
- [ ] Read PRD.
- [ ] Read Architecture.
- [ ] Read Rules.
- [ ] Read Design.
- [ ] Review Excalidraw flow.
- [ ] Confirm unresolved product decisions.

### Decisions to lock
- [ ] Registration model.
- [ ] Login ID prefix.
- [ ] Salary percentage bases.
- [ ] Leave policy.
- [ ] Attendance/holiday policy.
- [ ] Overtime rules.
- [ ] Payroll statutory rules.

**Exit:** requirements are sufficiently defined for implementation.

---

# Phase 1 — Project Foundation

- [ ] Initialize Next.js.
- [ ] TypeScript.
- [ ] Tailwind.
- [ ] shadcn/ui.
- [ ] Supabase.
- [ ] Environment configuration.
- [ ] ESLint.
- [ ] Type checking.
- [ ] Testing setup.
- [ ] Base layout.

**Exit:** application runs cleanly.

---

# Phase 2 — Design System & App Shell

- [ ] Dark-first theme.
- [ ] Brand/logo placeholder.
- [ ] Sidebar.
- [ ] Topbar.
- [ ] Search.
- [ ] Notifications.
- [ ] Avatar menu.
- [ ] Responsive shell.
- [ ] Cards.
- [ ] Tables.
- [ ] Forms.
- [ ] Badges.
- [ ] Modals/drawers.
- [ ] Loading/error/empty states.

**Exit:** application has a coherent HR SaaS shell.

---

# Phase 3 — Authentication

- [ ] Sign In.
- [ ] Sign Up only if final decision allows it.
- [ ] Email verification.
- [ ] Session handling.
- [ ] Logout.
- [ ] Password change.
- [ ] Protected routes.
- [ ] Role resolution.

### If HR/Admin provisioning is selected
- [ ] Admin creates employee.
- [ ] Generate Employee/Login ID.
- [ ] Generate first password.
- [ ] Force/change password flow.

**Exit:** authentication is secure and role-aware.

---

# Phase 4 — Employee Data & Profile

- [ ] Employee schema.
- [ ] Profile page.
- [ ] Personal info.
- [ ] Job info.
- [ ] Private info.
- [ ] Bank details.
- [ ] Resume.
- [ ] Skills.
- [ ] Certifications.
- [ ] Profile picture.
- [ ] Date of joining.
- [ ] PAN/UAN/Emp Code.
- [ ] Employee permissions.

### Employee
- [ ] Edit address.
- [ ] Edit phone.
- [ ] Edit profile picture.

### Admin
- [ ] Edit employee details.

**Exit:** profile and permissions work correctly.

---

# Phase 5 — Employee Cards & Admin Employee Management

- [ ] Employee cards.
- [ ] Avatar.
- [ ] Basic employee info.
- [ ] Attendance status indicator.
- [ ] Click-to-view employee profile.
- [ ] View-only employee information.
- [ ] Search.
- [ ] Filters.
- [ ] Pagination.
- [ ] Employee switching.

**Exit:** Admin can manage and navigate employees safely.

---

# Phase 6 — Attendance

- [ ] Check In.
- [ ] Check Out.
- [ ] Active attendance state.
- [ ] Present.
- [ ] Absent.
- [ ] Half-day.
- [ ] Leave.
- [ ] Daily view.
- [ ] Weekly view.
- [ ] Monthly view if retained.
- [ ] Employee own attendance.
- [ ] Admin all-employee attendance.
- [ ] Date/search/filter controls.
- [ ] Work hours.
- [ ] Break time.
- [ ] Extra hours only after rule definition.

**Exit:** attendance is persistent, permission-safe, and reliable.

---

# Phase 7 — Time Off

- [ ] Paid Time Off.
- [ ] Sick Leave.
- [ ] Unpaid Leave.
- [ ] Allocation display.
- [ ] Available days.
- [ ] Start/end dates.
- [ ] Remarks.
- [ ] Sick certificate upload.
- [ ] Pending.
- [ ] Approved.
- [ ] Rejected.
- [ ] Admin approval.
- [ ] Admin rejection.
- [ ] Admin comments.
- [ ] Employee request history.

**Exit:** full request → review → result flow works.

---

# Phase 8 — Salary Structure

- [ ] Wage type.
- [ ] Monthly wage.
- [ ] Annual wage.
- [ ] Basic salary.
- [ ] HRA.
- [ ] Standard allowance.
- [ ] Performance bonus.
- [ ] LTA.
- [ ] Fixed allowance.
- [ ] PF.
- [ ] Professional tax.
- [ ] Configuration fields.
- [ ] Automatic recalculation.
- [ ] Total <= wage validation.
- [ ] Admin-only editing.

**Exit:** salary structure is deterministic and validated.

---

# Phase 9 — Payroll / Payable Days

- [ ] Attendance-to-payable-days service.
- [ ] Unpaid leave reduction.
- [ ] Missing-attendance reduction.
- [ ] Salary computation pipeline.
- [ ] Employee read-only salary view.
- [ ] Admin payroll view.
- [ ] Payslip architecture if final requirements define it.

**Exit:** payroll does not use fake attendance/payable-day values.

---

# Phase 10 — Dashboard Analytics

### Employee
- [ ] Profile card.
- [ ] Attendance summary.
- [ ] Time-Off summary.
- [ ] Salary shortcut.
- [ ] Recent activity.

### Admin
- [ ] Total employees.
- [ ] Attendance overview.
- [ ] Employee list.
- [ ] Leave approvals.
- [ ] Charts.
- [ ] Search/filter.

**Exit:** all metrics use real application data.

---

# Phase 11 — Notifications & Reports

- [ ] In-app alerts.
- [ ] Email alerts if required.
- [ ] Attendance reports.
- [ ] Salary reports.
- [ ] Salary slips.
- [ ] Analytics.

Only build features that have been finalized.

---

# Phase 12 — Quality & Security

- [ ] Authorization audit.
- [ ] RLS audit.
- [ ] Input validation.
- [ ] Payroll security.
- [ ] Bank-data security.
- [ ] Unit tests.
- [ ] Integration tests.
- [ ] E2E tests.
- [ ] Accessibility.
- [ ] Responsive testing.
- [ ] Performance.
- [ ] Error handling.

---

# Phase 13 — Production

- [ ] Production environment.
- [ ] Database migrations.
- [ ] Secure secrets.
- [ ] Deployment.
- [ ] Smoke tests.
- [ ] Monitoring.
- [ ] Backup/recovery.
- [ ] Final acceptance test.

