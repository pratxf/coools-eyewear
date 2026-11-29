"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { FormEvent, MouseEvent } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Menu, Minus, Plus, X } from "lucide-react";
import gsap from "gsap";
import type { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";
import { chapters, frames, price } from "./catalog";
import type { Frame, FrameId } from "./catalog";
import { useStoreMotion } from "./motion";

type Bag = Partial<Record<FrameId, number>>;
type Panel = "menu" | "product" | "bag" | null;

function readBag(): Bag {
  try {
    const stored = JSON.parse(localStorage.getItem("cools-bag") ?? "{}");
    const bag: Bag = {};
    for (const frame of frames) {
      const quantity = stored?.[frame.id];
      if (Number.isInteger(quantity) && quantity > 0) bag[frame.id] = Math.min(quantity, 20);
    }
    return bag;
  } catch {
    return {};
  }
}

function Wordmark() {
  return <span className="wordmark">coools</span>;
}

export default function Storefront() {
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<Lenis | null>(null);
  const lookbook = useRef<ScrollTrigger | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const story = useRef<HTMLDivElement>(null);
  const fit = useRef<HTMLDivElement>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const [bag, setBag] = useState<Bag>({});
  const [bagReady, setBagReady] = useState(false);
  const [activeFrame, setActiveFrame] = useState<Frame>(frames[0]);
  const [preview, setPreview] = useState<Frame>(frames[0]);
  const [chapter, setChapter] = useState(0);
  const [checkout, setCheckout] = useState(false);
  const [overHero, setOverHero] = useState(true);
  const count = Object.values(bag).reduce((sum, quantity) => sum + quantity, 0);
  const total = frames.reduce((sum, frame) => sum + frame.price * (bag[frame.id] ?? 0), 0);
  const scene = chapters[chapter];
  useStoreMotion(root, scroller, lookbook, chapters.length, setChapter);

  useEffect(() => {
    const hero = root.current?.querySelector(".hero-runway");
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setOverHero(entry.intersectionRatio >= 0.02), {
      rootMargin: "-64px 0px 0px 0px",
      threshold: 0.02,
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setBag(readBag());
    setBagReady(true);
  }, []);

  useEffect(() => {
    if (bagReady) {
      try { localStorage.setItem("cools-bag", JSON.stringify(bag)); } catch { /* Storage may be unavailable. */ }
    }
  }, [bag, bagReady]);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (panel) {
      if (element.open) element.querySelector<HTMLElement>("#panel-title")?.focus();
      else element.showModal();
      scroller.current?.stop();
    } else {
      if (element.open) element.close();
      scroller.current?.start();
    }
  }, [panel]);

  useEffect(() => {
    if (!story.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const context = gsap.context(() => {
      gsap.from(".story__shot", { opacity: 0, scale: 1.045, duration: 0.72, ease: "power2.out", clearProps: "all" });
      gsap.from(".story__title", { y: 22, opacity: 0, duration: 0.48, ease: "power3.out", clearProps: "all" });
    }, story);
    return () => context.revert();
  }, [chapter]);

  useEffect(() => {
    if (!fit.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const context = gsap.context(() => {
      gsap.from(".fit__image", { opacity: 0.35, y: 12, scale: 0.97, duration: 0.42, ease: "power2.out", clearProps: "all" });
    }, fit);
    return () => context.revert();
  }, [preview]);

  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    const hash = event.currentTarget.hash;
    const destination = document.getElementById(hash.slice(1));
    if (!destination || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (window.location.hash !== hash) window.history.pushState(null, "", hash);
    if (dialog.current?.open) dialog.current.close();
    setPanel(null);
    destination.focus({ preventScroll: true });
    if (scroller.current) {
      scroller.current.start();
      scroller.current.scrollTo(destination);
    } else {
      destination.scrollIntoView();
    }
  }

  function showScene(index: number) {
    const trigger = lookbook.current;
    if (trigger && scroller.current && window.scrollY >= trigger.start - 4 && window.scrollY <= trigger.end + 4) {
      const point = trigger.start + (trigger.end - trigger.start) * (index + 0.5) / chapters.length;
      scroller.current.scrollTo(point, { immediate: true });
    }
    setChapter(index);
  }

  function updateBag(id: FrameId, step: number) {
    setCheckout(false);
    setBag((previous) => {
      const next = { ...previous };
      const quantity = Math.min(20, (previous[id] ?? 0) + step);
      if (quantity > 0) next[id] = quantity;
      else delete next[id];
      return next;
    });
  }

  function openFrame(frame: Frame) {
    setActiveFrame(frame);
    setPanel("product");
  }

  function addFrame(frame: Frame) {
    updateBag(frame.id, 1);
    setPanel("bag");
  }

  return (
    <div ref={root} id="top" tabIndex={-1}>
      <a className="skip" href="#collection" onClick={navigate}>Skip to collection</a>
      <header className={overHero ? "header header--over-hero" : "header"}>
        <button className="nav-menu" type="button" onClick={() => setPanel("menu")} aria-haspopup="dialog">
          <Menu size={17} strokeWidth={1.65} /> <span>Menu</span>
        </button>
        <a className="header__brand" href="#top" onClick={navigate} aria-label="Coools home"><Wordmark /></a>
        <nav className="header__links" aria-label="Main navigation">
          <a href="#collection" onClick={navigate}>Collection</a>
          <a href="#lookbook" onClick={navigate}>Lookbook</a>
        </nav>
        <button className="bag-button" type="button" onClick={() => { setCheckout(false); setPanel("bag"); }} aria-haspopup="dialog">
          Bag <span>{count}</span>
        </button>
      </header>

      <main>
        <div className="hero-runway">
          <section className="hero" aria-labelledby="headline">
            <div className="hero__backdrop" aria-hidden="true" />
            <div className="hero__masthead" aria-hidden="true">
              <div className="hero__mark-mask"><span>COOOLS</span></div>
            </div>
            <div className="hero__portrait">
              <Image src="/images/hero-portrait.webp" alt="" fill preload sizes="(max-width: 900px) 100vw, 80vw" />
            </div>
            <div className="hero__wash" aria-hidden="true" />
            <div className="hero__inner">
              <div className="hero__message">
                <h1 className="hero__title" id="headline"><span>Out of the ordinary.</span></h1>
                <p className="hero__description hero__enter">Sculptural sunglasses for long days and late light.</p>
              </div>
              <a href="#collection" onClick={navigate} className="button button--paper hero__enter">Shop the collection</a>
            </div>
            <div className="hero__edge">
              <button className="eyebrow hero__frame" type="button" onClick={() => openFrame(frames[0])} aria-haspopup="dialog">
                Featured frame <span>Afterimage</span>
              </button>
              <a href="#collection" onClick={navigate} aria-label="Scroll to the collection"><ChevronDown size={20} strokeWidth={1.5} /></a>
            </div>
          </section>
        </div>

        <section className="collection section-pad" id="collection" tabIndex={-1} aria-labelledby="collection-heading">
          <div className="section-head" data-reveal>
            <div><p className="eyebrow section-kicker">The collection</p><h2 id="collection-heading">Find your frame.</h2></div>
            <p>Four silhouettes, from a close sport wrap to a generous retro square.</p>
          </div>
          <div className="product-grid">
            {frames.map((frame) => (
              <article className="product" key={frame.id} data-reveal>
                <button className="product__image" type="button" onClick={() => openFrame(frame)} aria-label={`View ${frame.name}`} aria-haspopup="dialog">
                  <Image src={frame.image} alt={`${frame.name} sunglasses in ${frame.color}`} fill sizes="(max-width: 900px) 48vw, 24vw" />
                  <span className="product__action" aria-hidden="true"><Plus size={21} strokeWidth={1.5} /></span>
                </button>
                <div className="product__info">
                  <div><h3><button type="button" onClick={() => openFrame(frame)}>{frame.name}</button></h3><p><span className="swatch" style={{ background: frame.swatch }} /> {frame.color}</p></div>
                  <span>{price(frame.price)}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="story" id="lookbook" tabIndex={-1} aria-label="Coools lookbook">
          <div className="story__photo" ref={story}>
            <div className="story__shot" key={scene.image}>
              <Image src={scene.image} alt={scene.alt} fill sizes="100vw" />
            </div>
            <div className="story__shade" />
            <div className="story__caption">
              <p className="eyebrow">Coools lookbook</p>
              <h2 className="story__title" key={scene.title}>{scene.title}</h2>
            </div>
          </div>
          <div className="story__tools">
            <div className="story__tabs" role="group" aria-label="Lookbook scenes">
              {chapters.map((item, index) => <button key={item.label} type="button" aria-pressed={chapter === index} onClick={() => showScene(index)}>{item.label}</button>)}
            </div>
            <div className="story__next">
              <button type="button" aria-label="Previous scene" onClick={() => showScene((chapter + chapters.length - 1) % chapters.length)}><ChevronLeft size={20} /></button>
              <button type="button" aria-label="Next scene" onClick={() => showScene((chapter + 1) % chapters.length)}><ChevronRight size={20} /></button>
            </div>
          </div>
        </section>

        <section className="fit section-pad" id="details" tabIndex={-1} aria-labelledby="fit-heading" ref={fit}>
          <div className="fit__gallery" data-reveal>
            <div className="fit__image" key={preview.id}>
              <Image src={preview.image} alt={`${preview.name} in ${preview.color}`} fill sizes="(max-width: 620px) 90vw, 54vw" />
            </div>
            <span className="eyebrow">{preview.shape}</span>
          </div>
          <div className="fit__copy" data-reveal>
            <p className="eyebrow section-kicker">A closer look</p>
            <h2 id="fit-heading">{preview.name}</h2>
            <p className="fit__description">{preview.description}</p>
            <div className="fit__swatches" role="group" aria-label="Choose a frame">
              {frames.map((frame) => (
                <button key={frame.id} type="button" aria-label={`${frame.name}, ${frame.color}`} aria-pressed={preview.id === frame.id} onClick={() => setPreview(frame)}>
                  <span style={{ background: frame.swatch }} />
                </button>
              ))}
            </div>
            <p className="fit__color">{preview.color}</p>
            <button type="button" className="button button--ink" onClick={() => addFrame(preview)}>Add to bag <span>{price(preview.price)}</span></button>
          </div>
        </section>
      </main>

      <footer className="footer section-pad" id="footer">
        <div className="footer__top">
          <div><p className="eyebrow">Coools eyewear</p><p className="footer__line">See you out there.</p></div>
          <nav aria-label="Footer navigation">
            <a href="#collection" onClick={navigate}>Collection</a>
            <a href="#lookbook" onClick={navigate}>Lookbook</a>
            <a href="#details" onClick={navigate}>Frame details</a>
          </nav>
          <a href="#top" onClick={navigate}>Back to top</a>
        </div>
        <div className="footer__brand" aria-hidden="true"><Wordmark /></div>
        <div className="footer__end"><span>© 2026 Coools Eyewear</span></div>
      </footer>

      <dialog
        className={panel === "menu" ? "panel panel--menu" : "panel"}
        ref={dialog}
        aria-labelledby="panel-title"
        onCancel={(event) => { event.preventDefault(); setPanel(null); }}
        onClick={(event) => { if (event.target === event.currentTarget) setPanel(null); }}
      >
        <div className="panel__inner" data-lenis-prevent>
          <div className="panel__heading">
            <h2 id="panel-title" tabIndex={-1}>{panel === "menu" ? "Menu" : panel === "product" ? activeFrame.name : `Bag (${count})`}</h2>
            <button type="button" className="icon-button" aria-label="Close panel" onClick={() => setPanel(null)} autoFocus><X size={24} strokeWidth={1.5} /></button>
          </div>
          {panel === "menu" && (
            <nav className="menu-links" aria-label="Explore Coools">
              <a href="#collection" onClick={navigate}>Collection</a>
              <a href="#lookbook" onClick={navigate}>Lookbook</a>
              <a href="#details" onClick={navigate}>Frame details</a>
            </nav>
          )}
          {panel === "product" && (
            <div className="panel__product">
              <div className="panel__image"><Image src={activeFrame.image} alt={`${activeFrame.name} in ${activeFrame.color}`} fill sizes="(max-width: 520px) 100vw, 460px" /></div>
              <p className="eyebrow">{activeFrame.color} / {activeFrame.shape}</p>
              <p>{activeFrame.description}</p>
              <button type="button" className="button button--ink" onClick={() => addFrame(activeFrame)}>Add to bag <span>{price(activeFrame.price)}</span></button>
            </div>
          )}
          {panel === "bag" && (
            count === 0 ? <div className="panel__empty"><p>Your bag is empty.</p><a href="#collection" className="button button--ink" onClick={navigate}>Explore the collection</a></div> :
              <div className="basket">
                <div className="basket__items">
                  {frames.filter((frame) => bag[frame.id]).map((frame) => (
                    <article className="basket__item" key={frame.id}>
                      <div className="basket__image"><Image src={frame.image} alt="" fill sizes="94px" /></div>
                      <div><h3>{frame.name}</h3><p>{frame.color}</p>
                        <div className="quantity">
                          <button type="button" onClick={() => updateBag(frame.id, -1)} aria-label={`Remove one ${frame.name}`}><Minus size={15} /></button>
                          <span>{bag[frame.id]}</span>
                          <button type="button" onClick={() => updateBag(frame.id, 1)} disabled={bag[frame.id] === 20} aria-label={`Add one ${frame.name}`}><Plus size={15} /></button>
                        </div>
                      </div>
                      <span className="basket__price">{price(frame.price * (bag[frame.id] ?? 0))}</span>
                    </article>
                  ))}
                </div>
                <div className="basket__total"><span>Subtotal</span><strong>{price(total)}</strong></div>
                <form onSubmit={(event: FormEvent) => { event.preventDefault(); setCheckout(true); }}>
                  <button type="submit" className="button button--ink">Preview checkout</button>
                </form>
                {checkout && <p className="basket__notice" role="status">Checkout preview only. Payments are unavailable.</p>}
              </div>
          )}
        </div>
      </dialog>
    </div>
  );
}
