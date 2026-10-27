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

/** ٢) we check them: a magnifier over a little shirt */
export function CheckClothes() {
  return (
    <svg className="dudu-again-drawing" viewBox="0 0 120 100" aria-hidden="true">
      <path
        d="M22 34l18-12h10c2 6 6 9 10 9s8-3 10-9h10l18 12-8 14-10-6v44H40V42l-10 6z"
        fill="#a9dcc6"
        stroke={OUTLINE}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle cx="80" cy="56" r="17" fill="rgb(255 255 255 / 0.7)" stroke="#7a55a3" strokeWidth="5" />
      <path d="M92 69l14 14" stroke="#7a55a3" strokeWidth="7" strokeLinecap="round" />
      <path d="M72 56l6 6 10-12" fill="none" stroke="#2f7a5b" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** ٣) you get credit: a gift card with a heart and coins */
export function GetCredit() {
  return (
    <svg className="dudu-again-drawing" viewBox="0 0 120 100" aria-hidden="true">
      <rect x="14" y="24" width="74" height="50" rx="9" fill="#c3a6d8" stroke={OUTLINE} strokeWidth="4" />
      <path d="M14 40h74" stroke={OUTLINE} strokeWidth="4" />
      <path d="M30 56c0-3 5-6 10 0 5-6 10-3 10 0 0 5-10 10-10 10s-10-5-10-10z" fill="#ffffff" />
      <ellipse cx="92" cy="74" rx="16" ry="6" fill="#ffd27a" stroke={OUTLINE} strokeWidth="3.5" />
      <ellipse cx="92" cy="66" rx="16" ry="6" fill="#ffe08a" stroke={OUTLINE} strokeWidth="3.5" />
      <ellipse cx="92" cy="58" rx="16" ry="6" fill="#ffe9a8" stroke={OUTLINE} strokeWidth="3.5" />
    </svg>
  );
}
