// SPDX-License-Identifier: AGPL-3.0-only

/**
 * @module program-specializations
 *
 * Closed **Program specialization** catalog for `/programs` filters and the
 * home program-type carousel. Stored Hyrox tag is `Hyrox`; display is `HYROX`.
 * ADR 0038 slice 1. Slice 2 imports this list; do not duplicate it.
 *
 * Depends on: none
 * Used by: homeProgramCarouselModel, ProgramFilterGroup, nav-links
 */

/** Catalog order is the home carousel order and the `/programs` chip order. */
export const PROGRAM_SPECIALIZATIONS = [
    "Bodybuilding",
    "Powerbuilding",
    "Powerlifting",
    "Athletics",
    "Bodyweight Training",
    "Olympic Weightlifting",
    "Calisthenics",
    "Hyrox",
    "MMA",
    "Weight Loss",
] as const;

/**
 * Visible label for a stored **Program specialization** tag.
 *
 * @param value - Stored tag, e.g. `Hyrox`
 */
export function programSpecializationLabel(value: string): string {
    return value === "Hyrox" ? "HYROX" : value;
}
