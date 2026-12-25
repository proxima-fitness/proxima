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
 * Depends on: programSpecializationLabel, programDetailHref, FullName, useProgramThumbnail, Skeleton
 * Used by: HomeProgramCarousel, tests
 */

import Link from "next/link";
import { ArrowRight, Users2Icon } from "lucide-react";
import { thumbnail } from "public";
import { useProgramThumbnail } from "@/api/hooks";
import { programSpecializationLabel } from "@/assets/constants/program-specializations";
import { FullName } from "@/components/generic/FullName";
import { programDetailHref } from "@/components/profile/createdProgramsModel";
import { Skeleton } from "@/components/ui/skeleton";
import type { THomeProgramSpecializationCard } from "./homeProgramCarouselModel";

const FEATURED_IMAGE = "h-[192px] w-full object-cover";
const COMPACT_THUMB = "h-20 w-20 shrink-0 rounded-lg object-cover";

/**
 * Cover image. Uses a blob already on the program, otherwise `useProgramThumbnail`.
 * While the thumbnail query is in flight, shows Skeleton instead of the default image.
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
    const { data, isLoading } = useProgramThumbnail(attached ? 0 : program.id);
    const blob = attached ?? (data instanceof Blob ? data : undefined);

    if (!blob && isLoading) {
        return <Skeleton className={ className } />;
    }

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
 * @param props.compact - True for the mobile picker row
 * @param props.program - Featured **Proxima program**
 */
function FeaturedProgramDetails({
    compact = false,
    program,
}: {
    compact?: boolean;
    program: TProgram;
}) {
    return (
        <Link href={ programDetailHref(program.title, program.id) } className="block space-y-1">
            <h3 className={ compact
                ? "font-main text-base font-semibold leading-snug line-clamp-2"
                : "overflow-hidden text-ellipsis font-main text-xl font-semibold line-clamp-1" }
            >
                { program.title }
            </h3>
            <p className="flex items-center font-bold text-xs text-blue-400">
                <Users2Icon className="h-3 w-3 mr-1" aria-hidden="true" />
                { program.saves } Lifters Joined
            </p>
            <p className="truncate text-sm text-muted-foreground">
                <FullName id={ program.id } id_type="program" />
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
 * Compact featured row for the mobile picker: square thumb, type name, title.
 *
 * @param props.label - Display name for the **Program specialization**
 * @param props.program - Featured **Proxima program**, or null when empty
 */
function CompactFeatured({
    label,
    program,
}: {
    label: string;
    program: TProgram | null;
}) {
    const thumb = program ? (
        <Link href={ programDetailHref(program.title, program.id) } className="shrink-0">
            <ProgramThumbImg
                program={ program }
                alt="Program Thumbnail"
                className={ COMPACT_THUMB }
            />
        </Link>
    ) : (
        <div className="h-20 w-20 shrink-0 rounded-lg bg-muted" />
    );

    return (
        <div className="flex items-start gap-3 p-4">
            { thumb }
            <div className="min-w-0 flex-1 space-y-1">
                <h2 className="font-tertiary text-2xl font-black uppercase leading-none tracking-tight text-foreground">{ label }</h2>
                { program ? <FeaturedProgramDetails compact program={ program } /> : null }
            </div>
        </div>
    );
}

/**
 * Extra-program list shared by the carousel card and the mobile picker card.
 *
 * @param props.extra - Two reserved extra-slot programs
 * @param props.label - Display name for the **Program specialization**
 * @param props.pending - True while explore program rows are still loading
 * @param props.programCount - How many programs filled this type
 */
function ExtraProgramList({
    extra,
    label,
    pending,
    programCount,
}: {
    extra: [TProgram | null, TProgram | null];
    label: string;
    pending: boolean;
    programCount: number;
}) {
    return (
        <>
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
        </>
    );
}

/**
 * One specialization card: featured image flush to the top, type name, two extra rows.
 * Compact layout is the mobile picker: square thumb beside the type name.
 *
 * @param props - Slice-2 card payload
 * @param props.compact - True for the mobile picker card
 * @param props.pending - True while explore program rows are still loading
 */
export const HomeProgramSpecializationCard: React.FC<
    THomeProgramSpecializationCard & { compact?: boolean; pending?: boolean }
> = (props) => {
    const {
        compact = false,
        extra,
        featured,
        pending = false,
        programCount,
        specialization,
    } = props;
    const label = programSpecializationLabel(specialization);

    if (compact) {
        return (
            <article className="overflow-hidden rounded-2xl border border-border bg-card dark:bg-card/80">
                <CompactFeatured label={ label } program={ featured } />
                <div className="flex flex-col gap-3 px-4 pb-4">
                    <ExtraProgramList
                        extra={ extra }
                        label={ label }
                        pending={ pending }
                        programCount={ programCount }
                    />
                </div>
            </article>
        );
    }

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
                <ExtraProgramList
                    extra={ extra }
                    label={ label }
                    pending={ pending }
                    programCount={ programCount }
                />
            </div>
        </article>
    );
};
