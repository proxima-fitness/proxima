// SPDX-License-Identifier: AGPL-3.0-only

"use client";

/**
 * Top nav on public pages, including a session on the landing page.
 * /auth/*, /build-program, /programs, and the rest of a session keep the Sidebar.
 */
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { AppSidebarDynamic } from "@/components/AppSidebarDynamic";
import { useUserContext } from "@/contexts/UserContext";
import { GuestTopNav } from "@/components/header/GuestTopNav";
import { MobileSidebarHeader } from "@/components/header/MobileSidebarHeader";
import { cn } from "@/lib/utils";

export function AppChrome({ children }: { children: React.ReactNode }) {
    const { user } = useUserContext();
    const pathname = usePathname();
    const landing = pathname === "/";
    const builder = pathname === "/build-program" || pathname?.startsWith("/build-program/");
    const programs = pathname === "/programs" || pathname?.startsWith("/programs/");
    const topNav = !builder && !programs && !pathname?.startsWith("/auth") && (!user || landing);

    return (
        <>
            {topNav ? null : <AppSidebarDynamic />}
            <div className="flex-1 min-w-0 bg-background">
                {topNav ? (
                    <Suspense fallback={null}>
                        <GuestTopNav />
                    </Suspense>
                ) : (
                    <MobileSidebarHeader />
                )}
                <div className={cn(topNav && !landing && "pt-24")}>
                    {children}
                </div>
            </div>
        </>
    );
}
