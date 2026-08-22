-- Dayflow HRMS - Phase 5: Attendance Management Schema
-- Sets up attendance table with daily unique constraints, work hours, and RLS policies.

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

-- Indexes for fast date and employee attendance lookups
CREATE INDEX IF NOT EXISTS idx_attendance_employee_id ON public.attendance(employee_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON public.attendance(date);
CREATE INDEX IF NOT EXISTS idx_attendance_status ON public.attendance(status);
CREATE INDEX IF NOT EXISTS idx_attendance_employee_date ON public.attendance(employee_id, date);

-- Enable Row Level Security (RLS)
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;

-- RLS Policies for attendance table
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
