// Small drawings for "إزاي بيشتغل" (brand colours, same outline as the scene artwork)
const OUTLINE = "#b2662a";

/** ١) send us the clothes: a box with folded clothes peeking out */
export function SendClothes() {
  return (
    <svg className="dudu-again-drawing" viewBox="0 0 120 100" aria-hidden="true">
      <path d="M30 34c0-8 10-14 20-12l10 8 10-8c10-2 20 4 20 12z" fill="#f4b6c2" stroke={OUTLINE} strokeWidth="3.5" strokeLinejoin="round" />
      <rect x="40" y="22" width="40" height="16" rx="5" fill="#a9cdeb" stroke={OUTLINE} strokeWidth="3.5" />
      <path d="M18 40h84l-6 52H24z" fill="#f8d3ae" stroke={OUTLINE} strokeWidth="4" strokeLinejoin="round" />
      <path d="M12 40l10-12h76l10 12" fill="#ffe7c9" stroke={OUTLINE} strokeWidth="4" strokeLinejoin="round" />
      <path d="M46 62c0-4 6-8 14 0 8-8 14-4 14 0 0 7-14 14-14 14s-14-7-14-14z" fill="#e0637f" stroke={OUTLINE} strokeWidth="2.5" />
    </svg>
  );
}

/** ٢) we clean, fold and prepare them: a neat folded stack with sparkles */
export function PrepareClothes() {
  return (
    <svg className="dudu-again-drawing" viewBox="0 0 120 100" aria-hidden="true">
      <rect x="26" y="68" width="68" height="18" rx="6" fill="#a9cdeb" stroke={OUTLINE} strokeWidth="4" />
      <rect x="30" y="50" width="60" height="18" rx="6" fill="#a9dcc6" stroke={OUTLINE} strokeWidth="4" />
      <path d="M34 50v-6c0-6 4-10 10-10h8c2 4 5 6 8 6s6-2 8-6h8c6 0 10 4 10 10v6z" fill="#f4b6c2" stroke={OUTLINE} strokeWidth="4" strokeLinejoin="round" />
      <path d="M100 22l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#ffe08a" stroke={OUTLINE} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M18 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ffe08a" stroke={OUTLINE} strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

/** ٣) it reaches a child who needs it, and you get points: a little shirt in a heart, with a star */
export function ReachChild() {
  return (
    <svg className="dudu-again-drawing" viewBox="0 0 120 100" aria-hidden="true">
      <path d="M56 90S12 64 12 36c0-14 10-24 22-24 9 0 17 5 22 13 5-8 13-13 22-13 12 0 22 10 22 24 0 28-44 54-44 54z" fill="#f4b6c2" stroke={OUTLINE} strokeWidth="4" strokeLinejoin="round" />
      <path d="M38 42l10-7h5c1 3 2 5 3 5s2-2 3-5h5l10 7-4 7-5-3v20H47V46l-5 3z" fill="#ffffff" stroke={OUTLINE} strokeWidth="3" strokeLinejoin="round" />
      <path d="M98 58l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#ffd27a" stroke={OUTLINE} strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}
