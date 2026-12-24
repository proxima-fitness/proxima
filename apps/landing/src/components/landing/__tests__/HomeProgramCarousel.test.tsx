// SPDX-License-Identifier: AGPL-3.0-only

/**
 * Home program carousel chrome: Bodybuilding start, list jump, Your own last,
 * mobile list hide, arrows, HYROX label. ADR 0038 slice 4.
 */
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PROGRAM_SPECIALIZATIONS, programSpecializationLabel } from "@/assets/constants/program-specializations";
import { HomeProgramCarousel } from "../HomeProgramCarousel";
import {
    HOME_PROGRAM_CAROUSEL_YOUR_OWN,
    type THomeProgramSpecializationCard,
} from "../homeProgramCarouselModel";

vi.hoisted(() => {
    Object.defineProperty(window, "matchMedia", {
        writable: true,
        configurable: true,
        value: (query: string) => ({
            matches: false,
            media: query,
            onchange: null,
            addListener: () => undefined,
            removeListener: () => undefined,
            addEventListener: () => undefined,
            removeEventListener: () => undefined,
            dispatchEvent: () => false,
        }),
    });
});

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

vi.mock("@/api/hooks", () => ({
    useProgramThumbnail: () => ({ data: undefined, isLoading: false }),
}));

const LIST_LABELS = [
    ...PROGRAM_SPECIALIZATIONS.map(programSpecializationLabel),
    HOME_PROGRAM_CAROUSEL_YOUR_OWN,
];

/**
 * @param matchesMobile - Whether the viewport is below the md breakpoint
 */
function mockViewport(matchesMobile: boolean): void {
    Object.defineProperty(window, "innerWidth", {
        writable: true,
        configurable: true,
        value: matchesMobile ? 375 : 1280,
    });
    Object.defineProperty(window, "matchMedia", {
        writable: true,
        configurable: true,
        value: (query: string) => ({
            matches: matchesMobile && query === "(max-width: 767px)",
            media: query,
            onchange: null,
            addListener: vi.fn(),
            removeListener: vi.fn(),
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            dispatchEvent: vi.fn(),
        }),
    });
}

/**
 * Empty type cards in catalog order. Slice 4 does not fetch programs.
 */
function emptyCards(): THomeProgramSpecializationCard[] {
    return PROGRAM_SPECIALIZATIONS.map((specialization) => ({
        extra: [null, null],
        featured: null,
        programCount: 0,
        specialization,
    }));
}

describe("HomeProgramCarousel", () => {
    beforeEach(() => {
        mockViewport(false);
    });

    afterEach(() => {
        cleanup();
    });

    it("starts on Bodybuilding", () => {
        render(<HomeProgramCarousel cards={ emptyCards() } />);

        const list = screen.getByRole("navigation", { name: "Program specializations" });
        expect(within(list).getByRole("button", { name: "Bodybuilding" }).getAttribute("aria-current")).toBe(
            "true",
        );
        expect(screen.getAllByRole("heading", { name: "Bodybuilding" }).length).toBeGreaterThan(0);
        expect(document.querySelector(".slick-center")?.textContent).toContain("Bodybuilding");
        expect(screen.getAllByText("Powerbuilding").length).toBeGreaterThan(0);
        expect(screen.getAllByText("Powerlifting").length).toBeGreaterThan(0);
        expect(screen.getAllByText("Athletics").length).toBeGreaterThan(0);
    });

    it("jumps to MMA when that list name is clicked", async () => {
        render(<HomeProgramCarousel cards={ emptyCards() } />);

        const list = screen.getByRole("navigation", { name: "Program specializations" });
        fireEvent.click(within(list).getByRole("button", { name: "MMA" }));

        await waitFor(() => {
            expect(within(list).getByRole("button", { name: "MMA" }).getAttribute("aria-current")).toBe(
                "true",
            );
        });
        expect(
            within(list).getByRole("button", { name: "Bodybuilding" }).getAttribute("aria-current"),
        ).toBeNull();
    });

    it("puts Your own last in the list and as the last slide", () => {
        render(<HomeProgramCarousel cards={ emptyCards() } />);

        const list = screen.getByRole("navigation", { name: "Program specializations" });
        const labels = within(list).getAllByRole("button").map((button) => button.textContent);
        expect(labels).toEqual(LIST_LABELS);
        expect(labels.at(-1)).toBe("Your own");
        const slides = document.querySelectorAll(".slick-slide:not(.slick-cloned)");
        expect(slides).toHaveLength(11);
        expect(slides[10]?.textContent).toContain("None fit? Build your own.");
    });

    it("shows specialization pills and one card on mobile, with no swipe arrows", () => {
        mockViewport(true);
        render(<HomeProgramCarousel cards={ emptyCards() } />);

        const list = screen.getByRole("navigation", { name: "Program specializations" });
        expect(within(list).getByRole("button", { name: "Bodybuilding" }).getAttribute("aria-current")).toBe(
            "true",
        );
        expect(screen.getByRole("heading", { name: "Bodybuilding" })).toBeTruthy();
        expect(screen.queryByRole("heading", { name: "MMA" })).toBeNull();
        expect(screen.queryByRole("button", { name: "Previous" })).toBeNull();
        expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
        expect(document.querySelector(".slick-slider")).toBeNull();

        fireEvent.click(within(list).getByRole("button", { name: "MMA" }));

        expect(within(list).getByRole("button", { name: "MMA" }).getAttribute("aria-current")).toBe("true");
        expect(screen.getByRole("heading", { name: "MMA" })).toBeTruthy();
        expect(screen.queryByRole("heading", { name: "Bodybuilding" })).toBeNull();
    });

    it("shows Your own from the mobile pills", () => {
        mockViewport(true);
        render(<HomeProgramCarousel cards={ emptyCards() } />);

        const list = screen.getByRole("navigation", { name: "Program specializations" });
        fireEvent.click(within(list).getByRole("button", { name: "Your own" }));

        expect(screen.getByRole("heading", { name: "None fit? Build your own." })).toBeTruthy();
        expect(screen.queryByRole("heading", { name: "Bodybuilding" })).toBeNull();
    });

    it("shows previous and next arrows", () => {
        render(<HomeProgramCarousel cards={ emptyCards() } />);

        expect(screen.getByRole("button", { name: "Previous" })).toBeTruthy();
        expect(screen.getByRole("button", { name: "Next" })).toBeTruthy();
    });

    it("labels Hyrox as HYROX in the list", () => {
        render(<HomeProgramCarousel cards={ emptyCards() } />);

        const list = screen.getByRole("navigation", { name: "Program specializations" });
        expect(within(list).getByRole("button", { name: "HYROX" })).toBeTruthy();
        expect(within(list).queryByRole("button", { name: "Hyrox" })).toBeNull();
    });
});
