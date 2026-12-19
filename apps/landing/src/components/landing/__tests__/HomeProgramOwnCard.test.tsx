// SPDX-License-Identifier: AGPL-3.0-only

/**
 * Your own card: heading and the two outbound links. No Join.
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HomeProgramOwnCard } from "@/components/landing/HomeProgramOwnCard";

vi.mock("next/link", () => ({
    default: ({ children, href }: { children: React.ReactNode; href: string }) => (
        <a href={ href }>{ children }</a>
    ),
}));

describe("HomeProgramOwnCard", () => {
    afterEach(() => {
        cleanup();
    });

    it("shows the heading and links Build Your Own and Browse All Programs", () => {
        render(<HomeProgramOwnCard />);

        expect(screen.getByRole("heading", { name: "None fit? Build your own." })).toBeTruthy();
        expect(screen.getByRole("link", { name: "Build Your Own" }).getAttribute("href")).toBe(
            "/build-program?empty=true",
        );
        expect(screen.getByRole("link", { name: "Browse All Programs" }).getAttribute("href")).toBe(
            "/programs",
        );
        expect(screen.queryByRole("button", { name: "Join program" })).toBeNull();
    });
});
