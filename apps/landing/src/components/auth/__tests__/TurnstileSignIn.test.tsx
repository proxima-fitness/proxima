// SPDX-License-Identifier: AGPL-3.0-only

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AuthError } from "@supabase/supabase-js";

const handleSignInViaEmail = vi.fn();
const putWeakPasswordGate = vi.fn();
const push = vi.fn();

vi.mock("../../program-builder/utils/authentication", () => ({
    handleSignInViaEmail: (...args: unknown[]) => handleSignInViaEmail(...args),
}));

vi.mock("@/api/weak-password-gate", () => ({
    putWeakPasswordGate: () => putWeakPasswordGate(),
}));

vi.mock("@/api", () => ({
    sitekey: "test-sitekey",
}));

vi.mock("react-turnstile", () => ({
    default: ({ onVerify }: { onVerify: (token: string) => void }) => (
        <button type="button" onClick={ () => void onVerify("captcha-token") }>
            Verify captcha
        </button>
    ),
    useTurnstile: () => ({ reset: vi.fn() }),
}));

vi.mock("next/navigation", () => ({
    useRouter: () => ({ push }),
}));

vi.mock("sonner", () => ({
    toast: { error: vi.fn() },
}));

import { TurnstileSignIn } from "../TurnstileSignIn";

describe("TurnstileSignIn", () => {
    beforeEach(() => {
        handleSignInViaEmail.mockReset();
        putWeakPasswordGate.mockReset();
        push.mockReset();
        putWeakPasswordGate.mockResolvedValue(undefined);
    });

    afterEach(() => {
        cleanup();
    });

    it("persists the gate when password sign-in returns weakPassword", async () => {
        handleSignInViaEmail.mockResolvedValue({
            user: { id: "user-1", email: "lifter@proximafitness.com" },
            session: {},
            weakPassword: { message: "weak", reasons: ["length"] },
        });

        render(
            <TurnstileSignIn
                email="lifter@proximafitness.com"
                password="secret"
                handleTurnstileClose={ vi.fn() }
            />,
        );
        fireEvent.click(screen.getByRole("button", { name: "Verify captcha" }));

        await waitFor(() => {
            expect(putWeakPasswordGate).toHaveBeenCalledOnce();
        });
        expect(push).toHaveBeenCalledWith("/");
    });

    it("does not persist the gate after a strong password sign-in", async () => {
        handleSignInViaEmail.mockResolvedValue({
            user: { id: "user-1", email: "lifter@proximafitness.com" },
            session: {},
        });

        render(
            <TurnstileSignIn
                email="lifter@proximafitness.com"
                password="Password1"
                handleTurnstileClose={ vi.fn() }
            />,
        );
        fireEvent.click(screen.getByRole("button", { name: "Verify captcha" }));

        await waitFor(() => {
            expect(push).toHaveBeenCalledWith("/");
        });
        expect(putWeakPasswordGate).not.toHaveBeenCalled();
    });

    it("does not persist the gate when sign-in fails", async () => {
        handleSignInViaEmail.mockResolvedValue(
            new AuthError("Invalid login credentials", 400, "invalid_credentials"),
        );

        render(
            <TurnstileSignIn
                email="lifter@proximafitness.com"
                password="wrong"
                handleTurnstileClose={ vi.fn() }
            />,
        );
        fireEvent.click(screen.getByRole("button", { name: "Verify captcha" }));

        await waitFor(() => {
            expect(handleSignInViaEmail).toHaveBeenCalled();
        });
        expect(putWeakPasswordGate).not.toHaveBeenCalled();
        expect(push).not.toHaveBeenCalled();
    });
});
