"use client"

import * as React from "react"
import { ArrowUpRight } from "lucide-react"
import "./beam-wordmark-footer.css"

/**
 * Beam Wordmark Footer, adapted from Kedhar's 21st.dev component.
 * A diagonal shaft of light crosses the navy backdrop and wordmark.
 *
 * Optional social links and credits sit alongside navigation columns with accent
 * labels over hairlines. The copyright follows the full-width wordmark. Each
 * letter paints the same beam and pointer glow as the backdrop, aligned to the
 * section's own coordinates, so the light reads as one shaft passing behind
 * the columns and through the letters.
 *
 * The beam drifts and leans toward the pointer. Letters brighten and lift on
 * hover, then hop on click. Columns, hairlines, and letters reveal on entry.
 *
 * The wordmark uses the supplied typeface and the section's lighting coordinates.
 */

// #region beam
// Pure: colour, fitting and beam maths. Lifted out and run by the test.

export const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v)

/** "#3d6bff" / "#36f" → "61, 107, 255". Anything unparseable falls back. */
export const hexToRgb = (hex: string, fallback: string = "61, 107, 255"): string => {
  const m = /^#?([\da-f]{3}|[\da-f]{6})$/i.exec((hex || "").trim())
  if (!m) return fallback
  const h = m[1].length === 3 ? m[1].replace(/./g, (c) => c + c) : m[1]
  const n = parseInt(h, 16)
  return ((n >> 16) & 255) + ", " + ((n >> 8) & 255) + ", " + (n & 255)
}

/**
 * Font size (px) that makes a word measured at 100px span `target` px. A short
 * word would grow into a tower, so it is capped at `cap` px. Bad input is 0.
 */
export const fitSize = (measuredAt100: number, target: number, cap: number): number => {
  if (!(measuredAt100 > 0) || !(target > 0)) return 0
  const size = (100 * target) / measuredAt100
  return cap > 0 ? Math.min(size, cap) : size
}

/** Where the beam sits (% across the section) for a pointer at `u` (0 → 1 across). */
export const beamTarget = (u: number, lo: number = 30, hi: number = 82): number =>
  lo + (hi - lo) * clamp(Number.isFinite(u) ? u : 0.5, 0, 1)

/** The beam's idle sway: two slow, unrelated sines so it never visibly loops. */
export const drift = (t: number, centre: number = 58, amp: number = 9): number =>
  centre + amp * (0.7 * Math.sin(t * 0.21) + 0.3 * Math.sin(t * 0.077 + 1.3))

/** Frame-rate independent ease toward a target: `k` is the fraction closed per 1/60s. */
export const approach = (from: number, to: number, k: number, dt: number): number =>
  to + (from - to) * Math.pow(1 - clamp(k, 0, 1), clamp(dt, 0, 0.1) * 60)

/**
 * Where the baseline sits in a `line-height: 1` box, as a fraction of the font
 * size, from the font's ascent and descent at 100px. The line box is 100px; the
 * content area is centred in it. Missing metrics fall back to a typical 0.8.
 */
export const baselineAt = (ascent: number, descent: number): number => {
  if (!(ascent > 0) || !(descent >= 0)) return 0.8
  return clamp(((100 - ascent - descent) / 2 + ascent) / 100, 0.5, 1.2)
}

/** Visible wordmark height: down to the baseline, plus `cut` em below it. */
export const wordHeight = (fontSize: number, baseline: number, cut: number): number =>
  Math.max(0, fontSize * (baseline + clamp(Number.isFinite(cut) ? cut : 0, -0.4, 0.4)))

// #endregion

export type SocialIcon = "x" | "linkedin" | "youtube" | "instagram" | "github" | "dribbble"

export type FooterSocial = {
  label: string
  href?: string
  /** One of the built-ins, or your own 24×24 node. */
  icon: SocialIcon | React.ReactNode
}

export type FooterLink = { label: string; href?: string }
export type FooterColumn = { title: string; links: FooterLink[] }
/** One credit line: `lead` muted, `label` bright (a link when it has an `href`), `tail` muted. */
export type FooterCredit = { lead?: string; label: string; href?: string; tail?: string }

export type BeamWordmarkFooterProps = {
  id?: string
  brand?: string
  /** What the giant wordmark spells. Defaults to `brand`. */
  wordmark?: string
  company?: string
  year?: number
  socials?: FooterSocial[]
  credits?: FooterCredit[]
  columns?: FooterColumn[]
  onLinkClick?: (label: string, href?: string) => void
  onNavigate?: (event: React.MouseEvent<HTMLAnchorElement>) => void
  /** Where the bottom edge cuts the wordmark, in em below its baseline. Negative cuts into the letters. */
  cut?: number
  background?: string
  ink?: string
  muted?: string
  /** Labels, hairlines, the beam and the wordmark's lit edge. */
  accent?: string
  /** The wordmark's resting fill, top and foot. */
  wordTop?: string
  wordFoot?: string
  fontSans?: string
  wordWeight?: number
  /** `false` holds the beam still (the pointer glow still follows). */
  animate?: boolean
  className?: string
}

const DEFAULT_SOCIALS: FooterSocial[] = [
  { label: "X", href: "#", icon: "x" },
  { label: "LinkedIn", href: "#", icon: "linkedin" },
  { label: "YouTube", href: "#", icon: "youtube" },
  { label: "Instagram", href: "#", icon: "instagram" },
]

const DEFAULT_COLUMNS: FooterColumn[] = [
  {
    title: "Our Product",
    links: [
      { label: "Features", href: "#" },
      { label: "Benefits", href: "#" },
      { label: "Pricing", href: "#" },
      { label: "Testimonials", href: "#" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "#" },
      { label: "FAQ", href: "#" },
      { label: "Blog", href: "#" },
      { label: "Contact", href: "#" },
    ],
  },
]

const SANS =
  '"DM Sans", "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'

const ICONS: Record<SocialIcon, React.ReactNode> = {
  x: (
    <path
      d="M17.6 3.5h2.9l-6.3 7.2 7.4 9.8h-5.8l-4.5-5.9-5.2 5.9H3.2l6.7-7.7L2.8 3.5h5.9l4.1 5.4 4.8-5.4Zm-1 15.3h1.6L7.9 5.1H6.2l10.4 13.7Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinejoin="round"
    />
  ),
  linkedin: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3.5" y="3.5" width="17" height="17" rx="2.5" />
      <path d="M8 10.5V16M12 16v-5.5M12 13c0-1.6 1-2.6 2.4-2.6s2.1.9 2.1 2.4V16" />
      <circle cx="8" cy="7.7" r=".55" fill="currentColor" />
    </g>
  ),
  youtube: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
      <rect x="2.75" y="5.5" width="18.5" height="13" rx="4" />
      <path d="M10.2 9.3v5.4l4.6-2.7-4.6-2.7Z" />
    </g>
  ),
  instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="3.9" />
      <circle cx="17.1" cy="6.9" r=".6" fill="currentColor" stroke="none" />
    </g>
  ),
  github: (
    <path
      d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  dribbble: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8.6 4.2c3.4 4.4 5.4 9.6 6.1 15.6M3.6 10.6c5.6.3 10.4-1 13.9-4.4M5.6 17.6c3.4-4.2 8.6-5.6 14.8-3.6" />
    </g>
  ),
}

/** Baseline of the wordmark's actual font, read off a canvas. */
const measureBaseline = (family: string, weight: number, text: string): number => {
  try {
    const ctx = document.createElement("canvas").getContext("2d")
    if (!ctx) return 0.8
    ctx.font = weight + " 100px " + family
    const m = ctx.measureText(text)
    return baselineAt(m.fontBoundingBoxAscent, m.fontBoundingBoxDescent)
  } catch {
    return 0.8
  }
}

const isIconName = (v: unknown): v is SocialIcon => typeof v === "string" && v in ICONS

export default function BeamWordmarkFooter({
  id,
  brand = "Zephyr",
  wordmark,
  company,
  year = new Date().getFullYear(),
  socials = DEFAULT_SOCIALS,
  credits,
  columns = DEFAULT_COLUMNS,
  onLinkClick,
  onNavigate,
  cut = 0.14,
  background = "#02040b",
  ink = "#eef1f8",
  muted = "#8a91a6",
  accent = "#3d6bff",
  wordTop = "#1d3fa3",
  wordFoot = "#060b22",
  fontSans = SANS,
  wordWeight = 500,
  animate = true,
  className = "",
}: BeamWordmarkFooterProps) {
  const word = (wordmark ?? brand).trim() || brand
  const letters = React.useMemo(() => Array.from(word), [word])
  const credit = credits ?? [
    { lead: brand + " template by ", label: "Kedhar", href: "https://21st.dev/@kedhareswer" },
    { lead: "Part of ", label: "Night Shift", tail: " collection" },
  ]
  const showMeta = socials.length > 0 || credit.length > 0

  const rootRef = React.useRef<HTMLElement>(null)
  const wordRef = React.useRef<HTMLDivElement>(null)
  const innerRef = React.useRef<HTMLDivElement>(null)
  const [size, setSize] = React.useState(0)
  const [base, setBase] = React.useState(0.8)
  const [seen, setSeen] = React.useState<boolean | null>(null)

  // Pointer state lives in a ref and reaches the page as CSS variables, so the
  // beam never re-renders React.
  const ptr = React.useRef({ u: 0.5, x: 0, y: 0, inside: false })

  // Fit the wordmark to the column width, then tell every letter where it sits
  // inside the section so its slice of the beam lines up with the backdrop.
  React.useLayoutEffect(() => {
    const root = rootRef.current
    const box = wordRef.current
    const inner = innerRef.current
    if (!root || !box || !inner) return
    let frame = 0
    const fit = () => {
      const wb = inner.parentElement ?? box
      const padding = getComputedStyle(wb)
      const target = wb.clientWidth - parseFloat(padding.paddingLeft) - parseFloat(padding.paddingRight)
      inner.style.fontSize = "100px"
      const measured = inner.getBoundingClientRect().width
      setBase(measureBaseline(getComputedStyle(inner).fontFamily, wordWeight, word))
      const next = fitSize(measured, target, target * 0.42)
      inner.style.fontSize = next + "px"
      setSize(next)
      place()
    }
    const place = () => {
      const r = root.getBoundingClientRect()
      root.style.setProperty("--bwf-rw", r.width + "px")
      root.style.setProperty("--bwf-rh", r.height + "px")
      const spans = inner.querySelectorAll<HTMLElement>(".bwf-l")
      let top = 0
      spans.forEach((s, i) => {
        // offsetLeft/Top chains ignore the reveal translate, so the beam is
        // already aligned while the letters are still rising.
        let x = 0
        let y = 0
        let el: HTMLElement | null = s
        while (el && el !== root) {
          x += el.offsetLeft
          y += el.offsetTop
          el = el.offsetParent as HTMLElement | null
        }
        s.style.setProperty("--bwf-x", x + "px")
        s.style.setProperty("--bwf-y", y + "px")
        if (i === 0) top = y
      })
      root.style.setProperty("--bwf-top", top + "px")
      root.style.setProperty("--bwf-bot", top + (parseFloat(inner.style.fontSize) || 0) * 0.92 + "px")
    }
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(fit)
    }
    fit()
    const ro = new ResizeObserver(schedule)
    ro.observe(root)
    let alive = true
    document.fonts?.ready.then(() => alive && schedule())
    return () => {
      alive = false
      cancelAnimationFrame(frame)
      ro.disconnect()
    }
  }, [word, fontSans, wordWeight])

  // Reveal once, the first time the footer is on screen; the beam runs only
  // while it is.
  const [visible, setVisible] = React.useState(false)
  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const observer = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting)
        setSeen((previous) => previous || e.isIntersecting)
      },
      { threshold: 0.12 },
    )
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  const [reduced, setReduced] = React.useState(false)
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const onMq = () => setReduced(mq.matches)
    onMq()
    mq.addEventListener("change", onMq)
    return () => mq.removeEventListener("change", onMq)
  }, [])

  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const set = (b: number, px: number, py: number, g: number, angle = 118) => {
      root.style.setProperty("--bwf-b", b.toFixed(2) + "%")
      root.style.setProperty("--bwf-px", px.toFixed(1) + "px")
      root.style.setProperty("--bwf-py", py.toFixed(1) + "px")
      root.style.setProperty("--bwf-g", g.toFixed(3))
      root.style.setProperty("--bwf-ang", angle.toFixed(2) + "deg")
    }
    const still = reduced || !animate
    if (still || !visible) {
      // Hold the beam; the glow still answers the pointer, because it only
      // moves when you do.
      const p = ptr.current
      set(58, p.x, p.y, p.inside ? 1 : 0)
      if (!still) return
      const onMove = () => set(58, ptr.current.x, ptr.current.y, ptr.current.inside ? 1 : 0)
      root.addEventListener("pointermove", onMove)
      root.addEventListener("pointerleave", onMove)
      return () => {
        root.removeEventListener("pointermove", onMove)
        root.removeEventListener("pointerleave", onMove)
      }
    }
    let raf = 0
    let last = performance.now()
    let t = last / 1000
    let b = 58
    let px = ptr.current.x
    let py = ptr.current.y
    let g = 0
    let angle = 118
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      t += dt
      const p = ptr.current
      const idle = drift(t)
      const target = p.inside ? beamTarget(p.u) * 0.75 + idle * 0.25 : idle
      b = approach(b, target, 0.035, dt)
      px = approach(px, p.x, 0.16, dt)
      py = approach(py, p.y, 0.16, dt)
      g = approach(g, p.inside ? 1 : 0, 0.06, dt)
      angle = approach(angle, p.inside ? 118 + (p.u - 0.5) * 14 : 118, 0.045, dt)
      set(b, px, py, g, angle)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [reduced, animate, visible])

  const onPointer = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return
    const r = e.currentTarget.getBoundingClientRect()
    const p = ptr.current
    p.x = e.clientX - r.left
    p.y = e.clientY - r.top
    p.u = r.width ? p.x / r.width : 0.5
    p.inside = e.type !== "pointerleave"
  }

  const hop = (e: React.MouseEvent<HTMLSpanElement>) => {
    if (reduced) return
    const el = e.currentTarget
    el.classList.remove("is-hop")
    void el.offsetWidth
    el.classList.add("is-hop")
  }

  const follow = (e: React.MouseEvent<HTMLAnchorElement>, label: string, href?: string) => {
    // "#" and missing hrefs never touch the host page's URL hash.
    if (!href || href === "#") e.preventDefault()
    else if (href.startsWith("#")) onNavigate?.(e)
    onLinkClick?.(label, href)
  }

  const vars = {
    "--bwf-bg": background,
    "--bwf-bg-rgb": hexToRgb(background, "2, 4, 11"),
    "--bwf-ink": ink,
    "--bwf-ink-rgb": hexToRgb(ink, "238, 241, 248"),
    "--bwf-muted": muted,
    "--bwf-acc": hexToRgb(accent),
    "--bwf-lit": hexToRgb(accent),
    "--bwf-wt": wordTop,
    "--bwf-wf": wordFoot,
    "--bwf-sans": fontSans,
    "--bwf-ww": String(wordWeight),
    "--bwf-ang": "118deg",
    "--bwf-b": "58%",
    "--bwf-px": "50%",
    "--bwf-py": "50%",
    "--bwf-g": "0",
    "--bwf-top": "0px",
    "--bwf-bot": "100%",
  } as React.CSSProperties

  const label = company ?? brand + " LLC"
  let d = 0
  const delay = () => ({ "--bwf-d": (d += 70) + "ms" }) as React.CSSProperties

  return (
    <footer
      id={id}
      ref={rootRef}
      className={"bwf " + className}
      style={vars}
      data-in={reduced || seen !== false ? "true" : "false"}
      onPointerMove={onPointer}
      onPointerEnter={onPointer}
      onPointerLeave={onPointer}
    >
      <div className="bwf-rule" aria-hidden="true" />
      <div className="bwf-sky" aria-hidden="true">
        <div className="bwf-wash" />
        <div className="bwf-bands" />
        <div className="bwf-beam" />
        <div className="bwf-glow" />
        <div className="bwf-grain" />
      </div>

      <div className="bwf-inner">
        {showMeta && <div className="bwf-col bwf-meta">
          {socials.length > 0 && (
            <ul className="bwf-socials">
              {socials.map((s, i) => (
                <li key={s.label + i} className="bwf-fade" style={delay()}>
                  <a
                    className="bwf-soc"
                    href={s.href || "#"}
                    aria-label={s.label}
                    onClick={(e) => follow(e, s.label, s.href)}
                    {...(s.href && /^https?:/.test(s.href) ? { target: "_blank", rel: "noreferrer" } : {})}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      {isIconName(s.icon) ? ICONS[s.icon] : s.icon}
                    </svg>
                    <span className="bwf-tip" aria-hidden="true">
                      {s.label}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
          {credit.length > 0 && (
            <div className="bwf-credits">
              {credit.map((c, i) => (
                <p key={i} className="bwf-fade" style={delay()}>
                  {c.lead}
                  {c.href ? (
                    <a
                      href={c.href}
                      onClick={(e) => follow(e, c.label, c.href)}
                      {...(/^https?:/.test(c.href) ? { target: "_blank", rel: "noreferrer" } : {})}
                    >
                      {c.label}
                    </a>
                  ) : (
                    <b>{c.label}</b>
                  )}
                  {c.tail}
                </p>
              ))}
            </div>
          )}
        </div>}

        {columns.map((col, ci) => (
          <nav key={col.title + ci} className="bwf-col" aria-label={col.title}>
            <p className="bwf-label" style={delay()}>
              {col.title}
            </p>
            <ul className="bwf-links">
              {col.links.map((l, li) => (
                <li key={l.label + li} className="bwf-fade" style={delay()}>
                  <a className="bwf-link" href={l.href || "#"} onClick={(e) => follow(e, l.label, l.href)}>
                    <span className="bwf-link-t">{l.label}</span>
                    <ArrowUpRight size={12} strokeWidth={1.4} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div
        ref={wordRef}
        className="bwf-word"
        style={{ height: size ? wordHeight(size, base, cut) : "calc(" + (0.8 + cut) * 26 + "cqw)" }}
      >
        <p className="sr-only">{word}</p>
        <div className="bwf-word-box">
          <div ref={innerRef} className="bwf-word-in" aria-hidden="true">
            {letters.map((ch, i) => (
              <span key={i} className="bwf-lw" style={{ "--bwf-d": 260 + i * 75 + "ms" } as React.CSSProperties}>
                <span className="bwf-l" onClick={hop} onAnimationEnd={(e) => e.currentTarget.classList.remove("is-hop")}>
                  {ch === " " ? "\u00a0" : ch}
                </span>
              </span>
            ))}
          </div>
        </div>
        <div className="bwf-foot" aria-hidden="true" />
      </div>
      <div className="bwf-legal">
        <p>© {year} {label}</p>
      </div>
    </footer>
  )
}
