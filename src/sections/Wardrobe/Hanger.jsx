// Wooden hanger: hook sits on the rod at (0, 0), bar hangs HANGER_DROP below
export default function Hanger({ className = "" }) {
  return (
    <svg className={`hanger ${className}`} viewBox="-80 -14 160 64" aria-hidden="true">
      <path d="M0 26 V12 C0 6 8 4 8 -2 C8 -9 -1 -12 -6 -7" fill="none" stroke="#9a7b5a" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M-70 40 L-6 22 H6 L70 40 Q72 46 66 46 H-66 Q-72 46 -70 40Z" fill="#e2b98c" stroke="#b2662a" strokeWidth="4" strokeLinejoin="round" />
    </svg>
  );
}
