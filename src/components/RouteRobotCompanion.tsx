"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import RobotScene, { type RobotRigHandle } from "@/components/home/RobotScene";
import { isReducedMotion } from "@/lib/motionGuards";

/**
 * Cross-route walking companion.
 *
 * Smoothness design (measured, not guessed):
 * - The carrier is rasterised at its LARGEST size (BASE_W) and only ever scaled down, so it stays crisp.
 * - Travel (translate + scale + fade) runs as ONE Web Animation on the compositor: a 170-280 ms
 *   main-thread stall while the next page mounts can no longer freeze or stutter the glide.
 * - The gait driver reads `animation.currentTime` as its single clock, so legs always match the glide.
 * - Every joint is written by ONE pose function fed by continuous envelopes (prep, stride, wobble),
 *   so there is no pop at phase boundaries and no opacity dip.
 * - Parked robot lives in DOCUMENT space (position: absolute), so the browser scrolls it natively
 *   with its hero: no scroll listener, no JS repositioning, no one-frame lag.
 * - Leaving the Home hero hands the robot over at CLICK time (before the route commits),
 *   so there is never a blank frame while the next page loads.
 */

const BASE_W = 520;
const BASE_H = 644;
const DESKTOP_QUERY = "(min-width: 901px)";
const GLIDE_EASING = "cubic-bezier(0.37, 0, 0.63, 1)";
const HANDOFF_ATTR = "data-home-robot-handoff";
const REVERT_AFTER_MS = 2600;

const ROUTE_ORDER: Record<string, number> = {
  "/": 0,
  "/about": 1,
  "/projects": 2,
  "/resume": 3,
  "/contact": 4,
};

type StageMode = "hidden" | "fixed" | "doc";
type Phase = "idle" | "departing" | "walking";

interface Pose {
  x: number;
  y: number;
  scale: number;
}

interface Dock {
  docX: number;
  docY: number;
  scale: number;
}

interface JointState {
  prep: number;
  stride: number;
  phase: number;
  /** Continuous facing direction (-1..1). Eases from 0 so the head never snaps when the target side becomes known. */
  dir: number;
  wobble: number;
  dip: number;
  speedK: number;
}

interface WalkOptions {
  from: Pose;
  to: Pose;
  dir: 1 | -1;
  fadeIn?: boolean;
  fadeOut?: boolean;
  glideMs?: number;
  settleMs: number;
  label: string;
  arrive: () => void;
}

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutQuad(t: number): number {
  return 1 - (1 - t) * (1 - t);
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function getRouteDockKey(pathname: string): string {
  if (pathname === "/") return "home";
  if (pathname.startsWith("/about")) return "about";
  if (pathname.startsWith("/projects/")) return "project-detail";
  if (pathname.startsWith("/projects")) return "projects";
  if (pathname.startsWith("/resume")) return "resume";
  if (pathname.startsWith("/contact")) return "contact";
  return "not-found";
}

function getMouthLabel(pathname: string): string {
  if (pathname === "/") return "<Yazid.dev />";
  if (pathname.startsWith("/about")) return "<About />";
  if (pathname.startsWith("/projects/")) return "<CaseStudy />";
  if (pathname.startsWith("/projects")) return "<Projects />";
  if (pathname.startsWith("/resume")) return "<Resume />";
  if (pathname.startsWith("/contact")) return "<Contact />";
  return "<404 ? />";
}

function getRouteIndex(pathname: string): number {
  if (pathname in ROUTE_ORDER) return ROUTE_ORDER[pathname];
  if (pathname.startsWith("/about")) return 1;
  if (pathname.startsWith("/projects")) return 2;
  if (pathname.startsWith("/resume")) return 3;
  if (pathname.startsWith("/contact")) return 4;
  return 5;
}

function measureDock(dockKey: string): Dock | null {
  const el = document.querySelector<HTMLElement>(`[data-robot-dock="${dockKey}"]`);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width < 10 || r.height < 10) return null;
  return {
    docX: r.left + window.scrollX + r.width / 2,
    docY: r.top + window.scrollY + r.height / 2,
    scale: clamp(r.width / BASE_W, 0.28, 1),
  };
}

function measureHomeRobot(): Pose | null {
  const svg = document.querySelector<SVGSVGElement>("#hero #robot-svg");
  if (!svg) return null;
  const r = svg.getBoundingClientRect();
  if (r.width < 20 || r.height < 20) return null;
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  if (x < 0 || x > window.innerWidth || y < 0 || y > window.innerHeight) return null;
  return { x, y, scale: clamp(r.width / BASE_W, 0.28, 1.1) };
}

function isInViewport(p: Pose): boolean {
  return p.x > -40 && p.x < window.innerWidth + 40 && p.y > -40 && p.y < window.innerHeight + 40;
}

interface Engine {
  onRoute: (path: string) => void;
}

export default function RouteRobotCompanion() {
  const pathname = usePathname() || "/";
  const [isDesktop, setIsDesktop] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const carrierRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<RobotRigHandle>(null);
  const walkingActiveRef = useRef<boolean>(false);
  const engineRef = useRef<Engine | null>(null);

  // Desktop-only activation (> 900px): zero DOM and zero CPU on phones and tablets
  useIsoLayoutEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY);
    const sync = (e: MediaQueryList | MediaQueryListEvent) => setIsDesktop(e.matches);
    sync(mq);
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useIsoLayoutEffect(() => {
    if (!isDesktop) return;
    const stage = stageRef.current;
    const carrier = carrierRef.current;
    if (!stage || !carrier) return;

    let destroyed = false;
    let mode: StageMode = "hidden";
    let phase: Phase = "idle";
    let departSource: "home" | "parked" | null = null;
    let prevRoute: string | null = null;
    let currentPath = "/";
    let dock: Dock | null = null;
    let fixedPose: Pose = { x: 0, y: 0, scale: 0.5 };
    let prep = 0;
    let stride = 0;
    let dirSm = 0;
    let gaitPhase = 0;
    let lastShift = 0;
    let walkAnim: Animation | null = null;
    let opacityAnim: Animation | null = null;
    let prepRaf = 0;
    let driverRaf = 0;
    let startRaf = 0;
    let remeasureTimer = 0;
    let revertTimer = 0;
    let ro: ResizeObserver | null = null;

    const html = document.documentElement;

    const setMode = (next: StageMode) => {
      mode = next;
      stage.dataset.robotMode = next;
    };

    const toTransform = (x: number, y: number, s: number) =>
      `translate3d(${(x - BASE_W / 2).toFixed(2)}px, ${(y - BASE_H / 2).toFixed(2)}px, 0) scale(${s.toFixed(4)})`;

    const place = (x: number, y: number, s: number) => {
      carrier.style.transform = toTransform(x, y, s);
    };

    const cancelAnims = () => {
      cancelAnimationFrame(prepRaf);
      cancelAnimationFrame(driverRaf);
      if (walkAnim) {
        walkAnim.onfinish = null;
        walkAnim.cancel();
        walkAnim = null;
      }
      if (opacityAnim) {
        opacityAnim.cancel();
        opacityAnim = null;
      }
    };

    const writeJoints = (S: JointState) => {
      const rig = rigRef.current;
      if (!rig) return;
      const { prep: pr, stride: st, phase: ph, dir, wobble, dip, speedK } = S;
      const sinP = Math.sin(ph);
      const cosP = Math.cos(ph);
      const amp = 22 * speedK;
      const bob = -Math.abs(sinP) * 7 * st;

      if (rig.gaitRoot) {
        rig.gaitRoot.style.transform = `translate3d(0, ${(bob + dip).toFixed(2)}px, 0) rotate(${(dir * (2.6 * pr + 3.2 * st * speedK) + wobble * 1.3).toFixed(2)}deg)`;
      }
      if (rig.body) {
        rig.body.style.transform = `rotateY(${(dir * 7 * pr + sinP * 4.5 * st).toFixed(2)}deg)`;
      }
      if (rig.head) {
        rig.head.style.transform = `rotateY(${(dir * (8 * pr + 8 * st) + wobble * 3.5).toFixed(2)}deg) rotateX(${(-2.5 * st).toFixed(2)}deg) translate3d(0, ${(bob * 0.24).toFixed(2)}px, 0)`;
      }
      if (rig.antenna) {
        rig.antenna.style.transform = `rotate(${(-dir * (4 * pr + 5 * st) - sinP * 5.5 * st + wobble * 10).toFixed(2)}deg)`;
      }
      if (rig.legL) {
        rig.legL.style.transform = `translate3d(0, ${(Math.max(0, cosP) * -9 * st).toFixed(2)}px, 0) rotate(${(sinP * amp * st).toFixed(2)}deg)`;
      }
      if (rig.legR) {
        rig.legR.style.transform = `translate3d(0, ${(Math.max(0, -cosP) * -9 * st).toFixed(2)}px, 0) rotate(${(-sinP * amp * st).toFixed(2)}deg)`;
      }
      if (rig.footL) rig.footL.style.transform = `rotate(${(-cosP * 9 * st).toFixed(2)}deg)`;
      if (rig.footR) rig.footR.style.transform = `rotate(${(cosP * 9 * st).toFixed(2)}deg)`;
      if (rig.armL) rig.armL.style.transform = `rotate(${(-sinP * 18 * st - wobble * 3.5).toFixed(2)}deg)`;
      if (rig.armR) rig.armR.style.transform = `rotate(${(sinP * 18 * st + wobble * 3.5).toFixed(2)}deg)`;
      if (rig.laptop) {
        rig.laptop.style.transform = `translate3d(0, ${(12 * pr).toFixed(2)}px, 0) scale(${(1 - 0.26 * pr).toFixed(3)})`;
        rig.laptop.style.opacity = (1 - pr).toFixed(3);
      }
      if (rig.shadow) {
        rig.shadow.style.transform = `scaleX(${(1 - Math.abs(sinP) * 0.13 * st).toFixed(3)})`;
      }

      const shift = dir * (3.2 * pr + 1.2 * st);
      if (Math.abs(shift - lastShift) > 0.04) {
        lastShift = shift;
        if (rig.pupilL) rig.pupilL.setAttribute("cx", (182 + shift).toFixed(2));
        if (rig.hlL) rig.hlL.setAttribute("cx", (184 + shift).toFixed(2));
        if (rig.pupilR) rig.pupilR.setAttribute("cx", (238 + shift).toFixed(2));
        if (rig.hlR) rig.hlR.setAttribute("cx", (240 + shift).toFixed(2));
      }
    };

    const neutralJoints = () => {
      prep = 0;
      stride = 0;
      dirSm = 0;
      lastShift = 0;
      rigRef.current?.resetJoints();
    };

    const footPulse = (left: boolean) => {
      const rig = rigRef.current;
      const el = left ? rig?.stepPulseL : rig?.stepPulseR;
      el?.animate(
        [
          { opacity: 0.55, transform: "scale(0.72)" },
          { opacity: 0, transform: "scale(1.5)" },
        ],
        { duration: 320, easing: "ease-out" }
      );
    };

    const hide = () => {
      cancelAnims();
      cancelAnimationFrame(startRaf);
      carrier.style.opacity = "0";
      setMode("hidden");
      phase = "idle";
      departSource = null;
      dock = null;
      walkingActiveRef.current = false;
      neutralJoints();
      rigRef.current?.setFloatingPaused(true);
      html.removeAttribute(HANDOFF_ATTR);
    };

    const rampPrep = (to: number, ms: number) => {
      cancelAnimationFrame(prepRaf);
      const from = prep;
      const t0 = performance.now();
      const step = (now: number) => {
        const q = clamp((now - t0) / ms, 0, 1);
        prep = lerp(from, to, easeOutQuad(q));
        writeJoints({ prep, stride: 0, phase: gaitPhase, dir: dirSm, wobble: 0, dip: 0, speedK: 1 });
        if (q < 1) prepRaf = requestAnimationFrame(step);
      };
      prepRaf = requestAnimationFrame(step);
    };

    const sampleLivePose = (): Pose => {
      const svg = rigRef.current?.svg;
      if (!svg) return fixedPose;
      const r = svg.getBoundingClientRect();
      if (r.width < 4) return fixedPose;
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, scale: clamp(r.width / BASE_W, 0.28, 1.1) };
    };

    // Short compositor glide used for sub-pixel arrival corrections
    const glideTo = (from: Pose, to: Pose, ms: number, done: () => void) => {
      const anim = carrier.animate(
        [{ transform: toTransform(from.x, from.y, from.scale) }, { transform: toTransform(to.x, to.y, to.scale) }],
        { duration: ms, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" }
      );
      walkAnim = anim;
      anim.onfinish = () => {
        if (destroyed || walkAnim !== anim) return;
        place(to.x, to.y, to.scale);
        anim.onfinish = null;
        anim.cancel();
        walkAnim = null;
        done();
      };
    };

    const walk = (o: WalkOptions) => {
      cancelAnims();
      const rig = rigRef.current;
      walkingActiveRef.current = true;
      phase = "walking";
      rig?.setFloatingPaused(true);
      setMode("fixed");
      place(o.from.x, o.from.y, o.from.scale);
      carrier.style.opacity = "1";

      const dist = Math.hypot(o.to.x - o.from.x, o.to.y - o.from.y);
      const glideMs = o.glideMs ?? clamp(560 + dist * 0.62, 640, 1250);
      const turnMs = Math.round(120 * (1 - prep));
      const settleMs = o.settleMs;
      const total = turnMs + glideMs + settleMs;
      const prep0 = prep;
      const effScale = (o.from.scale + o.to.scale) / 2;
      const peakSpeed = (dist / (glideMs / 1000)) * (Math.PI / 2);
      const speedK = clamp(peakSpeed / 700, 0.55, 1.25);
      const stepLen = 190 * effScale * (1 + 1.2 * clamp(peakSpeed / 800, 0, 1));
      const dir = o.dir;

      const frames: Keyframe[] = [{ transform: toTransform(o.from.x, o.from.y, o.from.scale), offset: 0 }];
      if (turnMs > 0) {
        frames.push({ transform: toTransform(o.from.x, o.from.y, o.from.scale), offset: turnMs / total, easing: GLIDE_EASING });
      } else {
        frames[0].easing = GLIDE_EASING;
      }
      if (settleMs > 0) {
        frames.push({ transform: toTransform(o.to.x, o.to.y, o.to.scale), offset: (turnMs + glideMs) / total });
      }
      frames.push({ transform: toTransform(o.to.x, o.to.y, o.to.scale), offset: 1 });

      const anim = carrier.animate(frames, { duration: total, fill: "both" });
      walkAnim = anim;
      fixedPose = o.to;

      if (o.fadeIn) {
        opacityAnim = carrier.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 320,
          easing: "ease-out",
          fill: "both",
        });
      } else if (o.fadeOut) {
        opacityAnim = carrier.animate([{ opacity: 1 }, { opacity: 0 }], {
          delay: turnMs + glideMs * 0.3,
          duration: glideMs * 0.7,
          easing: "ease-in",
          fill: "both",
        });
      }

      let lastClock = 0;
      let lastEase = 0;
      let lastSin = Math.sin(gaitPhase);
      let labelDone = false;

      const frame = () => {
        if (destroyed || walkAnim !== anim) return;
        const clock = Number(anim.currentTime ?? 0);
        const dt = clamp(clock - lastClock, 0, 48);
        lastClock = clock;

        const u = clamp((clock - turnMs) / glideMs, 0, 1);
        const ease = 0.5 - 0.5 * Math.cos(Math.PI * u);
        let prepNow = 1;
        let wobble = 0;
        let dip = 0;
        if (clock < turnMs) {
          prepNow = lerp(prep0, 1, easeOutQuad(clock / turnMs));
        } else if (clock > turnMs + glideMs && settleMs > 0) {
          const q = clamp((clock - turnMs - glideMs) / settleMs, 0, 1);
          prepNow = 1 - easeInOutQuad(q);
          wobble = Math.sin(q * Math.PI * 2.1) * (1 - q) * dir;
          dip = Math.sin(q * Math.PI) * 2.6;
          if (!labelDone) {
            labelDone = true;
            rig?.setMouthLabel(o.label);
          }
        }
        prep = prepNow;

        const target = clock >= turnMs && clock <= turnMs + glideMs ? Math.sin(Math.PI * u) : 0;
        stride += (target - stride) * (1 - Math.exp(-dt / 55));
        dirSm += (dir - dirSm) * (1 - Math.exp(-dt / 70));
        gaitPhase += (((ease - lastEase) * dist) / stepLen) * Math.PI;
        lastEase = ease;

        const s = Math.sin(gaitPhase);
        if (stride > 0.3 && !o.fadeOut) {
          if (lastSin <= 0 && s > 0) footPulse(true);
          else if (lastSin >= 0 && s < 0) footPulse(false);
        }
        lastSin = s;

        writeJoints({ prep: prepNow, stride, phase: gaitPhase, dir: dirSm, wobble, dip, speedK });
        driverRaf = requestAnimationFrame(frame);
      };
      driverRaf = requestAnimationFrame(frame);

      anim.onfinish = () => {
        if (destroyed || walkAnim !== anim) return;
        cancelAnimationFrame(driverRaf);
        place(o.to.x, o.to.y, o.to.scale);
        carrier.style.opacity = o.fadeOut ? "0" : "1";
        anim.onfinish = null;
        anim.cancel();
        walkAnim = null;
        if (opacityAnim) {
          opacityAnim.cancel();
          opacityAnim = null;
        }
        neutralJoints();
        rig?.setMouthLabel(o.label);
        o.arrive();
      };
    };

    // Convert the arrived (viewport-fixed) robot into a document-space resident so the browser scrolls it natively
    const parkInDocument = (key: string) => {
      const measured = measureDock(key);
      if (!measured) {
        hide();
        return;
      }
      dock = measured;
      const want: Pose = { x: measured.docX - window.scrollX, y: measured.docY - window.scrollY, scale: measured.scale };
      const finish = () => {
        setMode("doc");
        place(measured.docX, measured.docY, measured.scale);
        carrier.style.opacity = "1";
        phase = "idle";
        departSource = null;
        walkingActiveRef.current = false;
        rigRef.current?.setFloatingPaused(false);
      };
      const off = Math.hypot(want.x - fixedPose.x, want.y - fixedPose.y);
      if (off > 6) glideTo(fixedPose, want, 180, finish);
      else finish();
    };

    const remeasureParked = () => {
      if (destroyed || mode !== "doc" || phase !== "idle") return;
      const measured = measureDock(getRouteDockKey(currentPath));
      if (!measured) return;
      dock = measured;
      place(measured.docX, measured.docY, measured.scale);
    };

    const scheduleRemeasure = () => {
      window.clearTimeout(remeasureTimer);
      remeasureTimer = window.setTimeout(remeasureParked, 90);
    };

    // Hand the robot over to the walker the moment the user clicks, before the next route commits
    const revertDeparture = () => {
      if (phase !== "departing") return;
      cancelAnimationFrame(prepRaf);
      if (departSource === "home") {
        hide();
        return;
      }
      const measured = measureDock(getRouteDockKey(currentPath));
      neutralJoints();
      if (measured) {
        dock = measured;
        setMode("doc");
        place(measured.docX, measured.docY, measured.scale);
        phase = "idle";
        departSource = null;
        walkingActiveRef.current = false;
        rigRef.current?.setFloatingPaused(false);
      } else {
        hide();
      }
    };

    const onDocumentClick = (e: MouseEvent) => {
      if (destroyed || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (phase !== "idle") return;
      const anchor = (e.target as Element | null)?.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const href = anchor.getAttribute("href") || "";
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      let url: URL;
      try {
        url = new URL(anchor.href, window.location.origin);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin || url.pathname === currentPath) return;

      if (currentPath === "/") {
        const home = measureHomeRobot();
        if (!home) return;
        neutralJoints();
        rigRef.current?.setMouthLabel(getMouthLabel("/"));
        fixedPose = home;
        departSource = "home";
        setMode("fixed");
        place(home.x, home.y, home.scale);
        carrier.style.opacity = "1";
        html.setAttribute(HANDOFF_ATTR, "departing");
      } else if (mode === "doc" && dock) {
        const live: Pose = { x: dock.docX - window.scrollX, y: dock.docY - window.scrollY, scale: dock.scale };
        if (!isInViewport(live)) return;
        fixedPose = live;
        departSource = "parked";
        setMode("fixed");
        place(live.x, live.y, live.scale);
      } else {
        return;
      }

      phase = "departing";
      walkingActiveRef.current = true;
      rigRef.current?.setFloatingPaused(true);
      rampPrep(1, 140);
      window.clearTimeout(revertTimer);
      revertTimer = window.setTimeout(revertDeparture, REVERT_AFTER_MS);
    };

    const onRoute = (path: string) => {
      const prev = prevRoute;
      prevRoute = path;
      currentPath = path;
      window.clearTimeout(revertTimer);
      cancelAnimationFrame(startRaf);
      html.removeAttribute(HANDOFF_ATTR);

      const reduced = isReducedMotion();
      const key = getRouteDockKey(path);
      const label = getMouthLabel(path);

      let origin: Pose | null = null;
      if (phase === "walking") {
        origin = sampleLivePose();
        cancelAnims();
      } else if (phase === "departing") {
        origin = fixedPose;
        cancelAnimationFrame(prepRaf);
      } else if (mode === "doc") {
        // Programmatic navigation without a click: never leave a stale parked robot on the new page
        hide();
      }

      if (path === "/") {
        if (origin && prev !== null && !reduced && isInViewport(origin)) {
          walk({
            from: origin,
            to: { x: Math.max(70, origin.x - 240), y: origin.y + 14, scale: origin.scale * 0.9 },
            dir: -1,
            fadeOut: true,
            glideMs: 540,
            settleMs: 0,
            label,
            arrive: hide,
          });
        } else {
          hide();
        }
        return;
      }

      const begin = (attempt: number) => {
        if (destroyed) return;
        const measured = measureDock(key);
        if (!measured) {
          if (attempt < 14) startRaf = requestAnimationFrame(() => begin(attempt + 1));
          else hide();
          return;
        }
        dock = measured;
        rigRef.current?.setMouthLabel(label);

        if (reduced) {
          cancelAnims();
          neutralJoints();
          setMode("doc");
          place(measured.docX, measured.docY, measured.scale);
          carrier.style.opacity = "1";
          phase = "idle";
          walkingActiveRef.current = false;
          rigRef.current?.setFloatingPaused(true);
          return;
        }

        const to: Pose = { x: measured.docX - window.scrollX, y: measured.docY - window.scrollY, scale: measured.scale };
        const navDir: 1 | -1 = getRouteIndex(path) >= (prev ? getRouteIndex(prev) : 0) ? 1 : -1;

        let from: Pose;
        let dir: 1 | -1;
        let fadeIn = false;
        if (origin && isInViewport(origin)) {
          from = origin;
          dir = Math.abs(to.x - from.x) < 28 ? navDir : to.x >= from.x ? 1 : -1;
        } else {
          const vw = window.innerWidth || 1280;
          const stepIn = prev === null ? 220 : 260;
          let sx = clamp(to.x - navDir * stepIn, 90, vw - 90);
          if (Math.abs(sx - to.x) < 120) sx = clamp(to.x + navDir * stepIn, 90, vw - 90);
          from = { x: sx, y: to.y + 12, scale: to.scale * 0.95 };
          dir = to.x >= sx ? 1 : -1;
          fadeIn = true;
          prep = 0;
        }

        walk({
          from,
          to,
          dir,
          fadeIn,
          settleMs: 260,
          label,
          arrive: () => parkInDocument(key),
        });
      };
      startRaf = requestAnimationFrame(() => begin(0));
    };

    document.addEventListener("click", onDocumentClick, true);
    window.addEventListener("resize", scheduleRemeasure, { passive: true });
    window.addEventListener("portfolio:dom-updated", scheduleRemeasure);
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(scheduleRemeasure);
      ro.observe(document.body);
    }

    setMode("hidden");
    engineRef.current = { onRoute };

    return () => {
      destroyed = true;
      cancelAnims();
      cancelAnimationFrame(startRaf);
      window.clearTimeout(remeasureTimer);
      window.clearTimeout(revertTimer);
      document.removeEventListener("click", onDocumentClick, true);
      window.removeEventListener("resize", scheduleRemeasure);
      window.removeEventListener("portfolio:dom-updated", scheduleRemeasure);
      ro?.disconnect();
      html.removeAttribute(HANDOFF_ATTR);
      walkingActiveRef.current = false;
      engineRef.current = null;
    };
  }, [isDesktop]);

  useIsoLayoutEffect(() => {
    if (!isDesktop) return;
    engineRef.current?.onRoute(pathname);
  }, [isDesktop, pathname]);

  if (!isDesktop) return null;

  return (
    <div id="route-robot-stage" ref={stageRef} aria-hidden="true" className="route-robot-stage" data-robot-mode="hidden">
      <div
        ref={carrierRef}
        className="route-robot-carrier"
        style={{ width: `${BASE_W}px`, height: `${BASE_H}px` }}
      >
        <RobotScene
          isMobileLayout={false}
          companionMode={true}
          idPrefix="cmp"
          mouthLabel={getMouthLabel(pathname)}
          walkingActiveRef={walkingActiveRef}
          rigRef={rigRef}
        />
      </div>
    </div>
  );
}
