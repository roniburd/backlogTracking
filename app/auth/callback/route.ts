import { NextResponse } from "next/server";

import { safeInternalPath } from "@/lib/safe-redirect";
import { createClient } from "@/lib/supabase/server";

/**
 * OAuth redirect target. After the user authenticates with a social provider,
 * Supabase sends them here with a one-time `code`. We exchange it for a session
 * (which sets the auth cookies on the response) and forward the user on. This is
 * a route handler, not a Server Action, because it's a third-party callback.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeInternalPath(searchParams.get("next"), "/dashboard");

  const loginWithError = (message: string) =>
    NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(message)}`,
    );

  // Providers append `error`/`error_description` when the user cancels or the
  // grant fails; surface that instead of a bare "no code" message.
  const providerError = searchParams.get("error_description");
  if (providerError) return loginWithError(providerError);
  if (!code) return loginWithError("Sign-in was cancelled or failed.");

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return loginWithError(error.message);

  // Behind Vercel's proxy the internal `origin` isn't the public host, so honor
  // the forwarded host when present (local dev keeps using the request origin).
  const forwardedHost = request.headers.get("x-forwarded-host");
  const isLocal = process.env.NODE_ENV === "development";
  const base = !isLocal && forwardedHost ? `https://${forwardedHost}` : origin;

  return NextResponse.redirect(`${base}${next}`);
}
