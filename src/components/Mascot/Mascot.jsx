import { categories } from "@/data/categories.js";
import "./Mascot.css";

const IMAGES = "/mascot";
const STAGE_WIDTH = 1200;
const STAGE_HEIGHT = 1907;
const FIST = { x: 880, y: 1212 }; // where the strings meet in Dudu's hand

const toPercent = (value, total) => `${(value / total) * 100}%`;

function MascotLayer({ name, className = "" }) {
  return (
    <img
      src={`${IMAGES}/${name}.webp`}
      alt=""
      className={`mascot-layer ${className}`}
      draggable="false"
    />
  );
}

/**
 * Dudu holding the category balloons.
 * <Mascot onBalloonClick={(key) => ...} />
 * <Mascot sleeping />
 */
export default function Mascot({ onBalloonClick, sleeping = false, className = "" }) {
  if (sleeping) {
    return (
      <div className={`mascot mascot-sleeping ${className}`}>
        <MascotLayer name="sleep" />
        <MascotLayer name="zzz" className="sleep-letters" />
      </div>
    );
  }

  return (
    <div className={`mascot ${className}`} role="img" aria-label="دودو ماسك البلالين">
      {/* legs, body, resting arm */}
      <div className="mascot-figure">
        <MascotLayer name="leg-left" />
        <MascotLayer name="leg-right" />
        <MascotLayer name="body" />
        <MascotLayer name="arm-left" className="resting-arm" />
      </div>

      {/* arm + strings + balloons move together from the shoulder */}
      <div className="balloon-arm">
        <svg
          className="balloon-strings"
          viewBox={`0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {categories.map((category) => (
            <path
              key={category.key}
              d={`M${FIST.x} ${FIST.y} Q${(FIST.x + category.x) / 2 + 20} ${(FIST.y + category.y) / 2} ${category.x} ${category.y}`}
            />
          ))}
        </svg>

        {categories.map((category) => (
          <button
            key={category.key}
            type="button"
            className="category-balloon"
            aria-label={category.name.ar}
            onClick={() => onBalloonClick?.(category.key)}
            style={{
              left: toPercent(category.x - 132, STAGE_WIDTH),
              top: toPercent(category.y - 330, STAGE_HEIGHT),
              "--sway-duration": `${category.swayDuration}s`,
              "--sway-delay": `${category.swayDelay}s`,
            }}
          >
            <img src={`${IMAGES}/balloon-${category.color}.webp`} alt="" draggable="false" />
          </button>
        ))}

        <div className="mascot-figure">
          <MascotLayer name="arm-right" />
        </div>
      </div>

      {/* head tilts from the neck */}
      <div className="mascot-figure mascot-head">
        <MascotLayer name="head" />
        <MascotLayer name="eyes-open" className="eyes-open" />
        <MascotLayer name="eyes-closed" className="eyes-closed" />
        <MascotLayer name="nose-mouth" />
      </div>
    </div>
  );
}
