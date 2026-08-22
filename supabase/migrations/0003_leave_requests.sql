-- Dayflow HRMS - Phase 6: Leave / Time-Off Management Schema
-- Sets up leave_requests table with foreign keys, status constraints, and RLS policies.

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

-- Indexes for fast lookups
CREATE INDEX IF NOT EXISTS idx_leave_requests_employee_id ON public.leave_requests(employee_id);
CREATE INDEX IF NOT EXISTS idx_leave_requests_status ON public.leave_requests(status);
CREATE INDEX IF NOT EXISTS idx_leave_requests_dates ON public.leave_requests(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_leave_requests_type ON public.leave_requests(leave_type);

-- Enable Row Level Security (RLS)
ALTER TABLE public.leave_requests ENABLE ROW LEVEL SECURITY;

-- RLS Policies for leave_requests table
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
