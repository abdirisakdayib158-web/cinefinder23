import { useRef, useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SectionHeading } from './ui';
import { MovieCard } from './MovieCard';
import type { Title } from '@/data/types';

interface CarouselProps {
  title: string;
  titles: Title[];
  viewAllTo?: string;
  viewAllLabel?: string;
}

export function Carousel({ title, titles, viewAllTo, viewAllLabel = 'View all' }: CarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

  const updateArrows = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 8);
    setCanRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 8);
  }, []);

  useEffect(() => {
    updateArrows();
    window.addEventListener('resize', updateArrows);
    return () => window.removeEventListener('resize', updateArrows);
  }, [updateArrows]);

  const scrollBy = (dir: 1 | -1) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  return (
    <section className="group/carousel relative">
      <div className="flex items-end justify-between pr-14">
        <SectionHeading
          title={title}
          action={viewAllTo ? { label: viewAllLabel, to: viewAllTo } : undefined}
        />
        <div className="mb-5 hidden gap-2 md:flex">
          <button
            onClick={() => scrollBy(-1)}
            disabled={!canLeft}
            aria-label={`Scroll ${title} left`}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-overlay text-neutral-300 ring-1 ring-white/10 transition-all hover:bg-accent hover:text-white disabled:opacity-30 disabled:hover:bg-surface-overlay disabled:hover:text-neutral-300"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => scrollBy(1)}
            disabled={!canRight}
            aria-label={`Scroll ${title} right`}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-overlay text-neutral-300 ring-1 ring-white/10 transition-all hover:bg-accent hover:text-white disabled:opacity-30 disabled:hover:bg-surface-overlay disabled:hover:text-neutral-300"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        onScroll={updateArrows}
        className="no-scrollbar -mx-4 flex snap-x gap-3.5 overflow-x-auto scroll-smooth px-4 pb-2 sm:gap-4 md:mx-0 md:px-0"
      >
        {titles.map((t) => (
          <div key={t.id} className="snap-start">
            <MovieCard title={t} />
          </div>
        ))}
      </div>
    </section>
  );
}
