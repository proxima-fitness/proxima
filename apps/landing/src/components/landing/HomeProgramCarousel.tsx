// SPDX-License-Identifier: AGPL-3.0-only

"use client";

/**
 * @module HomeProgramCarousel
 *
 * Looping home row of **Program specialization** cards plus Your own.
 * Desktop list jumps slides. Mobile is a pill picker, not a swipe row. ADR 0038.
 *
 * Depends on: react-slick, PROGRAM_SPECIALIZATIONS, slice 3 cards, useIsMobile
 * Used by: HomeProgramCarouselSection, tests
 */

import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import Slider from "react-slick";
import {
    PROGRAM_SPECIALIZATIONS,
    programSpecializationLabel,
} from "@/assets/constants/program-specializations";
import { useIsMobile } from "@/hooks/use-mobile";
import { HomeProgramOwnCard } from "./HomeProgramOwnCard";
import { HomeProgramSpecializationCard } from "./HomeProgramSpecializationCard";
import {
    HOME_PROGRAM_CAROUSEL_YOUR_OWN,
    type THomeProgramSpecializationCard,
} from "./homeProgramCarouselModel";

interface IHomeProgramCarouselProps {
    cards: THomeProgramSpecializationCard[];
    programsPending?: boolean;
}

interface IHomeProgramCarouselArrowProps {
    className?: string;
    label: string;
    onClick?: React.MouseEventHandler<HTMLButtonElement>;
    style?: React.CSSProperties;
}

const LIST_LABELS = [
    ...PROGRAM_SPECIALIZATIONS.map(programSpecializationLabel),
    HOME_PROGRAM_CAROUSEL_YOUR_OWN,
];

const SLIDE_CHROME = [
    "[&_.slick-list]:!pb-4",
    "[&_.slick-list]:[mask-image:linear-gradient(to_right,transparent,#000_6%,#000_94%,transparent)]",
    "[&_.slick-list]:[-webkit-mask-image:linear-gradient(to_right,transparent,#000_6%,#000_94%,transparent)]",
    "[&_.slick-track]:!flex [&_.slick-track]:before:!hidden [&_.slick-track]:after:!hidden",
    "[&_.slick-slide]:relative [&_.slick-slide]:z-0 [&_.slick-slide]:overflow-visible",
    "[&_.slick-slide]:!float-none [&_.slick-slide]:!h-auto",
    "[&_.slick-slide>div]:h-full [&_.slick-slide>div>div]:h-full",
    "[&_.slick-slide>div]:origin-center [&_.slick-slide>div]:-mx-8 [&_.slick-slide>div]:scale-90",
    "[&_.slick-slide>div]:transition-transform [&_.slick-slide>div]:duration-300",
    "[&_.slick-slide]:transition-opacity [&_.slick-slide]:duration-300",
    "[&_.slick-slide_article]:!bg-card",
    "[&_.slick-slide.slick-center]:z-20 [&_.slick-slide.slick-center>div]:scale-100",
    "[&_.slick-center+_.slick-slide]:z-[19] [&_.slick-center+_.slick-slide+_.slick-slide]:z-[18] [&_.slick-center+_.slick-slide+_.slick-slide+_.slick-slide]:z-[17]",
    "[&_.slick-slide:has(+_.slick-center)]:z-[19] [&_.slick-slide:has(+_.slick-slide+_.slick-center)]:z-[18] [&_.slick-slide:has(+_.slick-slide+_.slick-slide+_.slick-center)]:z-[17]",
    "[&_.slick-slide:not(.slick-center)]:opacity-40",
    "[&_.slick-slide.slick-center+_.slick-slide]:opacity-70 [&_.slick-slide:not(.slick-center):has(+_.slick-center)]:opacity-70",
].join(" ");

const DESKTOP_SLIDES_TO_SHOW = 3;

/**
 * Named slick arrow. Forwards the class, style, and click handler slick injects.
 *
 * @param props - Arrow chrome and accessible name
 */
function HomeProgramCarouselArrow({
    className,
    label,
    onClick,
    style,
}: IHomeProgramCarouselArrowProps) {
    const Icon = label === "Previous" ? ChevronLeft : ChevronRight;

    return (
        <button
            type="button"
            className={ `${className ?? ""} z-30 !flex !h-10 !w-10 items-center justify-center rounded-full border border-border bg-background !text-foreground shadow-sm before:!hidden hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring` }
            style={ style }
            onClick={ onClick }
            aria-label={ label }
        >
            <Icon className="h-5 w-5" aria-hidden="true" />
        </button>
    );
}

/**
 * Eleven-slide looping carousel. Starts on Bodybuilding.
 *
 * @param props.cards - Ten specialization payloads in catalog order
 * @param props.programsPending - True while coach or community rows are still loading
 */
export const HomeProgramCarousel: React.FC<IHomeProgramCarouselProps> = ({
    cards,
    programsPending = false,
}) => {
    const isMobile = useIsMobile();
    const sliderRef = useRef<Slider>(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const selectedCard = cards[activeIndex];

    if (isMobile) {
        return (
            <div className="w-full">
                <nav
                    aria-label="Program specializations"
                    className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                    { LIST_LABELS.map((label, index) => {
                        const isActive = index === activeIndex;
                        return (
                            <button
                                key={ label }
                                type="button"
                                aria-current={ isActive ? "true" : undefined }
                                className={
                                    isActive
                                        ? "shrink-0 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        : "shrink-0 rounded-full border border-border px-4 py-2 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                }
                                onClick={ () => setActiveIndex(index) }
                            >
                                { label }
                            </button>
                        );
                    }) }
                </nav>
                <div className="mt-4">
                    { selectedCard ? (
                        <HomeProgramSpecializationCard
                            { ...selectedCard }
                            compact
                            pending={ programsPending }
                        />
                    ) : (
                        <HomeProgramOwnCard />
                    ) }
                </div>
            </div>
        );
    }

    return (
        <div className="w-full">
            <div className={ `relative z-10 px-3 md:px-12 ${SLIDE_CHROME}` }>
                <Slider
                    ref={ sliderRef }
                    arrows
                    autoplay={ false }
                    infinite
                    initialSlide={ 0 }
                    centerMode
                    centerPadding="72px"
                    slidesToShow={ DESKTOP_SLIDES_TO_SHOW }
                    slidesToScroll={ 1 }
                    speed={ 400 }
                    swipe
                    afterChange={ setActiveIndex }
                    nextArrow={ <HomeProgramCarouselArrow label="Next" /> }
                    prevArrow={ <HomeProgramCarouselArrow label="Previous" /> }
                    responsive={ [
                        {
                            breakpoint: 1024,
                            settings: {
                                centerMode: true,
                                centerPadding: "32px",
                                slidesToShow: 3,
                            },
                        },
                        {
                            breakpoint: 768,
                            settings: {
                                centerMode: true,
                                centerPadding: "16px",
                                slidesToShow: 1,
                            },
                        },
                    ] }
                >
                    { cards.map((card) => (
                        <div key={ card.specialization } className="h-full">
                            <HomeProgramSpecializationCard { ...card } pending={ programsPending } />
                        </div>
                    )) }
                    <div key={ HOME_PROGRAM_CAROUSEL_YOUR_OWN } className="h-full">
                        <HomeProgramOwnCard />
                    </div>
                </Slider>
            </div>
            <nav
                aria-label="Program specializations"
                className="mt-8 flex flex-wrap items-center justify-center gap-2"
            >
                { LIST_LABELS.map((label, index) => {
                    const isActive = index === activeIndex;
                    return (
                        <button
                            key={ label }
                            type="button"
                            aria-current={ isActive ? "true" : undefined }
                            className={
                                isActive
                                    ? "rounded-full border border-foreground px-3 py-1 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    : "rounded-full border border-transparent px-3 py-1 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            }
                            onClick={ () => sliderRef.current?.slickGoTo(index) }
                        >
                            { label }
                        </button>
                    );
                }) }
            </nav>
        </div>
    );
};
