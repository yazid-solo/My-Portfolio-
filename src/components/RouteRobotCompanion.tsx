"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import RobotScene, { type RobotRigHandle } from "@/components/home/RobotScene";
import { isReducedMotion } from "@/lib/motionGuards";

const CARRIER_BASE_W = 300;
const CARRIER_BASE_H = 372;
const DESKTOP_QUERY = "(min-width: 901px)";

const ROUTE_ORDER: Record<string, number> = {
  "/": 0,
  "/about": 1,
  "/projects": 2,
  "/resume": 3,
  "/contact": 4,
};

interface PoseSnapshot {
  x: number;
  y: number;
  scale: number;
  visible: boolean;
  route: string;
}

interface DockMeasurement {
  docX: number;
  docY: number;
  vpX: number;
  vpY: number;
  scale: number;
  heroDocBottom: number;
  dockEl: HTMLElement;
}

function getRouteDockKey(pathname: string): string {
  if (pathname === "/") return "home";
  if (pathname.startsWith("/about")) return "about";
  if (pathname.startsWith("/projects")) return "projects";
  if (pathname.startsWith("/resume")) return "resume";
  if (pathname.startsWith("/contact")) return "contact";
  return "not-found";
}

function getMouthLabel(pathname: string): string {
  if (pathname === "/") return "<Yazid.dev />";
  if (pathname.startsWith("/about")) return "<About />";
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

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutQuad(t: number): number {
  return 1 - (1 - t) * (1 - t);
}

function easeOutCubic(t: number): number {
  const k = 1 - t;
  return 1 - k * k * k;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function measureSubpageDock(dockKey: string): DockMeasurement | null {
  const dockEl = document.querySelector<HTMLElement>(`[data-robot-dock="${dockKey}"]`);
  if (!dockEl) return null;
  const r = dockEl.getBoundingClientRect();
  if (r.width < 10 || r.height < 10) return null;
  const heroSec = dockEl.closest<HTMLElement>("section") || dockEl.parentElement;
  const heroRect = heroSec ? heroSec.getBoundingClientRect() : r;
  const scrollY = window.scrollY;
  const vpX = r.left + r.width / 2;
  const vpY = r.top + r.height / 2;
  const scale = clamp(r.width / CARRIER_BASE_W, 0.52, 1.4);
  return {
    docX: vpX,
    docY: vpY + scrollY,
    vpX,
    vpY,
    scale,
    heroDocBottom: heroRect.bottom + scrollY,
    dockEl,
  };
}

function measureHomeHeroRobot(): PoseSnapshot | null {
  const svg = document.querySelector<SVGSVGElement>("#hero #robot-svg");
  const scene = document.querySelector<HTMLElement>("#hero #robot-scene");
  const target = svg || scene;
  if (!target) return null;
  const r = target.getBoundingClientRect();
  if (r.width < 20 || r.height < 20) return null;
  const visible = r.bottom > 40 && r.top < window.innerHeight - 40;
  return {
    x: r.left + r.width / 2,
    y: r.top + r.height / 2,
    scale: clamp(r.width / CARRIER_BASE_W, 0.7, 1.85),
    visible,
    route: "/",
  };
}

export default function RouteRobotCompanion() {
  const pathname = usePathname() || "/";
  const [isDesktop, setIsDesktop] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const carrierRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<RobotRigHandle>(null);
  const walkingActiveRef = useRef<boolean>(false);

  const prevRouteRef = useRef<string | null>(null);
  const livePoseRef = useRef<PoseSnapshot>({
    x: 0,
    y: 0,
    scale: 0.82,
    visible: false,
    route: "/",
  });
  const departureRef = useRef<PoseSnapshot | null>(null);
  const parkedDockRef = useRef<DockMeasurement | null>(null);

  // Desktop-only activation (> 900px) — zero DOM / CPU overhead on mobile & tablet
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY);
    const sync = (e: MediaQueryList | MediaQueryListEvent) => setIsDesktop(e.matches);
    sync(mq);
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Capture exact Home Robot screen coordinates the instant the user clicks an internal route link
  useEffect(() => {
    if (!isDesktop) return;

    const onDocumentClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as Element | null;
      const anchor = target?.closest<HTMLAnchorElement>("a[href]");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;

      try {
        const url = new URL(anchor.href, window.location.origin);
        if (url.origin !== window.location.origin || url.pathname === pathname) return;
      } catch {
        return;
      }

      if (pathname === "/") {
        const snap = measureHomeHeroRobot();
        if (snap) {
          departureRef.current = snap;
        }
      } else if (livePoseRef.current.visible) {
        departureRef.current = { ...livePoseRef.current };
      }
    };

    document.addEventListener("click", onDocumentClick, true);
    return () => document.removeEventListener("click", onDocumentClick, true);
  }, [isDesktop, pathname]);

  // Main Cross-Route 4-Phase Locomotion & Scroll-Locked Docking Orchestrator
  useEffect(() => {
    if (!isDesktop) {
      document.documentElement.removeAttribute("data-home-robot-handoff");
      return;
    }

    const stage = stageRef.current;
    const carrier = carrierRef.current;
    if (!stage || !carrier) return;

    let cancelled = false;
    let walkRaf = 0;
    let pollRaf = 0;
    let scrollRaf = 0;
    let resizeTimer = 0;
    let stepPulseLTimer = 0;
    let stepPulseRTimer = 0;

    const prevRoute = prevRouteRef.current;
    const isInitialMount = prevRoute === null;
    prevRouteRef.current = pathname;

    const dockKey = getRouteDockKey(pathname);
    const mouthLabel = getMouthLabel(pathname);
    const reduced = isReducedMotion();

    rigRef.current?.setMouthLabel(mouthLabel);

    const applyCarrierTransform = (x: number, y: number, scale: number, opacity: number) => {
      carrier.style.transform = `translate3d(${(x - CARRIER_BASE_W / 2).toFixed(2)}px, ${(y - CARRIER_BASE_H / 2).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      carrier.style.opacity = opacity.toFixed(3);
      livePoseRef.current = {
        x,
        y,
        scale,
        visible: opacity > 0.05 && y > -260 && y < window.innerHeight + 260,
        route: pathname,
      };
    };

    const setStageVisible = (visible: boolean, zIndex = "35") => {
      stage.style.visibility = visible ? "visible" : "hidden";
      stage.style.zIndex = zIndex;
      if (!visible) {
        stage.style.clipPath = "";
        carrier.style.opacity = "0";
        livePoseRef.current.visible = false;
      }
    };

    const triggerStepPulse = (side: "left" | "right") => {
      const rig = rigRef.current;
      const el = side === "left" ? rig?.stepPulseL : rig?.stepPulseR;
      if (!el) return;
      if (side === "left") window.clearTimeout(stepPulseLTimer);
      else window.clearTimeout(stepPulseRTimer);

      el.style.transition = "none";
      el.style.opacity = "0.52";
      el.style.transform = "scale(0.72)";
      requestAnimationFrame(() => {
        if (cancelled) return;
        el.style.transition = "transform 0.28s ease-out, opacity 0.28s ease-out";
        el.style.transform = "scale(1.48)";
        el.style.opacity = "0";
      });
      const timer = window.setTimeout(() => {
        if (el) el.style.opacity = "0";
      }, 300);
      if (side === "left") stepPulseLTimer = timer;
      else stepPulseRTimer = timer;
    };

    // Passive scroll sync once parked on a subpage hero (ZERO getBoundingClientRect calls during scroll!)
    const syncParkedPosition = () => {
      scrollRaf = 0;
      if (cancelled || walkingActiveRef.current) return;
      const dock = parkedDockRef.current;
      if (!dock) return;

      const sy = window.scrollY;
      const vh = window.innerHeight || 900;
      const curY = dock.docY - sy;
      const heroBottomInVp = dock.heroDocBottom - sy;
      const bottomClip = Math.max(0, vh - heroBottomInVp);

      // Clip cleanly at the bottom edge of the page's hero section so robot never bleeds over cards/forms
      stage.style.clipPath = bottomClip > 0 ? `inset(0px 0px ${bottomClip.toFixed(1)}px 0px)` : "";

      const offScreen = curY < -CARRIER_BASE_H * 0.7 || heroBottomInVp <= 12;
      if (offScreen) {
        carrier.style.opacity = "0";
        stage.style.visibility = "hidden";
        rigRef.current?.setFloatingPaused(true);
        livePoseRef.current = {
          x: dock.docX,
          y: curY,
          scale: dock.scale,
          visible: false,
          route: pathname,
        };
      } else {
        stage.style.visibility = "visible";
        rigRef.current?.setFloatingPaused(false);
        applyCarrierTransform(dock.docX, curY, dock.scale, 1);
      }
    };

    const onParkedScroll = () => {
      if (cancelled || walkingActiveRef.current || !parkedDockRef.current || scrollRaf !== 0) return;
      scrollRaf = requestAnimationFrame(syncParkedPosition);
    };

    const remeasureParkedDock = () => {
      if (cancelled || pathname === "/" || walkingActiveRef.current) return;
      const updated = measureSubpageDock(dockKey);
      if (updated) {
        parkedDockRef.current = updated;
        syncParkedPosition();
      }
    };

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(remeasureParkedDock, 90);
    };

    // Execute 4-phase human-like walk from (startX, startY, startScale) to (endX, endY, endScale)
    const runHumanWalk = (opts: {
      startX: number;
      startY: number;
      startScale: number;
      endX: number;
      endY: number;
      endDocY?: number;
      endScale: number;
      walkDir: 1 | -1;
      fadeIn?: boolean;
      fadeOut?: boolean;
      shortExit?: boolean;
      onComplete: () => void;
    }) => {
      const rig = rigRef.current;
      const dist = Math.hypot(opts.endX - opts.startX, opts.endY - opts.startY);
      const turnInMs = opts.shortExit ? 50 : 110;
      const walkMs = opts.shortExit
        ? 440
        : clamp(680 + dist * 0.65, 820, 1220);
      const settleMs = opts.shortExit ? 0 : 250;
      const totalMs = turnInMs + walkMs + settleMs;

      walkingActiveRef.current = true;
      rig?.setFloatingPaused(true);
      stage.style.clipPath = "";
      setStageVisible(true, "35");

      let startTs = 0;
      let prevTs = 0;
      let prevX = opts.startX;
      let prevY = opts.startY;
      let walkPhase = 0;
      let prevSin = 0;

      const step = (now: number) => {
        if (cancelled) return;
        if (startTs === 0) {
          startTs = now;
          prevTs = now;
        }
        const dt = Math.min(now - prevTs, 40);
        prevTs = now;
        const elapsed = now - startTs;
        const dir = opts.walkDir;

        if (elapsed < turnInMs) {
          // PHASE 1: Anticipation, Look-Ahead & Gentle Forward Lean
          const p = easeOutQuad(clamp(elapsed / turnInMs, 0, 1));
          const op = opts.fadeIn ? lerp(0, 1, p) : 1;
          applyCarrierTransform(opts.startX, opts.startY, opts.startScale, op);

          if (rig) {
            if (rig.gaitRoot) {
              rig.gaitRoot.style.transform = `translate3d(0, ${(1.5 * p).toFixed(2)}px, 0) rotate(${(dir * 3.2 * p).toFixed(2)}deg)`;
            }
            if (rig.body) {
              rig.body.style.transform = `rotateY(${(dir * 7 * p).toFixed(2)}deg)`;
            }
            if (rig.head) {
              rig.head.style.transform = `rotateY(${(dir * 16 * p).toFixed(2)}deg) rotateX(${(-2.5 * p).toFixed(2)}deg)`;
            }
            if (rig.antenna) {
              rig.antenna.style.transform = `rotate(${(-dir * 5 * p).toFixed(2)}deg)`;
            }
            if (rig.legR) {
              rig.legR.style.transform = `rotate(${(-dir * 6 * p).toFixed(2)}deg)`;
            }
            if (rig.laptop) {
              rig.laptop.style.transform = `translate3d(0, ${(12 * p).toFixed(2)}px, 0) scale(${(1 - 0.26 * p).toFixed(3)})`;
              rig.laptop.style.opacity = (1 - p).toFixed(3);
            }
            if (rig.pupilL) rig.pupilL.setAttribute("cx", (182 + dir * 3.4 * p).toFixed(2));
            if (rig.hlL) rig.hlL.setAttribute("cx", (184 + dir * 3.4 * p).toFixed(2));
            if (rig.pupilR) rig.pupilR.setAttribute("cx", (238 + dir * 3.4 * p).toFixed(2));
            if (rig.hlR) rig.hlR.setAttribute("cx", (240 + dir * 3.4 * p).toFixed(2));
          }
        } else if (elapsed < turnInMs + walkMs) {
          // PHASE 2: Distance-Coupled Biomechanical Human Stride (Zero Foot Sliding)
          const u = clamp((elapsed - turnInMs) / walkMs, 0, 1);
          const s = easeInOutCubic(u);
          const vel = 6 * u * (1 - u); // 0 at start & end, 1.5 peak mid-walk
          const strideEnv = Math.min(1, vel * 1.18);

          const curX = lerp(opts.startX, opts.endX, s);
          const liveEndY = opts.endDocY !== undefined ? opts.endDocY - window.scrollY : opts.endY;
          const curY = lerp(opts.startY, liveEndY, s);
          const curScale = lerp(opts.startScale, opts.endScale, s);

          let op = 1;
          if (opts.fadeIn && u < 0.2) op = clamp(u / 0.2, 0.2, 1);
          if (opts.fadeOut && u > 0.35) op = clamp(1 - (u - 0.35) / 0.65, 0, 1);

          applyCarrierTransform(curX, curY, curScale, op);

          const stepDist = Math.hypot(curX - prevX, curY - prevY);
          prevX = curX;
          prevY = curY;

          walkPhase += Math.max(stepDist * 0.046, dt * 0.0082 * strideEnv);
          const sinP = Math.sin(walkPhase);
          const cosP = Math.cos(walkPhase);

          // Trigger soft floor-contact ring on heel strike
          if (!opts.fadeOut && strideEnv > 0.28) {
            if (prevSin <= 0 && sinP > 0) triggerStepPulse("left");
            else if (prevSin >= 0 && sinP < 0) triggerStepPulse("right");
          }
          prevSin = sinP;

          if (rig) {
            // Alternating hip swing + natural swing-foot ground clearance
            const legLRot = sinP * 23 * strideEnv;
            const legLLift = Math.max(0, cosP) * -10 * strideEnv;
            const legRRot = -sinP * 23 * strideEnv;
            const legRLift = Math.max(0, -cosP) * -10 * strideEnv;

            if (rig.legL) {
              rig.legL.style.transform = `translate3d(0, ${legLLift.toFixed(2)}px, 0) rotate(${legLRot.toFixed(2)}deg)`;
            }
            if (rig.legR) {
              rig.legR.style.transform = `translate3d(0, ${legRLift.toFixed(2)}px, 0) rotate(${legRRot.toFixed(2)}deg)`;
            }
            if (rig.footL) {
              rig.footL.style.transform = `rotate(${(-cosP * 9 * strideEnv).toFixed(2)}deg)`;
            }
            if (rig.footR) {
              rig.footR.style.transform = `rotate(${(cosP * 9 * strideEnv).toFixed(2)}deg)`;
            }

            // Contralateral arm swing (opposite phase to legs)
            if (rig.armL) {
              rig.armL.style.transform = `rotate(${(-sinP * 18 * strideEnv).toFixed(2)}deg)`;
            }
            if (rig.armR) {
              rig.armR.style.transform = `rotate(${(sinP * 18 * strideEnv).toFixed(2)}deg)`;
            }

            // Double-frequency vertical walk bob + velocity-proportional forward lean
            const bobY = -Math.abs(sinP) * 7.5 * strideEnv;
            const leanDeg = dir * (2.6 + 3.2 * strideEnv);
            if (rig.gaitRoot) {
              rig.gaitRoot.style.transform = `translate3d(0, ${bobY.toFixed(2)}px, 0) rotate(${leanDeg.toFixed(2)}deg)`;
            }
            if (rig.body) {
              rig.body.style.transform = `rotateY(${(dir * 7 + sinP * 4.5 * strideEnv).toFixed(2)}deg)`;
            }

            // Head look-ahead & trailing antenna secondary motion
            if (rig.head) {
              rig.head.style.transform = `rotateY(${(dir * (5 + 13 * strideEnv)).toFixed(2)}deg) rotateX(${(-2.5 * strideEnv).toFixed(2)}deg) translate3d(0, ${(bobY * 0.24).toFixed(2)}px, 0)`;
            }
            if (rig.antenna) {
              rig.antenna.style.transform = `rotate(${(-dir * 10 * strideEnv - sinP * 5.5 * strideEnv).toFixed(2)}deg)`;
            }

            // Keep laptop cleanly holstered while striding so legs & arms read clearly
            if (rig.laptop) {
              rig.laptop.style.transform = `translate3d(0, 12px, 0) scale(0.74)`;
              rig.laptop.style.opacity = "0";
            }

            // Dynamic contact shadow breathing with gait bob
            if (rig.shadow) {
              const sScale = 1 - Math.abs(sinP) * 0.13 * strideEnv;
              rig.shadow.style.transform = `scaleX(${sScale.toFixed(3)})`;
            }

            // Eyes look forward toward destination
            const eyeShift = dir * (2.2 + 1.4 * strideEnv);
            if (rig.pupilL) rig.pupilL.setAttribute("cx", (182 + eyeShift).toFixed(2));
            if (rig.hlL) rig.hlL.setAttribute("cx", (184 + eyeShift).toFixed(2));
            if (rig.pupilR) rig.pupilR.setAttribute("cx", (238 + eyeShift).toFixed(2));
            if (rig.hlR) rig.hlR.setAttribute("cx", (240 + eyeShift).toFixed(2));
          }
        } else if (elapsed < totalMs) {
          // PHASE 3: Foot-Plant Stop, Braking Inertia Settle & Turn Forward
          const q = clamp((elapsed - turnInMs - walkMs) / Math.max(1, settleMs), 0, 1);
          const e = easeOutCubic(q);
          const inv = 1 - e;
          const wobble = Math.sin(q * Math.PI * 2.1) * (1 - q) * dir;
          const kneeDip = Math.sin(q * Math.PI) * 2.6;

          const liveEndY = opts.endDocY !== undefined ? opts.endDocY - window.scrollY : opts.endY;
          applyCarrierTransform(opts.endX, liveEndY, opts.endScale, 1);

          if (rig) {
            if (rig.legL) rig.legL.style.transform = "";
            if (rig.legR) rig.legR.style.transform = "";
            if (rig.footL) rig.footL.style.transform = "";
            if (rig.footR) rig.footR.style.transform = "";
            if (rig.armL) rig.armL.style.transform = `rotate(${(-wobble * 3.5).toFixed(2)}deg)`;
            if (rig.armR) rig.armR.style.transform = `rotate(${(wobble * 3.5).toFixed(2)}deg)`;
            if (rig.gaitRoot) {
              rig.gaitRoot.style.transform = `translate3d(0, ${kneeDip.toFixed(2)}px, 0) rotate(${(dir * 2.6 * inv + wobble * 1.4).toFixed(2)}deg)`;
            }
            if (rig.body) {
              rig.body.style.transform = `rotateY(${(dir * 7 * inv).toFixed(2)}deg)`;
            }
            if (rig.head) {
              rig.head.style.transform = `rotateY(${(dir * 8 * inv + wobble * 3.5).toFixed(2)}deg)`;
            }
            if (rig.antenna) {
              rig.antenna.style.transform = `rotate(${(wobble * 10).toFixed(2)}deg)`;
            }
            if (rig.laptop) {
              rig.laptop.style.transform = `translate3d(0, ${(12 * inv).toFixed(2)}px, 0) scale(${(0.74 + 0.26 * e).toFixed(3)})`;
              rig.laptop.style.opacity = e.toFixed(3);
            }
            if (rig.shadow) rig.shadow.style.transform = "";
            const eyeShift = dir * 2.4 * inv;
            if (rig.pupilL) rig.pupilL.setAttribute("cx", (182 + eyeShift).toFixed(2));
            if (rig.hlL) rig.hlL.setAttribute("cx", (184 + eyeShift).toFixed(2));
            if (rig.pupilR) rig.pupilR.setAttribute("cx", (238 + eyeShift).toFixed(2));
            if (rig.hlR) rig.hlR.setAttribute("cx", (240 + eyeShift).toFixed(2));
          }
        } else {
          // PHASE 4: Complete & Hand Over to Idle Mode
          walkRaf = 0;
          walkingActiveRef.current = false;
          rig?.resetJoints();
          opts.onComplete();
          return;
        }

        walkRaf = requestAnimationFrame(step);
      };

      walkRaf = requestAnimationFrame(step);
    };

    // Route Change Resolution (Home vs Subpages)
    const resolveRouteTransition = (attempt = 0) => {
      if (cancelled) return;

      // Case A: Destination is Home ("/")
      if (pathname === "/") {
        parkedDockRef.current = null;

        if (isInitialMount || reduced) {
          document.documentElement.removeAttribute("data-home-robot-handoff");
          setStageVisible(false);
          return;
        }

        const prevPose = departureRef.current || livePoseRef.current;
        departureRef.current = null;

        // If Home's #hero is already in viewport (e.g. navigated to /#hero), walk directly into #hero center & hand off!
        const homeTarget = measureHomeHeroRobot();
        if (homeTarget && homeTarget.visible && prevPose.visible) {
          document.documentElement.setAttribute("data-home-robot-handoff", "walking");
          const dir: 1 | -1 = homeTarget.x >= prevPose.x ? 1 : -1;
          runHumanWalk({
            startX: prevPose.x,
            startY: prevPose.y,
            startScale: prevPose.scale,
            endX: homeTarget.x,
            endY: homeTarget.y,
            endScale: homeTarget.scale,
            walkDir: dir,
            onComplete: () => {
              document.documentElement.removeAttribute("data-home-robot-handoff");
              setStageVisible(false);
            },
          });
          return;
        }

        // Otherwise user landed on SplashIntro at scrollY=0: gracefully walk off-stage toward home left edge
        document.documentElement.removeAttribute("data-home-robot-handoff");
        if (prevPose.visible && prevRoute && prevRoute !== "/") {
          runHumanWalk({
            startX: prevPose.x,
            startY: prevPose.y,
            startScale: prevPose.scale,
            endX: Math.max(60, prevPose.x - 210),
            endY: prevPose.y + 18,
            endScale: prevPose.scale * 0.92,
            walkDir: -1,
            fadeOut: true,
            shortExit: true,
            onComplete: () => setStageVisible(false),
          });
        } else {
          setStageVisible(false);
        }
        return;
      }

      // Case B: Destination is a Subpage (/about, /projects, /resume, /contact, 404)
      document.documentElement.removeAttribute("data-home-robot-handoff");
      const dock = measureSubpageDock(dockKey);
      if (!dock) {
        if (attempt < 8) {
          pollRaf = requestAnimationFrame(() => resolveRouteTransition(attempt + 1));
        } else {
          setStageVisible(false);
        }
        return;
      }

      parkedDockRef.current = dock;

      if (reduced) {
        walkingActiveRef.current = false;
        rigRef.current?.resetJoints();
        rigRef.current?.setFloatingPaused(true);
        setStageVisible(true, "35");
        syncParkedPosition();
        return;
      }

      const vw = window.innerWidth || 1280;
      const prevIdx = prevRoute ? getRouteIndex(prevRoute) : 0;
      const nextIdx = getRouteIndex(pathname);
      const navDir: 1 | -1 = nextIdx >= prevIdx ? 1 : -1;

      const startSnap =
        departureRef.current && departureRef.current.route === prevRoute
          ? departureRef.current
          : livePoseRef.current;
      departureRef.current = null;

      let startX: number;
      let startY: number;
      let startScale: number;
      let walkDir: 1 | -1;
      let fadeIn = false;

      const hasVisibleOrigin =
        !isInitialMount &&
        startSnap.visible &&
        startSnap.x > 0 &&
        startSnap.y > -80 &&
        startSnap.y < window.innerHeight + 80;

      const rawDist = hasVisibleOrigin
        ? Math.hypot(dock.vpX - startSnap.x, dock.vpY - startSnap.y)
        : 0;

      if (hasVisibleOrigin && rawDist >= 150) {
        // Walk continuously straight from the exact previous screen position!
        startX = startSnap.x;
        startY = startSnap.y;
        startScale = startSnap.scale;
        walkDir = dock.vpX >= startX ? 1 : -1;
      } else {
        // Direct load, off-screen origin, or consecutive same-side docks: natural directional stride into dock
        const strideLen = isInitialMount ? 210 : 255;
        let candidateX = dock.vpX - navDir * strideLen;
        if (candidateX < 85 || candidateX > vw - 85) {
          candidateX = clamp(dock.vpX + navDir * strideLen, 85, vw - 85);
        }
        startX = candidateX;
        startY = dock.vpY + 10;
        startScale = dock.scale * 0.94;
        walkDir = dock.vpX >= startX ? 1 : -1;
        fadeIn = true;
      }

      runHumanWalk({
        startX,
        startY,
        startScale,
        endX: dock.vpX,
        endY: dock.vpY,
        endDocY: dock.docY,
        endScale: dock.scale,
        walkDir,
        fadeIn,
        onComplete: () => {
          // Re-read exact dock once on arrival in case fonts/layout shifted slightly during transition
          const settled = measureSubpageDock(dockKey);
          if (settled) parkedDockRef.current = settled;
          rigRef.current?.setFloatingPaused(false);
          syncParkedPosition();
        },
      });
    };

    // Start resolution on next animation frame so incoming template DOM is mounted
    pollRaf = requestAnimationFrame(() => resolveRouteTransition(0));

    window.addEventListener("scroll", onParkedScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("portfolio:dom-updated", remeasureParkedDock);

    return () => {
      cancelled = true;
      walkingActiveRef.current = false;
      cancelAnimationFrame(walkRaf);
      cancelAnimationFrame(pollRaf);
      cancelAnimationFrame(scrollRaf);
      window.clearTimeout(resizeTimer);
      window.clearTimeout(stepPulseLTimer);
      window.clearTimeout(stepPulseRTimer);
      document.documentElement.removeAttribute("data-home-robot-handoff");
      window.removeEventListener("scroll", onParkedScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("portfolio:dom-updated", remeasureParkedDock);
    };
  }, [isDesktop, pathname]);

  if (!isDesktop) return null;

  return (
    <div
      id="route-robot-stage"
      ref={stageRef}
      aria-hidden="true"
      className="route-robot-stage"
    >
      <div
        ref={carrierRef}
        className="route-robot-carrier"
        style={{
          width: `${CARRIER_BASE_W}px`,
          height: `${CARRIER_BASE_H}px`,
        }}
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
