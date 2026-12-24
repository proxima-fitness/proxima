// SPDX-License-Identifier: AGPL-3.0-only

"use client";

/**
 * @module HomeProgramCarouselSection
 *
 * Home band under the hero: heading plus the **Program specialization**
 * carousel. Loads coach and community explore program rows, then lets each
 * card fill thumbnails and author names. ADR 0038 slice 5.
 *
 * Depends on: usePrograms, groupHomeProgramCarousel, HomeProgramCarousel
 * Used by: home page, tests
 */

import { usePrograms } from "@/api/hooks";
import { HomeProgramCarousel } from "./HomeProgramCarousel";
import { groupHomeProgramCarousel } from "./homeProgramCarouselModel";

const HEADING = "Select a Program that matches your goals";
const PROGRAM_ROWS = { includeThumbnails: false } as const;

/**
 * Heading and carousel. Type cards render immediately. Coach and community
 * rows fill in as each TanStack Query settles. Fetch error shows empty type cards.
 */
export const HomeProgramCarouselSection: React.FC = () => {
    const coach = usePrograms(undefined, true, PROGRAM_ROWS);
    const community = usePrograms(undefined, false, PROGRAM_ROWS);
    const programsPending = coach.isPending || community.isPending;
    const cards = groupHomeProgramCarousel(
        coach.isError ? [] : (coach.data ?? []),
        community.isError ? [] : (community.data ?? []),
    );

    return (
        <div>
            <h2 className="text-left font-tertiary text-3xl font-semibold tracking-tight text-foreground md:text-center sm:text-4xl">
                { HEADING }
            </h2>
            <div className="mt-6 md:mt-10">
                <HomeProgramCarousel cards={ cards } programsPending={ programsPending } />
            </div>
        </div>
    );
};
