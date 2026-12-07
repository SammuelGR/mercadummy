import { cn } from '@/utils/cn';

type SkeletonProps = {
  className?: string;
};

export default function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        `rounded-lg bg-surface-raised bg-linear-to-r from-surface-raised via-border/50 to-surface-raised
        bg-size-[200%_100%] motion-safe:animate-shimmer`,
        className,
      )}
    />
  );
}
