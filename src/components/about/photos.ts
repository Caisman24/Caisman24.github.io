export interface GalleryPhoto {
  file: string;
  title: string;
  description: string;
  alt: string;
  angle: number;
  restingY: number;
}

export const GALLERY_PHOTOS: readonly GalleryPhoto[] = [
  {
    file: "carousel1.jpg",
    title: "Botanical Garden",
    description:
      "Some days, nothing beats the feeling of going outside with a camera.",
    alt: "Walking along a path under palm leaves inside a botanical garden",
    angle: -5,
    restingY: 2,
  },
  {
    file: "carousel2.jpg",
    title: "Kafe Dina",
    description: "Caught cyclists passing by in Denmark on digital camera.",
    alt: "Cyclists riding past Kafe Dina on a street corner in Denmark",
    angle: 3,
    restingY: -4,
  },
  {
    file: "carousel3.jpg",
    title: "Park in Copenhagen",
    description: "A quiet, overcast afternoon in Copenhagen.",
    alt: "Overcast view of a park lake, footbridge, and trees in Denmark",
    angle: -2,
    restingY: 3,
  },
  {
    file: "carousel4.JPG",
    title: "Night walk",
    description:
      "A night frame from Cluj-Napoca - straight from my very first roll of film.",
    alt: "Illuminated church facade and passing car at night in Cluj-Napoca",
    angle: 4,
    restingY: -3,
  },
  {
    file: "carousel5.JPG",
    title: "On Film",
    description: "A quick mirror selfie taken.",
    alt: "Mirror selfie holding a film camera",
    angle: -3,
    restingY: 4,
  },
];
