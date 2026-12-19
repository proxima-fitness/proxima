// SPDX-License-Identifier: AGPL-3.0-only

/**
 * @module program-specializations
 * Catalog order and HYROX display label. ADR 0038.
 */
import { describe, it, expect } from "vitest";
import { PROGRAM_SPECIALIZATIONS, programSpecializationLabel } from "../program-specializations";

describe("PROGRAM_SPECIALIZATIONS", () => {
    it("lists the ten Program specializations in catalog order", () => {
        expect([...PROGRAM_SPECIALIZATIONS]).toEqual([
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
        ]);
    });
});

describe("programSpecializationLabel", () => {
    it("shows HYROX for the stored Hyrox tag", () => {
        expect(programSpecializationLabel("Hyrox")).toBe("HYROX");
    });

    it("leaves other stored tags unchanged", () => {
        expect(programSpecializationLabel("Bodybuilding")).toBe("Bodybuilding");
        expect(programSpecializationLabel("MMA")).toBe("MMA");
        expect(programSpecializationLabel("Weight Loss")).toBe("Weight Loss");
    });
});
