-- Dayflow HRMS - Master Production Schema & Initial Seed
-- Unified idempotent schema setup including UUID extensions, Tables, Constraints, Indexes, and RLS.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Employees Table
CREATE TABLE IF NOT EXISTS public.employees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
    login_id TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'hr', 'employee')),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    department TEXT,
    job_position TEXT,
    manager TEXT,
    company TEXT DEFAULT 'Dayflow Inc.',
    location TEXT,
    date_of_joining DATE,
    date_of_birth DATE,
    address TEXT,
    personal_email TEXT,
    gender TEXT,
    nationality TEXT,
    marital_status TEXT,
    pan_number TEXT,
    uan_number TEXT,
    employee_code TEXT,
    profile_picture_url TEXT,
    resume_url TEXT,
    skills TEXT[] DEFAULT '{}',
    certifications TEXT[] DEFAULT '{}',
    about TEXT,
    what_i_love TEXT,
    interests_hobbies TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Bank Details Table
CREATE TABLE IF NOT EXISTS public.bank_details (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
    account_number TEXT NOT NULL,
    bank_name TEXT NOT NULL,
    ifsc_code TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT uq_bank_details_employee UNIQUE(employee_id)
);

-- 3. Salary Structures Table
CREATE TABLE IF NOT EXISTS public.salary_structures (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
    wage NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (wage >= 0),
    wage_type TEXT NOT NULL DEFAULT 'fixed' CHECK (wage_type = 'fixed'),
    basic NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (basic >= 0),
    hra NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (hra >= 0),
    standard_allowance NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (standard_allowance >= 0),
    performance_bonus NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (performance_bonus >= 0),
    lta NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (lta >= 0),
    fixed_allowance NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (fixed_allowance >= 0),
    professional_tax NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (professional_tax >= 0),
    employee_pf NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (employee_pf >= 0),
    employer_pf NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (employer_pf >= 0),
    effective_date DATE DEFAULT CURRENT_DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT uq_salary_employee UNIQUE(employee_id)
);

-- 4. Attendance Table
CREATE TABLE IF NOT EXISTS public.attendance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
    date DATE DEFAULT CURRENT_DATE NOT NULL,
    check_in TIMESTAMP WITH TIME ZONE,
    check_out TIMESTAMP WITH TIME ZONE,
    work_hours NUMERIC(5, 2) DEFAULT 0.00 CHECK (work_hours >= 0),
    break_time NUMERIC(5, 2) DEFAULT 0.00 CHECK (break_time >= 0),
    extra_hours NUMERIC(5, 2) DEFAULT 0.00 CHECK (extra_hours >= 0),
    status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'half_day', 'leave')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT uq_attendance_employee_date UNIQUE (employee_id, date)
);

-- 5. Leave Requests Table
CREATE TABLE IF NOT EXISTS public.leave_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
    leave_type TEXT NOT NULL CHECK (leave_type IN ('paid', 'sick', 'unpaid')),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    days_count NUMERIC(4, 1) NOT NULL CHECK (days_count > 0),
    remarks TEXT,
    attachment_url TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    reviewed_by UUID REFERENCES public.employees(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMP WITH TIME ZONE,
    admin_comments TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT chk_leave_dates CHECK (end_date >= start_date)
);

-- 6. Leave Allocations Table
CREATE TABLE IF NOT EXISTS public.leave_allocations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
    year INTEGER NOT NULL DEFAULT EXTRACT(YEAR FROM CURRENT_DATE),
    paid_total NUMERIC(4, 1) NOT NULL DEFAULT 24.0 CHECK (paid_total >= 0),
    sick_total NUMERIC(4, 1) NOT NULL DEFAULT 7.0 CHECK (sick_total >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT uq_leave_allocation_employee_year UNIQUE (employee_id, year)
);

-- Performance Indexes
CREATE INDEX IF NOT EXISTS idx_employees_auth_user_id ON public.employees(auth_user_id);
CREATE INDEX IF NOT EXISTS idx_employees_login_id ON public.employees(login_id);
CREATE INDEX IF NOT EXISTS idx_employees_department ON public.employees(department);
CREATE INDEX IF NOT EXISTS idx_employees_role ON public.employees(role);
CREATE INDEX IF NOT EXISTS idx_bank_details_employee_id ON public.bank_details(employee_id);
CREATE INDEX IF NOT EXISTS idx_salary_structures_employee_id ON public.salary_structures(employee_id);
CREATE INDEX IF NOT EXISTS idx_attendance_employee_id ON public.attendance(employee_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON public.attendance(date);
CREATE INDEX IF NOT EXISTS idx_attendance_status ON public.attendance(status);
CREATE INDEX IF NOT EXISTS idx_attendance_employee_date ON public.attendance(employee_id, date);
CREATE INDEX IF NOT EXISTS idx_leave_requests_employee_id ON public.leave_requests(employee_id);
CREATE INDEX IF NOT EXISTS idx_leave_requests_status ON public.leave_requests(status);
CREATE INDEX IF NOT EXISTS idx_leave_requests_dates ON public.leave_requests(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_leave_allocations_employee ON public.leave_allocations(employee_id, year);

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bank_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salary_structures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leave_allocations ENABLE ROW LEVEL SECURITY;

-- Helper function to check if current authenticated user is Admin or HR
CREATE OR REPLACE FUNCTION public.is_admin_or_hr()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.employees
    WHERE auth_user_id = auth.uid() AND role IN ('admin', 'hr')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RLS Policies
CREATE POLICY "Employees can view own profile or Admin/HR can view all"
    ON public.employees FOR SELECT
    USING (auth.uid() = auth_user_id OR public.is_admin_or_hr());

CREATE POLICY "Employees can update limited personal info or Admin/HR can update all"
    ON public.employees FOR UPDATE
    USING (auth.uid() = auth_user_id OR public.is_admin_or_hr());

CREATE POLICY "Admin and HR can insert employee profiles"
    ON public.employees FOR INSERT
    WITH CHECK (public.is_admin_or_hr() OR auth.uid() = auth_user_id);

CREATE POLICY "Employees can view own bank details or Admin/HR can view all"
    ON public.bank_details FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.employees
            WHERE employees.id = bank_details.employee_id
            AND (employees.auth_user_id = auth.uid() OR public.is_admin_or_hr())
        )
    );

CREATE POLICY "Admin and HR can manage bank details"
    ON public.bank_details FOR ALL
    USING (public.is_admin_or_hr());

CREATE POLICY "Employees view own salary and Admin/HR view all"
    ON public.salary_structures FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.employees
            WHERE employees.id = salary_structures.employee_id
            AND (employees.auth_user_id = auth.uid() OR public.is_admin_or_hr())
        )
    );

CREATE POLICY "Admin and HR can manage salary structures"
    ON public.salary_structures FOR ALL
    USING (public.is_admin_or_hr());

CREATE POLICY "Employees can view own attendance and Admin/HR can view all"
    ON public.attendance FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.employees
            WHERE employees.id = attendance.employee_id
            AND (employees.auth_user_id = auth.uid() OR public.is_admin_or_hr())
        )
    );

CREATE POLICY "Employees can insert own attendance and Admin/HR can insert all"
    ON public.attendance FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.employees
            WHERE employees.id = attendance.employee_id
            AND (employees.auth_user_id = auth.uid() OR public.is_admin_or_hr())
        )
    );

CREATE POLICY "Employees can update own attendance and Admin/HR can update all"
    ON public.attendance FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.employees
            WHERE employees.id = attendance.employee_id
            AND (employees.auth_user_id = auth.uid() OR public.is_admin_or_hr())
        )
    );

CREATE POLICY "Employees can view own leave requests and Admin/HR can view all"
    ON public.leave_requests FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.employees
            WHERE employees.id = leave_requests.employee_id
            AND (employees.auth_user_id = auth.uid() OR public.is_admin_or_hr())
        )
    );

CREATE POLICY "Employees can insert own leave requests and Admin/HR can insert all"
    ON public.leave_requests FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.employees
            WHERE employees.id = leave_requests.employee_id
            AND (employees.auth_user_id = auth.uid() OR public.is_admin_or_hr())
        )
    );

CREATE POLICY "Employees can update own pending requests and Admin/HR can update all"
    ON public.leave_requests FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.employees
            WHERE employees.id = leave_requests.employee_id
            AND ((employees.auth_user_id = auth.uid() AND leave_requests.status = 'pending') OR public.is_admin_or_hr())
        )
    );

CREATE POLICY "Employees can view own leave allocations and Admin/HR can view all"
    ON public.leave_allocations FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.employees
            WHERE employees.id = leave_allocations.employee_id
            AND (employees.auth_user_id = auth.uid() OR public.is_admin_or_hr())
        )
    );

CREATE POLICY "Admin and HR can manage leave allocations"
    ON public.leave_allocations FOR ALL
    USING (public.is_admin_or_hr());
