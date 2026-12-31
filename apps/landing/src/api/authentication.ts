// SPDX-License-Identifier: AGPL-3.0-only

/**
 * @module api/authentication
 *
 * Provides all Supabase-backed authentication operations for the Proxima app:
 * email/password sign-up, sign-in, sign-out, and **Password reset** helpers.
 * Every auth call includes an hCaptcha token to prevent automated abuse.
 *
 * Depends on: ./index (supabase client)
 * Used by: sign-up/login pages, signed-out **Password reset**, Navbar sign-out
 */
import { supabase } from ".";

/**
 * Registers a new user with email/password credentials.
 *
 * Conditionally includes first and/or last name in the user metadata
 * depending on which optional fields the caller supplies.
 *
 * @param email - The user's email address
 * @param password - The chosen password
 * @param captchaToken - hCaptcha verification token from the sign-up form
 * @param userName - Unique display username stored in auth metadata
 * @param firstName - Optional first name
 * @param lastName - Optional last name
 * @returns The Supabase user object on success, or an empty array on error
 */
export const signUpViaEmail = async (email: string, password: string, captchaToken: string, userName: string, firstName?: string, lastName?: string) => {
    if (firstName && lastName && firstName.length > 0 && lastName.length > 0) {
        try {
            const { data: user, error: userError } = await supabase.auth.signUp (
                {
                    email: email,
                    password: password,
                    options: {
                        captchaToken,
                        data: {
                            first_name: firstName,
                            last_name: lastName,
                            username: userName,
                        },
                    },
                },
            );
            if (userError) {
                console.error("Error signing up via email:", userError);
                return [];
            }
            return user;
        } catch (error: unknown) {
            console.error("Error signing up via email:", error);
        }
    } else if (firstName && firstName.length > 0) {
        try {
            const { data: user, error: userError } = await supabase.auth.signUp (
                {
                    email: email,
                    password: password,
                    options: {
                        captchaToken,
                        data: {
                            first_name: firstName,
                            username: userName,
                        },
                    },
                },
            );
            if (userError) {
                console.error("Error signing up via email:", userError);
                return [];
            }
            return user;
        } catch (error: unknown) {
            console.error("Error signing up via email:", error);
        }
    } else if (lastName && lastName.length > 0) {
        try {
            const { data: user, error: userError } = await supabase.auth.signUp (
                {
                    email: email,
                    password: password,
                    options: {
                        captchaToken,
                        data: {
                            last_name: lastName,
                            username: userName,
                        },
                    },
                },
            );
            if (userError) {
                console.error("Error signing up via email:", userError);
                return [];
            }
            return user;
        } catch (error: unknown) {
            console.error("Error signing up via email:", error);
        }
    } else {
        try {
            const { data: user, error: userError } = await supabase.auth.signUp (
                {
                    email: email,
                    password: password,
                    options: {
                        captchaToken,
                        data: {
                            username: userName,
                        },
                    },
                },
            );
            if (userError) {
                console.error("Error signing up via email:", userError);
                return [];
            }
            return user;
        } catch (error: unknown) {
            console.error("Error signing up via email:", error);
        }
    }
};

/**
 * Emails a **Password reset** code. Unknown addresses succeed with no mail.
 *
 * @param email - The address to send the code to
 * @param captchaToken - Turnstile verification token
 * @returns The Auth error, or `null` on success
 */
export const resetPassword = async (email: string, captchaToken: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { captchaToken });
    return error;
};

/**
 * Verifies a signed-out **Password reset** code and signs the user in.
 *
 * @param email - The address the code was sent to
 * @param token - The 6-digit recovery code
 * @returns The Auth error, or `null` on success
 */
export const verifyRecoveryOtp = async (email: string, token: string) => {
    const { error } = await supabase.auth.verifyOtp({
        email,
        token,
        type: "recovery",
    });
    return error;
};

/**
 * Saves a new password for the signed-in user.
 *
 * Pass `nonce` after `reauthenticateUser` when the session is older than 24 hours.
 *
 * @param password - The replacement password
 * @param nonce - Emailed reauthentication code, when required
 * @returns The Auth error, or `null` on success
 */
export const updateUserPassword = async (password: string, nonce?: string) => {
    const { error } = await supabase.auth.updateUser(
        nonce ? { password, nonce } : { password },
    );
    return error;
};

/**
 * Emails a reauthentication code for **Password reset** on an older session.
 *
 * @returns The Auth error, or `null` on success
 */
export const reauthenticateUser = async () => {
    const { error } = await supabase.auth.reauthenticate();
    return error;
};

/**
 * Signs out every session except the current one after a successful **Password reset**.
 *
 * @returns The Auth error, or `null` on success
 */
export const signOutOtherSessions = async () => {
    const { error } = await supabase.auth.signOut({ scope: "others" });
    return error;
};

/**
 * Authenticates a user with email and password.
 *
 * @param email - The user's email address
 * @param password - The user's password
 * @param captchaToken - hCaptcha verification token from the login form
 * @returns The authenticated user/session object on success, or the error object on failure
 */
export const signInViaEmail = async (email: string, password: string, captchaToken: string) => {
    try {
        const { data, error: userError } = await supabase.auth.signInWithPassword({
            email: email,
            password: password,
            options: {
                captchaToken,
            },
        } );

        if (userError) {
            console.error("Error signing in via email:", userError);
            return userError;
        }
        return data;
    } catch (error: unknown) {
        console.error("Error signing in via email:", error);
    }
};

/**
 * Signs out the current user by refreshing the session (to ensure a valid
 * token) then calling Supabase sign-out.
 *
 * The session refresh before sign-out prevents edge cases where an expired
 * token causes the sign-out RPC to silently fail.
 */
export const signOutUser = async () => {
    const {  error: refreshError } = await supabase.auth.refreshSession();
    const { error: signOutError }  = await supabase.auth.signOut();

    if (refreshError) {
        console.error("refresh session error:",refreshError);
    }
    if (signOutError) {
        console.error("signOutUser fct return this response:", signOutError);
    }
};
