// SPDX-License-Identifier: AGPL-3.0-only

/**
 * @module weak-password-gate
 *
 * Read, set, and clear the authenticated user's **Weak password dialog** gate
 * (ADR 0039 / 04). DELETE calls `clear_weak_password_gate` because the user
 * cannot delete the row.
 *
 * Depends on: @/utils/supabase/server, @/api/weak-password-gate
 */

import { NextResponse } from "next/server";

import {
    clearWeakPasswordGate,
    getWeakPasswordGate,
    setWeakPasswordGate,
} from "@/api/weak-password-gate";
import { createClient } from "@/utils/supabase/server";

async function requireUser() {
    const supabase = await createClient();
    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
        return { supabase, user: null };
    }

    return { supabase, user };
}

/** GET /api/weak-password-gate - `{ gated: boolean }`. */
export async function GET() {
    try {
        const { supabase, user } = await requireUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const gated = await getWeakPasswordGate(supabase, user.id);
        return NextResponse.json({ gated });
    } catch (error) {
        console.error("weak-password-gate GET error:", error);
        return NextResponse.json({ error: "Failed to fetch weak password gate" }, { status: 500 });
    }
}

/** PUT /api/weak-password-gate - set the gate after a weak email login. */
export async function PUT() {
    try {
        const { supabase, user } = await requireUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        if (!user.email) {
            return NextResponse.json({ gated: false });
        }

        await setWeakPasswordGate(supabase, user.id);
        return NextResponse.json({ gated: true });
    } catch (error) {
        console.error("weak-password-gate PUT error:", error);
        return NextResponse.json({ error: "Failed to set weak password gate" }, { status: 500 });
    }
}

/** DELETE /api/weak-password-gate - clear the gate after **Password reset**. */
export async function DELETE() {
    try {
        const { supabase, user } = await requireUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await clearWeakPasswordGate(supabase);
        return NextResponse.json({ gated: false });
    } catch (error) {
        console.error("weak-password-gate DELETE error:", error);
        return NextResponse.json({ error: "Failed to clear weak password gate" }, { status: 500 });
    }
}
