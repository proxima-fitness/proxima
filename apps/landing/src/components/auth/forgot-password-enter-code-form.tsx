// SPDX-License-Identifier: AGPL-3.0-only

"use client";

/**
 * @module forgot-password-enter-code-form
 *
 * Signed-out **Password reset** code step (ADR 0039). Verifies the emailed
 * recovery code, then shows the shared password form. Success goes to
 * **Sign-in return**.
 *
 * Depends on: TurnstileResetPassword, PasswordResetForm, api/authentication, sign-in-return.
 * Used by: auth forgot-password enter-code page.
 */
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { AuthError } from "@supabase/supabase-js";
import { TurnstileResetPassword } from "./TurnstileResetPassword";
import { PasswordResetForm } from "./password-reset-form";
import { verifyRecoveryOtp } from "@/api/authentication";
import {
    buildAuthLoginHrefFromNext,
    sanitizeSignInReturn,
} from "@/lib/sign-in-return";

const CODE_SENT_MESSAGE = "If an account exists for that email, we sent a code.";

type TForgotPasswordEnterCodeFormProps = React.ComponentPropsWithoutRef<"div"> & {
    initialEmail?: string;
    redirectPath?: string;
};

/**
 * Maps recovery and rate-limit Auth codes to the parent ADR copy.
 *
 * @param error - Auth error from sending or verifying a code
 * @returns Message to show on the form
 */
function recoveryErrorMessage(error: AuthError): string {
    if (error.code === "otp_expired" || error.code === "reauthentication_not_valid") {
        return "The code is wrong or expired. Request a new one.";
    }
    if (
        error.code === "over_email_send_rate_limit" ||
        error.code === "over_request_rate_limit"
    ) {
        return "Wait a minute and try again.";
    }
    return error.message || "Couldn't complete Password reset.";
}

/**
 * Code card for signed-out **Password reset**. The mail link lands here.
 *
 * @param initialEmail - Address from the send step, when present
 * @param redirectPath - **Sign-in return** candidate; sanitized before use
 */
export function ForgotPasswordEnterCodeForm({
    className,
    initialEmail = "",
    redirectPath = "/",
    ...props
}: TForgotPasswordEnterCodeFormProps) {
    const router = useRouter();
    const safeRedirectPath = sanitizeSignInReturn(redirectPath);

    const [email, setEmail] = useState(initialEmail);
    const [code, setCode] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [turnstileOpen, setTurnstileOpen] = useState(false);
    const [passwordStep, setPasswordStep] = useState(false);

    const handleCodeSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setError(null);
        if (email.trim().length === 0) {
            setError("Enter your email.");
            return;
        }
        if (code.trim().length === 0) {
            setError("Enter the code from your email.");
            return;
        }
        setIsLoading(true);
        try {
            const verifyError = await verifyRecoveryOtp(email.trim(), code.trim());
            if (verifyError) {
                setError(recoveryErrorMessage(verifyError));
                return;
            }
            setPasswordStep(true);
        } finally {
            setIsLoading(false);
        }
    };

    const handleResend = () => {
        setError(null);
        if (email.trim().length === 0) {
            setError("Enter your email.");
            return;
        }
        setIsLoading(true);
        setTurnstileOpen(true);
    };

    const handleCodeSent = () => {
        setTurnstileOpen(false);
        setIsLoading(false);
        setError(null);
    };

    const handleSendError = (sendError: AuthError) => {
        setTurnstileOpen(false);
        setIsLoading(false);
        setError(recoveryErrorMessage(sendError));
    };

    return (
        <div className={ cn("flex flex-col gap-6", className) } { ...props }>
            <Card className="bg-lightGray dark:bg-extraDarkGray dark:text-white">
                <CardHeader>
                    <CardTitle className="text-2xl">Password reset</CardTitle>
                    <CardDescription>
                        { passwordStep
                            ? "Choose a new password."
                            : "Enter the code from your email." }
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    { passwordStep ? (
                        <PasswordResetForm
                            onSuccess={ () => {
                                router.push(safeRedirectPath);
                            } }
                        />
                    ) : (
                        <form onSubmit={ (event) => void handleCodeSubmit(event) }>
                            <div className="flex flex-col gap-6">
                                <p className="text-sm text-muted-foreground">{ CODE_SENT_MESSAGE }</p>
                                <div className="grid gap-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="lifter@proximafitness.com"
                                        required
                                        value={ email }
                                        onChange={ (event) => setEmail(event.target.value) }
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="recovery-code">Email code</Label>
                                    <Input
                                        id="recovery-code"
                                        type="text"
                                        inputMode="numeric"
                                        autoComplete="one-time-code"
                                        required
                                        value={ code }
                                        onChange={ (event) => setCode(event.target.value) }
                                    />
                                </div>
                                { error ? <p className="text-sm text-red-500">{ error }</p> : null }
                                <Button
                                    type="submit"
                                    className="w-full bg-lightSecondary text-white"
                                    disabled={ isLoading }
                                >
                                    { isLoading && !turnstileOpen ? "Checking..." : "Continue" }
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={ isLoading }
                                    onClick={ handleResend }
                                >
                                    Send a new code
                                </Button>
                            </div>
                        </form>
                    ) }
                    { turnstileOpen ? (
                        <TurnstileResetPassword
                            email={ email }
                            onSent={ handleCodeSent }
                            onError={ handleSendError }
                        />
                    ) : null }
                    <div className="mt-4 text-center text-sm">
                        Already have an account?{ " " }
                        <Link
                            href={ buildAuthLoginHrefFromNext(safeRedirectPath) }
                            className="underline underline-offset-4"
                        >
                            Login
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
