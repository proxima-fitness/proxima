// SPDX-License-Identifier: AGPL-3.0-only

/**
 * @module homeProgramCarouselModel
 *
 * Groups coach and community explore programs into one payload per
 * **Program specialization**. Coach programs fill first, then community.
 * ADR 0038 slice 2.
 *
 * Depends on: PROGRAM_SPECIALIZATIONS, TProgram
 * Used by: HomeProgramSpecializationCard, HomeProgramCarouselSection, tests
 */

import { PROGRAM_SPECIALIZATIONS } from "@/assets/constants/program-specializations";

/** Last carousel slide. Not a **Program specialization**. */
export const HOME_PROGRAM_CAROUSEL_YOUR_OWN = "Your own";

const SLOTS_PER_TYPE = 3;

/** One specialization card: featured program plus two reserved extra rows. */
export type THomeProgramSpecializationCard = {
    extra: [TProgram | null, TProgram | null];
    featured: TProgram | null;
    programCount: number;
    specialization: (typeof PROGRAM_SPECIALIZATIONS)[number];
};

/**
 * @param a - Left program
 * @param b - Right program
 */
function bySavesDesc(a: TProgram, b: TProgram): number {
    return b.saves - a.saves;
}

/**
 * @param program - Explore program
 * @param tag - Stored **Program specialization**
 */
function hasSpecialization(program: TProgram, tag: string): boolean {
    const tags = program.specialization;
    return Array.isArray(tags) && tags.length > 0 && tags.includes(tag);
}

/**
 * Append matching programs until three slots are filled.
 *
 * @param programs - Already sorted by saves descending
 * @param tag - Stored **Program specialization**
 * @param chosenIds - Ids already placed on this type
 * @param picked - Programs chosen for this type
 */
function appendMatches(
    programs: readonly TProgram[],
    tag: string,
    chosenIds: Set<number>,
    picked: TProgram[],
): void {
    for (const program of programs) {
        if (picked.length >= SLOTS_PER_TYPE) {
            return;
        }
        if (chosenIds.has(program.id) || !hasSpecialization(program, tag)) {
            continue;
        }
        chosenIds.add(program.id);
        picked.push(program);
    }
}

/**
 * Build one card payload per catalog specialization, in catalog order.
 * Sorts each input by saves so callers cannot forget. A dual-tagged program
 * can appear on two cards. Missing slots are `null`. Extra rows stay length 2.
 *
 * @param coachPrograms - Coach explore programs
 * @param communityPrograms - Community explore programs
 */
export function groupHomeProgramCarousel(
    coachPrograms: readonly TProgram[],
    communityPrograms: readonly TProgram[],
): THomeProgramSpecializationCard[] {
    const coach = [...coachPrograms].sort(bySavesDesc);
    const community = [...communityPrograms].sort(bySavesDesc);

    return PROGRAM_SPECIALIZATIONS.map((specialization) => {
        const chosenIds = new Set<number>();
        const picked: TProgram[] = [];
        appendMatches(coach, specialization, chosenIds, picked);
        appendMatches(community, specialization, chosenIds, picked);
        return {
            extra: [picked[1] ?? null, picked[2] ?? null],
            featured: picked[0] ?? null,
            programCount: picked.length,
            specialization,
        };
    });
}
