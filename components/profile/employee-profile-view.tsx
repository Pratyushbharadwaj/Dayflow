"use client";

import * as React from "react";
import { FullEmployeeProfile, UserRole, Employee } from "@/types";
import { ProfileHeader } from "./profile-header";
import { ProfileTabs } from "./profile-tabs";
import { EditSelfProfileDialog } from "./edit-self-profile-dialog";
import { AdminEditEmployeeDialog } from "./admin-edit-employee-dialog";

interface EmployeeProfileViewProps {
  initialProfile: FullEmployeeProfile;
  viewerRole: UserRole;
  isSelf: boolean;
}

export function EmployeeProfileView({
  initialProfile,
  viewerRole,
  isSelf,
}: EmployeeProfileViewProps) {
  const [profile, setProfile] = React.useState(initialProfile);
  const [editDialogOpen, setEditDialogOpen] = React.useState(false);

  const isAdminOrHr = viewerRole === "admin" || viewerRole === "hr";

  const handleUpdateSuccess = (updatedEmployee: Employee) => {
    setProfile((prev) => ({
      ...prev,
      employee: updatedEmployee,
    }));
  };

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <ProfileHeader
        employee={profile.employee}
        viewerRole={viewerRole}
        isSelf={isSelf}
        onOpenEdit={() => setEditDialogOpen(true)}
      />

      {/* Multi-Tab Details */}
      <ProfileTabs
        employee={profile.employee}
        bankDetails={profile.bankDetails}
        salaryStructure={profile.salaryStructure}
        viewerRole={viewerRole}
        isSelf={isSelf}
      />

      {/* Role-guarded Dialogs */}
      {isAdminOrHr ? (
        <AdminEditEmployeeDialog
          employee={profile.employee}
          bankDetails={profile.bankDetails}
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
          onSuccess={handleUpdateSuccess}
        />
      ) : (
        <EditSelfProfileDialog
          employee={profile.employee}
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
          onSuccess={handleUpdateSuccess}
        />
      )}
    </div>
  );
}
