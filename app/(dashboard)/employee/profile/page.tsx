import React from "react";
import { getCurrentUser } from "@/lib/auth/session";
import { getFullEmployeeProfile } from "@/lib/repositories/employee";
import { EmployeeProfileView } from "@/components/profile/employee-profile-view";
import { PageContainer } from "@/components/shell/page-container";
import { EmptyState } from "@/components/ui/empty-state";
import { UserX } from "lucide-react";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function EmployeeProfilePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/sign-in");
  }

  // Load employee profile by user ID or login ID
  const profile = await getFullEmployeeProfile(user.employeeId || user.id);

  if (!profile) {
    return (
      <PageContainer
        title="My Profile"
        description="View and update your personal employee records."
      >
        <EmptyState
          icon={UserX}
          title="Employee Profile Not Found"
          description="Your employee profile record could not be located. Please contact Human Resources."
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title="My Profile"
      description="View and manage your personal records, job assignments, and salary structure."
    >
      <EmployeeProfileView
        initialProfile={profile}
        viewerRole={user.role}
        isSelf={true}
      />
    </PageContainer>
  );
}
