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
import { Users2Icon } from "lucide-react";
import { thumbnail } from "public";
import { programSpecializationLabel } from "@/assets/constants/program-specializations";
import { FullName } from "@/components/generic/FullName";
import { programDetailHref } from "@/components/profile/createdProgramsModel";
import { Badge } from "@/components/ui/badge";
import type { THomeProgramSpecializationCard } from "./homeProgramCarouselModel";

const cardChrome =
    "bg-card rounded-2xl shadow-sm overflow-hidden dark:border dark:border-white/10 dark:bg-card/80";

/**
 * Featured program chrome borrowed from ProgramCard, without Join.
 *
 * @param props.program - Featured **Proxima program**
 */
function FeaturedProgram({ program }: { program: TProgram }) {
    return (
        <Link href={ programDetailHref(program.title, program.id) } className="block">
            <div className={ cardChrome }>
                <img
                    src={ program.thumbnail instanceof Blob ? URL.createObjectURL(program.thumbnail) : thumbnail.src }
                    alt="Program Thumbnail"
                    className="h-[200px] w-full object-cover"
                />
                <div className="space-y-goldenSm p-4">
                    <div className="flex flex-row items-center justify-start text-xs font-bold text-blue-400">
                        <Users2Icon className="mr-1 h-3 w-3" /> { program.saves } Lifters Joined
                    </div>
                    <div className="overflow-hidden text-ellipsis text-sm uppercase line-clamp-1 dark:text-offWhite">
                        Program By <FullName id={ program.id } id_type="program" />
                    </div>
                    <h3 className="overflow-hidden text-ellipsis font-main text-xl line-clamp-1">{ program.title }</h3>
                    <div className="scrollbar-thin flex min-h-10 w-full items-center gap-2 overflow-x-auto overflow-y-hidden">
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
                </div>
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
        return <li className="min-h-12 rounded-xl border border-border/40 bg-muted/20" />;
    }

    return (
        <li className="min-h-12 rounded-xl border border-border/40 bg-muted/20">
            <Link
                href={ programDetailHref(program.title, program.id) }
                className="flex h-full flex-col justify-center px-3 py-2"
            >
                <span className="truncate text-sm font-medium text-foreground">{ program.title }</span>
                <span className="truncate text-xs text-muted-foreground">
                    <FullName id={ program.id } id_type="program" />
                </span>
            </Link>
        </li>
    );
}

/**
 * One specialization card: type name, featured program or empty panel, two extra rows.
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
        <article className={ `${cardChrome} flex h-full flex-col gap-3 p-4` }>
            <h2 className="font-tertiary text-lg font-semibold text-foreground">{ label }</h2>
            { featured ? (
                <FeaturedProgram program={ featured } />
            ) : (
                <div className={ `${cardChrome} min-h-[280px] bg-muted/30` } />
            ) }
            <p className="text-sm font-medium text-muted-foreground">More { label } programs</p>
            { programCount === 0 ? (
                <p className="text-sm text-muted-foreground">No Programs</p>
            ) : null }
            <ul className="flex list-none flex-col gap-2 p-0">
                <ExtraRow program={ extra[0] } />
                <ExtraRow program={ extra[1] } />
            </ul>
        </article>
    );
};
