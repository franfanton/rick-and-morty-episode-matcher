import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

import {
  applyChange,
  buildHref,
  parseSearchParams,
  type ListChange,
  type RawSearchParams,
  type Slot,
} from "./searchParams";

type UpdateOptions = {
  replace?: boolean;
};

// getAll keeps repeated params as arrays, so the first value wins like on the server.
function toRawSearchParams(params: URLSearchParams): RawSearchParams {
  const keys = new Set(params.keys());
  return Object.fromEntries([...keys].map((key) => [key, params.getAll(key)]));
}

export function useUrlState() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const state = parseSearchParams(toRawSearchParams(searchParams));

  function update(
    slot: Slot,
    change: ListChange,
    { replace = false }: UpdateOptions = {},
  ) {
    const href = buildHref(applyChange(state, slot, change));
    if (href === buildHref(state)) return;

    startTransition(() => {
      if (replace) {
        router.replace(href, { scroll: false });
      } else {
        router.push(href, { scroll: false });
      }
    });
  }

  return { state, update, isPending };
}
