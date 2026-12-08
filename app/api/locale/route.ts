import { NextResponse } from "next/server";
import { isLocale } from "@/i18n/request";

export async function POST(request: Request) {
  const body: unknown = await request.json();
  if (
    typeof body !== "object" ||
    body === null ||
    !("locale" in body) ||
    typeof body.locale !== "string" ||
    !isLocale(body.locale)
  ) {
    return NextResponse.json({ error: "Unsupported locale." }, { status: 400 });
  }

  const response = NextResponse.json({ locale: body.locale });
  response.cookies.set("NEXT_LOCALE", body.locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  });
  return response;
}
