// SPDX-License-Identifier: AGPL-3.0-only

"use client";

/**
 * @module HomeProgramOwnCard
 *
 * Last home carousel card. Sends the visitor to an empty builder or `/programs`.
 * ADR 0038 slice 3.
 *
 * Depends on: next/link
 * Used by: HomeProgramCarousel, tests
 */

import Link from "next/link";

/**
 * Your own card: build from scratch or browse the catalog.
 */
export const HomeProgramOwnCard: React.FC = () => {
    return (
        <article className="flex h-full flex-col justify-center gap-4 rounded-2xl bg-card p-6 shadow-sm dark:border dark:border-white/10 dark:bg-card/80">
            <h2 className="font-tertiary text-2xl font-semibold text-foreground">
                None fit? Build your own.
            </h2>
            <div className="flex flex-col gap-3">
                <Link
                    href="/build-program?empty=true"
                    className="inline-flex items-center justify-center rounded-full bg-lightSecondary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-lightSecondary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                    Build Your Own
                </Link>
                <Link
                    href="/programs"
                    className="inline-flex items-center justify-center rounded-full border border-border px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                    Browse All Programs
                </Link>
            </div>
        </article>
    );
};
