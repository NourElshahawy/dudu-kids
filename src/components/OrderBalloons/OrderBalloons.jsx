import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { subscribeToNewOrders } from "@/services/orders.js";
import { getGovernorates } from "@/services/shipping.js";
import useAsync from "@/hooks/useAsync.js";
import "./OrderBalloons.css";

const COLORS = ["lavender", "peach", "mint", "blue"];
const MAX_ON_SCREEN = 2;
const TOAST_MS = 4000;

const random = (min, max) => min + Math.random() * (max - min);
const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * "بالونة لكل أوردر" — home page only. Each new order lets a balloon rise from the bottom with its
 * governorate ("بالونة من الدقهلية 🎈"). Decorative: never clickable, kept away from the logo, menu and
 * basket corners, paused while the tab is hidden; with reduced motion a small static note instead.
 */
export default function OrderBalloons() {
  const { t, localize } = useLanguage();
  const governorates = useAsync(getGovernorates);
  const [balloons, setBalloons] = useState([]);
  const [hidden, setHidden] = useState(() => document.hidden);
  const ownQueue = useRef(null); // the visitor's own balloon waits for a free spot
  const namesRef = useRef(null);
  namesRef.current = governorates.data;

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const release = useCallback((order) => {
    const balloon = {
      id: `${Date.now()}-${Math.random()}`,
      governorate: order.governorate,
      own: order.own,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      left: random(30, 70), // % of the width (physical): clear of the corners, the label stays on screen
      duration: random(13, 17),
      sway: random(2.6, 3.4),
      still: prefersReducedMotion(),
    };
    setBalloons((current) => {
      if (current.length < MAX_ON_SCREEN) return [...current, balloon];
      if (order.own) ownQueue.current = balloon; // the visitor's own one is never dropped
      return current;
    });
  }, []);

  useEffect(() => {
    if (hidden) return undefined; // nothing new while nobody is looking
    return subscribeToNewOrders(release);
  }, [hidden, release]);

  const done = useCallback((id) => {
    setBalloons((current) => {
      const rest = current.filter((balloon) => balloon.id !== id);
      if (ownQueue.current) {
        rest.push(ownQueue.current);
        ownQueue.current = null;
      }
      return rest;
    });
  }, []);

  // reduced motion: the static note just goes away after a few seconds
  useEffect(() => {
    const still = balloons.filter((balloon) => balloon.still);
    if (!still.length) return undefined;
    const timers = still.map((balloon) => setTimeout(() => done(balloon.id), TOAST_MS));
    return () => timers.forEach(clearTimeout);
  }, [balloons, done]);

  const label = (balloon) => {
    const entry = namesRef.current?.find((item) => item.key === balloon.governorate);
    const city = entry ? localize(entry.name) : "";
    return t(balloon.own ? "orderBalloons.own" : "orderBalloons.other", { city });
  };

  return (
    <div className={`order-balloons ${hidden ? "order-balloons-paused" : ""}`} aria-hidden="true">
      {balloons.map((balloon) =>
        balloon.still ? (
          <p key={balloon.id} className="order-balloon-toast">{label(balloon)}</p>
        ) : (
          <div
            key={balloon.id}
            className="order-balloon"
            style={{ left: `${balloon.left}%`, animationDuration: `${balloon.duration}s` }}
            onAnimationEnd={(event) => event.target === event.currentTarget && done(balloon.id)}
          >
            <div className="order-balloon-sway" style={{ animationDuration: `${balloon.sway}s` }}>
              <img src={`/mascot/balloon-${balloon.color}.webp`} alt="" className="order-balloon-image" />
              <svg className="order-balloon-string" viewBox="0 0 20 60">
                <path d="M10 0 C3 14 17 26 10 40 C5 50 13 56 10 60" />
              </svg>
              <span className={`order-balloon-label ${balloon.own ? "order-balloon-label-own" : ""}`}>{label(balloon)}</span>
            </div>
          </div>
        )
      )}
    </div>
  );
}
