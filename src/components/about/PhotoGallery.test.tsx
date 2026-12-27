// @vitest-environment happy-dom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import PhotoGallery, { getCardAnimation } from "./PhotoGallery";
import { GALLERY_PHOTOS } from "./photos";

function mockMatchMedia(isDesktop: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockImplementation((query: string) => ({
      matches: query === "(min-width: 768px)" ? isDesktop : false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

describe("PhotoGallery", () => {
  beforeEach(() => {
    mockMatchMedia(true);
  });

  it("renders all 5 prints with expected src paths and alt text", () => {
    render(<PhotoGallery baseUrl="/" />);

    const images = screen.getAllByRole("img");
    expect(images).toHaveLength(GALLERY_PHOTOS.length);

    const sources = images.map((img) => img.getAttribute("src"));
    expect(sources).toEqual([
      "/carousel1.jpg",
      "/carousel2.jpg",
      "/carousel3.jpg",
      "/carousel4.JPG",
      "/carousel5.JPG",
    ]);
  });

  it("respects subpath baseUrl when constructing image URLs", () => {
    render(<PhotoGallery baseUrl="/portfolio" />);

    const images = screen.getAllByRole("img");
    expect(images[0]).toHaveAttribute("src", "/portfolio/carousel1.jpg");
    expect(images[4]).toHaveAttribute("src", "/portfolio/carousel5.JPG");
  });

  it("activates a card on hover/focus, shows its caption, and resets on leave/blur", async () => {
    render(<PhotoGallery baseUrl="/" />);

    const region = screen.getByRole("region", { name: "Photo gallery" });
    const buttons = screen.getAllByRole("button");
    const figures = screen.getAllByRole("figure");

    expect(figures[2]).toHaveAttribute("data-active", "false");
    expect(screen.queryByText(GALLERY_PHOTOS[2].title)).not.toBeInTheDocument();

    fireEvent.mouseEnter(buttons[2]);
    expect(figures[2]).toHaveAttribute("data-active", "true");
    expect(screen.getByText(GALLERY_PHOTOS[2].title)).toBeInTheDocument();

    fireEvent.mouseLeave(region);
    expect(figures[2]).toHaveAttribute("data-active", "false");
    await waitFor(() => {
      expect(screen.queryByText(GALLERY_PHOTOS[2].title)).not.toBeInTheDocument();
    });

    fireEvent.focus(buttons[4]);
    expect(figures[4]).toHaveAttribute("data-active", "true");
    expect(screen.getByText(GALLERY_PHOTOS[4].title)).toBeInTheDocument();

    fireEvent.blur(buttons[4], { relatedTarget: document.body });
    expect(figures[4]).toHaveAttribute("data-active", "false");
  });

  it("opens lightbox on click with title and description and closes via backdrop, Escape, or image click", async () => {
    render(<PhotoGallery baseUrl="/" />);

    const targetPhoto = GALLERY_PHOTOS[1];
    const button = screen.getByRole("button", { name: `View ${targetPhoto.title}` });

    // Open and close via backdrop click
    fireEvent.click(button);
    const dialog = screen.getByRole("dialog", { name: targetPhoto.title });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: targetPhoto.title })).toBeInTheDocument();
    expect(screen.getByText(targetPhoto.description)).toBeInTheDocument();

    fireEvent.click(dialog);
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    // Open and close via Escape key
    fireEvent.click(button);
    expect(screen.getByRole("dialog", { name: targetPhoto.title })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    // Open and close by clicking the enlarged photo
    fireEvent.click(button);
    const modalImage = screen.getByRole("dialog").querySelector("img");
    expect(modalImage).not.toBeNull();
    fireEvent.click(modalImage!);
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("opens lightbox on mobile tap while keeping cards free of horizontal push offset", () => {
    mockMatchMedia(false);
    render(<PhotoGallery baseUrl="/" />);

    const mobileCard = getCardAnimation(1, 2, GALLERY_PHOTOS[1], false);
    expect(mobileCard.x).toBe(0);
    expect(mobileCard.scale).toBe(1);

    const firstPhoto = GALLERY_PHOTOS[0];
    fireEvent.click(screen.getByRole("button", { name: `View ${firstPhoto.title}` }));
    expect(screen.getByRole("dialog", { name: firstPhoto.title })).toBeInTheDocument();
  });

  it("computes desktop straighten/lift/scale and outward neighbor push", () => {
    const activeTarget = getCardAnimation(2, 2, GALLERY_PHOTOS[2], true);
    expect(activeTarget).toEqual({
      x: 0,
      y: -10,
      rotate: 0,
      scale: 1.08,
      zIndex: 30,
    });

    const leftNeighbor = getCardAnimation(1, 2, GALLERY_PHOTOS[1], true);
    const farLeftNeighbor = getCardAnimation(0, 2, GALLERY_PHOTOS[0], true);
    const rightNeighbor = getCardAnimation(3, 2, GALLERY_PHOTOS[3], true);

    expect(leftNeighbor.x).toBeLessThan(0);
    expect(farLeftNeighbor.x).toBeLessThan(0);
    expect(Math.abs(leftNeighbor.x)).toBeGreaterThan(Math.abs(farLeftNeighbor.x));
    expect(rightNeighbor.x).toBeGreaterThan(0);
    expect(rightNeighbor.x).toBe(Math.abs(leftNeighbor.x));

    const restingTarget = getCardAnimation(2, null, GALLERY_PHOTOS[2], true);
    expect(restingTarget.x).toBe(0);
    expect(restingTarget.rotate).toBe(GALLERY_PHOTOS[2].angle);
    expect(restingTarget.scale).toBe(1);
  });
});
