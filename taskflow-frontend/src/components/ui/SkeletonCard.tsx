export default function SkeletonCard() {
  return (
    <div className="bg-tf-black-soft p-8 md:p-10 min-h-[320px] flex flex-col">
      <div className="flex justify-end">
        <div className="h-3 w-6 skeleton-shimmer" />
      </div>
      <div className="mt-10 space-y-3">
        <div className="h-7 w-3/4 skeleton-shimmer" />
        <div className="h-4 w-full skeleton-shimmer" />
        <div className="h-4 w-2/3 skeleton-shimmer" />
      </div>
      <div className="mt-auto pt-8 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex gap-4">
            <div className="h-3 w-16 skeleton-shimmer" />
            <div className="h-3 w-16 skeleton-shimmer" />
            <div className="h-3 w-16 skeleton-shimmer" />
          </div>
          <div className="h-4 w-4 skeleton-shimmer" />
        </div>
        <div className="h-2 w-20 skeleton-shimmer" />
      </div>
    </div>
  );
}
