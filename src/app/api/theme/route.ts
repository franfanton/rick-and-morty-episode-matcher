import { NextResponse } from "next/server";
import { z } from "zod";

import { THEME_COOKIE_NAME } from "@/config/constants";
import {
  THEME_COOKIE_ATTRIBUTES,
  themePreferenceSchema,
} from "@/features/theme/lib/themePreference";

const bodySchema = z.object({ preference: themePreferenceSchema });

export async function PUT(request: Request) {
  const json: unknown = await request.json().catch(() => null);
  const body = bodySchema.safeParse(json);
  if (!body.success) return new NextResponse(null, { status: 400 });

  const { preference } = body.data;
  const response = new NextResponse(null, { status: 204 });
  if (preference === "system") {
    response.cookies.set(THEME_COOKIE_NAME, "", {
      ...THEME_COOKIE_ATTRIBUTES,
      maxAge: 0,
    });
  } else {
    response.cookies.set(
      THEME_COOKIE_NAME,
      preference,
      THEME_COOKIE_ATTRIBUTES,
    );
  }
  return response;
}
