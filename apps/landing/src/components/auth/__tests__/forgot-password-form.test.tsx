// SPDX-License-Identifier: AGPL-3.0-only

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { AuthError } from "@supabase/supabase-js";

const resetPassword = vi.fn();
const verifyRecoveryOtp = vi.fn();
const push = vi.fn();

vi.mock("@/api/authentication", () => ({
    resetPassword: (...args: unknown[]) => resetPassword(...args),
    verifyRecoveryOtp: (...args: unknown[]) => verifyRecoveryOtp(...args),
}));

vi.mock("next/navigation", () => ({
    useRouter: () => ({ push }),
}));

vi.mock("react-turnstile", () => ({
    default: ({ onVerify }: { onVerify: (token: string) => void }) => (
        <button type="button" onClick={ () => void onVerify("captcha-token") }>
            Verify captcha
        </button>
    ),
    useTurnstile: () => ({ reset: vi.fn() }),
}));

vi.mock("../password-reset-form", () => ({
    PasswordResetForm: ({ onSuccess }: { onSuccess?: () => void }) => (
        <button type="button" onClick={ () => onSuccess?.() }>
            Save new password
        </button>
    ),
}));

import { ForgotPasswordForm } from "../forgot-password-form";

const EMAIL = "lifter@proximafitness.com";
const CODE_SENT = "If an account exists for that email, we sent a code.";

function authError(code: string): AuthError {
    return { name: "AuthApiError", message: code, code } as AuthError;
}

async function sendCode(email = EMAIL) {
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: email } });
    fireEvent.submit(screen.getByLabelText("Email").closest("form")!);
    fireEvent.click(await screen.findByRole("button", { name: "Verify captcha" }));
    expect(await screen.findByText(CODE_SENT)).toBeTruthy();
}

describe("ForgotPasswordForm", () => {
    beforeEach(() => {
        resetPassword.mockReset();
        verifyRecoveryOtp.mockReset();
        push.mockReset();
        resetPassword.mockResolvedValue(null);
        verifyRecoveryOtp.mockResolvedValue(null);
    });

    afterEach(() => {
        cleanup();
    });

    it("completes a full reset and lands on Sign-in return", async () => {
        render(<ForgotPasswordForm redirectPath="/pricing" />);
        await sendCode();
        expect(resetPassword).toHaveBeenCalledWith(EMAIL, "captcha-token");

        fireEvent.change(screen.getByLabelText("Email code"), { target: { value: "123456" } });
        fireEvent.click(screen.getByRole("button", { name: "Continue" }));

        expect(await screen.findByRole("button", { name: "Save new password" })).toBeTruthy();
        expect(verifyRecoveryOtp).toHaveBeenCalledWith(EMAIL, "123456");

        fireEvent.click(screen.getByRole("button", { name: "Save new password" }));
        expect(push).toHaveBeenCalledWith("/pricing");
    });

    it("shows the same next step and message for an unknown email", async () => {
        render(<ForgotPasswordForm />);
        await sendCode("nobody@example.com");
        expect(screen.getByLabelText("Email code")).toBeTruthy();
        expect(screen.getByText(CODE_SENT)).toBeTruthy();
        expect(resetPassword).toHaveBeenCalledWith("nobody@example.com", "captcha-token");
    });

    it("rejects a wrong code and offers a new one", async () => {
        verifyRecoveryOtp.mockResolvedValue(authError("otp_expired"));

        render(<ForgotPasswordForm />);
        await sendCode();
        fireEvent.change(screen.getByLabelText("Email code"), { target: { value: "000000" } });
        fireEvent.click(screen.getByRole("button", { name: "Continue" }));

        expect(
            await screen.findByText("The code is wrong or expired. Request a new one."),
        ).toBeTruthy();
        expect(screen.getByRole("button", { name: "Send a new code" })).toBeTruthy();
        expect(screen.queryByRole("button", { name: "Save new password" })).toBeNull();
    });

    it("falls back to / when next is off-site", async () => {
        render(<ForgotPasswordForm redirectPath="https://evil.com" />);
        await sendCode();
        fireEvent.change(screen.getByLabelText("Email code"), { target: { value: "123456" } });
        fireEvent.click(screen.getByRole("button", { name: "Continue" }));
        fireEvent.click(await screen.findByRole("button", { name: "Save new password" }));

        await waitFor(() => {
            expect(push).toHaveBeenCalledWith("/");
        });
    });
});
