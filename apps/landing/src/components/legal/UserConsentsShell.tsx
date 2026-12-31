// SPDX-License-Identifier: AGPL-3.0-only

"use client";

/**
 * @module UserConsentsShell
 *
 * Composes UserConsentsProvider with LegalAcceptanceDialog without a context↔dialog
 * import cycle.
 *
 * Depends on: UserConsentsContext, LegalAcceptanceDialog, WeakPasswordDialog
 * Used by: (app)/layout
 */

import type { ReactNode } from "react";

import { WeakPasswordDialog } from "@/components/auth/WeakPasswordDialog";
import { LegalAcceptanceDialog } from "@/components/legal/LegalAcceptanceDialog";
import { UserConsentsProvider } from "@/contexts/UserConsentsContext";

/** Wraps the app with consent state and mounts the legal and weak-password gates. */
export function UserConsentsShell({ children }: { children: ReactNode }) {
    return (
        <UserConsentsProvider>
            {children}
            <LegalAcceptanceDialog />
            <WeakPasswordDialog />
        </UserConsentsProvider>
    );
}
