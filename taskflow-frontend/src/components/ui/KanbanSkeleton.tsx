export default function KanbanSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {[0, 1, 2].map((col) => (
        <div key={col} className="space-y-2">
          {/* Column header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="h-3 w-20 skeleton-shimmer" />
            <div className="h-3 w-4 skeleton-shimmer" />
          </div>
          {/* Task card skeletons */}
          {Array.from({ length: col === 0 ? 3 : col === 1 ? 2 : 2 }).map((_, i) => (
            <div key={i} className="bg-tf-black-soft border border-tf-black-border p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-4 w-14 skeleton-shimmer" />
                <div className="h-4 w-3 skeleton-shimmer" />
              </div>
              <div className="h-5 w-4/5 skeleton-shimmer" />
              <div className="h-3 w-full skeleton-shimmer" />
              <div className="h-3 w-2/3 skeleton-shimmer" />
              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full skeleton-shimmer" />
                  <div className="h-3 w-20 skeleton-shimmer" />
                </div>
                <div className="h-3 w-14 skeleton-shimmer" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
