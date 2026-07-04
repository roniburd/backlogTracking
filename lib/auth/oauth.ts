// The social-login providers we offer on the sign-in page. This is the single
// source of truth: the UI renders a button per entry, and the sign-in action
// validates the posted provider against it before handing off to Supabase.
// Provider ids must match Supabase's OAuth provider identifiers.

export const OAUTH_PROVIDERS = [
  { id: "google", label: "Google" },
  { id: "github", label: "GitHub" },
  { id: "azure", label: "Microsoft" },
  { id: "apple", label: "Apple" },
] as const;

export type OAuthProvider = (typeof OAUTH_PROVIDERS)[number]["id"];

const PROVIDER_IDS = new Set<string>(OAUTH_PROVIDERS.map((p) => p.id));

/**
 * Narrows untrusted input (a posted form value) to a supported provider id.
 * Anything not in the allow-list is rejected so we never forward an arbitrary
 * string to Supabase's OAuth flow.
 */
export function isOAuthProvider(value: unknown): value is OAuthProvider {
  return typeof value === "string" && PROVIDER_IDS.has(value);
}
