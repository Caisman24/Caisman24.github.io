import {
  FolderIcon as FolderOutlineIcon,
  UserIcon as UserOutlineIcon,
} from "@heroicons/react/24/outline";
import {
  FolderIcon as FolderSolidIcon,
  UserIcon as UserSolidIcon,
} from "@heroicons/react/24/solid";
import { LayoutGroup, MotionConfig, motion } from "motion/react";
import { useEffect, useState } from "react";

const PILL_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 32,
};

const NAV_ITEMS = [
  { route: "/", label: "My Work", icon: "folder" },
  { route: "/about", label: "About Me", icon: "user" },
] as const;

export type NavRoute = "/" | "/about";

export function normalizeRoutePath(
  pathname: string,
  baseUrl: string = import.meta.env.BASE_URL,
): NavRoute {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  let path = (pathname || "/").split(/[?#]/)[0] ?? "/";

  if (cleanBase && cleanBase !== "/") {
    if (path === cleanBase) {
      path = "/";
    } else if (path.startsWith(`${cleanBase}/`)) {
      path = path.slice(cleanBase.length);
    }
  }

  path = path
    .replace(/\/+$/, "")
    .replace(/\.html$/i, "")
    .replace(/\/+$/, "");

  if (path === "/about" || path.startsWith("/about/")) {
    return "/about";
  }

  if (path === "" || path === "/" || path === "/index") {
    return "/";
  }

  return "/";
}

export function buildRouteHref(
  route: string,
  baseUrl: string = import.meta.env.BASE_URL,
): string {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const cleanRoute = route.replace(/\/+$/, "") || "/";

  if (cleanRoute === "/") {
    return cleanBase || "/";
  }

  return `${cleanBase}/${cleanRoute.replace(/^\/+/, "")}`;
}

interface NavPillProps {
  initialPath?: string;
  baseUrl?: string;
}

export default function NavPill({
  initialPath = "/",
  baseUrl = import.meta.env.BASE_URL,
}: NavPillProps) {
  const [activeRoute, setActiveRoute] = useState<NavRoute>(() =>
    normalizeRoutePath(initialPath, baseUrl),
  );

  useEffect(() => {
    const syncFromLocation = () => {
      setActiveRoute(normalizeRoutePath(window.location.pathname, baseUrl));
    };

    syncFromLocation();

    document.addEventListener("astro:after-swap", syncFromLocation);
    document.addEventListener("astro:page-load", syncFromLocation);
    window.addEventListener("popstate", syncFromLocation);

    return () => {
      document.removeEventListener("astro:after-swap", syncFromLocation);
      document.removeEventListener("astro:page-load", syncFromLocation);
      window.removeEventListener("popstate", syncFromLocation);
    };
  }, [baseUrl]);

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id="top-nav-pill">
        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto inline-flex items-center gap-1 justify-self-center rounded-full bg-neutral-100 p-1 dark:bg-surface-subtle dark:ring-1 dark:ring-border"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.route;
            const href = buildRouteHref(item.route, baseUrl);
            const Icon =
              item.icon === "folder"
                ? isActive
                  ? FolderSolidIcon
                  : FolderOutlineIcon
                : isActive
                  ? UserSolidIcon
                  : UserOutlineIcon;

            return (
              <a
                key={item.route}
                href={href}
                aria-label={item.label}
                title={item.label}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setActiveRoute(item.route)}
                className={[
                  "group relative inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? "text-neutral-900 dark:text-text"
                    : "text-neutral-500 hover:text-neutral-900 dark:text-text-muted dark:hover:text-text",
                ].join(" ")}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-nav-pill"
                    aria-hidden="true"
                    transition={PILL_SPRING}
                    className="absolute inset-0 rounded-full bg-white shadow-sm dark:bg-surface-elevated"
                  />
                )}
                <Icon aria-hidden="true" className="relative z-10 h-4 w-4" />
                <span
                  role="tooltip"
                  className="pointer-events-none absolute top-full z-20 mt-2 whitespace-nowrap rounded-md bg-neutral-900 px-2 py-1 text-xs font-medium text-white opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 dark:bg-surface-elevated dark:text-text dark:ring-1 dark:ring-border"
                >
                  {item.label}
                </span>
              </a>
            );
          })}
        </nav>
      </LayoutGroup>
    </MotionConfig>
  );
}
