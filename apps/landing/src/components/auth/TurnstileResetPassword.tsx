// SPDX-License-Identifier: AGPL-3.0-only

/**
 * @module TurnstileResetPassword
 *
 * Cloudflare Turnstile widget that runs after the user submits a **Password reset**
 * email. On verify, calls `resetPasswordForEmail` with the email and token.
 *
 * Depends on: react-turnstile, api/authentication, @/api sitekey.
 * Used by: forgot-password-form, forgot-password-enter-code-form.
 */
import Turnstile, { useTurnstile } from "react-turnstile";
import { useState } from "react";
import type { AuthError } from "@supabase/supabase-js";
import { resetPassword } from "@/api/authentication";
import { sitekey } from "@/api";

interface IProps {
    email: string;
    onSent: () => void;
    onError: (error: AuthError) => void;
}

/**
 * Renders Turnstile; on verify, emails a reset code and reports success or the Auth error.
 *
 * @param email - Address to send the code to
 * @param onSent - Called when `resetPasswordForEmail` succeeds
 * @param onError - Called with the Auth error when the send fails
 */
export const TurnstileResetPassword: React.FC<IProps> = (props) => {
    const { email, onSent, onError } = props;
    const turnstile = useTurnstile();
    const [sending, setSending] = useState(false);

    return (
        <>
            <Turnstile
                sitekey={ sitekey }
                onVerify={ async (token) => {
                    setSending(true);
                    const error = await resetPassword(email, token);
                    if (error) {
                        onError(error);
                        turnstile.reset();
                    } else {
                        onSent();
                    }
                    setSending(false);
                } }
            />
            { sending ? "Verifying you're not a bot…" : null }
        </>
    );
};
