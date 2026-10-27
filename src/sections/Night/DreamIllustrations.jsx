// Small drawings inside Dudu's dream clouds (brand colours, same outline as the scene artwork)
const OUTLINE = "#b2662a";

/** "I'm growing so fast": a height ruler with a little star on top */
export function HeightRuler() {
  return (
    <svg className="dream-drawing" viewBox="0 0 64 80" aria-hidden="true">
      <rect x="20" y="10" width="24" height="66" rx="5" fill="#f8d3ae" stroke={OUTLINE} strokeWidth="3" />
      <g stroke={OUTLINE} strokeWidth="2.5" strokeLinecap="round">
        <path d="M20 22h9M20 34h6M20 46h9M20 58h6M20 70h9" />
      </g>
      <path d="M50 52V22" stroke="#7a55a3" strokeWidth="3" strokeLinecap="round" />
      <path d="M45 27l5-6 5 6" fill="none" stroke="#7a55a3" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M32 1.5l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4-3.9-3.8 5.4-.8z"
        fill="#ffe08a"
        stroke={OUTLINE}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** "My old clothes": a small stack of folded clothes */
export function FoldedClothes() {
  return (
    <svg className="dream-drawing" viewBox="0 0 80 64" aria-hidden="true">
      <rect x="10" y="44" width="60" height="16" rx="5" fill="#a9cdeb" stroke={OUTLINE} strokeWidth="3" />
      <rect x="14" y="28" width="52" height="17" rx="5" fill="#a9dcc6" stroke={OUTLINE} strokeWidth="3" />
      <rect x="18" y="12" width="44" height="17" rx="5" fill="#f4b6c2" stroke={OUTLINE} strokeWidth="3" />
      <path d="M32 12c0 5 4 8 8 8s8-3 8-8" fill="none" stroke={OUTLINE} strokeWidth="2.5" strokeLinecap="round" />
      <g stroke="rgb(255 255 255 / 0.8)" strokeWidth="2.5" strokeLinecap="round">
        <path d="M22 52h10M20 36h8" />
      </g>
      <path
        d="M62 6c-2-3-7-1-5 3l5 5 5-5c2-4-3-6-5-3z"
        fill="#e0637f"
        stroke={OUTLINE}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** "The sebou' list": the gift box from the scene, built from the same pieces */
export function GiftBox() {
  return (
    <span className="dream-gift" aria-hidden="true">
      <img src="/scene/gift-box-base.svg" alt="" className="dream-gift-base" />
      <img src="/scene/gift-box-lid.svg" alt="" className="dream-gift-lid" />
      <img src="/scene/gift-bow-left.svg" alt="" className="dream-gift-bow-left" />
      <img src="/scene/gift-bow-right.svg" alt="" className="dream-gift-bow-right" />
      <img src="/scene/gift-bow-knot.svg" alt="" className="dream-gift-knot" />
    </span>
  );
}

/** "Dress me!": a jacket thumbnail */
export function JacketThumbnail() {
  return <img src="/products/480/jacket-cream-bear.webp" alt="" className="dream-photo" loading="lazy" />;
}
