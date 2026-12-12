import Link from "next/link";

import { PortalBackground } from "./PortalBackground";

type EmptyStateAction = {
  label: string;
  href: string;
};

type EmptyStateProps = {
  message: string;
  action?: EmptyStateAction;
};

export function EmptyState({ message, action }: EmptyStateProps) {
  return (
    <div className="relative flex min-h-48 flex-col items-center justify-center gap-4 overflow-hidden rounded-lg border border-border bg-surface p-6 text-center">
      <PortalBackground />
      <p className="relative text-text wrap-anywhere">{message}</p>
      {action && (
        <Link
          href={action.href}
          scroll={false}
          className="relative font-medium text-primary underline underline-offset-4"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}
