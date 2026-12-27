// @vitest-environment happy-dom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import NavPill, { buildRouteHref, normalizeRoutePath } from "./NavPill";

describe("NavPill", () => {
  it("normalizes routes with and without subpath BASE_URL", () => {
    expect(normalizeRoutePath("/", "/")).toBe("/");
    expect(normalizeRoutePath("/about/", "/")).toBe("/about");
    expect(normalizeRoutePath("/portfolio/", "/portfolio/")).toBe("/");
    expect(normalizeRoutePath("/portfolio", "/portfolio/")).toBe("/");
    expect(normalizeRoutePath("/portfolio/about/", "/portfolio")).toBe("/about");
  });

  it("builds link hrefs respecting BASE_URL without trailing slashes", () => {
    expect(buildRouteHref("/", "/")).toBe("/");
    expect(buildRouteHref("/about", "/")).toBe("/about");
    expect(buildRouteHref("/about/", "/")).toBe("/about");
    expect(buildRouteHref("/", "/portfolio")).toBe("/portfolio");
    expect(buildRouteHref("/", "/portfolio/")).toBe("/portfolio");
    expect(buildRouteHref("/about", "/portfolio/")).toBe("/portfolio/about");
  });

  it("sets initial active route and updates immediately on click", () => {
    render(<NavPill initialPath="/" baseUrl="/" />);

    const workLink = screen.getByRole("link", { name: "My Work" });
    const aboutLink = screen.getByRole("link", { name: "About Me" });

    expect(workLink).toHaveAttribute("aria-current", "page");
    expect(aboutLink).not.toHaveAttribute("aria-current");

    fireEvent.click(aboutLink);

    expect(aboutLink).toHaveAttribute("aria-current", "page");
    expect(workLink).not.toHaveAttribute("aria-current");
  });

  it("syncs active state after Astro page transitions and popstate", () => {
    window.history.replaceState({}, "", "/");
    render(<NavPill initialPath="/" baseUrl="/" />);

    const workLink = screen.getByRole("link", { name: "My Work" });
    const aboutLink = screen.getByRole("link", { name: "About Me" });

    act(() => {
      window.history.pushState({}, "", "/about");
      document.dispatchEvent(new Event("astro:after-swap"));
    });

    expect(aboutLink).toHaveAttribute("aria-current", "page");
    expect(workLink).not.toHaveAttribute("aria-current");

    act(() => {
      window.history.pushState({}, "", "/");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });

    expect(workLink).toHaveAttribute("aria-current", "page");
    expect(aboutLink).not.toHaveAttribute("aria-current");
  });
});
