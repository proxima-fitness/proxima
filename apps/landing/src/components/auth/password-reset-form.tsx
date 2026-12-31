// SPDX-License-Identifier: AGPL-3.0-only

"use client";

/**
 * @module password-reset-form
 *
 * Shared **Password reset** form (ADR 0039 / 02). Asks for the new password
 * twice, applies the 8-character rules, and handles an older session with an
 * emailed reauthentication code. On success, signs out other sessions.
 *
 * Depends on: api/authentication, api/weak-password-gate, UI button/input/label.
 * Used by: Settings (**Password reset**); signed-out reset in slice 3.
 */

import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { isAuthWeakPasswordError, type AuthError } from "@supabase/supabase-js";

import {
    reauthenticateUser,
    signOutOtherSessions,
    updateUserPassword,
} from "@/api/authentication";
import {
    deleteWeakPasswordGate,
    WEAK_PASSWORD_GATE_QUERY_KEY,
} from "@/api/weak-password-gate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const PASSWORD_RULE_COPY =
    "At least 8 characters, with upper case, lower case, and a digit.";

interface IPasswordResetFormProps {
    /** Called after the password is saved. Settings omits this and shows confirmation. */
    onSuccess?: () => void;
}

/**
 * Client-side create-password rules matching sign-up and the Auth project.
 *
 * @param password - Candidate password
 * @returns An error message, or `null` when the password meets the rules
 */
function passwordRuleError(password: string): string | null {
    if (password.length < 8) {
        return "Password must be at least 8 characters";
    }
    if (!/[0-9]/.test(password)) {
        return "Password must contain at least one numeric character e.g. 123";
    }
    if (!/[a-z]/.test(password)) {
        return "Password must contain at least one lowercase character";
    }
    if (!/[A-Z]/.test(password)) {
        return "Password must contain at least one uppercase character";
    }
    return null;
}

/**
 * Maps Auth error codes from the parent ADR to user-facing copy.
 *
 * @param error - Auth error from update, reauthenticate, or sign-out
 * @returns Message to show on the form
 */
function passwordResetErrorMessage(error: AuthError): string {
    if (error.code === "otp_expired" || error.code === "reauthentication_not_valid") {
        return "The code is wrong or expired. Request a new one.";
    }
    if (error.code === "same_password") {
        return "Choose a different password.";
    }
    if (error.code === "weak_password") {
        const reasons = isAuthWeakPasswordError(error) ? error.reasons : [];
        const missing: string[] = [];
        if (reasons.includes("length")) {
            missing.push("at least 8 characters");
        }
        if (reasons.includes("characters")) {
            missing.push("upper case, lower case, and a digit");
        }
        if (reasons.includes("pwned")) {
            missing.push("a password that is not known to be leaked");
        }
        if (missing.length === 0) {
            return error.message || PASSWORD_RULE_COPY;
        }
        return `Password is missing ${missing.join(", ")}.`;
    }
    if (
        error.code === "over_email_send_rate_limit" ||
        error.code === "over_request_rate_limit"
    ) {
        return "Wait a minute and try again.";
    }
    return error.message || "Couldn't save the new password.";
}

/**
 * New-password form used on **Settings** and, after a recovery code, signed-out reset.
 *
 * @param onSuccess - Optional callback after a successful save
 */
export function PasswordResetForm({ onSuccess }: IPasswordResetFormProps) {
    const queryClient = useQueryClient();
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [code, setCode] = useState("");
    const [needsCode, setNeedsCode] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [status, setStatus] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const finishSave = async () => {
        try {
            await deleteWeakPasswordGate();
            await queryClient.invalidateQueries({ queryKey: WEAK_PASSWORD_GATE_QUERY_KEY });
        } catch (error) {
            console.error("Failed to clear weak password gate:", error);
        }
        const signOutError = await signOutOtherSessions();
        if (signOutError) {
            setStatus(
                "The password changed, but other devices may still be signed in.",
            );
        } else {
            setStatus("Password saved.");
        }
        onSuccess?.();
    };

    const sendCode = async () => {
        const reauthError = await reauthenticateUser();
        if (reauthError) {
            setError(passwordResetErrorMessage(reauthError));
            return;
        }
        setNeedsCode(true);
        setError(null);
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setError(null);

        const ruleError = passwordRuleError(password);
        if (ruleError) {
            setError(ruleError);
            return;
        }
        if (password !== confirmPassword) {
            setError("Passwords must match.");
            return;
        }
        if (needsCode && code.trim().length === 0) {
            setError("Enter the code from your email.");
            return;
        }

        setIsLoading(true);
        try {
            const updateError = await updateUserPassword(
                password,
                needsCode ? code.trim() : undefined,
            );
            if (updateError?.code === "reauthentication_needed") {
                await sendCode();
                return;
            }
            if (updateError) {
                setError(passwordResetErrorMessage(updateError));
                return;
            }
            await finishSave();
        } finally {
            setIsLoading(false);
        }
    };

    const handleResend = async () => {
        setIsLoading(true);
        setError(null);
        try {
            await sendCode();
        } finally {
            setIsLoading(false);
        }
    };

    if (status) {
        return <p className="text-sm">{ status }</p>;
    }

    return (
        <form onSubmit={ (event) => void handleSubmit(event) } className="space-y-4">
            <p className="text-sm text-muted-foreground">{ PASSWORD_RULE_COPY }</p>
            <div className="grid gap-2">
                <Label htmlFor="password-reset-new">New password</Label>
                <Input
                    id="password-reset-new"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={ password }
                    onChange={ (event) => setPassword(event.target.value) }
                />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="password-reset-confirm">Confirm password</Label>
                <Input
                    id="password-reset-confirm"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={ confirmPassword }
                    onChange={ (event) => setConfirmPassword(event.target.value) }
                />
            </div>
            { needsCode ? (
                <div className="grid gap-2">
                    <Label htmlFor="password-reset-code">Email code</Label>
                    <Input
                        id="password-reset-code"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        required
                        value={ code }
                        onChange={ (event) => setCode(event.target.value) }
                    />
                    <Button
                        type="button"
                        variant="outline"
                        disabled={ isLoading }
                        onClick={ () => void handleResend() }
                    >
                        Send a new code
                    </Button>
                </div>
            ) : null }
            { error ? <p className="text-sm text-red-500">{ error }</p> : null }
            <Button type="submit" disabled={ isLoading }>
                { isLoading ? "Saving…" : "Save new password" }
            </Button>
        </form>
    );
}
