// SPDX-License-Identifier: AGPL-3.0-only

"use client";

/**
 * @module forgot-password-form
 *
 * Signed-out **Password reset** email step (ADR 0039). Sends a recovery code,
 * then goes to `/auth/forgot-password/enter-code`.
 *
 * Depends on: TurnstileResetPassword, sign-in-return.
 * Used by: auth forgot-password page.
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
import {
    buildAuthForgotPasswordEnterCodeHref,
    buildAuthLoginHrefFromNext,
    sanitizeSignInReturn,
} from "@/lib/sign-in-return";

type TForgotPasswordFormProps = React.ComponentPropsWithoutRef<"div"> & {
    redirectPath?: string;
};

/**
 * Maps send-time Auth codes to the parent ADR copy.
 *
 * @param error - Auth error from sending a code
 * @returns Message to show on the form
 */
function sendErrorMessage(error: AuthError): string {
    if (
        error.code === "over_email_send_rate_limit" ||
        error.code === "over_request_rate_limit"
    ) {
        return "Wait a minute and try again.";
    }
    return error.message || "Couldn't complete Password reset.";
}

/**
 * Email card for signed-out **Password reset**. Unknown and known emails continue the same way.
 *
 * @param redirectPath - **Sign-in return** candidate; sanitized before use
 */
export function ForgotPasswordForm({
    className,
    redirectPath = "/",
    ...props
}: TForgotPasswordFormProps) {
    const router = useRouter();
    const safeRedirectPath = sanitizeSignInReturn(redirectPath);

    const [email, setEmail] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [turnstileOpen, setTurnstileOpen] = useState(false);

    const handleEmailSubmit = (event: FormEvent) => {
        event.preventDefault();
        setError(null);
        setIsLoading(true);
        setTurnstileOpen(true);
    };

    const handleCodeSent = () => {
        router.push(buildAuthForgotPasswordEnterCodeHref(email, safeRedirectPath));
    };

    const handleSendError = (sendError: AuthError) => {
        setTurnstileOpen(false);
        setIsLoading(false);
        setError(sendErrorMessage(sendError));
    };

    return (
        <div className={ cn("flex flex-col gap-6", className) } { ...props }>
            <Card className="bg-lightGray dark:bg-extraDarkGray dark:text-white">
                <CardHeader>
                    <CardTitle className="text-2xl">Password reset</CardTitle>
                    <CardDescription>
                        Enter your email and we will send a code.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={ handleEmailSubmit }>
                        <div className="flex flex-col gap-6">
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
                            { error ? <p className="text-sm text-red-500">{ error }</p> : null }
                            <Button
                                type="submit"
                                className="w-full bg-lightSecondary text-white"
                                disabled={ isLoading }
                            >
                                { isLoading ? "Sending..." : "Send code" }
                            </Button>
                        </div>
                    </form>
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
