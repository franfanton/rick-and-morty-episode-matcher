"use client";

type ErrorPageProps = {
  error: unknown;
  retry: () => void;
};

export default function ErrorPage({ retry }: ErrorPageProps) {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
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
