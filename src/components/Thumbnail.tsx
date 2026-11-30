import { cx } from '../design/cx';

export type ThumbnailVariant = 'card' | 'line' | 'menu' | 'cover';

const VARIANT_CLASSES: Record<ThumbnailVariant, string> = {
  card: 'h-20 w-20 rounded-lg text-4xl',
  line: 'h-16 w-16 rounded-lg text-3xl',
  menu: 'h-28 w-full rounded-none text-5xl',
  cover: 'h-32 w-full rounded-xl text-6xl md:h-40',
};

export interface ThumbnailProps {
  readonly emoji: string;
  readonly gradient: string;
  readonly variant: ThumbnailVariant;
  readonly className?: string;
}

export function Thumbnail({ emoji, gradient, variant, className }: ThumbnailProps): JSX.Element {
  return (
    <div
      aria-hidden="true"
      className={cx([
        'flex shrink-0 select-none items-center justify-center overflow-hidden bg-gradient-to-br',
        gradient,
        VARIANT_CLASSES[variant],
        className,
      ])}
    >
      <span className="leading-none">{emoji}</span>
    </div>
  );
}
