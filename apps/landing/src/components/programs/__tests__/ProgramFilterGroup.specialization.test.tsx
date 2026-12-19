// SPDX-License-Identifier: AGPL-3.0-only

/**
 * @module ProgramFilterGroup
 * Specialization chips: catalog order, HYROX label, stored Hyrox value. ADR 0038.
 */
import { describe, it, expect, vi, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { programSearchChipRow } from "@/assets/constants/nav-links";
import { ProgramFilterGroup } from "../ProgramFilterGroup";

const specializationFilter = programSearchChipRow.find((group) => group.type === "specialization");
if (!specializationFilter) {
    throw new Error("programSearchChipRow is missing the specialization group");
}

const noop = () => undefined;

function renderSpecializationFilters(
    handleAppliedSpecializationFilter: (appliedSpecializationFilter: string[]) => void = noop,
) {
    return render(
        <ProgramFilterGroup
            filter={ specializationFilter }
            appliedProgramLengthFilter=""
            appliedWorkoutDurationFilter=""
            appliedEquipmentFilter={ [] }
            appliedDifficultyFilter={ [] }
            appliedSpecializationFilter={ [] }
            handleAppliedProgramLengthFilter={ noop }
            handleAppliedWorkoutDurationFilter={ noop }
            handleAppliedEquipmentFilter={ noop }
            handleAppliedSpecializationFilter={ handleAppliedSpecializationFilter }
            handleAppliedDifficultyFilter={ noop }
        />,
    );
}

describe("ProgramFilterGroup specialization chips", () => {
    afterEach(() => {
        cleanup();
    });

    it("shows ten chips in catalog order and labels Hyrox as HYROX", () => {
        renderSpecializationFilters();

        const chips = screen.getAllByRole("button");

        expect(chips.map((chip) => chip.textContent)).toEqual([
            "Bodybuilding",
            "Powerbuilding",
            "Powerlifting",
            "Athletics",
            "Bodyweight Training",
            "Olympic Weightlifting",
            "Calisthenics",
            "HYROX",
            "MMA",
            "Weight Loss",
        ]);
        expect(screen.queryByRole("button", { name: "Hyrox" })).toBeNull();
        expect(screen.getByRole("button", { name: "HYROX" })).toBeTruthy();
    });

    it("keeps the stored Hyrox tag when the HYROX chip is selected", () => {
        const handleAppliedSpecializationFilter = vi.fn();
        renderSpecializationFilters(handleAppliedSpecializationFilter);

        fireEvent.click(screen.getByRole("button", { name: "HYROX" }));

        expect(handleAppliedSpecializationFilter).toHaveBeenCalledWith(["Hyrox"]);
    });
});
