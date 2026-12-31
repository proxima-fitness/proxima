// SPDX-License-Identifier: AGPL-3.0-only

/**
 * @module api/weak-password-gate
 *
 * Server-side `weak_password_gates` reads/writes and browser fetch wrappers
 * for the **Weak password dialog** (ADR 0039 / 04).
 *
 * React Query keys:
 * - `WEAK_PASSWORD_GATE_QUERY_KEY` - `GET /api/weak-password-gate`
 *
 * Depends on: @supabase/supabase-js
 * Used by: /api/weak-password-gate route, TurnstileSignIn, PasswordResetForm,
 *   WeakPasswordDialog
 */
import type { SupabaseClient } from "@supabase/supabase-js";

export const WEAK_PASSWORD_GATE_QUERY_KEY = ["weak-password-gate"] as const;

/** True when the signed-in user has a weak-password gate row. */
export async function getWeakPasswordGate(
    supabase: SupabaseClient,
    userId: string,
): Promise<boolean> {
    const { data, error } = await supabase
        .from("weak_password_gates")
        .select("user_id")
        .eq("user_id", userId)
        .maybeSingle();

    if (error) {
        throw error;
    }

    return data !== null;
}

/**
 * Inserts the gate row for this user. Duplicate insert is success.
 *
 * @param supabase - User-scoped or service-role client
 * @param userId - `public.users (id)`
 */
export async function setWeakPasswordGate(
    supabase: SupabaseClient,
    userId: string,
): Promise<void> {
    const { error } = await supabase
        .from("weak_password_gates")
        .insert({ user_id: userId });

    if (error && error.code !== "23505") {
        throw error;
    }
}

/**
 * Clears the signed-in user's gate row through `clear_weak_password_gate`.
 * Authenticated users cannot DELETE the table directly.
 *
 * @param supabase - User-scoped client
 */
export async function clearWeakPasswordGate(
    supabase: SupabaseClient,
): Promise<void> {
    const { error } = await supabase.rpc("clear_weak_password_gate");

    if (error) {
        throw error;
    }
}

/** Fetches whether the signed-in user's weak-password gate is set. */
export async function fetchWeakPasswordGate(): Promise<boolean> {
    const response = await fetch("/api/weak-password-gate");
    if (response.status === 401) {
        return false;
    }
    if (!response.ok) {
        throw new Error("Failed to fetch weak password gate");
    }
    const body = (await response.json()) as { gated: boolean };
    return body.gated;
}

/** Persists the gate after email login reports `weakPassword`. */
export async function putWeakPasswordGate(): Promise<void> {
    const response = await fetch("/api/weak-password-gate", { method: "PUT" });
    if (!response.ok) {
        throw new Error("Failed to set weak password gate");
    }
}

/** Clears the gate after a successful **Password reset**. */
export async function deleteWeakPasswordGate(): Promise<void> {
    const response = await fetch("/api/weak-password-gate", { method: "DELETE" });
    if (!response.ok) {
        throw new Error("Failed to clear weak password gate");
    }
}
