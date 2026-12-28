import {
  AnimatePresence,
  LayoutGroup,
  MotionConfig,
  motion,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { GalleryPhoto } from "./photos";

const SPRING_TRANSITION = {
  type: "spring" as const,
  stiffness: 300,
  damping: 24,
};

export interface CardAnimationTarget {
  x: number;
  y: number;
  rotate: number;
  scale: number;
  zIndex: number;
}

export function getCardAnimation(
  index: number,
  activeIndex: number | null,
  photo: Pick<GalleryPhoto, "angle" | "restingY">,
  isDesktop: boolean,
): CardAnimationTarget {
  if (!isDesktop) {
    return {
      x: 0,
      y: 0,
      rotate: photo.angle * 0.5,
      scale: 1,
      zIndex: index + 1,
    };
  }

  if (activeIndex === null) {
    return {
      x: 0,
      y: photo.restingY,
      rotate: photo.angle,
      scale: 1,
      zIndex: index + 1,
    };
  }

  if (index === activeIndex) {
    return {
      x: 0,
      y: -10,
      rotate: 0,
      scale: 1.08,
      zIndex: 30,
    };
  }

  const delta = index - activeIndex;
  const direction = Math.sign(delta);
  const distance = Math.abs(delta);
  const push = Math.max(8, 22 - (distance - 1) * 5);

  return {
    x: direction * push,
    y: photo.restingY,
    rotate: photo.angle,
    scale: 1,
    zIndex: index + 1,
  };
}

interface PhotoGalleryProps {
  photos: readonly GalleryPhoto[];
}

export default function PhotoGallery({ photos }: PhotoGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isDesktop, setIsDesktop] = useState<boolean>(true);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lastSelectedRef = useRef<number | null>(null);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }

    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const syncBreakpoint = () => setIsDesktop(mediaQuery.matches);
    syncBreakpoint();

    mediaQuery.addEventListener("change", syncBreakpoint);
    return () => mediaQuery.removeEventListener("change", syncBreakpoint);
  }, []);

  useEffect(() => {
    if (selectedIndex === null) {
      return;
    }

    lastSelectedRef.current = selectedIndex;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedIndex(null);
        setActiveIndex(null);
        triggerRefs.current[selectedIndex]?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedIndex]);

  const closeLightbox = () => {
    const returnIndex = lastSelectedRef.current;
    setSelectedIndex(null);
    setActiveIndex(null);
    if (returnIndex !== null) {
      triggerRefs.current[returnIndex]?.focus();
    }
  };

  const selectedPhoto = selectedIndex !== null ? photos[selectedIndex] : null;

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id="about-photo-gallery">
        <div
          role="region"
          aria-label="Photo gallery"
          onMouseLeave={() => setActiveIndex(null)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setActiveIndex(null);
            }
          }}
          className="-mx-6 flex snap-x snap-mandatory items-center gap-4 overflow-x-auto px-6 py-8 no-scrollbar md:mx-0 md:snap-none md:justify-center md:gap-2.5 md:overflow-visible md:px-0 md:pt-10 md:pb-14 lg:gap-3"
        >
          {photos.map((photo, index) => {
            const isSelected = selectedIndex === index;
            const isActive =
              isDesktop && activeIndex === index && selectedIndex === null;
            const target = getCardAnimation(
              index,
              selectedIndex === null ? activeIndex : null,
              photo,
              isDesktop,
            );
            const cardLayoutId = `gallery-card-${photo.id}`;

            return (
              <motion.figure
                key={photo.id}
                data-active={isActive ? "true" : "false"}
                initial={false}
                animate={{
                  x: target.x,
                  y: target.y,
                  rotate: target.rotate,
                  scale: target.scale,
                }}
                transition={SPRING_TRANSITION}
                style={{ zIndex: target.zIndex }}
                className="relative w-48 shrink-0 snap-center sm:w-52 md:w-[140px] lg:w-[178px]"
              >
                <button
                  ref={(el) => {
                    triggerRefs.current[index] = el;
                  }}
                  type="button"
                  aria-label={`View ${photo.title}`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onFocus={() => setActiveIndex(index)}
                  onClick={() => setSelectedIndex(index)}
                  className="block w-full cursor-pointer rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                >
                  {isSelected ? (
                    <div
                      aria-hidden="true"
                      className="w-full rounded-2xl p-1.5 opacity-0"
                    >
                      <div className="aspect-[4/5] w-full rounded-xl" />
                    </div>
                  ) : (
                    <motion.div
                      layoutId={cardLayoutId}
                      transition={SPRING_TRANSITION}
                      className={[
                        "rounded-2xl border-2 border-white bg-white p-1 transition-[box-shadow,border-color] duration-300 dark:border-neutral-800 dark:bg-neutral-800",
                        isActive
                          ? "shadow-2xl ring-2 ring-accent/60 dark:ring-accent-text/75"
                          : "shadow-md ring-1 ring-neutral-200/80 dark:ring-white/15",
                      ].join(" ")}
                    >
                      <div className="aspect-[4/5] w-full overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-900">
                        <img
                          src={photo.thumb.src}
                          width={photo.thumb.width}
                          height={photo.thumb.height}
                          alt={photo.alt}
                          loading="eager"
                          decoding="async"
                          draggable={false}
                          className="h-full w-full object-cover select-none"
                        />
                      </div>
                    </motion.div>
                  )}
                </button>

                <AnimatePresence>
                  {isActive && (
                    <motion.figcaption
                      key="caption"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="pointer-events-none absolute top-full left-1/2 mt-3 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-medium text-neutral-700 shadow-sm ring-1 ring-neutral-200/80 dark:bg-neutral-800/95 dark:text-neutral-200 dark:ring-white/10"
                    >
                      {photo.title}
                    </motion.figcaption>
                  )}
                </AnimatePresence>
              </motion.figure>
            );
          })}
        </div>

        <AnimatePresence>
          {selectedPhoto && (
            <motion.div
              key="lightbox-backdrop"
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closeLightbox}
              className="fixed inset-0 z-50 bg-white/90 backdrop-blur-sm dark:bg-neutral-950/90"
            />
          )}
        </AnimatePresence>

        {selectedPhoto && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedPhoto.title}
            onClick={closeLightbox}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6"
          >
            <div className="flex max-w-md flex-col items-center">
              <motion.div
                layoutId={`gallery-card-${selectedPhoto.id}`}
                transition={SPRING_TRANSITION}
                onClick={(event) => {
                  event.stopPropagation();
                  closeLightbox();
                }}
                className="w-[min(82vw,360px)] cursor-zoom-out rounded-2xl border-2 border-white bg-white p-1.5 shadow-2xl ring-1 ring-neutral-200/80 dark:border-neutral-800 dark:bg-neutral-800 dark:ring-white/15"
              >
                <div className="aspect-[4/5] w-full overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-900">
                  <img
                    src={selectedPhoto.lightbox.src}
                    width={selectedPhoto.lightbox.width}
                    height={selectedPhoto.lightbox.height}
                    alt={selectedPhoto.alt}
                    decoding="async"
                    draggable={false}
                    className="h-full w-full object-cover select-none"
                  />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: 0.05 }}
                onClick={(event) => event.stopPropagation()}
                className="mt-5 max-w-sm text-center"
              >
                <h2 className="text-base font-semibold tracking-tight text-neutral-900 dark:text-text">
                  {selectedPhoto.title}
                </h2>
                <p className="mt-1 text-sm text-neutral-500 dark:text-text-muted">
                  {selectedPhoto.description}
                </p>
              </motion.div>
            </div>
          </div>
        )}
      </LayoutGroup>
    </MotionConfig>
  );
}
