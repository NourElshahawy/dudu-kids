import { useLanguage } from "@/context/LanguageContext.jsx";
import "./GrowRuler.css";

const TICKS = Array.from({ length: 11 }, (_, index) => index);

// walk.webp (619 x 1180) with its four balloons, as on the home clothesline:
// stringX = where the string leaves the paw, x / y = where the balloon floats (fractions of the image)
const WALK_RATIO = 619 / 1180;
const BALLOON_WIDTH = 0.36; // of Dudu's width
const BALLOON_HEIGHT = BALLOON_WIDTH * 1.25 * WALK_RATIO; // of Dudu's height
const BALLOONS = [
  { color: "lavender", stringX: 0.645, x: 0.42, y: -0.1 },
  { color: "peach", stringX: 0.733, x: 0.68, y: -0.2 },
  { color: "mint", stringX: 0.879, x: 0.94, y: -0.12 },
  { color: "blue", stringX: 1.0, x: 1.16, y: -0.03 },
];

/** Dudu standing next to a height ruler; the ruler fills up a little when the page loads */
export default function GrowRuler() {
  const { t } = useLanguage();

  return (
    <div className="grow-ruler">
      <svg className="grow-ruler-svg" viewBox="0 0 90 320" aria-hidden="true">
        <rect x="18" y="8" width="54" height="304" rx="12" fill="#fdeedf" stroke="#b2662a" strokeWidth="5" />
        {/* the fill grows from the bottom */}
        <rect className="grow-ruler-fill" x="23" y="13" width="44" height="294" rx="8" fill="#a9dcc6" />
        <g stroke="#b2662a" strokeWidth="4" strokeLinecap="round">
          {TICKS.map((tick) => (
            <path key={tick} d={`M18 ${30 + tick * 26}h${tick % 2 ? 12 : 22}`} />
          ))}
        </g>
        <path
          className="grow-ruler-star"
          d="M45 -14l4.6 9.4 10.4 1.5-7.5 7.3 1.8 10.3-9.3-4.9-9.3 4.9 1.8-10.3-7.5-7.3 10.4-1.5z"
          fill="#ffe08a"
          stroke="#b2662a"
          strokeWidth="3"
          strokeLinejoin="round"
          transform="translate(0 4)"
        />
      </svg>
      <div className="grow-ruler-dudu">
        <svg className="grow-ruler-strings" viewBox="0 0 619 1180" aria-hidden="true">
          {BALLOONS.map((balloon) => (
            <line key={balloon.color} x1={balloon.stringX * 619} y1={2} x2={balloon.x * 619} y2={balloon.y * 1180} />
          ))}
        </svg>
        {BALLOONS.map((balloon, index) => (
          <img
            key={balloon.color}
            src={`/mascot/balloon-${balloon.color}.webp`}
            alt=""
            className="grow-ruler-balloon"
            style={{
              left: `${(balloon.x - BALLOON_WIDTH / 2) * 100}%`,
              top: `${(balloon.y - BALLOON_HEIGHT) * 100}%`,
              width: `${BALLOON_WIDTH * 100}%`,
              animationDelay: `${index * -0.8}s`,
            }}
          />
        ))}
        <img src="/mascot/walk.webp" alt={t("grow.duduAlt")} className="grow-ruler-dudu-image" />
      </div>
    </div>
  );
}
