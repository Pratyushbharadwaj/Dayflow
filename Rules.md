# Dayflow — AI Coding Rules

## 1. Golden Rule

**Do not invent requirements.**

The AI must implement what is defined in:
1. Current user instruction.
2. `PRD.md`.
3. `Architecture.md`.
4. `Design.md`.
5. `Phases.md`.
6. Existing verified implementation state in `Memory.md`.

If a requirement is unclear or conflicting, stop and identify it rather than silently choosing.

---

# 2. Source Rules

The project has three different source categories:

### Product requirements
- Dayflow PDF
- Excalidraw

### Visual references
- Uploaded HR dashboard screenshots

### Implementation decisions
- Architecture and technical documentation

Never treat a visual screenshot as proof that Dayflow needs a feature.

---

# 3. Conflict Rule

Known source conflict:

- PDF: self-registration with Employee ID, email, password, role.
- Excalidraw: normal employee cannot register; HR/Admin creates the account and system generates credentials.

Until the owner decides, do not hard-code one as an unquestionable product rule.

---

# 4. Security

Never:
- Store plaintext passwords.
- Expose secret keys.
- Trust client-provided role values.
- Allow employee access to another employee's data.
- Expose bank information unnecessarily.
- Expose payroll information without authorization.
- Log passwords, session tokens, bank account numbers, or sensitive salary data.
- Return internal stack traces to users.

Always:
- Validate input.
- Authorize on the server.
- Use database-level protection where supported.
- Protect sensitive endpoints.

---

# 5. Authentication

- Use secure authentication.
- Email verification is required by the formal requirements.
- Handle incorrect credentials with safe error messages.
- Do not reveal whether an account exists unnecessarily.
- Support changing the system-generated first password if HR/Admin provisioning is selected.

---

# 6. Employee Access

Employee can access only their own:
- Profile
- Attendance
- Time Off
- Salary/payroll view

Employee cannot:
- Approve leave.
- Edit another employee.
- Change salary structure.
- Access another employee's private/bank information.

---

# 7. Admin/HR Access

Admin/HR can:
- Manage employee records.
- View employee attendance.
- Manage Time-Off approvals.
- View payroll.
- Update salary structure.

Even Admin features should use authorization rather than merely hiding UI buttons.

---

# 8. Payroll Rules

Do not invent tax or statutory rules.

Source-defined items include:
- Fixed wage.
- Basic salary.
- HRA.
- Standard allowance.
- Performance bonus.
- LTA.
- Fixed allowance.
- PF.
- Professional tax.

Reference configuration includes:
- Basic = 50% of wage.
- HRA = 50% of Basic.
- Performance Bonus = 8.33% reference value.
- LTA = 8.33% reference value.
- Professional Tax = ₹200 reference value.
- PF = 12% employee and 12% employer reference values.
- Fixed Allowance = remaining wage after configured components.

These values must be configurable.

The exact calculation basis for each percentage component must be explicitly defined before production use.

Never assume a statutory rate is universally valid.

---

# 9. Salary Validation

Always validate:

```text
total salary components <= defined wage
```

When wage changes:
- Recalculate dependent components.
- Revalidate totals.
- Persist only valid structures.

---

# 10. Attendance Rules

Attendance statuses:
- Present
- Absent
- Half-day
- Leave

Check In:
- Creates/updates attendance state.
- Successful Check In changes active status to present/green in the reference UI.

Check Out:
- Records checkout.

Attendance data must be usable for payable-day computation.

Do not invent:
- Overtime formulas.
- Holiday rules.
- Weekend rules.
- Grace periods.
- Late penalties.

---

# 11. Leave Rules

Types:
- Paid Time Off
- Sick Leave
- Unpaid Leave

States:
- Pending
- Approved
- Rejected

Admin/HR:
- Approve/reject.
- Add comments.

Employee:
- Submit.
- View status.

Sick leave certificate handling must follow the defined product decision.

---

# 12. Login ID Rule

Reference format:

```text
OI + first2(first name) + first2(last name) + joiningYear + yearlySerial
```

Example:

```text
OIJODO20220001
```

Ensure uniqueness.

Do not assume `OI` is universally appropriate for every future company. Make the prefix configurable if the system becomes multi-company.

---

# 13. Error Handling

Every mutation must handle:
- Validation failure.
- Authorization failure.
- Database failure.
- Network/server failure.

UI should show:
- Human-readable error.
- Retry where appropriate.
- No sensitive implementation details.

---

# 14. Loading / Empty / Error

Every data-driven page must have:

```text
Loading
Success with data
Success with no data
Error
```

Never show blank screens while data loads.

---

# 15. UI Rules

Use the supplied screenshots as inspiration for:
- Premium SaaS quality.
- Dashboard density.
- Sidebar.
- KPI cards.
- Charts.
- Tables.
- Employee cards.
- Attendance grids.
- Filters.
- Search.
- Profile layouts.

Do not copy:
- Brand names.
- Logos.
- Exact employee names.
- Proprietary text.
- Exact artwork.

---

# 16. Design Consistency

Use shared:
- Colors.
- Typography.
- Radius.
- Spacing.
- Button styles.
- Form styles.
- Status badges.

Do not create a separate visual style for every module.

---

# 17. Accessibility

- Keyboard-accessible controls.
- Semantic HTML.
- Visible focus.
- Accessible labels.
- Adequate contrast.
- Status cannot depend on color alone.
- Icon-only actions require accessible names.

---

# 18. AI Implementation Discipline

Before changing code:
1. Read relevant documentation.
2. Inspect existing implementation.
3. Identify dependencies.
4. Make the smallest coherent change.
5. Avoid unrelated refactoring.

After changing code:
1. Run tests.
2. Run type checks.
3. Run lint.
4. Verify authorization.
5. Verify UI states.
6. Update `Memory.md`.

Never claim something is complete if it has not been verified.

---

# 19. Dependency Rules

Prefer the approved stack.

Avoid adding:
- Multiple UI libraries for the same purpose.
- Duplicate date libraries.
- Duplicate form libraries.
- Unnecessary state-management frameworks.

Every new dependency should have a concrete reason.

---

# 20. Mock Data Rule

Mock data is acceptable only for:
- Early UI development.
- Component prototyping.
- Tests.

Production dashboards must not pretend mock data is real.

Use explicit development fixtures.

