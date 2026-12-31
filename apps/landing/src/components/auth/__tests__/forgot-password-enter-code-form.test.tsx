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

import { ForgotPasswordEnterCodeForm } from "../forgot-password-enter-code-form";

const EMAIL = "lifter@proximafitness.com";

function authError(code: string): AuthError {
    return { name: "AuthApiError", message: code, code } as AuthError;
}

describe("ForgotPasswordEnterCodeForm", () => {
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

    it("verifies the emailed code and lands on Sign-in return", async () => {
        render(<ForgotPasswordEnterCodeForm initialEmail={ EMAIL } redirectPath="/pricing" />);
        expect(screen.getByLabelText("Email code")).toBeTruthy();

        fireEvent.change(screen.getByLabelText("Email code"), { target: { value: "123456" } });
        fireEvent.click(screen.getByRole("button", { name: "Continue" }));

        expect(await screen.findByRole("button", { name: "Save new password" })).toBeTruthy();
        expect(verifyRecoveryOtp).toHaveBeenCalledWith(EMAIL, "123456");

        fireEvent.click(screen.getByRole("button", { name: "Save new password" }));
        expect(push).toHaveBeenCalledWith("/pricing");
    });

    it("lets a mail-link visit type the email and paste the code", async () => {
        render(<ForgotPasswordEnterCodeForm />);
        fireEvent.change(screen.getByLabelText("Email"), { target: { value: EMAIL } });
        fireEvent.change(screen.getByLabelText("Email code"), { target: { value: "123456" } });
        fireEvent.click(screen.getByRole("button", { name: "Continue" }));

        expect(await screen.findByRole("button", { name: "Save new password" })).toBeTruthy();
        expect(verifyRecoveryOtp).toHaveBeenCalledWith(EMAIL, "123456");
        expect(resetPassword).not.toHaveBeenCalled();
    });

    it("rejects a wrong code and offers a new one", async () => {
        verifyRecoveryOtp.mockResolvedValue(authError("otp_expired"));

        render(<ForgotPasswordEnterCodeForm initialEmail={ EMAIL } />);
        fireEvent.change(screen.getByLabelText("Email code"), { target: { value: "000000" } });
        fireEvent.click(screen.getByRole("button", { name: "Continue" }));

        expect(
            await screen.findByText("The code is wrong or expired. Request a new one."),
        ).toBeTruthy();
        expect(screen.getByRole("button", { name: "Send a new code" })).toBeTruthy();
        expect(screen.queryByRole("button", { name: "Save new password" })).toBeNull();
    });

    it("falls back to / when next is off-site", async () => {
        render(
            <ForgotPasswordEnterCodeForm
                initialEmail={ EMAIL }
                redirectPath="https://evil.com"
            />,
        );
        fireEvent.change(screen.getByLabelText("Email code"), { target: { value: "123456" } });
        fireEvent.click(screen.getByRole("button", { name: "Continue" }));
        fireEvent.click(await screen.findByRole("button", { name: "Save new password" }));

        await waitFor(() => {
            expect(push).toHaveBeenCalledWith("/");
        });
    });
});
