-- Dayflow HRMS - Phase 6/9: Leave Allocations & Entitlement Schema
-- Sets up leave_allocations table with yearly entitlements and RLS policies.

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

-- Index for performant queries
CREATE INDEX IF NOT EXISTS idx_leave_allocations_employee ON public.leave_allocations(employee_id, year);

-- Enable Row Level Security
ALTER TABLE public.leave_allocations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for leave_allocations table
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
    USING (
        public.is_admin_or_hr()
    );
