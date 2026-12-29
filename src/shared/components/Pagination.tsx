import Link from "next/link";

import {
  applyChange,
  buildHref,
  type AppState,
  type Slot,
} from "@/lib/searchParams";

import { PAGINATION_MIN_HEIGHT_CLASS } from "./paginationLayout";

type PaginationProps = {
  slot: Slot;
  state: AppState;
  pages: number;
};

const LINK_CLASS =
  "rounded-md border border-control bg-surface px-3 py-1 text-sm font-medium text-text hover:border-primary";

export function Pagination({ slot, state, pages }: PaginationProps) {
  const page = state[slot].page;

  function hrefFor(targetPage: number) {
    return buildHref(
      applyChange(state, slot, { type: "page", page: targetPage }),
    );
  }

  return (
    <nav
      aria-label={`Character #${slot} pagination`}
      className={`grid grid-cols-3 items-center gap-3 ${PAGINATION_MIN_HEIGHT_CLASS}`}
    >
      {page > 1 && (
        <Link
          href={hrefFor(page - 1)}
          scroll={false}
          className={`${LINK_CLASS} justify-self-start`}
        >
          Previous
        </Link>
      )}
      <p className="col-start-2 text-center text-sm text-text-muted">
        Page {page} of {pages}
      </p>
      {page < pages && (
        <Link
          href={hrefFor(page + 1)}
          scroll={false}
          className={`${LINK_CLASS} col-start-3 justify-self-end`}
        >
          Next
        </Link>
      )}
    </nav>
  );
}
