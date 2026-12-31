// SPDX-License-Identifier: AGPL-3.0-only

"use client";

/**
 * @module WeakPasswordDialog
 *
 * Unclosable modal after email login when the current password fails the
 * project rules (ADR 0039 / 04). Hidden on **Settings**, for Google and Apple
 * sessions, for accounts with no email, and until **Legal acceptance** is current.
 *
 * Depends on: UserContext, UserConsentsContext, api/weak-password-gate,
 *   DeleteAccountDialog
 * Used by: UserConsentsShell
 */

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { signOutUser } from "@/api/authentication";
import {
    fetchWeakPasswordGate,
    WEAK_PASSWORD_GATE_QUERY_KEY,
} from "@/api/weak-password-gate";
import { DeleteAccountDialog } from "@/components/header/DeleteAccountDialog";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useUserConsentsContext } from "@/contexts/UserConsentsContext";
import { useUserContext } from "@/contexts/UserContext";

const SETTINGS_PATH = "/account/privacy";

const signOutServer = async () => {
    try {
        const response = await fetch("/api/auth/signout", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
        });
        if (!response.ok) {
            console.error("Failed to sign out on server");
        }
    } catch (error) {
        console.error("Error calling sign out API:", error);
    }
};

function isOauthProvider(provider: unknown): boolean {
    return provider === "google" || provider === "apple";
}

/** Blocks the signed-in app until **Password reset** saves a stronger password. */
export function WeakPasswordDialog() {
    const { user } = useUserContext();
    const { needsLegalAcceptance, isLoading: consentsLoading } = useUserConsentsContext();
    const pathname = usePathname();
    const router = useRouter();
    const [isSigningOut, setIsSigningOut] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

    const skipGate =
        !user ||
        !user.email ||
        isOauthProvider(user.app_metadata?.provider) ||
        consentsLoading ||
        needsLegalAcceptance ||
        pathname === SETTINGS_PATH;

    const { data: gated } = useQuery({
        queryKey: WEAK_PASSWORD_GATE_QUERY_KEY,
        queryFn: fetchWeakPasswordGate,
        enabled: Boolean(user) && !skipGate,
    });

    if (skipGate || !gated) {
        return null;
    }

    const handleLogout = async () => {
        if (isSigningOut) {
            return;
        }

        setIsSigningOut(true);
        try {
            await signOutUser();
            await signOutServer();
            router.push("/");
        } catch {
            toast.error("Failed to log out");
        } finally {
            setIsSigningOut(false);
        }
    };

    return (
        <>
            <Dialog open onOpenChange={ () => {} }>
                <DialogContent
                    hideClose
                    onEscapeKeyDown={ (event) => event.preventDefault() }
                    onPointerDownOutside={ (event) => event.preventDefault() }
                    onInteractOutside={ (event) => event.preventDefault() }
                >
                    <DialogHeader>
                        <DialogTitle>Password reset required</DialogTitle>
                        <DialogDescription>
                            Your current password does not meet the new rules. Set a new
                            password on Settings to continue.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="justify-between gap-2 sm:justify-between sm:space-x-0">
                        <div className="flex gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={ isSigningOut }
                                onClick={ () => void handleLogout() }
                            >
                                { isSigningOut ? "Logging out…" : "Log out" }
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                disabled={ isSigningOut }
                                onClick={ () => setDeleteDialogOpen(true) }
                            >
                                Delete account
                            </Button>
                        </div>
                        <Button
                            type="button"
                            className="bg-lightSecondary text-white hover:bg-lightSecondary/90"
                            onClick={ () => router.push(SETTINGS_PATH) }
                        >
                            Password reset
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <DeleteAccountDialog open={ deleteDialogOpen } onOpenChange={ setDeleteDialogOpen } />
        </>
    );
}
