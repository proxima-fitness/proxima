// SPDX-License-Identifier: AGPL-3.0-only

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import type { ReactNode } from "react";

const useUserContext = vi.fn();
const useUserConsentsContext = vi.fn();
const fetchWeakPasswordGate = vi.fn();
const push = vi.fn();
let pathname = "/";

vi.mock("@/contexts/UserContext", () => ({
    useUserContext: () => useUserContext(),
}));

vi.mock("@/contexts/UserConsentsContext", () => ({
    useUserConsentsContext: () => useUserConsentsContext(),
}));

vi.mock("@/api/weak-password-gate", () => ({
    WEAK_PASSWORD_GATE_QUERY_KEY: ["weak-password-gate"],
    fetchWeakPasswordGate: () => fetchWeakPasswordGate(),
}));

vi.mock("@/components/header/DeleteAccountDialog", () => ({
    DeleteAccountDialog: () => null,
}));

vi.mock("next/navigation", () => ({
    useRouter: () => ({ push }),
    usePathname: () => pathname,
}));

import { WeakPasswordDialog } from "../WeakPasswordDialog";

function emailUser(overrides: Partial<User> = {}): User {
    return {
        id: "user-1",
        email: "lifter@proximafitness.com",
        app_metadata: { provider: "email" },
        ...overrides,
    } as User;
}

function renderDialog(ui: ReactNode) {
    const client = new QueryClient({
        defaultOptions: { queries: { retry: false } },
    });
    return render(<QueryClientProvider client={ client }>{ ui }</QueryClientProvider>);
}

describe("WeakPasswordDialog", () => {
    beforeEach(() => {
        pathname = "/";
        push.mockReset();
        fetchWeakPasswordGate.mockReset();
        fetchWeakPasswordGate.mockResolvedValue(true);
        useUserContext.mockReturnValue({ user: emailUser() });
        useUserConsentsContext.mockReturnValue({
            needsLegalAcceptance: false,
            isLoading: false,
        });
    });

    afterEach(() => {
        cleanup();
    });

    it("shows after a gated email session, including refresh", async () => {
        renderDialog(<WeakPasswordDialog />);

        expect(await screen.findByRole("dialog")).toBeTruthy();
        expect(screen.getByText("Password reset required")).toBeTruthy();
        expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
        expect(screen.getByRole("button", { name: "Password reset" })).toBeTruthy();
        expect(screen.getByRole("button", { name: "Log out" })).toBeTruthy();
        expect(screen.getByRole("button", { name: "Delete account" })).toBeTruthy();
    });

    it("opens Settings from the primary action", async () => {
        renderDialog(<WeakPasswordDialog />);
        fireEvent.click(await screen.findByRole("button", { name: "Password reset" }));

        expect(push).toHaveBeenCalledWith("/account/privacy");
    });

    it("hides on Settings so Password reset is reachable", async () => {
        pathname = "/account/privacy";
        renderDialog(<WeakPasswordDialog />);

        await waitFor(() => {
            expect(fetchWeakPasswordGate).not.toHaveBeenCalled();
        });
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("waits until Legal acceptance is current", async () => {
        useUserConsentsContext.mockReturnValue({
            needsLegalAcceptance: true,
            isLoading: false,
        });
        renderDialog(<WeakPasswordDialog />);

        await waitFor(() => {
            expect(fetchWeakPasswordGate).not.toHaveBeenCalled();
        });
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("skips Google sign-in even when the gate is set", async () => {
        useUserContext.mockReturnValue({
            user: emailUser({ app_metadata: { provider: "google" } }),
        });
        renderDialog(<WeakPasswordDialog />);

        await waitFor(() => {
            expect(fetchWeakPasswordGate).not.toHaveBeenCalled();
        });
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("skips accounts with no email", async () => {
        useUserContext.mockReturnValue({
            user: emailUser({ email: undefined }),
        });
        renderDialog(<WeakPasswordDialog />);

        await waitFor(() => {
            expect(fetchWeakPasswordGate).not.toHaveBeenCalled();
        });
        expect(screen.queryByRole("dialog")).toBeNull();
    });
});
