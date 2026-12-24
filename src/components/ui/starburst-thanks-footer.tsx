"use client"

import * as React from "react"
import { trackEvent } from "@/lib/analytics"

/**
 * Brand Kit v3 Editorial Footer — bespoke edition for mikeyshaw.work.
 * Ink (#120E24) architectural drafting stage with 4-ink hairline press bar,
 * Plain A four-ink pinwheel lockup, coordinates header + primary call CTA,
 * interactive rotary pinwheel stamp seal cycling Mikey Shaw operator phrases
 * with animated double-stroke marker underline + SVG script sub-line, and
 * 4-column tactile hard-shadow action deck cleared for the Bentley chat FAB.
 */

// #region signoff
/** A small deterministic hash -> [0, 1), so every render jitters the same way. */
export const hash = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

const round = (v: number): number => Math.round(v * 100) / 100

/** Single-stroke marker alphabet on a 10-unit cap height: [advance, path]. */
export const GLYPHS: Record<string, [number, string]> = {
  A: [6, "M0 10L3 0L6 10M1.2 6.2L4.8 6.2"],
  B: [5.6, "M0 10L0 0L3.2 0Q5.2 0 5.2 2.4Q5.2 4.8 3 4.8L0 4.8M3 4.8Q5.6 4.8 5.6 7.4Q5.6 10 3 10L0 10"],
  C: [5.5, "M5.5 1.2Q4.6 0 3 0Q0 0 0 5Q0 10 3 10Q4.6 10 5.5 8.8"],
  D: [5.6, "M0 0L0 10L2.6 10Q5.6 10 5.6 5Q5.6 0 2.6 0Z"],
  E: [5, "M5 0L0 0L0 10L5 10M0 5L3.8 5"],
  F: [5, "M5 0L0 0L0 10M0 5L3.8 5"],
  G: [6, "M5.6 1.4Q4.6 0 3 0Q0 0 0 5Q0 10 3 10Q6 10 6 6L3.4 6"],
  H: [5.6, "M0 0L0 10M5.6 0L5.6 10M0 5L5.6 5"],
  I: [1, "M0.5 0L0.5 10"],
  J: [4.6, "M4.6 0L4.6 7Q4.6 10 2.3 10Q0 10 0 7.6"],
  K: [5.4, "M0 0L0 10M5.4 0L0 6.2M1.8 4.6L5.4 10"],
  L: [4.6, "M0 0L0 10L4.6 10"],
  M: [7, "M0 10L0.6 0L3.5 7L6.4 0L7 10"],
  N: [5.6, "M0 10L0 0L5.6 10L5.6 0"],
  O: [6, "M3 0Q0 0 0 5Q0 10 3 10Q6 10 6 5Q6 0 3 0Z"],
  P: [5.2, "M0 10L0 0L3 0Q5.2 0 5.2 2.7Q5.2 5.4 3 5.4L0 5.4"],
  Q: [6.4, "M3 0Q0 0 0 5Q0 10 3 10Q6 10 6 5Q6 0 3 0ZM3.6 7L6.4 10.6"],
  R: [5.4, "M0 10L0 0L3 0Q5.2 0 5.2 2.7Q5.2 5.4 3 5.4L0 5.4M2.4 5.4L5.4 10"],
  S: [5.2, "M5 1.2Q4.2 0 2.6 0Q0.2 0 0.2 2.5Q0.2 4.6 2.6 5Q5.2 5.5 5.2 7.6Q5.2 10 2.6 10Q0.8 10 0 8.6"],
  T: [6, "M0 0L6 0M3 0L3 10"],
  U: [5.6, "M0 0L0 7Q0 10 2.8 10Q5.6 10 5.6 7L5.6 0"],
  V: [6, "M0 0L3 10L6 0"],
  W: [8, "M0 0L1.9 10L4 2.6L6.1 10L8 0"],
  X: [5.6, "M0 0L5.6 10M5.6 0L0 10"],
  Y: [5.6, "M0 0L2.8 5L5.6 0M2.8 5L2.8 10"],
  Z: [5.4, "M0 0L5.4 0L0 10L5.4 10"],
  "0": [5, "M2.5 0Q0 0 0 5Q0 10 2.5 10Q5 10 5 5Q5 0 2.5 0Z"],
  "1": [3, "M0 2L2 0L2 10"],
  "2": [5, "M0 2Q0.6 0 2.6 0Q5 0 5 2.6Q5 4.6 0 10L5 10"],
  "3": [5.2, "M0 1Q1 0 2.5 0Q5 0 5 2.4Q5 4.8 2.2 4.8Q5.2 4.8 5.2 7.4Q5.2 10 2.5 10Q0.8 10 0 8.8"],
  "4": [5.4, "M4 10L4 0L0 7L5.4 7"],
  "5": [5, "M5 0L0.6 0L0.2 4.6Q1.2 4 2.6 4Q5 4 5 7Q5 10 2.4 10Q0.8 10 0 8.8"],
  "6": [5, "M4.6 0.8Q3.8 0 2.6 0Q0 0 0 5.6Q0 10 2.5 10Q5 10 5 7.2Q5 4.6 2.6 4.6Q0.8 4.6 0 6"],
  "7": [5, "M0 0L5 0L1.6 10"],
  "8": [5, "M2.5 4.8Q0.2 4.8 0.2 2.4Q0.2 0 2.5 0Q4.8 0 4.8 2.4Q4.8 4.8 2.5 4.8Q0 4.8 0 7.4Q0 10 2.5 10Q5 10 5 7.4Q5 4.8 2.5 4.8Z"],
  "9": [5, "M5 4Q4.2 5.4 2.4 5.4Q0 5.4 0 2.7Q0 0 2.5 0Q5 0 5 4L5 6Q5 10 2.4 10Q1 10 0.2 9"],
  "!": [1, "M0.5 0L0.5 6.8M0.5 9.4L0.5 10"],
  "?": [4.6, "M0 1.6Q0.6 0 2.4 0Q4.6 0 4.6 2.4Q4.6 4 2.4 5.2L2.4 7M2.4 9.4L2.4 10"],
  ".": [1, "M0.5 9.4L0.5 10"],
  ",": [1.4, "M0.9 9.2L0.3 11"],
  "'": [1, "M0.5 0L0.5 2.6"],
  ":": [1, "M0.5 3L0.5 3.6M0.5 9.4L0.5 10"],
  "-": [3.6, "M0 5.4L3.6 5.4"],
  "/": [4, "M4 0L0 10"],
  "&": [6, "M6 10L1.4 3.4Q0.6 2 1.6 0.8Q2.6 0 3.6 0.8Q4.4 2 2.6 3.8L1 5.4Q0 6.6 0 8Q0 10 2.2 10Q4 10 5.6 6.6"],
}

export const SPACE = 3.2
export const TRACK = 1.9

export type Glyph = { d: string; x: number; w: number; dy: number; rot: number }

export const layoutScript = (
  text: string,
  seed: number = 1,
  track: number = TRACK,
  jitter: number = 1,
): { glyphs: Glyph[]; width: number } => {
  const clean = String(text ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
  const glyphs: Glyph[] = []
  let x = 0
  for (let i = 0; i < clean.length; i++) {
    const g = GLYPHS[clean[i]]
    if (!g) {
      x += SPACE
      continue
    }
    glyphs.push({
      d: g[1],
      x: round(x),
      w: g[0],
      dy: round((hash(i * 7.31 + seed * 13.7) - 0.5) * 1.1 * jitter),
      rot: round((hash(i * 3.17 + seed * 5.3) - 0.5) * 8 * jitter),
    })
    x += g[0] + track
  }
  const last = glyphs[glyphs.length - 1]
  return { glyphs, width: last ? round(last.x + last.w) : 0 }
}

export const cycle = (i: number, n: number): number => (n > 0 && Number.isFinite(i) ? (((Math.floor(i) + 1) % n) + n) % n : 0)

export const initialsOf = (name: string): string =>
  String(name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
// #endregion

export type FooterLink = {
  caption?: string
  label: string
  href?: string
}

export type FooterNavLink = {
  label: string
  href: string
}

export interface StarburstThanksFooterProps {
  name?: string
  logo?: React.ReactNode
  thanks?: string[]
  tagline?: string
  signoff?: string
  links?: FooterLink[]
  email?: string
  phone?: string
  copiedLabel?: string
  secondaryAction?: FooterNavLink | null
  navLinks?: FooterNavLink[]
  copyright?: string
  locationNote?: string
  height?: string
  background?: string
  ink?: string
  accent?: string
  fontDisplay?: string
  fontSans?: string
  grain?: number
  starPoints?: number
  onThanks?: (index: number, word: string) => void
  className?: string
}

type OperatorPhrase = {
  lead: string
  emphasis: string
  subline: string
  ink: string
  full: string
}

const OPERATOR_PHRASES: OperatorPhrase[] = [
  { lead: "Let's", emphasis: "ship", subline: "Next shift starts here", ink: "#FF6A2B", full: "Let's ship" },
  { lead: "Build", emphasis: "real", subline: "Production not decks", ink: "#1FB6FF", full: "Build real" },
  { lead: "Answer", emphasis: "every call", subline: "Voice AI that books", ink: "#FFC93C", full: "Answer every call" },
  { lead: "Shared", emphasis: "memory", subline: "LogMem for your fleet", ink: "#FF2D8A", full: "Shared memory" },
  { lead: "Charlotte", emphasis: "built", subline: "Operator first systems", ink: "#FF6A2B", full: "Charlotte built" },
  { lead: "Thank", emphasis: "you", subline: "See you on the next shift", ink: "#1FB6FF", full: "Thank you" },
]

const KIT_SPARK_INKS = ["#FF6A2B", "#1FB6FF", "#FFC93C", "#FF2D8A"] as const
const CARD_ACCENTS = ["#FF6A2B", "#1FB6FF", "#FF2D8A", "#FFC93C"] as const

const DEFAULT_LINKS: FooterLink[] = [
  { caption: "Shipped code", label: "github.com/madezmedia", href: "https://github.com/madezmedia" },
  { caption: "Shared memory", label: "logmem.si", href: "https://logmem.si" },
  { caption: "Connect directly", label: "linkedin.com/in/michael-shaw-clt", href: "https://www.linkedin.com/in/michael-shaw-clt/" },
]

const DEFAULT_NAV_LINKS: FooterNavLink[] = [
  { label: "Fractional CTO", href: "/fractional" },
  { label: "First Shift", href: "/assessment" },
  { label: "Agent Fleet", href: "/fleet" },
  { label: "Starter Kit", href: "/starter-kit" },
  { label: "LogMem", href: "https://logmem.si" },
  { label: "Mad EZ Media", href: "https://madezmedia.com" },
  { label: "Resume", href: "/resume" },
]

const SPARKS = Array.from({ length: 12 }, (_, i) => ({
  a: i * 30 + 15,
  l: i % 2 ? 0.75 : 1,
  color: KIT_SPARK_INKS[i % KIT_SPARK_INKS.length],
}))

function splitCustomPhrase(raw: string, index: number, customTagline?: string): OperatorPhrase {
  const cleaned = raw.trim()
  const words = cleaned.split(/\s+/).filter(Boolean)
  const ink = KIT_SPARK_INKS[index % KIT_SPARK_INKS.length]
  const subline = customTagline ?? OPERATOR_PHRASES[index % OPERATOR_PHRASES.length].subline
  if (words.length <= 1) {
    return { lead: "", emphasis: cleaned || "Ship", subline, ink, full: cleaned || "Ship" }
  }
  const emphasis = words[words.length - 1]
  const lead = words.slice(0, -1).join(" ")
  return { lead, emphasis, subline, ink, full: cleaned }
}

const CSS =
  ".stf{position:relative;isolation:isolate;overflow:hidden;overflow:clip;container-type:inline-size;display:flex;flex-direction:column;width:100%;box-sizing:border-box;background-color:var(--stf-bg);background-image:radial-gradient(ellipse 72% 48% at 50% 44%,rgba(255,106,43,.10) 0%,rgba(52,30,62,.28) 46%,transparent 78%),linear-gradient(rgba(196,189,230,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(196,189,230,.04) 1px,transparent 1px),radial-gradient(rgba(196,189,230,.085) 1px,transparent 1px);background-size:100% 100%,120px 120px,120px 120px,24px 24px;color:var(--stf-ink);font-family:var(--stf-sans);-webkit-font-smoothing:antialiased;touch-action:pan-y}" +
  ".stf-pressbar{display:grid;grid-template-columns:repeat(4,1fr);width:100%;height:5px;flex:none}" +
  ":where(.stf) button{appearance:none;background:none;border:0;padding:0;margin:0;font:inherit;color:inherit;cursor:pointer}" +
  ":where(.stf) a{color:inherit;text-decoration:none}" +
  ".stf :focus-visible{outline:3px solid var(--stf-accent);outline-offset:3px;border-radius:6px}" +
  ".stf-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}" +
  ".stf-in{position:relative;z-index:1;flex:1;display:flex;flex-direction:column;width:100%;max-width:1360px;margin:0 auto;padding:clamp(24px,3.6cqw,48px) clamp(20px,4cqw,56px) clamp(28px,3.5cqw,44px);box-sizing:border-box}" +
  // Header strip
  ".stf-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px 20px;padding-bottom:20px;border-bottom:1px solid #3A2F6B}" +
  ".stf-head-r{display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px}" +
  ".stf-coords{font-family:var(--stf-mono);font-weight:700;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#C4BDE6}" +
  ".stf-cta{display:inline-flex;align-items:center;gap:.45em;min-height:44px;padding:0 18px;border-radius:6px;border:1.5px solid #FF6A2B;background:#181230;color:#FFFFFF;font-family:var(--stf-sans);font-weight:900;font-size:13px;letter-spacing:.03em;box-shadow:4px 4px 0 #FF6A2B;transition:transform .16s cubic-bezier(.16,1,.3,1),box-shadow .16s,background .16s,color .16s}" +
  ".stf-cta:hover{background:#FF6A2B;color:#120E24;transform:translate(2px,2px);box-shadow:2px 2px 0 #FFFFFF}" +
  ".stf-cta:active{transform:translate(4px,4px);box-shadow:none}" +
  // Pinwheel lockup
  ".stf-mslockup{display:inline-flex;align-items:center;gap:.65em;min-height:44px;padding:4px 6px 4px 0;font-size:clamp(13px,1.35cqw,16px);color:var(--stf-ink)}" +
  ".stf-msicon{width:2.45em;height:2.45em;flex:none;transition:transform .7s cubic-bezier(.16,1,.3,1)}" +
  ".stf-mslockup:hover .stf-msicon{transform:rotate(90deg)}" +
  ".stf-mswm{display:inline-flex;flex-direction:column;gap:.34em}" +
  ".stf-msname{font-family:var(--stf-sans);font-weight:900;font-size:1.4em;line-height:.86;letter-spacing:-.005em;text-transform:uppercase;white-space:nowrap}" +
  ".stf-msbar{display:block;height:.28em;width:100%;background:var(--stf-accent)}" +
  // Fallback monogram
  ".stf-logo{display:inline-flex;align-items:center;gap:.55em;font-size:clamp(12px,1.45cqw,18px)}" +
  ".stf-mark{display:block;flex:none;overflow:visible}" +
  ".stf-mark path{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:square;stroke-linejoin:miter}" +
  ".stf-name{display:flex;flex-direction:column;font-family:var(--stf-display);font-weight:900;text-transform:uppercase;line-height:.92}" +
  // Centerpiece editorial stage
  ".stf-stage-frame{position:relative;margin:clamp(24px,4cqw,44px) 0 clamp(28px,4cqw,44px);padding:clamp(30px,4.5cqw,56px) clamp(18px,4cqw,48px);border:1px solid rgba(58,47,107,.75);border-radius:12px;background:rgba(18,14,36,.68);display:flex;flex-direction:column;align-items:center;text-align:center}" +
  ".stf-crop{position:absolute;width:14px;height:14px;border-color:#FF6A2B;border-style:solid;pointer-events:none}" +
  ".stf-crop-tl{top:-1px;left:-1px;border-width:2px 0 0 2px;border-top-left-radius:4px}" +
  ".stf-crop-tr{top:-1px;right:-1px;border-width:2px 2px 0 0;border-top-right-radius:4px}" +
  ".stf-crop-bl{bottom:-1px;left:-1px;border-width:0 0 2px 2px;border-bottom-left-radius:4px}" +
  ".stf-crop-br{bottom:-1px;right:-1px;border-width:0 2px 2px 0;border-bottom-right-radius:4px}" +
  ".stf-kicker{margin:0 0 18px;font-family:var(--stf-mono);font-weight:700;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#C4BDE6}" +
  ".stf-hero-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:20px clamp(20px,3.5cqw,44px);width:100%}" +
  ".stf-headline-wrap{position:relative;display:inline-flex;flex-direction:column;align-items:center;max-width:100%}" +
  ".stf-h{margin:0;font-family:var(--stf-display);font-weight:900;font-size:clamp(40px,7.2cqw,100px);line-height:.96;letter-spacing:-.025em;color:var(--stf-ink)}" +
  ".stf-h em{font-style:italic;color:var(--stf-phrase-ink,var(--stf-accent))}" +
  ".stf-ch{display:inline-block}" +
  ".stf:not(.is-in) .stf-ch{opacity:0}" +
  ".stf.is-in .stf-ch{animation:stf-drop .55s cubic-bezier(.2,1.4,.35,1) both}" +
  ".stf-swoosh{display:block;width:min(100%,460px);height:16px;margin-top:6px;overflow:visible;color:var(--stf-phrase-ink,var(--stf-accent))}" +
  ".stf-swoosh path{fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-dasharray:var(--l,600) var(--l,600);stroke-dashoffset:var(--l,600)}" +
  ".stf.is-in .stf-swoosh path{animation:stf-write .9s .1s cubic-bezier(.5,0,.3,1) forwards}" +
  // Rotary pinwheel stamp seal
  ".stf-seal-col{display:flex;flex-direction:column;align-items:center;gap:6px;flex:none}" +
  ".stf-seal{position:relative;width:104px;height:104px;border-radius:50%;display:grid;place-items:center;border:1.5px solid #3A2F6B;background:#181230;box-shadow:3px 3px 0 var(--stf-phrase-ink,#FF6A2B);transition:transform .25s cubic-bezier(.2,.9,.3,1.3),box-shadow .25s}" +
  ".stf-seal:hover{transform:scale(1.06)}" +
  ".stf-seal:active{transform:scale(.95);box-shadow:1px 1px 0 var(--stf-phrase-ink,#FF6A2B)}" +
  ".stf-seal-ring{position:absolute;inset:0;width:100%;height:100%;animation:stf-spin 26s linear infinite}" +
  ".stf-seal-ring text{font-family:var(--stf-mono);font-weight:700;font-size:8.3px;letter-spacing:1.75px;fill:#C4BDE6;text-transform:uppercase}" +
  ".stf-seal-core{display:block;width:44px;height:44px}" +
  ".stf-seal-count{font-family:var(--stf-mono);font-weight:700;font-size:10px;letter-spacing:.16em;color:#C4BDE6}" +
  ".stf-sparks{position:absolute;inset:0;pointer-events:none}" +
  ".stf-spark{position:absolute;left:50%;top:50%;width:66%;height:2.5px;margin-top:-1.25px;transform-origin:0 50%;transform:rotate(var(--a))}" +
  ".stf-spark i{display:block;height:100%;border-radius:2px;background:var(--spark-c,var(--stf-accent));transform-origin:0 50%;animation:stf-shoot .72s cubic-bezier(.15,.8,.3,1) forwards}" +
  ".stf-sub{margin-top:22px;display:flex;flex-direction:column;align-items:center;gap:12px}" +
  ".stf-tag{color:#FFFFFF}" +
  ".stf-signoff{margin:0;max-width:52ch;font-size:clamp(14px,1.2cqw,16px);line-height:1.55;color:#C4BDE6}" +
  // Hand-lettered SVG script
  ".stf-script{display:block;flex:none;max-width:100%;overflow:visible}" +
  ".stf .stf-script path{fill:none;stroke:currentColor;stroke-width:1.05;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:var(--l,999) var(--l,999);stroke-dashoffset:var(--l,999)}" +
  ".stf.is-in .stf-script path{animation:stf-write .45s cubic-bezier(.6,.05,.3,1) forwards}" +
  // 4-column tactile action deck
  ".stf-deck{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;width:100%;margin-bottom:clamp(26px,4cqw,40px)}" +
  ".stf-card{position:relative;display:flex;flex-direction:column;justify-content:space-between;gap:14px;min-height:92px;padding:16px 18px;border-radius:6px;border:1.5px solid #3A2F6B;background:#181230;color:#FFFFFF;text-align:left;box-shadow:4px 4px 0 var(--stf-card-ink,#FF6A2B);transition:transform .16s cubic-bezier(.16,1,.3,1),box-shadow .16s,border-color .16s}" +
  ".stf-card:hover{border-color:var(--stf-card-ink,#FF6A2B);transform:translate(2px,2px);box-shadow:2px 2px 0 var(--stf-card-ink,#FF6A2B)}" +
  ".stf-card:active{transform:translate(4px,4px);box-shadow:none}" +
  ".stf-card-top{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%}" +
  ".stf-card-idx{font-family:var(--stf-mono);font-weight:700;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--stf-card-ink,#FF6A2B)}" +
  ".stf-card-ico{width:16px;height:16px;flex:none;color:#C4BDE6;transition:transform .16s,color .16s}" +
  ".stf-card:hover .stf-card-ico{color:var(--stf-card-ink,#FF6A2B);transform:translate(2px,-2px)}" +
  ".stf-card-lbl{font-family:var(--stf-sans);font-weight:900;font-size:15px;line-height:1.25;word-break:break-word;color:#FFFFFF}" +
  // Bottom utility strip (nav links + copyright + Bentley FAB clearance)
  ".stf-util{width:100%;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 24px;padding-top:18px;padding-right:176px;border-top:1px solid #3A2F6B}" +
  ".stf-nav{display:flex;flex-wrap:wrap;align-items:center;gap:4px 18px}" +
  ".stf-navlink{display:inline-flex;align-items:center;min-height:44px;font-family:var(--stf-mono);font-weight:700;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#C4BDE6;transition:color .2s}" +
  ".stf-navlink:hover{color:var(--stf-accent)}" +
  ".stf-meta{display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;font-family:var(--stf-mono);font-weight:700;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#C4BDE6}" +
  ".stf-meta-loc{color:var(--stf-accent)}" +
  ".stf-phone-link{color:#C4BDE6;text-decoration:underline;text-underline-offset:3px}" +
  ".stf-phone-link:hover{color:var(--stf-accent)}" +
  "@container (max-width: 960px){.stf-deck{grid-template-columns:repeat(2,minmax(0,1fr))}}" +
  "@container (max-width: 720px){.stf-in{padding-bottom:92px}.stf-util{padding-right:0;flex-direction:column;align-items:flex-start}}" +
  "@container (max-width: 560px){.stf-deck{grid-template-columns:1fr}.stf-head{flex-direction:column;align-items:flex-start}}" +
  "@keyframes stf-write{to{stroke-dashoffset:0}}" +
  "@keyframes stf-drop{0%{opacity:0;transform:translateY(-.25em)}100%{opacity:1;transform:none}}" +
  "@keyframes stf-spin{to{transform:rotate(360deg)}}" +
  "@keyframes stf-shoot{0%{transform:translateX(40%) scaleX(.15);opacity:1}100%{transform:translateX(118%) scaleX(.55);opacity:0}}" +
  "@media (prefers-reduced-motion: reduce){" +
  ".stf-seal-ring,.stf-msicon{animation:none;transition:none}" +
  ".stf-mslockup:hover .stf-msicon{transform:none}" +
  ".stf:not(.is-in) .stf-ch{opacity:1}" +
  ".stf.is-in .stf-ch{animation:none}" +
  ".stf .stf-script path,.stf .stf-swoosh path{stroke-dashoffset:0;animation:none}" +
  ".stf-sparks{display:none}" +
  "}"

const useStrokeLengths = (ref: React.RefObject<SVGSVGElement | null>, key: string) =>
  React.useEffect(() => {
    ref.current?.querySelectorAll("path").forEach((p) => {
      const len = p.getTotalLength()
      p.style.setProperty("--l", String(Math.ceil(len) + 2))
    })
  }, [ref, key])

function Script({
  text,
  seed = 1,
  cap,
  className = "",
  delay = 0,
  step = 0.04,
}: {
  text: string
  seed?: number
  cap: number
  className?: string
  delay?: number
  step?: number
}) {
  const ref = React.useRef<SVGSVGElement>(null)
  const { glyphs, width } = React.useMemo(() => layoutScript(text, seed), [text, seed])
  useStrokeLengths(ref, text)
  const vbW = width + 6
  const vbH = 14
  return (
    <svg
      ref={ref}
      className={"stf-script " + className}
      viewBox={"-3 -2 " + vbW + " " + vbH}
      style={{ height: (cap * vbH) / 10 + "em", width: (cap * vbW) / 10 + "em" }}
      aria-hidden="true"
      focusable="false"
    >
      <g transform="skewX(-12)">
        {glyphs.map((g, i) => (
          <path
            key={i}
            d={g.d}
            transform={"translate(" + g.x + " " + g.dy + ") rotate(" + g.rot + " " + g.w / 2 + " 5)"}
            style={{ animationDelay: delay + i * step + "s" }}
          />
        ))}
      </g>
    </svg>
  )
}

function PinwheelMark({ className }: { className?: string }) {
  const qid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  return (
    <svg className={className} viewBox="0 0 128 128" aria-hidden="true" focusable="false">
      <defs>
        <g id={qid}>
          <g transform="translate(1.6 -1.6)">
            <path d="M64 64V30A34 34 0 0 1 98 64Z" />
            <g transform="rotate(45 64 64)">
              <path d="M57 44L62 18.5Q64 14 66 18.5L71 44Z" />
              <circle cx="64" cy="7.5" r="5.5" />
            </g>
            <g transform="rotate(20 64 64)">
              <path d="M59.5 40L62.7 22.5Q64 19 65.3 22.5L68.5 40Z" />
              <circle cx="64" cy="12.5" r="3" />
            </g>
            <circle cx="64" cy="17" r="4.5" transform="rotate(72 64 64)" />
          </g>
        </g>
      </defs>
      <g transform="translate(64 64) scale(1.08) translate(-64 -64)">
        <use href={`#${qid}`} fill="#FF2D8A" />
        <use href={`#${qid}`} transform="rotate(90 64 64)" fill="#1FB6FF" />
        <use href={`#${qid}`} transform="rotate(180 64 64)" fill="#FFC93C" />
        <use href={`#${qid}`} transform="rotate(270 64 64)" fill="#9B6BFF" />
      </g>
    </svg>
  )
}

/** Official Brand Kit v3 Plain A four-ink pinwheel + Mikey Shaw wordmark lockup. */
export function MikeyPinwheelLockup() {
  return (
    <a href="/" className="stf-mslockup" aria-label="Mikey Shaw home">
      <PinwheelMark className="stf-msicon" />
      <span className="stf-mswm">
        <span className="stf-msname">Mikey Shaw</span>
        <span className="stf-msbar" aria-hidden="true" />
      </span>
    </a>
  )
}

function Monogram({ name }: { name: string }) {
  const { glyphs, width } = React.useMemo(() => layoutScript(initialsOf(name), 0, 1.6, 0), [name])
  const words = name.trim().split(/\s+/).filter(Boolean)
  const lines = [words[0] ?? "", words.slice(1).join(" ")].filter(Boolean)
  const vbW = width + 16
  return (
    <span className="stf-logo">
      <svg className="stf-mark" viewBox={"-8 -2 " + vbW + " 14"} style={{ height: "2.4em", width: (2.4 * vbW) / 14 + "em" }} aria-hidden="true" focusable="false">
        <path d="M-6 0L-2 5L-6 10" />
        <path d={"M" + (width + 6) + " 0L" + (width + 2) + " 5L" + (width + 6) + " 10"} />
        <g>
          {glyphs.map((g, i) => (
            <path key={i} d={g.d} transform={"translate(" + g.x + " 0)"} />
          ))}
        </g>
      </svg>
      <span className="stf-name">
        {lines.map((l, i) => (
          <span key={i}>{l}</span>
        ))}
      </span>
    </span>
  )
}

function MarkerSwoosh({ phraseKey }: { phraseKey: string }) {
  const ref = React.useRef<SVGSVGElement>(null)
  useStrokeLengths(ref, phraseKey)
  return (
    <svg ref={ref} key={phraseKey} className="stf-swoosh" viewBox="0 0 360 18" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M4 11 Q 110 2 220 9 T 356 6" />
      <path d="M48 16 Q 170 9 312 14" style={{ strokeWidth: 1.7, opacity: 0.72 }} />
    </svg>
  )
}

export default function StarburstThanksFooter({
  name = "Mikey Shaw",
  logo,
  thanks,
  tagline,
  signoff = "Operator first. Systems that answer, book, and remember.",
  links = DEFAULT_LINKS,
  email = "michael@madezmedia.com",
  phone = "",
  copiedLabel = "Copied!",
  secondaryAction = { label: "Book a 20-min call", href: "/#book-call" },
  navLinks = DEFAULT_NAV_LINKS,
  copyright = `© ${new Date().getFullYear()} Mikey Shaw`,
  locationNote = "Charlotte, NC",
  height = "auto",
  background = "#120E24",
  ink = "#FFFFFF",
  accent = "#FF6A2B",
  fontDisplay = "var(--ms-font-head, 'Playfair Display', Georgia, serif)",
  fontSans = "var(--ms-font-body, 'Raleway', 'Helvetica Neue', Arial, sans-serif)",
  grain = 0,
  onThanks,
  className = "",
}: StarburstThanksFooterProps) {
  const rootRef = React.useRef<HTMLElement>(null)
  const popRef = React.useRef<HTMLSpanElement>(null)
  const ringId = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const [seen, setSeen] = React.useState(false)
  const [idx, setIdx] = React.useState(0)
  const [burst, setBurst] = React.useState(0)
  const [copied, setCopied] = React.useState(0)

  const phrases = React.useMemo(() => {
    const custom = thanks?.filter((w) => w && w.trim()) ?? []
    if (custom.length > 0) return custom.map((w, i) => splitCustomPhrase(w, i, tagline))
    if (tagline) return OPERATOR_PHRASES.map((p) => ({ ...p, subline: tagline }))
    return OPERATOR_PHRASES
  }, [thanks, tagline])

  const current = phrases[idx % phrases.length]
  const counterLabel = `${String((idx % phrases.length) + 1).padStart(2, "0")} / ${String(phrases.length).padStart(2, "0")}`

  React.useEffect(() => {
    const el = rootRef.current
    if (!el || typeof IntersectionObserver === "undefined") {
      setSeen(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold: 0.12 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  React.useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(0), 2400)
    return () => clearTimeout(id)
  }, [copied])

  const cyclePhrase = () => {
    const next = cycle(idx, phrases.length)
    setIdx(next)
    setBurst((b) => b + 1)
    trackEvent("footer_starburst_click", { word: phrases[next].full, index: next })
    onThanks?.(next, phrases[next].full)
    const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    if (!reduced) {
      popRef.current?.animate?.(
        [
          { transform: "scale(1) rotate(0deg)" },
          { transform: "scale(1.18) rotate(180deg)", offset: 0.45 },
          { transform: "scale(1) rotate(360deg)" },
        ],
        { duration: 680, easing: "cubic-bezier(.2,.9,.25,1.1)" },
      )
    }
  }

  const copyEmail = async () => {
    if (!email) return
    trackEvent("footer_email_copy", { email })
    try {
      await navigator.clipboard.writeText(email)
      setCopied((c) => c + 1)
    } catch {
      window.location.href = "mailto:" + email
    }
  }

  const style = {
    "--stf-bg": background,
    "--stf-ink": ink,
    "--stf-accent": accent,
    "--stf-phrase-ink": current.ink,
    "--stf-display": fontDisplay,
    "--stf-sans": fontSans,
    "--stf-mono": "var(--ms-font-mono, 'Roboto Mono', ui-monospace, Menlo, monospace)",
    "--stf-grain": String(grain),
    minHeight: height,
  } as React.CSSProperties

  const brandNode =
    logo ?? (name.trim().toLowerCase() === "mikey shaw" ? <MikeyPinwheelLockup /> : <Monogram name={name} />)

  return (
    <footer
      ref={rootRef}
      className={"stf" + (seen ? " is-in" : "") + (className ? " " + className : "")}
      style={style}
    >
      <style>{CSS}</style>

      <div className="stf-pressbar" aria-hidden="true">
        <span style={{ background: "#FF6A2B" }} />
        <span style={{ background: "#1FB6FF" }} />
        <span style={{ background: "#FFC93C" }} />
        <span style={{ background: "#FF2D8A" }} />
      </div>

      <div className="stf-in">
        <div className="stf-head">
          <div>{brandNode}</div>
          <div className="stf-head-r">
            <span className="stf-coords">35.2271° N · 80.8431° W · {locationNote}</span>
            {secondaryAction && (
              <a
                className="stf-cta"
                href={secondaryAction.href}
                onClick={() => trackEvent("footer_link_click", { label: secondaryAction.label, href: secondaryAction.href })}
              >
                <span>{secondaryAction.label}</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </div>

        <div className="stf-stage-frame">
          <span className="stf-crop stf-crop-tl" aria-hidden="true" />
          <span className="stf-crop stf-crop-tr" aria-hidden="true" />
          <span className="stf-crop stf-crop-bl" aria-hidden="true" />
          <span className="stf-crop stf-crop-br" aria-hidden="true" />

          <p className="stf-kicker">END OF PAGE // OPERATOR SIGNOFF</p>

          <div className="stf-hero-row">
            <div className="stf-headline-wrap">
              <h2 className="stf-h">
                <span className="stf-sr">{current.full + " " + current.subline}</span>
                <span key={idx} aria-hidden="true">
                  {current.lead && (
                    <>
                      {[...current.lead].map((c, i) => (
                        <span key={"l-" + i} className="stf-ch" style={{ animationDelay: i * 0.025 + "s" }}>
                          {c === " " ? "\u00a0" : c}
                        </span>
                      ))}
                      {"\u00a0"}
                    </>
                  )}
                  <em>
                    {[...current.emphasis].map((c, i) => (
                      <span
                        key={"e-" + i}
                        className="stf-ch"
                        style={{ animationDelay: (current.lead.length + 1 + i) * 0.025 + "s" }}
                      >
                        {c === " " ? "\u00a0" : c}
                      </span>
                    ))}
                  </em>
                </span>
              </h2>
              <MarkerSwoosh phraseKey={String(idx)} />
            </div>

            <div className="stf-seal-col">
              <button
                type="button"
                className="stf-seal"
                onClick={cyclePhrase}
                title="Click to cycle operator signoff"
                aria-label={"Cycle footer signoff (current: " + current.full + ")"}
              >
                <svg className="stf-seal-ring" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
                  <defs>
                    <path id={ringId} d="M 50,50 m -38,0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0" />
                  </defs>
                  <text>
                    <textPath href={`#${ringId}`} startOffset="0%">
                      MIKEY SHAW · CHARLOTTE NC · TAP TO CYCLE ·
                    </textPath>
                  </text>
                </svg>
                <span ref={popRef} className="stf-seal-core">
                  <PinwheelMark />
                </span>
                {burst > 0 && (
                  <span key={burst} className="stf-sparks" aria-hidden="true">
                    {SPARKS.map((s, i) => (
                      <span
                        key={i}
                        className="stf-spark"
                        style={{ "--a": s.a + "deg", "--spark-c": s.color, width: 64 * s.l + "%" } as React.CSSProperties}
                      >
                        <i />
                      </span>
                    ))}
                  </span>
                )}
              </button>
              <span className="stf-seal-count" aria-hidden="true">{counterLabel}</span>
            </div>
          </div>

          <div className="stf-sub">
            <Script key={current.subline} text={current.subline} seed={idx + 3} cap={0.95} className="stf-tag" delay={0.15} step={0.025} />
            {signoff && <p className="stf-signoff">{signoff}</p>}
          </div>
        </div>

        <nav className="stf-deck" aria-label="Contact">
          {links.map((l, i) => {
            const isExternal = !!l.href && /^https?:/.test(l.href)
            const cardInk = CARD_ACCENTS[i % CARD_ACCENTS.length]
            const num = String(i + 1).padStart(2, "0")
            const caption = (l.caption || "Link").toUpperCase()
            return (
              <a
                key={l.label + i}
                className="stf-card"
                style={{ "--stf-card-ink": cardInk } as React.CSSProperties}
                href={l.href || "#"}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                onClick={(e) => {
                  if (!l.href || l.href === "#") e.preventDefault()
                  trackEvent("footer_link_click", { label: l.label, href: l.href || "" })
                }}
              >
                <span className="stf-card-top">
                  <span className="stf-card-idx">{`${num} / ${caption}`}</span>
                  <svg className="stf-card-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" focusable="false">
                    <path d="M4.5 11.5L11.5 4.5M6 4.5H11.5V10" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className="stf-card-lbl">{l.label}</span>
              </a>
            )
          })}

          {email && (
            <button
              type="button"
              className="stf-card"
              style={{ "--stf-card-ink": CARD_ACCENTS[links.length % CARD_ACCENTS.length] } as React.CSSProperties}
              onClick={copyEmail}
              title="Copy email address"
            >
              <span className="stf-card-top">
                <span className="stf-card-idx">
                  {copied > 0
                    ? `${String(links.length + 1).padStart(2, "0")} / ${copiedLabel.toUpperCase()}`
                    : `${String(links.length + 1).padStart(2, "0")} / DIRECT LINE`}
                </span>
                {copied > 0 ? (
                  <svg className="stf-card-ico" viewBox="0 0 16 16" fill="none" stroke="#FFC93C" strokeWidth="2" aria-hidden="true" focusable="false">
                    <path d="M3.5 8.5L6.5 11.5L12.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <svg className="stf-card-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" focusable="false">
                    <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
                    <path d="M10.5 5.5V3.5A1.5 1.5 0 0 0 9 2H3.5A1.5 1.5 0 0 0 2 3.5V9A1.5 1.5 0 0 0 3.5 10.5H5.5" />
                  </svg>
                )}
              </span>
              <span className="stf-card-lbl">{email}</span>
              <span className="stf-sr" role="status">
                {copied ? "Email address copied" : ""}
              </span>
            </button>
          )}
        </nav>

        <div className="stf-util">
          {navLinks.length > 0 && (
            <nav className="stf-nav" aria-label="Footer navigation">
              {navLinks.map((nl) => {
                const isExternal = /^https?:/.test(nl.href)
                return (
                  <a
                    key={nl.label + nl.href}
                    href={nl.href}
                    className="stf-navlink"
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    onClick={() => trackEvent("footer_link_click", { label: nl.label, href: nl.href })}
                  >
                    {nl.label}
                  </a>
                )
              })}
            </nav>
          )}
          <div className="stf-meta">
            {phone && (
              <a className="stf-phone-link" href={"tel:" + phone.replace(/[^\d+]/g, "")}>
                {phone}
              </a>
            )}
            {copyright && <span>{copyright}</span>}
            {locationNote && <span className="stf-meta-loc">{locationNote}</span>}
          </div>
        </div>
      </div>
    </footer>
  )
}
