import beer from '../assets/beer-bottle.png'
import beerEmpty from '../assets/beer-bottle-empty.png'

export default function BeerCount({
  count = 0,
  max = 12, // Default to 12 if max is not provided
  beerSrc = beer,
  emptyBeerSrc = beerEmpty,
  size = 10,
  className,
  ariaLabel,
}: {
  count?: number; 
  max?: number;
  beerSrc?: string; 
  emptyBeerSrc?: string;
  size?: number; 
  className?: string; 
  ariaLabel?: string;
}) {
  const safeMax = max; // Respect the `max` prop as provided
  const n = Math.max(0, Math.min(count, safeMax)); // Ensure count is within bounds
  return (
    <div
      className={`inline-flex items-center gap-0.5 sm:gap-1 ${className ?? ""}`}
      role="img"
      aria-label={ariaLabel ?? `Beers consumed: ${n} of ${safeMax}`} // Match test expectations
    >
      {Array.from({ length: safeMax }).map((_, i) => {
        const filled = i < n;
        const src = filled ? beerSrc : emptyBeerSrc;
        const cls = filled || emptyBeerSrc ? "" : "opacity-35 grayscale";
        return (
          <img key={i} src={src} alt="beer bottle" width={size} height={size}
               className={`inline-block ${cls} w-3 sm:w-4`} draggable={false} />
        );
      })}
    </div>
  );
}