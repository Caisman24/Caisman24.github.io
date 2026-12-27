import type { ImageMetadata } from "astro";
import carousel1 from "../../assets/about/carousel1.jpg";
import carousel2 from "../../assets/about/carousel2.jpg";
import carousel3 from "../../assets/about/carousel3.jpg";
import carousel4 from "../../assets/about/carousel4.jpg";
import carousel5 from "../../assets/about/carousel5.jpg";

export interface OptimizedPhotoVariant {
  src: string;
  width: number;
  height: number;
}

export interface GalleryPhotoSource {
  id: string;
  image: ImageMetadata;
  title: string;
  description: string;
  alt: string;
  angle: number;
  restingY: number;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  description: string;
  alt: string;
  angle: number;
  restingY: number;
  thumb: OptimizedPhotoVariant;
  lightbox: OptimizedPhotoVariant;
}

export const GALLERY_PHOTO_SOURCES: readonly GalleryPhotoSource[] = [
  {
    id: "carousel1",
    image: carousel1,
    title: "Botanical Garden",
    description:
      "Some days, nothing beats the feeling of going outside with a camera.",
    alt: "Walking along a path under palm leaves inside a botanical garden",
    angle: -5,
    restingY: 2,
  },
  {
    id: "carousel2",
    image: carousel2,
    title: "Kafe Dina",
    description:
      "Caught cyclists passing by Kafe Dina in Denmark on digital camera.",
    alt: "Cyclists riding past Kafe Dina on a street corner in Denmark",
    angle: 3,
    restingY: -4,
  },
  {
    id: "carousel3",
    image: carousel3,
    title: "Park in Copenhagen",
    description: "A quiet, overcast afternoon in Copenhagen.",
    alt: "Overcast view of a park lake, footbridge, and trees in Denmark",
    angle: -2,
    restingY: 3,
  },
  {
    id: "carousel4",
    image: carousel4,
    title: "Night walk",
    description:
      "A night frame from Cluj-Napoca - straight from my very first roll of film.",
    alt: "Illuminated church facade and passing car at night in Cluj-Napoca",
    angle: 4,
    restingY: -3,
  },
  {
    id: "carousel5",
    image: carousel5,
    title: "On Film",
    description: "A quick mirror selfie taken.",
    alt: "Mirror selfie holding a film camera",
    angle: -3,
    restingY: 4,
  },
];
