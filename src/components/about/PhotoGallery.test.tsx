// @vitest-environment happy-dom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import PhotoGallery, { getCardAnimation } from "./PhotoGallery";
import { GALLERY_PHOTO_SOURCES, type GalleryPhoto } from "./photos";

const MOCK_PHOTOS: GalleryPhoto[] = GALLERY_PHOTO_SOURCES.map((source) => ({
  id: source.id,
  title: source.title,
  description: source.description,
  alt: source.alt,
  angle: source.angle,
  restingY: source.restingY,
  thumb: {
    src: `/_astro/${source.id}-thumb.webp`,
    width: 800,
    height: 1000,
  },
  lightbox: {
    src: `/_astro/${source.id}-full.webp`,
    width: 1400,
    height: 1750,
  },
}));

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

  it("renders all 5 prints with eager WebP thumbnails and explicit dimensions", () => {
    render(<PhotoGallery photos={MOCK_PHOTOS} />);

    const images = screen.getAllByRole("img");
    expect(images).toHaveLength(MOCK_PHOTOS.length);

    images.forEach((img, index) => {
      const photo = MOCK_PHOTOS[index];
      expect(img).toHaveAttribute("src", photo.thumb.src);
      expect(img).toHaveAttribute("width", String(photo.thumb.width));
      expect(img).toHaveAttribute("height", String(photo.thumb.height));
      expect(img).toHaveAttribute("loading", "eager");
      expect(img).toHaveAttribute("decoding", "async");
      expect(img).toHaveAttribute("alt", photo.alt);
    });
  });

  it("activates a card on hover/focus, shows its caption, and resets on leave/blur", async () => {
    render(<PhotoGallery photos={MOCK_PHOTOS} />);

    const region = screen.getByRole("region", { name: "Photo gallery" });
    const buttons = screen.getAllByRole("button");
    const figures = screen.getAllByRole("figure");

    expect(figures[2]).toHaveAttribute("data-active", "false");
    expect(screen.queryByText(MOCK_PHOTOS[2].title)).not.toBeInTheDocument();

    fireEvent.mouseEnter(buttons[2]);
    expect(figures[2]).toHaveAttribute("data-active", "true");
    expect(screen.getByText(MOCK_PHOTOS[2].title)).toBeInTheDocument();

    fireEvent.mouseLeave(region);
    expect(figures[2]).toHaveAttribute("data-active", "false");
    await waitFor(() => {
      expect(screen.queryByText(MOCK_PHOTOS[2].title)).not.toBeInTheDocument();
    });

    fireEvent.focus(buttons[4]);
    expect(figures[4]).toHaveAttribute("data-active", "true");
    expect(screen.getByText(MOCK_PHOTOS[4].title)).toBeInTheDocument();

    fireEvent.blur(buttons[4], { relatedTarget: document.body });
    expect(figures[4]).toHaveAttribute("data-active", "false");
  });

  it("loads the larger lightbox image on click and closes via backdrop, Escape, or image click", async () => {
    render(<PhotoGallery photos={MOCK_PHOTOS} />);

    const targetPhoto = MOCK_PHOTOS[1];
    const button = screen.getByRole("button", {
      name: `View ${targetPhoto.title}`,
    });

    // Lightbox full image is not loaded until clicked
    expect(
      document.querySelector(`img[src="${targetPhoto.lightbox.src}"]`),
    ).toBeNull();

    // Open and close via backdrop click
    fireEvent.click(button);
    const dialog = screen.getByRole("dialog", { name: targetPhoto.title });
    expect(dialog).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: targetPhoto.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(targetPhoto.description)).toBeInTheDocument();

    const lightboxImage = dialog.querySelector("img");
    expect(lightboxImage).toHaveAttribute("src", targetPhoto.lightbox.src);
    expect(lightboxImage).toHaveAttribute(
      "width",
      String(targetPhoto.lightbox.width),
    );
    expect(lightboxImage).toHaveAttribute(
      "height",
      String(targetPhoto.lightbox.height),
    );

    fireEvent.click(dialog);
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    // Open and close via Escape key
    fireEvent.click(button);
    expect(
      screen.getByRole("dialog", { name: targetPhoto.title }),
    ).toBeInTheDocument();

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
    render(<PhotoGallery photos={MOCK_PHOTOS} />);

    const mobileCard = getCardAnimation(1, 2, MOCK_PHOTOS[1], false);
    expect(mobileCard.x).toBe(0);
    expect(mobileCard.scale).toBe(1);

    const firstPhoto = MOCK_PHOTOS[0];
    fireEvent.click(
      screen.getByRole("button", { name: `View ${firstPhoto.title}` }),
    );
    expect(
      screen.getByRole("dialog", { name: firstPhoto.title }),
    ).toBeInTheDocument();
  });

  it("computes desktop straighten/lift/scale and outward neighbor push", () => {
    const activeTarget = getCardAnimation(2, 2, MOCK_PHOTOS[2], true);
    expect(activeTarget).toEqual({
      x: 0,
      y: -10,
      rotate: 0,
      scale: 1.08,
      zIndex: 30,
    });

    const leftNeighbor = getCardAnimation(1, 2, MOCK_PHOTOS[1], true);
    const farLeftNeighbor = getCardAnimation(0, 2, MOCK_PHOTOS[0], true);
    const rightNeighbor = getCardAnimation(3, 2, MOCK_PHOTOS[3], true);

    expect(leftNeighbor.x).toBeLessThan(0);
    expect(farLeftNeighbor.x).toBeLessThan(0);
    expect(Math.abs(leftNeighbor.x)).toBeGreaterThan(
      Math.abs(farLeftNeighbor.x),
    );
    expect(rightNeighbor.x).toBeGreaterThan(0);
    expect(rightNeighbor.x).toBe(Math.abs(leftNeighbor.x));

    const restingTarget = getCardAnimation(2, null, MOCK_PHOTOS[2], true);
    expect(restingTarget.x).toBe(0);
    expect(restingTarget.rotate).toBe(MOCK_PHOTOS[2].angle);
    expect(restingTarget.scale).toBe(1);
  });
});
