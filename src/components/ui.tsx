import { Link } from 'react-router-dom';
import { Star, StarHalf } from 'lucide-react';

interface RatingBadgeProps {
  rating: number;
  className?: string;
}

export function RatingBadge({ rating, className = '' }: RatingBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-semibold text-amber-400 ${className}`}
    >
      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
      {rating.toFixed(1)}
    </span>
  );
}

interface RatingStarsProps {
  rating: number;
  size?: 'sm' | 'md' | 'lg';
}

export function RatingStars({ rating, size = 'md' }: RatingStarsProps) {
  const sizeClass = { sm: 'h-3.5 w-3.5', md: 'h-4 w-4', lg: 'h-5 w-5' }[size];
  const stars: React.ReactNode[] = [];
  for (let i = 1; i <= 5; i++) {
    if (rating >= i * 2 - 1) {
      stars.push(<Star key={i} className={`${sizeClass} fill-amber-400 text-amber-400`} />);
    } else if (rating >= i * 2 - 2) {
      stars.push(<StarHalf key={i} className={`${sizeClass} fill-amber-400 text-amber-400`} />);
    } else {
      stars.push(<Star key={i} className={`${sizeClass} text-neutral-600`} />);
    }
  }
  return (
    <div className="flex items-center gap-1">
      {stars}
      <span className="ml-2 text-sm font-medium text-neutral-300">
        {rating.toFixed(1)}<span className="text-neutral-500"> / 10</span>
      </span>
    </div>
  );
}

interface SectionHeadingProps {
  title: string;
  action?: { label: string; to: string };
}

export function SectionHeading({ title, action }: SectionHeadingProps) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <h2 className="font-display text-lg font-semibold tracking-tight text-white sm:text-xl">
        {title}
        <span className="mt-2 block h-0.5 w-8 rounded-full bg-accent" />
      </h2>
      {action && (
        <Link
          to={action.to}
          className="group flex shrink-0 items-center gap-1 text-sm font-medium text-neutral-400 transition-colors hover:text-white"
        >
          {action.label}
          <span className="transition-transform group-hover:translate-x-0.5">→</span>
        </Link>
      )}
    </div>
  );
}
