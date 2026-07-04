"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { isOAuthProvider } from "@/lib/auth/oauth";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error: string } | null;

export async function signIn(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) return { error: error.message };
  redirect("/dashboard");
}

export async function signUp(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const fullName = String(formData.get("full_name") ?? "").trim();

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });

  if (error) return { error: error.message };
  // Local dev has email confirmations disabled, so the session is active now.
  redirect("/dashboard");
}

export async function signInWithProvider(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const provider = formData.get("provider");
  if (!isOAuthProvider(provider)) {
    return { error: "Unsupported sign-in provider." };
  }

  // The provider must send the browser back to a URL Supabase allow-lists.
  // Derive it from the request origin (present on Server Action POSTs) so the
  // same code works across local, preview, and production.
  const origin = (await headers()).get("origin");
  if (!origin) return { error: "Could not determine the site origin." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: `${origin}/auth/callback` },
  });

  if (error) return { error: error.message };
  if (!data.url) return { error: "Could not start social sign-in." };
  redirect(data.url);
}
