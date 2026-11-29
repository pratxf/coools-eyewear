import Image from "next/image";
import type { MouseEvent } from "react";
import { X } from "lucide-react";
import styles from "./store-menu.module.css";

const features = [
  { label: "Collection", href: "#collection", image: "/images/campaign-afterimage.webp" },
  { label: "Lookbook", href: "#lookbook", image: "/images/lookbook/lowtide-portrait.webp" },
] as const;

const destinations = [
  { label: "Home", href: "#top" },
  { label: "Campaign", href: "#campaign" },
  { label: "Frame finishes", href: "#frame-colors" },
  { label: "Product Details", href: "#product-details" },
] as const;

export default function StoreMenu({
  onClose,
  onNavigate,
}: {
  onClose: () => void;
  onNavigate: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <div className={styles.menu} data-lenis-prevent>
      <div className={styles.top} data-menu-top>
        <button className={styles.close} type="button" onClick={onClose} aria-label="Close menu" autoFocus>
          Close <X size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <h2 id="panel-title" className={styles.brand} aria-label="Coools menu" tabIndex={-1}>COOOLS</h2>
      </div>
      <div className={styles.body}>
        <div className={styles.features}>
          {features.map(({ label, href, image }) => (
            <a className={styles.feature} href={href} onClick={onNavigate} key={href} data-menu-feature>
              <span>{label}</span>
              <div className={styles.photo}>
                <Image src={image} alt="" fill loading="eager" sizes="(max-width: 720px) 46vw, 32vw" data-menu-photo />
              </div>
            </a>
          ))}
        </div>
        <nav className={styles.links} aria-label="Explore Coools">
          {destinations.map(({ label, href }) => <a href={href} onClick={onNavigate} key={href} data-menu-link>{label}</a>)}
        </nav>
      </div>
    </div>
  );
}
