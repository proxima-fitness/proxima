// SPDX-License-Identifier: AGPL-3.0-only

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

const resetPassword = vi.fn();
const push = vi.fn();

vi.mock("@/api/authentication", () => ({
    resetPassword: (...args: unknown[]) => resetPassword(...args),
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

import { ForgotPasswordForm } from "../forgot-password-form";
import { AUTH_FORGOT_PASSWORD_ENTER_CODE_PATH } from "@/lib/sign-in-return";

const EMAIL = "lifter@proximafitness.com";

async function sendCode(email = EMAIL) {
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: email } });
    fireEvent.submit(screen.getByLabelText("Email").closest("form")!);
    fireEvent.click(await screen.findByRole("button", { name: "Verify captcha" }));
    await waitFor(() => {
        expect(push).toHaveBeenCalled();
    });
}

describe("ForgotPasswordForm", () => {
    beforeEach(() => {
        resetPassword.mockReset();
        push.mockReset();
        resetPassword.mockResolvedValue(null);
    });

    afterEach(() => {
        cleanup();
    });

    it("sends a code and opens the enter-code page", async () => {
        render(<ForgotPasswordForm redirectPath="/pricing" />);
        expect(screen.queryByLabelText("Email code")).toBeNull();
        await sendCode();
        expect(resetPassword).toHaveBeenCalledWith(EMAIL, "captcha-token");
        expect(push).toHaveBeenCalledWith(
            `${AUTH_FORGOT_PASSWORD_ENTER_CODE_PATH}?email=${encodeURIComponent(EMAIL)}&next=${encodeURIComponent("/pricing")}`,
        );
    });

    it("opens the enter-code page for an unknown email too", async () => {
        render(<ForgotPasswordForm />);
        await sendCode("nobody@example.com");
        expect(resetPassword).toHaveBeenCalledWith("nobody@example.com", "captcha-token");
        expect(push).toHaveBeenCalledWith(
            `${AUTH_FORGOT_PASSWORD_ENTER_CODE_PATH}?email=${encodeURIComponent("nobody@example.com")}&next=${encodeURIComponent("/")}`,
        );
    });

    it("falls back to / when next is off-site", async () => {
        render(<ForgotPasswordForm redirectPath="https://evil.com" />);
        await sendCode();
        expect(push).toHaveBeenCalledWith(
            `${AUTH_FORGOT_PASSWORD_ENTER_CODE_PATH}?email=${encodeURIComponent(EMAIL)}&next=${encodeURIComponent("/")}`,
        );
    });
});
