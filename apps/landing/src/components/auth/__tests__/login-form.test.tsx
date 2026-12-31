// SPDX-License-Identifier: AGPL-3.0-only

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

vi.mock("@/utils/supabase/client", () => ({
    createClient: () => ({
        auth: { signInWithOAuth: vi.fn() },
    }),
}));

vi.mock("../TurnstileSignIn", () => ({
    TurnstileSignIn: () => <div>Turnstile sign in</div>,
}));

vi.mock("next/navigation", () => ({
    useRouter: () => ({ push: vi.fn() }),
}));

import { LoginForm } from "../login-form";

describe("LoginForm Yup", () => {
    beforeEach(() => {
        cleanup();
    });

    afterEach(() => {
        cleanup();
    });

    it("submits a stored password that fails the create-password rules", async () => {
        render(<LoginForm />);

        fireEvent.input(screen.getByLabelText("Email"), {
            target: { value: "lifter@proximafitness.com" },
        });
        fireEvent.input(screen.getByLabelText("Password"), {
            target: { value: "secret" },
        });
        fireEvent.submit(document.getElementById("sign-in-form")!);

        expect(await screen.findByText("Turnstile sign in")).toBeTruthy();
    });

    it("still requires a non-empty password", async () => {
        render(<LoginForm />);

        fireEvent.input(screen.getByLabelText("Email"), {
            target: { value: "lifter@proximafitness.com" },
        });
        fireEvent.submit(document.getElementById("sign-in-form")!);

        await waitFor(() => {
            expect(screen.getByText("Password is required")).toBeTruthy();
        });
        expect(screen.queryByText("Turnstile sign in")).toBeNull();
    });
});
