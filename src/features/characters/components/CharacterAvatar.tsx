import Image from "next/image";
import { useState } from "react";

type CharacterAvatarProps = {
  src: string;
  name: string;
};

type LoadStatus = "loading" | "loaded" | "error";

export function CharacterAvatar({ src, name }: CharacterAvatarProps) {
  const [status, setStatus] = useState<LoadStatus>("loading");

  return (
    <span className="relative size-16 shrink-0 overflow-hidden rounded-md bg-surface group-disabled:opacity-60">
      {status === "error" ? (
        <span
          aria-hidden="true"
          className="flex size-full items-center justify-center text-xl font-bold text-text-muted"
        >
          {name.charAt(0)}
        </span>
      ) : (
        <>
          {status === "loading" && (
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-border motion-safe:animate-pulse"
            />
          )}
          <Image
            src={src}
            alt=""
            width={64}
            height={64}
            onLoad={() => setStatus("loaded")}
            onError={() => setStatus("error")}
            className={`size-16 transition-opacity ${status === "loaded" ? "opacity-100" : "opacity-0"}`}
          />
        </>
      )}
    </span>
  );
}
