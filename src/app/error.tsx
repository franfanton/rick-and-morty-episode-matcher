"use client";

import { PAGE_CONTAINER_CLASS } from "./pageContainer";

type ErrorPageProps = {
  error: unknown;
  retry: () => void;
};

export default function ErrorPage({ retry }: ErrorPageProps) {
  return (
    <main className={`${PAGE_CONTAINER_CLASS} flex-1 py-6`}>
      <div
        role="alert"
        className="flex flex-col items-center gap-4 rounded-lg border border-border bg-surface p-6 text-center"
      >
        <p className="text-text">Something went wrong.</p>
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-md bg-primary px-4 py-2 font-medium text-background"
        >
          Retry
        </button>
      </div>
    </main>
  );
}
