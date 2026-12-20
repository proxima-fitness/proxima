// SPDX-License-Identifier: AGPL-3.0-only

/**
 * Home carousel section: heading, mocked explore programs through the model,
 * Your own card, immediate type cards while rows load, and empty cards on fetch error.
 * ADR 0038 slice 5.
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HomeProgramCarouselSection } from "@/components/landing/HomeProgramCarouselSection";

const usePrograms = vi.fn();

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

vi.mock("@/api/hooks", () => ({
    usePrograms: (...args: unknown[]) => usePrograms(...args),
    useProgramThumbnail: () => ({ data: undefined, isLoading: false }),
}));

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

const HEADING = "Select a Program that matches your goals";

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
 * @param coach - Coach query result
 * @param community - Community query result
 */
function mockPrograms(
    coach: { data?: TProgram[]; isError?: boolean; isLoading?: boolean; isPending?: boolean },
    community: { data?: TProgram[]; isError?: boolean; isLoading?: boolean; isPending?: boolean },
): void {
    usePrograms.mockImplementation((_limit: unknown, isCoach: unknown) => {
        const result = isCoach === true ? coach : community;
        return {
            data: result.data,
            isError: result.isError ?? false,
            isLoading: result.isLoading ?? false,
            isPending: result.isPending ?? result.isLoading ?? false,
        };
    });
}

describe("HomeProgramCarouselSection", () => {
    beforeEach(() => {
        usePrograms.mockReset();
        mockPrograms({ data: [] }, { data: [] });
    });

    afterEach(() => {
        cleanup();
    });

    it("shows the heading", () => {
        render(<HomeProgramCarouselSection />);

        expect(screen.getByRole("heading", { name: HEADING })).toBeTruthy();
    });

    it("fills type cards from mocked coach and community programs", () => {
        mockPrograms(
            { data: [program({ id: 11, title: "Coach Bench Block", saves: 4 })] },
            { data: [program({ id: 22, title: "Community Pump", saves: 90 })] },
        );
        render(<HomeProgramCarouselSection />);

        expect(usePrograms).toHaveBeenCalledWith(undefined, true, { includeThumbnails: false });
        expect(usePrograms).toHaveBeenCalledWith(undefined, false, { includeThumbnails: false });
        expect(screen.getAllByText("Coach Bench Block").length).toBeGreaterThan(0);
        expect(screen.getAllByText("Community Pump").length).toBeGreaterThan(0);
    });

    it("shows the Your own card", () => {
        render(<HomeProgramCarouselSection />);

        expect(screen.getAllByText("None fit? Build your own.").length).toBeGreaterThan(0);
    });

    it("shows type cards immediately while program rows are loading", () => {
        mockPrograms({ isLoading: true, isPending: true }, { isLoading: true, isPending: true });
        render(<HomeProgramCarouselSection />);

        expect(screen.getByRole("heading", { name: HEADING })).toBeTruthy();
        expect(screen.getAllByRole("heading", { name: "Bodybuilding" }).length).toBeGreaterThan(0);
        expect(screen.getAllByText("None fit? Build your own.").length).toBeGreaterThan(0);
        expect(screen.queryByText("Programs coming soon")).toBeNull();
        expect(screen.queryByLabelText("Loading programs")).toBeNull();
    });

    it("fills coach programs before community rows finish", () => {
        mockPrograms(
            { data: [program({ id: 11, title: "Coach Bench Block", saves: 4 })] },
            { isLoading: true, isPending: true },
        );
        render(<HomeProgramCarouselSection />);

        expect(screen.getAllByText("Coach Bench Block").length).toBeGreaterThan(0);
        expect(screen.queryByText("Programs coming soon")).toBeNull();
    });

    it("keeps the heading and shows empty type cards plus Your own on fetch error", () => {
        mockPrograms({ isError: true }, { isError: true });
        render(<HomeProgramCarouselSection />);

        expect(screen.getByRole("heading", { name: HEADING })).toBeTruthy();
        expect(screen.getAllByText("Programs coming soon").length).toBeGreaterThan(0);
        expect(screen.getAllByText("None fit? Build your own.").length).toBeGreaterThan(0);
    });
});
