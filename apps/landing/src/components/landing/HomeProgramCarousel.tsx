// SPDX-License-Identifier: AGPL-3.0-only

"use client";

/**
 * @module HomeProgramCarousel
 *
 * Looping home row of **Program specialization** cards plus Your own.
 * Desktop list jumps slides. Mobile hides the list. ADR 0038 slice 4.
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

const SLIDE_CHROME =
    "[&_.slick-slide]:px-2 [&_.slick-slide:not(.slick-center)]:opacity-40 [&_.slick-slide:not(.slick-center)]:scale-90 [&_.slick-slide]:transition-[opacity,transform]";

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
            className={ `${className ?? ""} z-10 !flex !h-10 !w-10 items-center justify-center rounded-full border border-border bg-background !text-foreground shadow-sm before:!hidden hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring` }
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
 */
export const HomeProgramCarousel: React.FC<IHomeProgramCarouselProps> = ({ cards }) => {
    const isMobile = useIsMobile();
    const sliderRef = useRef<Slider>(null);
    const [activeIndex, setActiveIndex] = useState(0);

    return (
        <div className="w-full">
            <div className={ `relative px-8 md:px-12 ${SLIDE_CHROME}` }>
                <Slider
                    key={ isMobile ? "mobile" : "desktop" }
                    ref={ sliderRef }
                    arrows
                    autoplay={ false }
                    centerMode
                    centerPadding={ isMobile ? "28px" : "80px" }
                    infinite
                    initialSlide={ 0 }
                    slidesToShow={ 1 }
                    slidesToScroll={ 1 }
                    speed={ 400 }
                    swipe
                    afterChange={ setActiveIndex }
                    nextArrow={ <HomeProgramCarouselArrow label="Next" /> }
                    prevArrow={ <HomeProgramCarouselArrow label="Previous" /> }
                >
                    { cards.map((card) => (
                        <div key={ card.specialization }>
                            <HomeProgramSpecializationCard { ...card } />
                        </div>
                    )) }
                    <div key={ HOME_PROGRAM_CAROUSEL_YOUR_OWN }>
                        <HomeProgramOwnCard />
                    </div>
                </Slider>
            </div>
            { isMobile ? null : (
                <nav
                    aria-label="Program specializations"
                    className="mt-6 flex flex-wrap items-center justify-center gap-2"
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
            ) }
        </div>
    );
};
