import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 text-center">
      <div className="rounded-card border border-border bg-surface p-8 max-w-md w-full shadow-card flex flex-col items-center">
        <div className="h-12 w-12 rounded-full bg-surface-elevated text-brand flex items-center justify-center mb-4 border border-border">
          <FileQuestion className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-semibold text-text-primary mb-2">
          Page not found
        </h2>
        <p className="text-sm text-text-secondary mb-6">
          The page you are looking for does not exist or may have been moved.
        </p>
        <Link href="/" className="w-full">
          <Button variant="default" className="w-full gap-2">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Return Home
          </Button>
        </Link>
      </div>
    </div>
  );
}
