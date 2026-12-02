// Shows the product photo if there is one, otherwise a draped-fabric illustration in the product colour.
export function Drape({ color = '#6B2D5C', id = 'a' }) {
  const uid = String(id).replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" className="drape" aria-hidden="true">
      <defs>
        <linearGradient id={`g${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={color} stopOpacity=".75" />
          <stop offset="1" stopColor={color} />
        </linearGradient>
      </defs>
      <rect width="300" height="400" fill={`url(#g${uid})`} />
      <path d="M-20 90 C 80 40, 160 150, 330 70 L330 140 C 170 220, 90 110, -20 170Z" fill="#fff" opacity=".18" />
      <path d="M-20 230 C 90 170, 170 290, 330 200 L330 270 C 180 350, 90 240, -20 300Z" fill="#000" opacity=".12" />
      <path d="M-20 330 C 80 290, 190 400, 330 320 L330 420 L-20 420Z" fill="#fff" opacity=".14" />
    </svg>
  );
}

export default function ProductArt({ product, color, image }) {
  const img = image || product.images?.[0];
  if (img) return <img src={img} alt={product.name} loading="lazy" />;
  const hex = color || product.colors?.[0]?.hex || '#6B2D5C';
  return <Drape color={hex} id={product._id} />;
}
