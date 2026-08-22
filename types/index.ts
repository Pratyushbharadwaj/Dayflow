export type UserRole = "admin" | "hr" | "employee";

export type AttendanceStatus = "present" | "absent" | "half-day" | "half_day" | "leave";

export type TimeOffType = "paid" | "sick" | "unpaid";

export type TimeOffStatus = "pending" | "approved" | "rejected";

export type WageType = "fixed";

export interface Employee {
  id: string;
  authUserId?: string;
  loginId: string;
  role: UserRole;
  name: string;
  email: string;
  phone?: string;
  department?: string;
  jobPosition?: string;
  manager?: string;
  company?: string;
  location?: string;
  dateOfJoining?: string;
  dateOfBirth?: string;
  address?: string;
  personalEmail?: string;
  gender?: string;
  nationality?: string;
  maritalStatus?: string;
  panNumber?: string;
  uanNumber?: string;
  employeeCode?: string;
  profilePictureUrl?: string;
  resumeUrl?: string;
  skills?: string[];
  certifications?: string[];
  about?: string;
  whatILove?: string;
  interestsHobbies?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BankDetails {
  id: string;
  employeeId: string;
  accountNumber: string;
  bankName: string;
  ifscCode: string;
  createdAt: string;
  updatedAt: string;
}

export interface Attendance {
  id: string;
  employeeId: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  workHours?: number;
  breakTime?: number;
  extraHours?: number;
  status: AttendanceStatus;
  createdAt: string;
  updatedAt: string;
}

export type AttendanceRecord = Attendance;

export interface TimeOffRequest {
  id: string;
  employeeId: string;
  employeeName?: string;
  employeeLoginId?: string;
  employeeDepartment?: string;
  type: TimeOffType;
  startDate: string;
  endDate: string;
  daysCount: number;
  remarks?: string;
  attachmentUrl?: string;
  status: TimeOffStatus;
  reviewerId?: string;
  reviewerName?: string;
  reviewerComment?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LeaveAllocation {
  paidAvailable: number;
  paidTotal: number;
  paidUsed: number;
  sickAvailable: number;
  sickTotal: number;
  sickUsed: number;
  unpaidUsed: number;
}

export interface SalaryStructure {
  id: string;
  employeeId: string;
  wage: number;
  wageType: WageType;
  basic: number;
  hra: number;
  standardAllowance: number;
  performanceBonus: number;
  lta: number;
  fixedAllowance: number;
  professionalTax: number;
  employeePf: number;
  employerPf: number;
  effectiveDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeSalaryOverview extends SalaryStructure {
  employeeName?: string;
  employeeLoginId?: string;
  employeeDepartment?: string;
  employeeJobPosition?: string;
}

export interface FullEmployeeProfile {
  employee: Employee;
  bankDetails?: BankDetails | null;
  salaryStructure?: SalaryStructure | null;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  description: string;
  type: "info" | "success" | "warning" | "error";
  read: boolean;
  category: "leave" | "attendance" | "salary" | "system";
  actionUrl?: string;
  createdAt: string;
}

export interface AttendanceReportItem {
  employeeId: string;
  employeeName: string;
  employeeLoginId: string;
  department: string;
  totalDays: number;
  presentDays: number;
  halfDays: number;
  leaveDays: number;
  absentDays: number;
  attendanceRate: number;
  totalWorkHours: number;
}

export interface AttendanceReportSummary {
  period: { startDate: string; endDate: string };
  totalEmployees: number;
  totalWorkingDays: number;
  avgAttendanceRate: number;
  totalPresentDays: number;
  totalLeaveDays: number;
  totalAbsentDays: number;
  totalWorkHours: number;
  items: AttendanceReportItem[];
}

export interface SalaryReportSummary {
  totalEmployees: number;
  totalMonthlyWage: number;
  totalAnnualCtc: number;
  totalBasicSalary: number;
  totalHra: number;
  totalAllowances: number;
  totalPfDeductions: number;
  totalPtDeductions: number;
  totalNetDisbursement: number;
  departmentBreakdown: {
    department: string;
    employeeCount: number;
    totalMonthlyWage: number;
    avgWage: number;
  }[];
  records: EmployeeSalaryOverview[];
}

export interface DepartmentAnalytics {
  department: string;
  employeeCount: number;
  attendanceRate: number;
  totalMonthlyPayroll: number;
  leaveDaysCount: number;
}


