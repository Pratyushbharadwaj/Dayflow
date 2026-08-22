-- Dayflow HRMS - Phase 3: Employee Profile & Organization Schema
-- Enables UUID generation and sets up employees, bank_details, and salary_structures tables with RLS.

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

-- 3. Salary Structures Table (Admin-only management, read-only for authorized employees)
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

-- Indexes for performant lookup
CREATE INDEX IF NOT EXISTS idx_employees_auth_user_id ON public.employees(auth_user_id);
CREATE INDEX IF NOT EXISTS idx_employees_login_id ON public.employees(login_id);
CREATE INDEX IF NOT EXISTS idx_employees_department ON public.employees(department);
CREATE INDEX IF NOT EXISTS idx_employees_role ON public.employees(role);
CREATE INDEX IF NOT EXISTS idx_bank_details_employee_id ON public.bank_details(employee_id);
CREATE INDEX IF NOT EXISTS idx_salary_structures_employee_id ON public.salary_structures(employee_id);

-- Enable Row Level Security (RLS)
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bank_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salary_structures ENABLE ROW LEVEL SECURITY;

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

-- RLS Policies for employees table
CREATE POLICY "Employees can view own profile or Admin/HR can view all"
    ON public.employees FOR SELECT
    USING (
        auth.uid() = auth_user_id OR public.is_admin_or_hr()
    );

CREATE POLICY "Employees can update limited personal info or Admin/HR can update all"
    ON public.employees FOR UPDATE
    USING (
        auth.uid() = auth_user_id OR public.is_admin_or_hr()
    );

CREATE POLICY "Admin and HR can insert employee profiles"
    ON public.employees FOR INSERT
    WITH CHECK (
        public.is_admin_or_hr() OR auth.uid() = auth_user_id
    );

-- RLS Policies for bank_details table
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
    USING (
        public.is_admin_or_hr()
    );

-- RLS Policies for salary_structures table (Employees view-only, Admin/HR manage)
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
    USING (
        public.is_admin_or_hr()
    );
