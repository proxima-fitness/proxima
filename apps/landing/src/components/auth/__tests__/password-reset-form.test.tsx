// SPDX-License-Identifier: AGPL-3.0-only

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { AuthError } from "@supabase/supabase-js";
import type { ReactElement } from "react";

const updateUserPassword = vi.fn();
const reauthenticateUser = vi.fn();
const signOutOtherSessions = vi.fn();
const deleteWeakPasswordGate = vi.fn();

vi.mock("@/api/authentication", () => ({
    updateUserPassword: (...args: unknown[]) => updateUserPassword(...args),
    reauthenticateUser: (...args: unknown[]) => reauthenticateUser(...args),
    signOutOtherSessions: (...args: unknown[]) => signOutOtherSessions(...args),
}));

vi.mock("@/api/weak-password-gate", () => ({
    WEAK_PASSWORD_GATE_QUERY_KEY: ["weak-password-gate"],
    deleteWeakPasswordGate: () => deleteWeakPasswordGate(),
}));

import { PasswordResetForm } from "../password-reset-form";

function renderForm(ui: ReactElement) {
    const client = new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    return render(<QueryClientProvider client={ client }>{ ui }</QueryClientProvider>);
}

const STRONG = "Password1";

function authError(code: string, extras: Record<string, unknown> = {}): AuthError {
    return { name: "AuthApiError", message: code, code, ...extras } as AuthError;
}

function fillPasswords(password = STRONG, confirm = STRONG) {
    fireEvent.change(screen.getByLabelText("New password"), { target: { value: password } });
    fireEvent.change(screen.getByLabelText("Confirm password"), { target: { value: confirm } });
}

describe("PasswordResetForm", () => {
    beforeEach(() => {
        updateUserPassword.mockReset();
        reauthenticateUser.mockReset();
        signOutOtherSessions.mockReset();
        deleteWeakPasswordGate.mockReset();
        updateUserPassword.mockResolvedValue(null);
        reauthenticateUser.mockResolvedValue(null);
        signOutOtherSessions.mockResolvedValue(null);
        deleteWeakPasswordGate.mockResolvedValue(undefined);
    });

    afterEach(() => {
        cleanup();
    });

    it("saves a new password on a recent session and signs out other sessions", async () => {
        renderForm(<PasswordResetForm />);
        fillPasswords();
        fireEvent.click(screen.getByRole("button", { name: "Save new password" }));

        await waitFor(() => {
            expect(screen.getByText("Password saved.")).toBeTruthy();
        });
        expect(updateUserPassword).toHaveBeenCalledWith(STRONG, undefined);
        expect(reauthenticateUser).not.toHaveBeenCalled();
        expect(signOutOtherSessions).toHaveBeenCalledOnce();
        expect(deleteWeakPasswordGate).toHaveBeenCalledOnce();
    });

    it("asks for an emailed code when the session needs reauthentication", async () => {
        updateUserPassword.mockResolvedValueOnce(authError("reauthentication_needed"));

        renderForm(<PasswordResetForm />);
        fillPasswords();
        fireEvent.click(screen.getByRole("button", { name: "Save new password" }));

        expect(await screen.findByLabelText("Email code")).toBeTruthy();
        expect(reauthenticateUser).toHaveBeenCalledOnce();

        updateUserPassword.mockResolvedValueOnce(null);
        fireEvent.change(screen.getByLabelText("Email code"), { target: { value: "123456" } });
        fireEvent.click(screen.getByRole("button", { name: "Save new password" }));

        await waitFor(() => {
            expect(screen.getByText("Password saved.")).toBeTruthy();
        });
        expect(updateUserPassword).toHaveBeenLastCalledWith(STRONG, "123456");
    });

    it("rejects a wrong or expired code and offers a new one", async () => {
        updateUserPassword
            .mockResolvedValueOnce(authError("reauthentication_needed"))
            .mockResolvedValueOnce(authError("otp_expired"));

        renderForm(<PasswordResetForm />);
        fillPasswords();
        fireEvent.click(screen.getByRole("button", { name: "Save new password" }));
        expect(await screen.findByLabelText("Email code")).toBeTruthy();

        fireEvent.change(screen.getByLabelText("Email code"), { target: { value: "000000" } });
        fireEvent.click(screen.getByRole("button", { name: "Save new password" }));

        expect(await screen.findByText("The code is wrong or expired. Request a new one.")).toBeTruthy();
        expect(screen.getByRole("button", { name: "Send a new code" })).toBeTruthy();
    });

    it.each([
        ["same_password", "Choose a different password."],
        ["over_email_send_rate_limit", "Wait a minute and try again."],
        ["over_request_rate_limit", "Wait a minute and try again."],
        ["reauthentication_not_valid", "The code is wrong or expired. Request a new one."],
    ] as const)("maps %s to the ADR copy", async (code, message) => {
        updateUserPassword.mockResolvedValue(authError(code));

        renderForm(<PasswordResetForm />);
        fillPasswords();
        fireEvent.click(screen.getByRole("button", { name: "Save new password" }));

        expect(await screen.findByText(message)).toBeTruthy();
        expect(signOutOtherSessions).not.toHaveBeenCalled();
    });

    it("says what a weak password is missing", async () => {
        updateUserPassword.mockResolvedValue(
            authError("weak_password", {
                __isAuthError: true,
                name: "AuthWeakPasswordError",
                reasons: ["length", "characters"],
            }),
        );

        renderForm(<PasswordResetForm />);
        fillPasswords();
        fireEvent.click(screen.getByRole("button", { name: "Save new password" }));

        expect(
            await screen.findByText("Password is missing at least 8 characters, upper case, lower case, and a digit."),
        ).toBeTruthy();
    });

    it("says other devices may still be signed in when sign-out fails", async () => {
        signOutOtherSessions.mockResolvedValue(authError("unexpected_failure"));

        renderForm(<PasswordResetForm />);
        fillPasswords();
        fireEvent.click(screen.getByRole("button", { name: "Save new password" }));

        expect(
            await screen.findByText("The password changed, but other devices may still be signed in."),
        ).toBeTruthy();
    });
});
