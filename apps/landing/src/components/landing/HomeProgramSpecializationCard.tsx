// SPDX-License-Identifier: AGPL-3.0-only

/* eslint-disable @next/next/no-img-element */
"use client";

/**
 * @module HomeProgramSpecializationCard
 *
 * Presentational **Program specialization** card for the home carousel.
 * Receives a slice-2 payload. Does not fetch. No **Join**.
 * ADR 0038 slice 3.
 *
 * Depends on: programSpecializationLabel, programDetailHref, FullName, Badge
 * Used by: HomeProgramCarousel, tests
 */

import Link from "next/link";
import { ArrowRight, Users2Icon } from "lucide-react";
import { thumbnail } from "public";
import { programSpecializationLabel } from "@/assets/constants/program-specializations";
import { FullName } from "@/components/generic/FullName";
import { programDetailHref } from "@/components/profile/createdProgramsModel";
import { Badge } from "@/components/ui/badge";
import type { THomeProgramSpecializationCard } from "./homeProgramCarouselModel";

const FEATURED_IMAGE = "h-[140px] w-full object-cover";

/**
 * Featured program thumbnail, flush to the specialization card top.
 *
 * @param props.program - Featured **Proxima program**
 */
function FeaturedProgramImage({ program }: { program: TProgram }) {
    return (
        <Link href={ programDetailHref(program.title, program.id) } className="block shrink-0">
            <img
                src={ program.thumbnail instanceof Blob ? URL.createObjectURL(program.thumbnail) : thumbnail.src }
                alt="Program Thumbnail"
                className={ FEATURED_IMAGE }
            />
        </Link>
    );
}

/**
 * Featured program copy under the specialization title. No inner card chrome.
 *
 * @param props.program - Featured **Proxima program**
 */
function FeaturedProgramDetails({ program }: { program: TProgram }) {
    return (
        <Link href={ programDetailHref(program.title, program.id) } className="block space-y-1.5">
            <div className="flex flex-row items-center justify-start text-xs font-bold text-blue-400">
                <Users2Icon className="mr-1 h-3 w-3" /> { program.saves } Lifters Joined
            </div>
            <div className="overflow-hidden text-ellipsis text-xs uppercase line-clamp-1 dark:text-offWhite">
                Program By <FullName id={ program.id } id_type="program" />
            </div>
            <h3 className="overflow-hidden text-ellipsis font-main text-lg line-clamp-1">{ program.title }</h3>
            <div className="flex min-h-8 w-full flex-wrap items-center gap-2">
                <Badge className="shrink-0 whitespace-nowrap bg-lightSecondary p-1 text-[10px] text-white dark:bg-gray-300 dark:text-black">
                    { program.difficulty?.map((level: string) => level).join(" - ") || "Not specified" }
                </Badge>
                <Badge className="shrink-0 whitespace-nowrap bg-lightSecondary p-1 text-[10px] text-white dark:bg-gray-300 dark:text-black">
                    { program.equipment || "Not specified" }
                </Badge>
                <Badge className="shrink-0 whitespace-nowrap bg-lightSecondary p-1 text-[10px] text-white dark:bg-gray-300 dark:text-black">
                    { program.workout_duration || "Not specified" } Mins
                </Badge>
            </div>
        </Link>
    );
}

/**
 * Extra row: title and author, or a reserved blank that is not a link.
 *
 * @param props.program - Extra-slot program, or null when reserved
 */
function ExtraRow({ program }: { program: TProgram | null }) {
    if (program === null) {
        return <li className="min-h-10 rounded-xl border border-border/40 bg-muted/20" />;
    }

    return (
        <li className="min-h-10 rounded-xl border border-border/40 bg-muted/20">
            <Link
                href={ programDetailHref(program.title, program.id) }
                className="flex h-full items-center justify-between gap-2 px-3 py-1.5"
            >
                <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-foreground">{ program.title }</span>
                    <span className="block truncate text-xs text-muted-foreground">
                        <FullName id={ program.id } id_type="program" />
                    </span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
        </li>
    );
}

/**
 * One specialization card: featured image flush to the top, type name, two extra rows.
 *
 * @param props - Slice-2 card payload
 */
export const HomeProgramSpecializationCard: React.FC<THomeProgramSpecializationCard> = (props) => {
    const {
        extra,
        featured,
        programCount,
        specialization,
    } = props;
    const label = programSpecializationLabel(specialization);

    return (
        <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-card shadow-sm dark:border dark:border-white/10 dark:bg-card/80">
            { featured ? (
                <FeaturedProgramImage program={ featured } />
            ) : (
                <div className="h-[140px] shrink-0 bg-muted/30" />
            ) }
            <div className="flex flex-1 flex-col gap-2 p-3">
                <h2 className="font-tertiary text-2xl font-bold text-foreground">{ label }</h2>
                { featured ? <FeaturedProgramDetails program={ featured } /> : null }
                <p className="text-sm font-medium text-muted-foreground">More { label } programs</p>
                { programCount === 0 ? (
                    <p className="text-sm text-muted-foreground">No Programs</p>
                ) : null }
                <ul className="flex list-none flex-col gap-1.5 p-0">
                    <ExtraRow program={ extra[0] } />
                    <ExtraRow program={ extra[1] } />
                </ul>
            </div>
        </article>
    );
};
