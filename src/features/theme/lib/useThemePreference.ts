"use client";

import { useEffect, useRef, useState } from "react";

import { saveThemePreference } from "../api/saveThemePreference";

import { applyTheme, writeThemeCookie } from "./themeDocument";
import { parseThemePreference, type ThemePreference } from "./themePreference";
import { createThemeSaveQueue } from "./themeSaveQueue";

const CHANNEL_NAME = "theme";

export function useThemePreference(initialPreference: ThemePreference) {
  const [preference, setPreference] = useState(initialPreference);
  const [enqueueSave] = useState(() =>
    createThemeSaveQueue({
      save: saveThemePreference,
      writeCookie: writeThemeCookie,
    }),
  );
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    const channel = new BroadcastChannel(CHANNEL_NAME);
    // The tab where the user chose already saves it.
    channel.onmessage = (event: MessageEvent<unknown>) => {
      const received = parseThemePreference(event.data);
      applyTheme(received);
      setPreference(received);
    };
    channelRef.current = channel;
    return () => channel.close();
  }, []);

  function choose(next: ThemePreference) {
    applyTheme(next);
    setPreference(next);
    writeThemeCookie(next);
    channelRef.current?.postMessage(next);
    enqueueSave(next);
  }

  return { preference, choose };
}
