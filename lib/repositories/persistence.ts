import fs from "fs";
import path from "path";
import { Employee, BankDetails, SalaryStructure, Attendance, TimeOffRequest, LeaveAllocation } from "@/types";

export interface DayflowLocalDbStore {
  employees: Employee[];
  attendance: Attendance[];
  leaveRequests: TimeOffRequest[];
  salaryStructures: Record<string, SalaryStructure>;
  bankDetails: Record<string, BankDetails>;
  leaveAllocations: Record<string, LeaveAllocation>;
}

const DATA_DIR = path.join(process.cwd(), ".data");
const STORE_PATH = path.join(DATA_DIR, "dayflow-local-db.json");

let cachedStore: DayflowLocalDbStore | null = null;

export function getInitialStore(): DayflowLocalDbStore {
  return {
    employees: [
      {
        id: "emp-001",
        authUserId: "user-emp-001",
        loginId: "OIJODO20220001",
        role: "employee",
        name: "John Doe",
        email: "employee@company.com",
        personalEmail: "john.doe.personal@example.com",
        phone: "+91 98765 43210",
        department: "Engineering",
        jobPosition: "Senior Full Stack Engineer",
        manager: "Sarah Jenkins",
        company: "Dayflow Technologies Ltd.",
        location: "Bangalore, India",
        dateOfJoining: "2022-04-15",
        dateOfBirth: "1994-08-22",
        address: "Flat 402, Green Glen Layout, Bellandur, Bangalore 560103",
        gender: "Male",
        nationality: "Indian",
        maritalStatus: "Single",
        panNumber: "ABCDE1234F",
        uanNumber: "100904587632",
        employeeCode: "EMP-2022-089",
        profilePictureUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop",
        skills: ["TypeScript", "Next.js", "React", "PostgreSQL", "Node.js", "Tailwind CSS"],
        certifications: ["AWS Certified Solutions Architect", "Professional Scrum Master I"],
        about: "Passionate software engineer focused on building resilient web architectures and clean user interfaces.",
        whatILove: "Solving tough algorithmic challenges and mentoring junior engineers.",
        interestsHobbies: "Open source contributing, Chess, Weekend cycling, and specialty coffee brewing.",
        createdAt: "2022-04-15T09:00:00Z",
        updatedAt: "2026-08-20T10:30:00Z",
      },
      {
        id: "adm-001",
        authUserId: "user-adm-001",
        loginId: "OIADM20260001",
        role: "admin",
        name: "Sarah Jenkins",
        email: "admin@company.com",
        personalEmail: "sarah.jenkins.personal@example.com",
        phone: "+91 99887 76655",
        department: "Human Resources",
        jobPosition: "VP of People & Operations",
        manager: "Executive Board",
        company: "Dayflow Technologies Ltd.",
        location: "Bangalore, India",
        dateOfJoining: "2020-01-10",
        dateOfBirth: "1988-11-14",
        address: "Villa 12, Palm Meadows, Whitefield, Bangalore 560066",
        gender: "Female",
        nationality: "Indian",
        maritalStatus: "Married",
        panNumber: "FGHIJ5678K",
        uanNumber: "100904587633",
        employeeCode: "ADM-2020-001",
        skills: ["People Operations", "Talent Acquisition", "Compensation", "Labor Laws", "HR Strategy"],
        certifications: ["SHRM-SCP", "Certified Compensation Professional"],
        about: "HR leadership professional passionate about scaling culture, fair compensation, and operational excellence.",
        whatILove: "Designing employee experience frameworks that empower high-performing engineering teams.",
        interestsHobbies: "Classical piano, Marathon running, and reading behavioral economics.",
        createdAt: "2020-01-10T09:00:00Z",
        updatedAt: "2026-08-20T10:30:00Z",
      },
      {
        id: "hr-001",
        authUserId: "user-hr-001",
        loginId: "OIHR20260001",
        role: "hr",
        name: "Alex Rivera",
        email: "hr@company.com",
        personalEmail: "alex.rivera.personal@example.com",
        phone: "+91 98111 22334",
        department: "Human Resources",
        jobPosition: "HR Business Partner",
        manager: "Sarah Jenkins",
        company: "Dayflow Technologies Ltd.",
        location: "Bangalore, India",
        dateOfJoining: "2023-06-01",
        dateOfBirth: "1992-05-18",
        address: "B-201, Sobha Dream Acres, Panathur, Bangalore 560087",
        gender: "Non-binary",
        nationality: "Indian",
        maritalStatus: "Single",
        panNumber: "KLMNO9012P",
        uanNumber: "100904587634",
        employeeCode: "HR-2023-014",
        skills: ["Employee Relations", "Conflict Resolution", "Performance Management", "HR Analytics"],
        certifications: ["PHR", "Certified Diversity Professional"],
        about: "Empathetic HR professional dedicated to smooth employee onboarding, grievance resolution, and inclusion.",
        whatILove: "Connecting with employees and resolving workplace challenges creatively.",
        interestsHobbies: "Bouldering, Photography, and Podcasting on modern workplace trends.",
        createdAt: "2023-06-01T09:00:00Z",
        updatedAt: "2026-08-20T10:30:00Z",
      },
    ],
    attendance: [
      {
        id: "att-001",
        employeeId: "emp-001",
        date: "2026-08-18",
        checkIn: "2026-08-18T09:00:00Z",
        checkOut: "2026-08-18T18:00:00Z",
        workHours: 9.0,
        breakTime: 1.0,
        extraHours: 0.0,
        status: "present",
        createdAt: "2026-08-18T09:00:00Z",
        updatedAt: "2026-08-18T18:00:00Z",
      },
      {
        id: "att-002",
        employeeId: "emp-001",
        date: "2026-08-19",
        checkIn: "2026-08-19T09:15:00Z",
        checkOut: "2026-08-19T18:15:00Z",
        workHours: 9.0,
        breakTime: 1.0,
        extraHours: 0.0,
        status: "present",
        createdAt: "2026-08-19T09:15:00Z",
        updatedAt: "2026-08-19T18:15:00Z",
      },
      {
        id: "att-003",
        employeeId: "emp-001",
        date: "2026-08-20",
        checkIn: "2026-08-20T08:55:00Z",
        checkOut: "2026-08-20T17:55:00Z",
        workHours: 9.0,
        breakTime: 1.0,
        extraHours: 0.0,
        status: "present",
        createdAt: "2026-08-20T08:55:00Z",
        updatedAt: "2026-08-20T17:55:00Z",
      },
      {
        id: "att-004",
        employeeId: "adm-001",
        date: "2026-08-20",
        checkIn: "2026-08-20T09:00:00Z",
        checkOut: "2026-08-20T18:00:00Z",
        workHours: 9.0,
        breakTime: 1.0,
        extraHours: 0.0,
        status: "present",
        createdAt: "2026-08-20T09:00:00Z",
        updatedAt: "2026-08-20T18:00:00Z",
      },
    ],
    leaveRequests: [
      {
        id: "leave-001",
        employeeId: "emp-001",
        type: "paid",
        startDate: "2026-08-10",
        endDate: "2026-08-12",
        daysCount: 3,
        status: "approved",
        remarks: "Annual family vacation",
        createdAt: "2026-08-01T10:00:00Z",
        updatedAt: "2026-08-02T14:00:00Z",
      },
      {
        id: "leave-002",
        employeeId: "emp-001",
        type: "sick",
        startDate: "2026-08-25",
        endDate: "2026-08-25",
        daysCount: 1,
        status: "pending",
        remarks: "Doctor appointment",
        createdAt: "2026-08-20T09:30:00Z",
        updatedAt: "2026-08-20T09:30:00Z",
      },
      {
        id: "leave-003",
        employeeId: "emp-001",
        type: "unpaid",
        startDate: "2026-09-01",
        endDate: "2026-09-05",
        daysCount: 5,
        status: "rejected",
        remarks: "Personal travel",
        reviewerComment: "High team workload scheduled for sprint release",
        createdAt: "2026-08-15T11:00:00Z",
        updatedAt: "2026-08-16T16:00:00Z",
      },
    ],
    salaryStructures: {
      "emp-001": {
        id: "sal-001",
        employeeId: "emp-001",
        wage: 50000,
        wageType: "fixed",
        basic: 25000,
        hra: 12500,
        standardAllowance: 4167,
        performanceBonus: 2082.5,
        lta: 2082.5,
        fixedAllowance: 4168,
        professionalTax: 200,
        employeePf: 3000,
        employerPf: 3000,
        effectiveDate: "2026-01-01",
        createdAt: "2026-01-01T00:00:00Z",
        updatedAt: "2026-08-20T10:00:00Z",
      },
      "adm-001": {
        id: "sal-002",
        employeeId: "adm-001",
        wage: 80000,
        wageType: "fixed",
        basic: 40000,
        hra: 20000,
        standardAllowance: 4167,
        performanceBonus: 3333,
        lta: 3333,
        fixedAllowance: 9167,
        professionalTax: 200,
        employeePf: 4800,
        employerPf: 4800,
        effectiveDate: "2026-01-01",
        createdAt: "2026-01-01T00:00:00Z",
        updatedAt: "2026-08-20T10:00:00Z",
      },
      "hr-001": {
        id: "sal-003",
        employeeId: "hr-001",
        wage: 45000,
        wageType: "fixed",
        basic: 22500,
        hra: 11250,
        standardAllowance: 4167,
        performanceBonus: 1875,
        lta: 1875,
        fixedAllowance: 3333,
        professionalTax: 200,
        employeePf: 2700,
        employerPf: 2700,
        effectiveDate: "2026-01-01",
        createdAt: "2026-01-01T00:00:00Z",
        updatedAt: "2026-08-20T10:00:00Z",
      },
    },
    bankDetails: {
      "emp-001": {
        id: "bank-001",
        employeeId: "emp-001",
        accountNumber: "98765432101234",
        bankName: "HDFC Bank Ltd.",
        ifscCode: "HDFC0001234",
        createdAt: "2022-04-15T09:00:00Z",
        updatedAt: "2026-08-20T10:30:00Z",
      },
      "adm-001": {
        id: "bank-002",
        employeeId: "adm-001",
        accountNumber: "12345678909876",
        bankName: "ICICI Bank Ltd.",
        ifscCode: "ICIC0005678",
        createdAt: "2020-01-10T09:00:00Z",
        updatedAt: "2026-08-20T10:30:00Z",
      },
      "hr-001": {
        id: "bank-003",
        employeeId: "hr-001",
        accountNumber: "56789012345678",
        bankName: "State Bank of India",
        ifscCode: "SBIN0009012",
        createdAt: "2023-06-01T09:00:00Z",
        updatedAt: "2026-08-20T10:30:00Z",
      },
    },
    leaveAllocations: {
      "emp-001": {
        paidAvailable: 22,
        paidTotal: 24,
        paidUsed: 2,
        sickAvailable: 6,
        sickTotal: 7,
        sickUsed: 1,
        unpaidUsed: 0,
      },
      "adm-001": {
        paidAvailable: 24,
        paidTotal: 24,
        paidUsed: 0,
        sickAvailable: 7,
        sickTotal: 7,
        sickUsed: 0,
        unpaidUsed: 0,
      },
      "hr-001": {
        paidAvailable: 24,
        paidTotal: 24,
        paidUsed: 0,
        sickAvailable: 7,
        sickTotal: 7,
        sickUsed: 0,
        unpaidUsed: 0,
      },
    },
  };
}

export function loadLocalStore(): DayflowLocalDbStore {
  if (cachedStore) return cachedStore;

  try {
    if (fs.existsSync(STORE_PATH)) {
      const data = fs.readFileSync(STORE_PATH, "utf-8");
      const parsed = JSON.parse(data) as DayflowLocalDbStore;
      cachedStore = {
        ...getInitialStore(),
        ...parsed,
        employees: parsed.employees || getInitialStore().employees,
        attendance: parsed.attendance || getInitialStore().attendance,
        leaveRequests: parsed.leaveRequests || getInitialStore().leaveRequests,
        salaryStructures: { ...getInitialStore().salaryStructures, ...(parsed.salaryStructures || {}) },
        bankDetails: { ...getInitialStore().bankDetails, ...(parsed.bankDetails || {}) },
        leaveAllocations: { ...getInitialStore().leaveAllocations, ...(parsed.leaveAllocations || {}) },
      };
      return cachedStore;
    }
  } catch (err) {
    console.error("Failed to load disk store:", err);
  }

  cachedStore = getInitialStore();
  saveLocalStore(cachedStore);
  return cachedStore;
}

export function saveLocalStore(store: DayflowLocalDbStore): void {
  cachedStore = store;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to write to disk store:", err);
  }
}

export function resetLocalStore(): DayflowLocalDbStore {
  const initial = getInitialStore();
  saveLocalStore(initial);
  return initial;
}
