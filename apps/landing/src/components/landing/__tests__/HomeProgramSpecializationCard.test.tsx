// SPDX-License-Identifier: AGPL-3.0-only

/**
 * Home specialization card: empty type, reserved extra rows, HYROX label, hrefs, no Join.
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HomeProgramSpecializationCard } from "@/components/landing/HomeProgramSpecializationCard";
import type { THomeProgramSpecializationCard } from "@/components/landing/homeProgramCarouselModel";

vi.mock("next/link", () => ({
    default: ({ children, href }: { children: React.ReactNode; href: string }) => (
        <a href={ href }>{ children }</a>
    ),
}));

vi.mock("@/components/generic/FullName", () => ({
    FullName: ({ id }: { id: number }) => <>Author { id }</>,
}));

vi.mock("public", () => ({
    thumbnail: { src: "/thumbnail.svg" },
}));

const useProgramThumbnail = vi.fn();

vi.mock("@/api/hooks", () => ({
    useProgramThumbnail: (...args: unknown[]) => useProgramThumbnail(...args),
}));

/**
 * @param overrides - Fields that differ from the Bodybuilding default
 */
function program(overrides: Partial<TProgram> & Pick<TProgram, "id" | "title">): TProgram {
    return {
        details: null,
        difficulty: ["Intermediate"],
        equipment: "Full Gym",
        program_length: 8,
        saves: 12,
        specialization: ["Bodybuilding"],
        user_id: "user-1",
        workout_duration: 60,
        ...overrides,
    };
}

/**
 * @param overrides - Card fields that differ from an empty Bodybuilding card
 */
function card(
    overrides: Partial<THomeProgramSpecializationCard> = {},
): THomeProgramSpecializationCard {
    return {
        extra: [null, null],
        featured: null,
        programCount: 0,
        specialization: "Bodybuilding",
        ...overrides,
    };
}

describe("HomeProgramSpecializationCard", () => {
    beforeEach(() => {
        useProgramThumbnail.mockReset();
        useProgramThumbnail.mockReturnValue({ data: undefined, isLoading: false });
    });

    afterEach(() => {
        cleanup();
    });

    it("shows a plain featured panel, Programs coming soon, and two blank extra rows when the type is empty", () => {
        render(<HomeProgramSpecializationCard { ...card() } />);

        expect(screen.getByRole("heading", { name: "Bodybuilding" })).toBeTruthy();
        expect(screen.getByText("More Bodybuilding programs")).toBeTruthy();
        expect(screen.getByText("Programs coming soon")).toBeTruthy();
        expect(screen.queryByRole("img")).toBeNull();
        expect(screen.queryAllByRole("link")).toHaveLength(0);
        expect(screen.getAllByRole("listitem")).toHaveLength(2);
        expect(screen.queryByRole("button", { name: "Join program" })).toBeNull();
    });

    it("fills the featured program and leaves both extra rows blank when the type has one program", () => {
        const featured = program({ id: 11, title: "Strength Block A" });
        render(
            <HomeProgramSpecializationCard
                { ...card({ featured, programCount: 1 }) }
            />,
        );

        expect(screen.getByRole("img", { name: "Program Thumbnail" })).toBeTruthy();
        expect(screen.getByText("Strength Block A")).toBeTruthy();
        expect(screen.getByText("12 Lifters Joined")).toBeTruthy();
        expect(screen.getByText("12 Lifters Joined").className).toContain("text-blue-400");
        expect(screen.getByText(/60 Mins/)).toBeTruthy();
        expect(screen.queryByText("Intermediate")).toBeNull();
        expect(screen.queryByText("Full Gym")).toBeNull();
        expect(screen.queryByText("Programs coming soon")).toBeNull();
        expect(screen.getAllByRole("link")).toHaveLength(2);
        expect(screen.getAllByRole("listitem")).toHaveLength(2);
        expect(screen.getAllByRole("listitem").every((row) => row.querySelector("a") === null)).toBe(true);
    });

    it("fills one extra row and leaves the second blank when the type has two programs", () => {
        const featured = program({ id: 11, title: "Strength Block A" });
        const extra = program({ id: 12, title: "Hypertrophy Block B" });
        render(
            <HomeProgramSpecializationCard
                { ...card({ extra: [extra, null], featured, programCount: 2 }) }
            />,
        );

        const rows = screen.getAllByRole("listitem");
        expect(rows).toHaveLength(2);
        expect(rows[0].textContent).toContain("Hypertrophy Block B");
        expect(rows[0].querySelector("a")).toBeTruthy();
        expect(rows[0].querySelector("img")).toBeTruthy();
        expect(rows[1].querySelector("a")).toBeNull();
        expect(screen.getAllByRole("link")).toHaveLength(3);
    });

    it("fills both extra rows when the type has three programs", () => {
        const featured = program({ id: 11, title: "Strength Block A" });
        const extraOne = program({ id: 12, title: "Hypertrophy Block B" });
        const extraTwo = program({ id: 13, title: "Peak Block C" });
        render(
            <HomeProgramSpecializationCard
                { ...card({ extra: [extraOne, extraTwo], featured, programCount: 3 }) }
            />,
        );

        const rows = screen.getAllByRole("listitem");
        expect(rows[0].textContent).toContain("Hypertrophy Block B");
        expect(rows[1].textContent).toContain("Peak Block C");
        expect(rows[0].querySelector("img")).toBeTruthy();
        expect(rows[1].querySelector("img")).toBeTruthy();
        expect(rows[0].querySelector("svg")).toBeTruthy();
        expect(rows[1].querySelector("svg")).toBeTruthy();
        expect(screen.getAllByRole("link")).toHaveLength(4);
        expect(screen.queryByRole("button", { name: "Join program" })).toBeNull();
    });

    it("labels Hyrox as HYROX in the type name and extra list heading", () => {
        render(
            <HomeProgramSpecializationCard
                { ...card({ specialization: "Hyrox" }) }
            />,
        );

        expect(screen.getByRole("heading", { name: "HYROX" })).toBeTruthy();
        expect(screen.getByText("More HYROX programs")).toBeTruthy();
        expect(screen.queryByRole("heading", { name: "Hyrox" })).toBeNull();
    });

    it("uses a compact featured row when compact is set", () => {
        const featured = program({ id: 11, title: "Strength Block A" });
        const extra = program({ id: 12, title: "Hypertrophy Block B" });
        render(
            <HomeProgramSpecializationCard
                { ...card({ extra: [extra, null], featured, programCount: 2 }) }
                compact
            />,
        );

        expect(screen.getByRole("heading", { name: "Bodybuilding" })).toBeTruthy();
        expect(screen.getByRole("img", { name: "Program Thumbnail" })).toBeTruthy();
        expect(screen.getByText("Strength Block A")).toBeTruthy();
        expect(screen.getByText("Hypertrophy Block B")).toBeTruthy();
        expect(screen.queryByRole("button", { name: "Join program" })).toBeNull();
    });

    it("links the featured program and a filled extra row with programDetailHref", () => {
        const featured = program({ id: 11, title: "Strength Block A" });
        const extra = program({ id: 12, title: "Hypertrophy, Block B" });
        render(
            <HomeProgramSpecializationCard
                { ...card({ extra: [extra, null], featured, programCount: 2 }) }
            />,
        );

        expect(screen.getByRole("link", { name: /Strength Block A/ }).getAttribute("href")).toBe(
            "/programs/strength-block-a/11",
        );
        expect(screen.getByRole("link", { name: "Program Thumbnail" }).getAttribute("href")).toBe(
            "/programs/strength-block-a/11",
        );
        expect(screen.getByRole("link", { name: /Hypertrophy, Block B/ }).getAttribute("href")).toBe(
            "/programs/hypertrophy-block-b/12",
        );
    });

    it("shows Skeleton while the featured thumbnail is loading", () => {
        useProgramThumbnail.mockReturnValue({ data: undefined, isLoading: true });
        const featured = program({ id: 11, title: "Strength Block A" });
        render(
            <HomeProgramSpecializationCard
                { ...card({ featured, programCount: 1 }) }
            />,
        );

        expect(screen.queryByRole("img")).toBeNull();
        expect(document.querySelector(".animate-pulse")).toBeTruthy();
    });
});
