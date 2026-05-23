export function TileSkeleton({ count = 20 }) {
  return Array.from({ length: count }).map((_, i) => (
    <div key={i} className="al-skeleton" style={{ height: 168, borderRadius: 12 }} />
  ));
}
export function CardSkeleton({ height = 120 }) {
  return <div className="al-skeleton" style={{ height, borderRadius: 12 }} />;
}
export function RowSkeleton({ count = 5 }) {
  return Array.from({ length: count }).map((_, i) => (
    <div key={i} className="al-skeleton" style={{ height: 48, borderRadius: 8, marginBottom: 4 }} />
  ));
}
