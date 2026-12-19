// SPDX-License-Identifier: AGPL-3.0-only

/**
 * Home program carousel grouping: coach-first fill, save rank, three-slot cards.
 */
import { describe, expect, it } from "vitest";
import {
    HOME_PROGRAM_CAROUSEL_YOUR_OWN,
    groupHomeProgramCarousel,
} from "../homeProgramCarouselModel";

const CATALOG = [
    "Bodybuilding",
    "Powerbuilding",
    "Powerlifting",
    "Athletics",
    "Bodyweight Training",
    "Olympic Weightlifting",
    "Calisthenics",
    "Hyrox",
    "MMA",
    "Weight Loss",
] as const;

/**
 * @param overrides - Fields that differ from the Bodybuilding default
 */
function program(overrides: Partial<TProgram> & Pick<TProgram, "id">): TProgram {
    return {
        details: null,
        difficulty: null,
        equipment: null,
        program_length: 8,
        saves: 0,
        specialization: ["Bodybuilding"],
        title: `Program ${overrides.id}`,
        user_id: "user-1",
        workout_duration: 60,
        ...overrides,
    };
}

describe("groupHomeProgramCarousel", () => {
    it("returns ten empty type cards and keeps Your own off the specialization list", () => {
        const cards = groupHomeProgramCarousel([], []);
        expect(cards.map((card) => card.specialization)).toEqual([...CATALOG]);
        expect(HOME_PROGRAM_CAROUSEL_YOUR_OWN).toBe("Your own");
        expect(cards.every((card) => (
            card.programCount === 0
            && card.featured === null
            && card.extra[0] === null
            && card.extra[1] === null
        ))).toBe(true);
    });

    it("fills a type from coach programs only when coach already has three", () => {
        const coach = [
            program({ id: 1, saves: 3 }),
            program({ id: 2, saves: 2 }),
            program({ id: 3, saves: 1 }),
        ];
        const community = [program({ id: 99, saves: 100, title: "Community" })];
        const bodybuilding = groupHomeProgramCarousel(coach, community)[0];
        expect(bodybuilding.featured?.id).toBe(1);
        expect(bodybuilding.extra.map((row) => row?.id ?? null)).toEqual([2, 3]);
        expect(bodybuilding.programCount).toBe(3);
    });

    it("fills remaining slots from community when coach has fewer than three", () => {
        const coach = [program({ id: 1, saves: 5 })];
        const community = [
            program({ id: 2, saves: 4 }),
            program({ id: 3, saves: 3 }),
            program({ id: 1, saves: 50 }),
        ];
        const bodybuilding = groupHomeProgramCarousel(coach, community)[0];
        expect(bodybuilding.featured?.id).toBe(1);
        expect(bodybuilding.extra.map((row) => row?.id ?? null)).toEqual([2, 3]);
        expect(bodybuilding.programCount).toBe(3);
    });

    it("sorts by saves even when the caller did not", () => {
        const coach = [
            program({ id: 1, saves: 1 }),
            program({ id: 2, saves: 9 }),
            program({ id: 3, saves: 4 }),
        ];
        const bodybuilding = groupHomeProgramCarousel(coach, [])[0];
        expect(bodybuilding.featured?.id).toBe(2);
        expect(bodybuilding.extra.map((row) => row?.id ?? null)).toEqual([3, 1]);
    });

    it("places a dual-tagged program on both matching cards", () => {
        const dual = program({
            id: 7,
            specialization: ["Bodybuilding", "Powerlifting"],
            saves: 8,
        });
        const cards = groupHomeProgramCarousel([dual], []);
        expect(cards[0].featured?.id).toBe(7);
        expect(cards[2].featured?.id).toBe(7);
        expect(cards[1].programCount).toBe(0);
    });

    it("matches stored Hyrox and ignores HYROX, null, and empty specialization", () => {
        const cards = groupHomeProgramCarousel(
            [
                program({ id: 1, specialization: ["Hyrox"], saves: 2 }),
                program({ id: 2, specialization: ["HYROX"], saves: 9 }),
                program({ id: 3, specialization: null, saves: 8 }),
                program({ id: 4, specialization: [], saves: 7 }),
            ],
            [],
        );
        const hyrox = cards.find((card) => card.specialization === "Hyrox");
        expect(hyrox?.featured?.id).toBe(1);
        expect(hyrox?.programCount).toBe(1);
        expect(hyrox?.extra).toEqual([null, null]);
    });

    it("caps each type at three programs", () => {
        const coach = [1, 2, 3, 4, 5].map((id) => program({ id, saves: 10 - id }));
        const bodybuilding = groupHomeProgramCarousel(coach, [])[0];
        expect(bodybuilding.programCount).toBe(3);
        expect(bodybuilding.featured?.id).toBe(1);
        expect(bodybuilding.extra.map((row) => row?.id ?? null)).toEqual([2, 3]);
    });
});
