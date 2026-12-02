export default function Stars({ value = 0, count }) {
  const full = Math.round(value);
  return (
    <span className="stars" aria-label={`${value.toFixed(1)} out of 5`}>
      {'★'.repeat(full)}<span className="off">{'★'.repeat(5 - full)}</span>
      {count !== undefined && <small> ({count})</small>}
    </span>
  );
}
