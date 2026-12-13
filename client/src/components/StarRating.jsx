import { Star } from 'lucide-react';

export default function StarRating({ rating = 0, count, size = 'sm' }) {
  const iconSize = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  const rounded = Math.round(rating);

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${iconSize} ${
              star <= rounded
                ? 'fill-amber-400 text-amber-400'
                : 'fill-slate-100 text-slate-300'
            }`}
          />
        ))}
      </div>
      {count !== undefined && (
        <span className="text-xs font-medium text-slate-500">
          {rating > 0 ? rating.toFixed(1) : 'New'} ({count})
        </span>
      )}
    </div>
  );
}
