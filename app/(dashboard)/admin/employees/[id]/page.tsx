import React from "react";
import Link from "next/link";
import { requireAdminOrHr } from "@/lib/auth/session";
import { getFullEmployeeProfile } from "@/lib/repositories/employee";
import { EmployeeProfileView } from "@/components/profile/employee-profile-view";
import { PageContainer } from "@/components/shell/page-container";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ArrowLeft, UserX } from "lucide-react";

export const dynamic = "force-dynamic";

interface AdminEmployeeDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminEmployeeDetailPage({ params }: AdminEmployeeDetailPageProps) {
  const adminUser = await requireAdminOrHr();
  const { id } = await params;

  const profile = await getFullEmployeeProfile(id);

  if (!profile) {
    return (
      <PageContainer
        title="Employee Profile"
        description="Detailed employee records and administrative management."
        actions={
          <Link href="/dashboard/admin/employees">
            <Button size="sm" variant="secondary" className="gap-1.5">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Directory</span>
            </Button>
          </Link>
        }
      >
        <EmptyState
          icon={UserX}
          title="Employee Not Found"
          description={`No employee profile exists with identifier "${id}".`}
        />
      </PageContainer>
    );
  }

  const isSelf =
    adminUser.employeeId === profile.employee.id ||
    adminUser.id === profile.employee.id ||
    adminUser.id === profile.employee.authUserId;

  return (
    <PageContainer
      title={`Employee Profile — ${profile.employee.name}`}
      description="Full employee records with administrative editing authority."
      actions={
        <Link href="/dashboard/admin/employees">
          <Button size="sm" variant="secondary" className="gap-1.5">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Directory</span>
          </Button>
        </Link>
      }
    >
      <EmployeeProfileView
        initialProfile={profile}
        viewerRole={adminUser.role}
        isSelf={isSelf}
      />
    </PageContainer>
  );
}
