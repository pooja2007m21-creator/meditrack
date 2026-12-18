// Grey animated placeholders shown while data loads.
export function StatsSkeleton() {
  return (
    <div className="stats-grid" aria-busy="true">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="skeleton skeleton-stat" />
      ))}
    </div>
  );
}

export function ListSkeleton({ count = 3 }) {
  return (
    <div className="med-list" aria-busy="true" aria-label="Loading medicines">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton skeleton-card" />
      ))}
    </div>
  );
}
