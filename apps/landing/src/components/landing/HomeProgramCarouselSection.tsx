// SPDX-License-Identifier: AGPL-3.0-only

"use client";

/**
 * @module HomeProgramCarouselSection
 *
 * Home band under the hero: heading plus the **Program specialization**
 * carousel. Loads coach and community explore programs. ADR 0038 slice 5.
 *
 * Depends on: usePrograms, groupHomeProgramCarousel, HomeProgramCarousel, Skeleton
 * Used by: home page, tests
 */

import { usePrograms } from "@/api/hooks";
import { Skeleton } from "@/components/ui/skeleton";
import { HomeProgramCarousel } from "./HomeProgramCarousel";
import { groupHomeProgramCarousel } from "./homeProgramCarouselModel";

const HEADING = "Select a Program that matches your goals";

/**
 * Card-shaped placeholders while explore programs load.
 */
function HomeProgramCarouselPlaceholders() {
    return (
        <div
            aria-busy="true"
            aria-label="Loading programs"
            className="mt-10 flex items-stretch justify-center gap-4"
        >
            <Skeleton className="h-[410px] w-full rounded-2xl" />
            <Skeleton className="hidden h-[410px] w-full rounded-2xl sm:block" />
            <Skeleton className="hidden h-[410px] w-full rounded-2xl lg:block" />
            <Skeleton className="hidden h-[410px] w-full rounded-2xl lg:block" />
        </div>
    );
}

/**
 * Heading and carousel. Loading keeps the heading. Fetch error shows empty type cards.
 */
export const HomeProgramCarouselSection: React.FC = () => {
    const coach = usePrograms(undefined, true);
    const community = usePrograms(undefined, false);
    const isLoading = coach.isLoading || community.isLoading;
    const isError = coach.isError || community.isError;
    const cards = groupHomeProgramCarousel(
        isError ? [] : (coach.data ?? []),
        isError ? [] : (community.data ?? []),
    );

    return (
        <div>
            <h2 className="text-center font-tertiary text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                { HEADING }
            </h2>
            { isLoading ? (
                <HomeProgramCarouselPlaceholders />
            ) : (
                <div className="mt-10">
                    <HomeProgramCarousel cards={ cards } />
                </div>
            ) }
        </div>
    );
};
