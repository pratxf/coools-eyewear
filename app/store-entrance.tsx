import type { CSSProperties } from "react";
import styles from "./store-entrance.module.css";

export const entranceBootstrap = `(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches ||
      (location.hash && location.hash !== "#top")) return;
  try {
    if (sessionStorage.getItem("coools-entrance")) return;
    sessionStorage.setItem("coools-entrance", "1");
  } catch {}
  const root = document.documentElement;
  root.setAttribute("data-coools-intro", "");
  setTimeout(() => root.removeAttribute("data-coools-intro"), 2300);
})();`;

const letters = Array.from("COOOLS");

export default function StoreEntrance() {
  return (
    <div className={styles.entrance} data-store-intro aria-hidden="true">
      <div className={styles.light} />
      <div className={styles.lockup}>
        <div className={styles.wordmark}>
          {letters.map((letter, index) => (
            <span key={index} style={{ "--letter-delay": `${75 + index * 42}ms` } as CSSProperties}>
              {letter}
            </span>
          ))}
        </div>
        <div className={styles.rule} />
      </div>
    </div>
  );
}
