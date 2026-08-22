"use client";

import * as React from "react";
import { Employee } from "@/types";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateSelfProfileAction } from "@/lib/employee/actions";
import { UserCheck, AlertCircle, Loader2 } from "lucide-react";

interface EditSelfProfileDialogProps {
  employee: Employee;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (updated: Employee) => void;
}

export function EditSelfProfileDialog({
  employee,
  open,
  onOpenChange,
  onSuccess,
}: EditSelfProfileDialogProps) {
  const [phone, setPhone] = React.useState(employee.phone || "");
  const [address, setAddress] = React.useState(employee.address || "");
  const [profilePictureUrl, setProfilePictureUrl] = React.useState(employee.profilePictureUrl || "");
  const [about, setAbout] = React.useState(employee.about || "");
  const [whatILove, setWhatILove] = React.useState(employee.whatILove || "");
  const [interestsHobbies, setInterestsHobbies] = React.useState(employee.interestsHobbies || "");

  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>({});

  // Reset form whenever dialog opens with latest employee state
  React.useEffect(() => {
    if (open) {
      setPhone(employee.phone || "");
      setAddress(employee.address || "");
      setProfilePictureUrl(employee.profilePictureUrl || "");
      setAbout(employee.about || "");
      setWhatILove(employee.whatILove || "");
      setInterestsHobbies(employee.interestsHobbies || "");
      setErrorMessage(null);
      setFieldErrors({});
    }
  }, [open, employee]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    setFieldErrors({});

    try {
      const res = await updateSelfProfileAction(employee.id, {
        phone,
        address,
        profilePictureUrl: profilePictureUrl || undefined,
        about,
        whatILove,
        interestsHobbies,
      });

      if (!res.success) {
        setErrorMessage(res.error || "Failed to update profile.");
        if (res.fieldErrors) {
          setFieldErrors(res.fieldErrors);
        }
        return;
      }

      if (res.data) {
        onSuccess?.(res.data);
      }
      onOpenChange(false);
    } catch {
      setErrorMessage("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange} className="max-w-lg">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <UserCheck className="h-5 w-5 text-brand" />
          <span>Edit Personal Profile</span>
        </DialogTitle>
        <DialogDescription>
          Update your contact information, address, and personal statements.
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMessage && (
          <div className="p-3 rounded-input bg-status-danger-bg border border-status-danger/30 text-xs text-status-danger flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <DialogContent className="space-y-3.5 max-h-[60vh] overflow-y-auto pr-1">
          {/* Phone */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-text-primary">Phone / Mobile</label>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              error={fieldErrors.phone?.[0]}
            />
          </div>

          {/* Address */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-text-primary">Residing Address</label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Full residential address"
              rows={2}
              className="w-full rounded-input border border-border bg-surface-elevated p-2 text-xs text-text-primary placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:border-brand"
            />
            {fieldErrors.address?.[0] && (
              <p className="text-[11px] text-status-danger">{fieldErrors.address[0]}</p>
            )}
          </div>

          {/* Profile Picture URL */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-text-primary">Profile Picture URL</label>
            <Input
              value={profilePictureUrl}
              onChange={(e) => setProfilePictureUrl(e.target.value)}
              placeholder="https://example.com/avatar.jpg"
              error={fieldErrors.profilePictureUrl?.[0]}
            />
          </div>

          {/* About */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-text-primary">About</label>
            <textarea
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              placeholder="Brief professional summary"
              rows={2}
              className="w-full rounded-input border border-border bg-surface-elevated p-2 text-xs text-text-primary placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:border-brand"
            />
          </div>

          {/* What I Love */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-text-primary">What I Love About My Job</label>
            <textarea
              value={whatILove}
              onChange={(e) => setWhatILove(e.target.value)}
              placeholder="What motivates you at work"
              rows={2}
              className="w-full rounded-input border border-border bg-surface-elevated p-2 text-xs text-text-primary placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:border-brand"
            />
          </div>

          {/* Interests & Hobbies */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-text-primary">Interests & Hobbies</label>
            <textarea
              value={interestsHobbies}
              onChange={(e) => setInterestsHobbies(e.target.value)}
              placeholder="Your passions and hobbies"
              rows={2}
              className="w-full rounded-input border border-border bg-surface-elevated p-2 text-xs text-text-primary placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:border-brand"
            />
          </div>
        </DialogContent>

        <DialogFooter className="flex items-center justify-end gap-2 pt-2 border-t border-border">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={isLoading} className="gap-2">
            {isLoading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <span>Save Changes</span>
            )}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
