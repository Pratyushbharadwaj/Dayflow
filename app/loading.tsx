import { Spinner } from "@/components/ui/spinner";

export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-text-secondary gap-3">
      <Spinner size="lg" />
      <p className="text-sm text-text-muted animate-pulse">Loading Dayflow...</p>
    </div>
  );
}
