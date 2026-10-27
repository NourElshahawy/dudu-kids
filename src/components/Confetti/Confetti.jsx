import "./Confetti.css";

const SHAPES = ["star-1", "star-2", "star-4", "sparkle-1", "sparkle-2", "heart-1", "heart-2", "star-5"];

// fixed pattern (no randomness) so every render looks the same
const PIECES = Array.from({ length: 22 }, (_, index) => ({
  src: SHAPES[index % SHAPES.length],
  left: `${(index * 37) % 100}%`,
  size: 14 + ((index * 7) % 14),
  delay: -((index * 0.43) % 4),
  duration: 3.2 + ((index * 0.31) % 2),
}));

/** Stars and hearts falling over the page — purely decorative */
export default function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {PIECES.map((piece, index) => (
        <img
          key={index}
          src={`/sky/${piece.src}.webp`}
          alt=""
          style={{ left: piece.left, width: piece.size, animationDelay: `${piece.delay}s`, animationDuration: `${piece.duration}s` }}
        />
      ))}
    </div>
  );
}
