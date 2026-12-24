// SPDX-License-Identifier: AGPL-3.0-only

/* eslint-disable @next/next/no-img-element */
"use client";

/**
 * Top nav. Same links as the Sidebar. A session on the landing page gets Training Hub instead of Log in.
 */
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronDown, Code2, Crown, Dumbbell, Hammer, Home, Info, LogIn, Menu, Search, X } from "lucide-react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { useState } from "react";
import { navIdToUrl, navLinks, navLinksWithDevelopers } from "@/assets/constants/nav-links";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useUserContext } from "@/contexts/UserContext";
import { buildAuthLoginHref } from "@/lib/sign-in-return";
import { cn } from "@/lib/utils";
import { proxima_logo, proxima_logo_black, proxima_logo_dark_full_text, proxima_logo_white } from "public";

const RESOURCE_IDS = new Set(["developers", "about", "pricing"]);

/** Gravl's light pill shadow. Dark keeps a soft drop without a hard edge. */
const navShadow = "shadow-[0_0_0_1px_#00000005,0_1px_1px_0.5px_#00000005,0_3px_3px_1.5px_#00000005,0_6px_6px_-3px_#00000005,0_12px_12px_-6px_#00000005,0_24px_24px_-12px_#00000005] dark:shadow-[0_12px_24px_-8px_rgba(0,0,0,0.45)]";

const sidebarLinks = navLinksWithDevelopers(navLinks);
const programsIdx = sidebarLinks.findIndex((nav) => nav.id === "programs");
const linksWithBuilder = programsIdx < 0
    ? [{ id: "builder", title: "Builder" }, ...sidebarLinks]
    : [
        ...sidebarLinks.slice(0, programsIdx + 1),
        { id: "builder", title: "Builder" },
        ...sidebarLinks.slice(programsIdx + 1),
    ];

const items = [
    ...linksWithBuilder,
    { id: "log-in", title: "Log in" },
];

/** Same icons as the Sidebar. */
const navIdToIcon: Record<string, React.ComponentType<{ className?: string }>> = {
    home: Home,
    programs: Search,
    builder: Hammer,
    developers: Code2,
    about: Info,
    pricing: Crown,
    profile: Dumbbell,
    "log-in": LogIn,
};

function ResourcesMenu({
    links,
    hrefFor,
    active,
}: {
    links: { id: string; title: string }[];
    hrefFor: (id: string) => string;
    active: boolean;
}) {
    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger
                className={cn(
                    "group inline-flex items-center gap-1 rounded-full px-2 py-1.5 font-third text-sm text-foreground/75 hover:text-foreground data-[state=open]:text-foreground",
                    active && "text-foreground",
                )}
            >
                Resources
                <ChevronDown className="size-3.5 transition-transform duration-200 group-data-[state=open]:rotate-180" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="start"
                sideOffset={10}
                className={cn(
                    "min-w-[11.5rem] rounded-[20px] border-0 bg-background p-1.5 text-foreground duration-200",
                    navShadow,
                )}
            >
                {links.map((nav) => (
                    <DropdownMenuItem
                        key={nav.id}
                        asChild
                        className="cursor-pointer rounded-2xl px-3 py-2.5 font-third focus:bg-foreground/5 focus:text-foreground"
                    >
                        <Link href={hrefFor(nav.id)}>
                            <NavLabel id={nav.id} title={nav.title} />
                        </Link>
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function NavLabel({ id, title }: { id: string; title: string }) {
    const Icon = navIdToIcon[id];
    const pricing = id === "pricing";
    return (
        <>
            {Icon ? <Icon className={cn("size-4 shrink-0", pricing && "text-lightGold")} /> : null}
            <span className={cn(pricing && "dark:text-lightGold")}>{title}</span>
        </>
    );
}

export function GuestTopNav() {
    const pathname = usePathname();
    const { user, isLoading } = useUserContext();
    const searchParams = useSearchParams();
    const loginHref = buildAuthLoginHref(pathname, searchParams);
    const reduce = useReducedMotion();
    const { scrollY } = useScroll();
    const [scrolled, setScrolled] = useState(false);
    const [openOn, setOpenOn] = useState<string | null>(null);
    const menuOpen = openOn === pathname;

    useMotionValueEvent(scrollY, "change", (y) => {
        const next = y > 8;
        setScrolled((prev) => (prev === next ? prev : next));
    });

    const hrefFor = (id: string) => (id === "log-in" ? loginHref : (navIdToUrl[id] ?? `/${id}`));
    const account = user ? { id: "profile", title: "Training Hub" } : { id: "log-in", title: "Log in" };
    const pageLinks = (pathname === "/" ? items.filter((nav) => nav.id !== "home") : items)
        .filter((nav) => nav.id !== "log-in");
    const resourceLinks = pageLinks.filter((nav) => RESOURCE_IDS.has(nav.id));
    const firstResource = pageLinks.findIndex((nav) => RESOURCE_IDS.has(nav.id));
    const beforeResources = firstResource < 0 ? pageLinks : pageLinks.slice(0, firstResource);
    const afterResources = pageLinks.filter((nav, index) => index > firstResource && !RESOURCE_IDS.has(nav.id));
    const resourcesActive = resourceLinks.some((nav) => {
        const href = hrefFor(nav.id);
        return pathname === href || pathname?.startsWith(`${href}/`);
    });
    const menuItems = isLoading ? pageLinks : [...pageLinks, account];

    const linkClass = (id: string, href: string) => {
        const active = id === "home"
            ? pathname === "/"
            : id === "builder"
                ? pathname === "/build-program" || pathname?.startsWith("/build-program/")
                : pathname === href || pathname?.startsWith(`${href}/`);
        return cn(
            "inline-flex items-center gap-1.5 font-third rounded-full px-2 py-1.5 text-sm text-foreground/75 hover:text-foreground",
            active && "text-foreground",
        );
    };

    return (
        <header className="pointer-events-none fixed inset-x-0 top-0 z-50 bg-transparent">
            <div className={cn("w-full", scrolled ? "px-3 pt-3" : "px-4 pt-5 max-lg:px-3")}>
            <motion.nav
                layout
                aria-label="Primary"
                data-guest-nav=""
                data-scrolled={scrolled ? "true" : "false"}
                transition={reduce ? { duration: 0 } : { layout: { duration: 0.5, ease: "easeOut" } }}
                className={cn(
                    "pointer-events-auto relative mx-auto flex h-14 w-full items-center",
                    scrolled
                        ? cn("justify-center gap-1 rounded-full bg-background/75 px-3 backdrop-blur-xl md:w-max md:px-5", navShadow)
                        : "max-w-[920px] justify-between bg-transparent px-6 max-md:px-4",
                )}
            >
                <Link href="/" className="shrink-0" aria-label="Proxima home">
                    <motion.span
                        className="relative flex h-8 items-center overflow-hidden"
                        initial={false}
                        animate={{ width: scrolled ? 32 : 171 }}
                        transition={{ duration: reduce ? 0 : 0.5, ease: "easeOut" }}
                    >
                        <img
                            src={proxima_logo.src}
                            alt=""
                            className={cn(
                                "h-8 w-auto max-w-none shrink-0 dark:block hidden",
                                reduce ? "transition-none" : "transition-opacity duration-500 ease-out",
                                scrolled ? "absolute opacity-0" : "opacity-100",
                            )}
                        />
                        <img
                            src={proxima_logo_dark_full_text.src}
                            alt=""
                            className={cn(
                                "h-8 w-auto max-w-none shrink-0 dark:hidden block",
                                reduce ? "transition-none" : "transition-opacity duration-500 ease-out",
                                scrolled ? "absolute opacity-0" : "opacity-100",
                            )}
                        />
                        <img
                            src={(proxima_logo_black as { src: string }).src}
                            alt=""
                            className={cn(
                                "h-8 w-8 shrink-0 dark:block hidden",
                                reduce ? "transition-none" : "transition-opacity duration-500 ease-out",
                                scrolled ? "opacity-100" : "absolute opacity-0",
                            )}
                        />
                        <img
                            src={(proxima_logo_white as { src: string }).src}
                            alt=""
                            className={cn(
                                "h-8 w-8 shrink-0 dark:hidden block",
                                reduce ? "transition-none" : "transition-opacity duration-500 ease-out",
                                scrolled ? "opacity-100" : "absolute opacity-0",
                            )}
                        />
                    </motion.span>
                </Link>
                {scrolled && (
                    <span aria-hidden className="mx-3 hidden h-5 w-px shrink-0 bg-black/10 dark:bg-white/15 md:block" />
                )}
                <ul className="m-0 hidden shrink-0 list-none items-center gap-2.5 p-0 md:flex">
                    {beforeResources.map((nav) => {
                        const href = hrefFor(nav.id);
                        return (
                            <li key={nav.id} className="mb-0 list-none">
                                <Link href={href} className={linkClass(nav.id, href)}>
                                    <NavLabel id={nav.id} title={nav.title} />
                                </Link>
                            </li>
                        );
                    })}
                    {resourceLinks.length > 0 && (
                        <li className="mb-0 list-none">
                            <ResourcesMenu links={resourceLinks} hrefFor={hrefFor} active={resourcesActive} />
                        </li>
                    )}
                    {afterResources.map((nav) => {
                        const href = hrefFor(nav.id);
                        return (
                            <li key={nav.id} className="mb-0 list-none">
                                <Link href={href} className={linkClass(nav.id, href)}>
                                    <NavLabel id={nav.id} title={nav.title} />
                                </Link>
                            </li>
                        );
                    })}
                </ul>
                {!isLoading && (
                    <Link
                        href={hrefFor(account.id)}
                        className={cn(linkClass(account.id, hrefFor(account.id)), "hidden shrink-0 md:inline-flex")}
                    >
                        <NavLabel id={account.id} title={account.title} />
                    </Link>
                )}
                <button
                    type="button"
                    className="absolute right-3 inline-flex size-10 items-center justify-center rounded-full text-foreground md:hidden"
                    aria-expanded={menuOpen}
                    aria-label={menuOpen ? "Close menu" : "Open menu"}
                    onClick={() => setOpenOn(menuOpen ? null : pathname)}
                >
                    {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
                </button>
            </motion.nav>
            {menuOpen && (
                <motion.ul
                    initial={reduce ? false : { opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduce ? 0 : 0.2 }}
                    className={cn("pointer-events-auto mx-auto mt-2 flex w-full max-w-md list-none flex-col gap-1 rounded-2xl bg-background/90 p-2 backdrop-blur-xl md:hidden", navShadow)}
                >
                    {menuItems.map((nav) => (
                        <li key={nav.id} className="mb-0">
                            <Link
                                href={hrefFor(nav.id)}
                                className="font-third flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-foreground"
                            >
                                <NavLabel id={nav.id} title={nav.title} />
                            </Link>
                        </li>
                    ))}
                </motion.ul>
            )}
            </div>
        </header>
    );
}
