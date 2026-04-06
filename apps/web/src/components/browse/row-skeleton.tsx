export function RowSkeleton() {
  return (
    <div className="px-4 md:px-8 lg:px-16">
      <div className="skeleton h-5 w-48 rounded mb-3" />
      <div className="flex gap-2 overflow-hidden">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton flex-none w-40 aspect-video rounded" />
        ))}
      </div>
    </div>
  );
}
