"use client";

import { useActionState, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { OAUTH_PROVIDERS } from "@/lib/auth/oauth";
import {
  signIn,
  signInWithProvider,
  signUp,
  type AuthState,
} from "./actions";

export function LoginForm({ initialError }: { initialError: string | null }) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const action = mode === "signin" ? signIn : signUp;
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    action,
    null,
  );
  // Seed with any error the OAuth callback bounced back via the URL.
  const [oauthState, oauthAction, oauthPending] = useActionState<
    AuthState,
    FormData
  >(signInWithProvider, initialError ? { error: initialError } : null);

  const busy = pending || oauthPending;

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm space-y-6 rounded-2xl border border-border bg-card p-6 shadow-xl shadow-black/30">
        <div className="space-y-1">
          <h1 className="flex items-center gap-2 text-lg font-bold tracking-tight">
            <span className="size-2 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]" />
            Backlog Tracker
          </h1>
          <p className="text-sm text-muted-foreground">
            {mode === "signin"
              ? "Sign in to your workspace."
              : "Create an account."}
          </p>
        </div>

        <form action={oauthAction} className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {OAUTH_PROVIDERS.map((provider) => (
              <Button
                key={provider.id}
                type="submit"
                name="provider"
                value={provider.id}
                variant="outline"
                disabled={busy}
              >
                {provider.label}
              </Button>
            ))}
          </div>
          {oauthState?.error && (
            <p className="text-sm text-destructive">{oauthState.error}</p>
          )}
        </form>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          or continue with email
          <span className="h-px flex-1 bg-border" />
        </div>

        <form action={formAction} className="space-y-4">
          {mode === "signup" && (
            <div className="space-y-1.5">
              <Label htmlFor="full_name">Name</Label>
              <Input id="full_name" name="full_name" autoComplete="name" />
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              minLength={6}
              autoComplete={
                mode === "signin" ? "current-password" : "new-password"
              }
            />
          </div>

          {state?.error && (
            <p className="text-sm text-destructive">{state.error}</p>
          )}

          <Button type="submit" className="w-full" disabled={busy}>
            {pending
              ? "Please wait…"
              : mode === "signin"
                ? "Sign in"
                : "Sign up"}
          </Button>
        </form>

        <button
          type="button"
          onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
          className="w-full text-center text-sm text-muted-foreground hover:text-foreground"
        >
          {mode === "signin"
            ? "Need an account? Sign up"
            : "Have an account? Sign in"}
        </button>
      </div>
    </main>
  );
}
