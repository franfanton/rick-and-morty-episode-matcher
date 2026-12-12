"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

type ErrorStateProps = {
  message: string;
};

export function ErrorState({ message }: ErrorStateProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleRetry() {
    if (isPending) return;
    startTransition(() => router.refresh());
  }

  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-4 rounded-lg border border-border bg-surface p-6 text-center"
    >
      <p className="text-text">{message}</p>
      <button
        type="button"
        onClick={handleRetry}
        aria-disabled={isPending || undefined}
        className="rounded-md bg-primary px-4 py-2 font-medium text-background aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
      >
        Retry
      </button>
    </div>
  );
}
