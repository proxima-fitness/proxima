// SPDX-License-Identifier: AGPL-3.0-only

/* eslint-disable @next/next/no-img-element */
"use client";

/**
 * @module HomeProgramSpecializationCard
 *
 * Presentational **Program specialization** card for the home carousel.
 * Receives a slice-2 payload. Thumbnails and author names load through
 * TanStack Query. No **Join**. ADR 0038 slice 3.
 *
 * Depends on: programSpecializationLabel, programDetailHref, FullName, useProgramThumbnail
 * Used by: HomeProgramCarousel, tests
 */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { thumbnail } from "public";
import { useProgramThumbnail } from "@/api/hooks";
import { programSpecializationLabel } from "@/assets/constants/program-specializations";
import { FullName } from "@/components/generic/FullName";
import { programDetailHref } from "@/components/profile/createdProgramsModel";
import type { THomeProgramSpecializationCard } from "./homeProgramCarouselModel";

const FEATURED_IMAGE = "h-[192px] w-full object-cover";

/**
 * Cover image. Uses a blob already on the program, otherwise `useProgramThumbnail`.
 *
 * @param props.program - **Proxima program**
 * @param props.alt - Image alt text
 * @param props.className - Image classes
 */
function ProgramThumbImg({
    alt,
    className,
    program,
}: {
    alt: string;
    className: string;
    program: TProgram;
}) {
    const attached = program.thumbnail instanceof Blob ? program.thumbnail : undefined;
    const { data } = useProgramThumbnail(attached ? 0 : program.id);
    const blob = attached ?? (data instanceof Blob ? data : undefined);

    return (
        <img
            src={ blob ? URL.createObjectURL(blob) : thumbnail.src }
            alt={ alt }
            className={ className }
        />
    );
}

/**
 * Featured program thumbnail, flush to the specialization card top.
 *
 * @param props.program - Featured **Proxima program**
 */
function FeaturedProgramImage({ program }: { program: TProgram }) {
    return (
        <Link href={ programDetailHref(program.title, program.id) } className="block shrink-0">
            <ProgramThumbImg
                program={ program }
                alt="Program Thumbnail"
                className={ FEATURED_IMAGE }
            />
        </Link>
    );
}

/**
 * Featured program title and one metadata line. No inner card chrome.
 *
 * @param props.program - Featured **Proxima program**
 */
function FeaturedProgramDetails({ program }: { program: TProgram }) {
    return (
        <Link href={ programDetailHref(program.title, program.id) } className="block space-y-1">
            <h3 className="overflow-hidden text-ellipsis font-main text-xl font-semibold line-clamp-1">{ program.title }</h3>
            <p className="truncate text-sm text-muted-foreground">
                <FullName id={ program.id } id_type="program" />
                { " · " }
                { program.saves } lifters
                { " · " }
                { program.workout_duration || "Not specified" } Mins
            </p>
        </Link>
    );
}

/**
 * Extra row: thumbnail, title, author, arrow. Blank slots stay reserved and unlinked.
 *
 * @param props.program - Extra-slot program, or null when reserved
 */
function ExtraRow({ program }: { program: TProgram | null }) {
    if (program === null) {
        return <li className="min-h-14" />;
    }

    return (
        <li>
            <Link
                href={ programDetailHref(program.title, program.id) }
                className="flex min-h-14 items-center gap-3 py-2"
            >
                <ProgramThumbImg
                    program={ program }
                    alt=""
                    className="h-12 w-12 shrink-0 rounded-md object-cover"
                />
                <span className="min-w-0 flex-1">
                    <span className="block truncate text-base font-medium text-foreground">{ program.title }</span>
                    <span className="block truncate text-sm text-muted-foreground">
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
 * @param props.pending - True while explore program rows are still loading
 */
export const HomeProgramSpecializationCard: React.FC<
    THomeProgramSpecializationCard & { pending?: boolean }
> = (props) => {
    const {
        extra,
        featured,
        pending = false,
        programCount,
        specialization,
    } = props;
    const label = programSpecializationLabel(specialization);

    return (
        <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-card shadow-sm dark:bg-card/80">
            { featured ? (
                <FeaturedProgramImage program={ featured } />
            ) : (
                <div className="h-[192px] shrink-0 bg-muted/30" />
            ) }
            <div className="flex flex-1 flex-col gap-3 p-6">
                <h2 className="font-tertiary text-3xl font-black leading-none tracking-tight text-foreground sm:text-4xl">{ label }</h2>
                { featured ? <FeaturedProgramDetails program={ featured } /> : null }
                <div className="border-t border-border/50 pt-2">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">More { label } programs</p>
                </div>
                { programCount === 0 && !pending ? (
                    <p className="text-sm text-muted-foreground">Programs coming soon</p>
                ) : null }
                <ul className="flex list-none flex-col p-0">
                    <ExtraRow program={ extra[0] } />
                    <ExtraRow program={ extra[1] } />
                </ul>
            </div>
        </article>
    );
};
