// SPDX-License-Identifier: AGPL-3.0-only

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import type { ReactNode } from "react";

const useUserContext = vi.fn();
const useUserConsentsContext = vi.fn();

vi.mock("@/contexts/UserContext", () => ({
    useUserContext: () => useUserContext(),
}));

vi.mock("@/contexts/UserConsentsContext", () => ({
    useUserConsentsContext: () => useUserConsentsContext(),
}));

vi.mock("@/components/account/ProximaApiKeySection", () => ({
    ProximaApiKeySection: () => <div>Proxima API key section</div>,
}));

vi.mock("@/components/auth/password-reset-form", () => ({
    PasswordResetForm: () => <div>Password reset form</div>,
}));

vi.mock("next/navigation", () => ({
    usePathname: () => "/account/privacy",
    useSearchParams: () => new URLSearchParams(),
}));

import { PrivacySettingsContent } from "../PrivacySettingsContent";

function renderSettings(ui: ReactNode) {
    const client = new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    return render(<QueryClientProvider client={ client }>{ ui }</QueryClientProvider>);
}

describe("PrivacySettingsContent Password reset", () => {
    beforeEach(() => {
        useUserContext.mockReset();
        useUserConsentsContext.mockReset();
        useUserConsentsContext.mockReturnValue({
            consents: {
                platform_improvement_opt_in: false,
                marketing_opt_in: false,
            },
            isLoading: false,
        });
    });

    afterEach(() => {
        cleanup();
    });

    it("hides Password reset when the account has no email", () => {
        useUserContext.mockReturnValue({
            user: { id: "user-1" } as User,
            isLoading: false,
        });

        renderSettings(<PrivacySettingsContent />);

        expect(screen.queryByText("Password reset")).toBeNull();
        expect(screen.queryByText("Password reset form")).toBeNull();
    });

    it("shows the same Password reset section when the account has an email", () => {
        useUserContext.mockReturnValue({
            user: { id: "user-1", email: "lifter@example.com" } as User,
            isLoading: false,
        });

        renderSettings(<PrivacySettingsContent />);

        expect(screen.getByText("Password reset")).toBeTruthy();
        expect(screen.getByText("Password reset form")).toBeTruthy();
    });
});
