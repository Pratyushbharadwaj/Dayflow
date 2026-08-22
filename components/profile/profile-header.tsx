"use client";

import * as React from "react";
import Image from "next/image";
import { Employee, UserRole } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Mail,
  Phone,
  MapPin,
  Building,
  Briefcase,
  Edit3,
  ShieldCheck,
  UserCheck,
} from "lucide-react";

interface ProfileHeaderProps {
  employee: Employee;
  viewerRole: UserRole;
  isSelf: boolean;
  onOpenEdit: () => void;
}

export function ProfileHeader({
  employee,
  viewerRole,
  isSelf,
  onOpenEdit,
}: ProfileHeaderProps) {
  const isAdminOrHr = viewerRole === "admin" || viewerRole === "hr";
  const canEdit = isAdminOrHr || isSelf;

  const roleLabel =
    employee.role === "admin"
      ? "Super Admin"
      : employee.role === "hr"
      ? "HR Officer"
      : "Employee";

  const roleBadgeVariant =
    employee.role === "admin"
      ? "brand"
      : employee.role === "hr"
      ? "info"
      : "default";

  return (
    <div className="rounded-card border border-border bg-surface p-6 shadow-card space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        {/* Left: Avatar & Primary Info */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="relative h-20 w-20 rounded-full border-2 border-brand/40 bg-surface-elevated flex items-center justify-center text-brand font-bold text-2xl overflow-hidden shrink-0 shadow-subtle">
            {employee.profilePictureUrl ? (
              <Image
                src={employee.profilePictureUrl}
                alt={employee.name}
                fill
                sizes="80px"
                className="object-cover"
                unoptimized
              />
            ) : (
              <span>{employee.name.charAt(0).toUpperCase()}</span>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-text-primary">
                {employee.name}
              </h1>
              <Badge variant={roleBadgeVariant} dot>
                {roleLabel}
              </Badge>
              <span className="font-mono text-xs font-semibold text-brand px-2 py-0.5 rounded-md bg-brand/10 border border-brand/20">
                {employee.loginId}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-text-secondary">
              {employee.jobPosition && (
                <span className="flex items-center gap-1.5 text-text-primary font-medium">
                  <Briefcase className="h-3.5 w-3.5 text-brand" />
                  {employee.jobPosition}
                </span>
              )}
              {employee.department && (
                <span className="flex items-center gap-1.5 text-text-muted">
                  <Building className="h-3.5 w-3.5" />
                  {employee.department}
                </span>
              )}
              {employee.company && (
                <span className="hidden sm:inline text-text-muted">
                  • {employee.company}
                </span>
              )}
            </div>

            {/* Contact quick links */}
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-text-muted">
              <span className="flex items-center gap-1 hover:text-text-primary transition-colors">
                <Mail className="h-3 w-3 text-brand" />
                {employee.email}
              </span>
              {employee.phone && (
                <span className="flex items-center gap-1 hover:text-text-primary transition-colors">
                  <Phone className="h-3 w-3 text-status-success" />
                  {employee.phone}
                </span>
              )}
              {employee.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-status-warning" />
                  {employee.location}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        {canEdit && (
          <div className="flex items-center gap-2.5 self-stretch sm:self-auto justify-end pt-2 md:pt-0 border-t md:border-t-0 border-border/60">
            <Button
              onClick={onOpenEdit}
              size="sm"
              variant={isAdminOrHr ? "default" : "secondary"}
              className="gap-2"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>{isAdminOrHr ? "Edit Employee" : "Edit Profile"}</span>
            </Button>
          </div>
        )}
      </div>

      {/* Footer verification tag */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-border/60 text-[11px] text-text-muted">
        <div className="flex items-center gap-1.5 text-status-success">
          <UserCheck className="h-3.5 w-3.5" />
          <span>Active Employee Record</span>
        </div>
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-brand" />
          <span>Dayflow Identity & Role Protection</span>
        </div>
      </div>
    </div>
  );
}
