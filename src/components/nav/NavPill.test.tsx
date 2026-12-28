// @vitest-environment happy-dom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import NavPill, { buildRouteHref, normalizeRoutePath } from "./NavPill";

describe("NavPill", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/");
  });

  it("normalizes routes including trailing slashes, .html extensions, /index, and subpath BASE_URL", () => {
    expect(normalizeRoutePath("", "/")).toBe("/");
    expect(normalizeRoutePath("/", "/")).toBe("/");
    expect(normalizeRoutePath("/index", "/")).toBe("/");
    expect(normalizeRoutePath("/index.html", "/")).toBe("/");
    expect(normalizeRoutePath("/about", "/")).toBe("/about");
    expect(normalizeRoutePath("/about/", "/")).toBe("/about");
    expect(normalizeRoutePath("/about.html", "/")).toBe("/about");
    expect(normalizeRoutePath("/portfolio", "/portfolio/")).toBe("/");
    expect(normalizeRoutePath("/portfolio/", "/portfolio/")).toBe("/");
    expect(normalizeRoutePath("/portfolio/index.html", "/portfolio")).toBe("/");
    expect(normalizeRoutePath("/portfolio/about/", "/portfolio")).toBe("/about");
    expect(normalizeRoutePath("/portfolio/about.html", "/portfolio/")).toBe(
      "/about",
    );
  });

  it("builds link hrefs respecting BASE_URL without trailing slashes", () => {
    expect(buildRouteHref("/", "/")).toBe("/");
    expect(buildRouteHref("/about", "/")).toBe("/about");
    expect(buildRouteHref("/about/", "/")).toBe("/about");
    expect(buildRouteHref("/", "/portfolio")).toBe("/portfolio");
    expect(buildRouteHref("/", "/portfolio/")).toBe("/portfolio");
    expect(buildRouteHref("/about", "/portfolio/")).toBe("/portfolio/about");
  });

  it("sets initial active route from direct loads (including .html) and updates immediately on click", () => {
    window.history.replaceState({}, "", "/about.html");
    const { unmount } = render(<NavPill initialPath="/about.html" baseUrl="/" />);

    expect(screen.getByRole("link", { name: "About Me" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "My Work" })).not.toHaveAttribute(
      "aria-current",
    );
    unmount();

    window.history.replaceState({}, "", "/index.html");
    render(<NavPill initialPath="/index.html" baseUrl="/" />);

    const workLink = screen.getByRole("link", { name: "My Work" });
    const aboutLink = screen.getByRole("link", { name: "About Me" });

    expect(workLink).toHaveAttribute("aria-current", "page");
    expect(aboutLink).not.toHaveAttribute("aria-current");

    fireEvent.click(aboutLink);

    expect(aboutLink).toHaveAttribute("aria-current", "page");
    expect(workLink).not.toHaveAttribute("aria-current");
  });

  it("syncs active state on mount, Astro page transitions, and popstate", () => {
    window.history.replaceState({}, "", "/about");
    render(<NavPill initialPath="/" baseUrl="/" />);

    const workLink = screen.getByRole("link", { name: "My Work" });
    const aboutLink = screen.getByRole("link", { name: "About Me" });

    // Syncs on mount with window.location.pathname
    expect(aboutLink).toHaveAttribute("aria-current", "page");
    expect(workLink).not.toHaveAttribute("aria-current");

    act(() => {
      window.history.pushState({}, "", "/");
      document.dispatchEvent(new Event("astro:page-load"));
    });

    expect(workLink).toHaveAttribute("aria-current", "page");
    expect(aboutLink).not.toHaveAttribute("aria-current");

    act(() => {
      window.history.pushState({}, "", "/about.html");
      document.dispatchEvent(new Event("astro:after-swap"));
    });

    expect(aboutLink).toHaveAttribute("aria-current", "page");
    expect(workLink).not.toHaveAttribute("aria-current");

    act(() => {
      window.history.pushState({}, "", "/index.html");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });

    expect(workLink).toHaveAttribute("aria-current", "page");
    expect(aboutLink).not.toHaveAttribute("aria-current");
  });
});
