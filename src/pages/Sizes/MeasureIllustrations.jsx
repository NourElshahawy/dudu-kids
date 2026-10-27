// Simple drawings for "how to measure" (decorative: the text next to them explains everything)
const LINE = "#7a55a3";
const BODY = "#ffd4aa";
const OUTLINE = "#b2662a";
const CLOTHES = "#c3a6d8";

/** A child standing against a wall with a height arrow */
export function MeasureHeight() {
  return (
    <svg viewBox="0 0 160 160" aria-hidden="true" className="measure-illustration">
      <rect x="20" y="10" width="10" height="140" rx="3" fill="#e6dcef" />
      {[20, 40, 60, 80, 100, 120].map((y) => (
        <line key={y} x1="20" y1={y + 10} x2="30" y2={y + 10} stroke="#b9a6cf" strokeWidth="2" />
      ))}
      <circle cx="85" cy="38" r="17" fill={BODY} stroke={OUTLINE} strokeWidth="3" />
      <rect x="68" y="56" width="34" height="46" rx="12" fill={CLOTHES} stroke="#8f74a8" strokeWidth="3" />
      <rect x="71" y="98" width="11" height="40" rx="5" fill={BODY} stroke={OUTLINE} strokeWidth="3" />
      <rect x="88" y="98" width="11" height="40" rx="5" fill={BODY} stroke={OUTLINE} strokeWidth="3" />
      <line x1="125" y1="21" x2="125" y2="139" stroke={LINE} strokeWidth="3" strokeDasharray="5 4" />
      <path d="M118 30 L125 20 L132 30 M118 130 L125 140 L132 130" fill="none" stroke={LINE} strokeWidth="3" strokeLinecap="round" />
      <line x1="40" y1="21" x2="140" y2="21" stroke={LINE} strokeWidth="2" />
      <line x1="40" y1="140" x2="140" y2="140" stroke={OUTLINE} strokeWidth="3" />
    </svg>
  );
}

/** A baby lying down with a length arrow */
export function MeasureLength() {
  return (
    <svg viewBox="0 0 160 160" aria-hidden="true" className="measure-illustration">
      <rect x="10" y="98" width="140" height="14" rx="7" fill="#e6dcef" />
      <circle cx="34" cy="80" r="16" fill={BODY} stroke={OUTLINE} strokeWidth="3" />
      <rect x="50" y="66" width="52" height="30" rx="14" fill={CLOTHES} stroke="#8f74a8" strokeWidth="3" />
      <rect x="98" y="70" width="34" height="10" rx="5" fill={BODY} stroke={OUTLINE} strokeWidth="3" />
      <rect x="98" y="83" width="34" height="10" rx="5" fill={BODY} stroke={OUTLINE} strokeWidth="3" />
      <line x1="18" y1="44" x2="134" y2="44" stroke={LINE} strokeWidth="3" strokeDasharray="5 4" />
      <path d="M27 37 L17 44 L27 51 M125 37 L135 44 L125 51" fill="none" stroke={LINE} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** A small scale */
export function MeasureWeight() {
  return (
    <svg viewBox="0 0 160 160" aria-hidden="true" className="measure-illustration">
      <rect x="30" y="72" width="100" height="62" rx="16" fill="#a9cdeb" stroke="#5f86a8" strokeWidth="3" />
      <rect x="22" y="58" width="116" height="18" rx="9" fill="#dff1ff" stroke="#5f86a8" strokeWidth="3" />
      <circle cx="80" cy="104" r="20" fill="#ffffff" stroke="#5f86a8" strokeWidth="3" />
      <line x1="80" y1="104" x2="92" y2="94" stroke={LINE} strokeWidth="3" strokeLinecap="round" />
      <path d="M68 40 q12 -16 24 0" fill="none" stroke="#f4b6c2" strokeWidth="5" strokeLinecap="round" />
      <circle cx="80" cy="28" r="6" fill="#f4b6c2" />
    </svg>
  );
}
