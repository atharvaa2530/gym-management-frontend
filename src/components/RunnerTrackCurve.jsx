import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from 'react';
import gsap from 'gsap';

const TRACK_PATH = 'M 28 92 C 108 42, 188 94, 260 66 C 332 36, 412 84, 492 48';
export const STAGE_TS = [0, 1 / 3, 2 / 3, 1];

const FALLBACK_STATIONS = [
  { x: 28, y: 92 },
  { x: 184, y: 74 },
  { x: 336, y: 55 },
  { x: 492, y: 48 },
];

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

const RunnerTrackCurve = forwardRef(function RunnerTrackCurve(
  { activeIndex = 0, onSelectStage },
  ref
) {
  const pathRef = useRef(null);
  const trailRef = useRef(null);
  const trailGlowRef = useRef(null);
  const runnerGroupRef = useRef(null);
  const bounceGroupRef = useRef(null);
  const torsoGroupRef = useRef(null);
  const streaksRef = useRef(null);
  const streak1Ref = useRef(null);
  const streak2Ref = useRef(null);
  const streak3Ref = useRef(null);

  const backArmRef = useRef(null);
  const backElbowRef = useRef(null);
  const backLegRef = useRef(null);
  const backKneeRef = useRef(null);
  const frontLegRef = useRef(null);
  const frontKneeRef = useRef(null);
  const frontArmRef = useRef(null);
  const frontElbowRef = useRef(null);

  const stationGroupRefs = useRef([]);
  const stationRingRefs = useRef([]);
  const stationDotRefs = useRef([]);
  const stationLabelRefs = useRef([]);

  const lenRef = useRef(520);
  const lutRef = useRef(null);
  const targetProgressRef = useRef(0);
  const progressRef = useRef(0);
  const phaseRef = useRef(0.55);
  const dirRef = useRef(1);
  const runBlendRef = useRef(0);
  const lastMoveTimeRef = useRef(0);
  const lastNodeRef = useRef(-1);
  const lastPassedMaskRef = useRef(-1);
  const activeIdxRef = useRef(activeIndex);

  activeIdxRef.current = activeIndex;

  const applyLimbPose = useCallback((blend) => {
    const phase = phaseRef.current;
    const sinP = Math.sin(phase);
    const cosP = Math.cos(phase);

    // Blend between calm ready idle pose (blend=0) and full stride (blend=1)
    const frontThighDeg = -4 * (1 - blend) + -sinP * 38 * blend;
    const frontKneeDeg = 8 * (1 - blend) + (32 + cosP * 28) * blend;
    const backThighDeg = 5 * (1 - blend) + sinP * 38 * blend;
    const backKneeDeg = 6 * (1 - blend) + (32 - cosP * 28) * blend;

    const frontArmDeg = 6 * (1 - blend) + sinP * 34 * blend;
    const frontElbowDeg = -28 * (1 - blend) + (-76 + sinP * 10) * blend;
    const backArmDeg = -8 * (1 - blend) + -sinP * 34 * blend;
    const backElbowDeg = -22 * (1 - blend) + (-76 - sinP * 10) * blend;

    const bounceY = -Math.abs(sinP) * 1.9 * blend;
    const leanDeg = 2 * (1 - blend) + (10 + Math.abs(sinP) * 3) * blend;

    bounceGroupRef.current?.setAttribute('transform', `translate(0, ${bounceY.toFixed(2)})`);
    torsoGroupRef.current?.setAttribute(
      'transform',
      `translate(-1.5, -14.5) rotate(${leanDeg.toFixed(2)})`
    );

    backArmRef.current?.setAttribute(
      'transform',
      `translate(0.5, -24.5) rotate(${backArmDeg.toFixed(2)})`
    );
    backElbowRef.current?.setAttribute(
      'transform',
      `translate(0, 5.6) rotate(${backElbowDeg.toFixed(2)})`
    );
    backLegRef.current?.setAttribute(
      'transform',
      `translate(-1.5, -14.5) rotate(${backThighDeg.toFixed(2)})`
    );
    backKneeRef.current?.setAttribute(
      'transform',
      `translate(0.2, 7.6) rotate(${backKneeDeg.toFixed(2)})`
    );

    frontLegRef.current?.setAttribute(
      'transform',
      `translate(-1.2, -14.5) rotate(${frontThighDeg.toFixed(2)})`
    );
    frontKneeRef.current?.setAttribute(
      'transform',
      `translate(0.2, 7.6) rotate(${frontKneeDeg.toFixed(2)})`
    );
    frontArmRef.current?.setAttribute(
      'transform',
      `translate(1.4, -24.5) rotate(${frontArmDeg.toFixed(2)})`
    );
    frontElbowRef.current?.setAttribute(
      'transform',
      `translate(0, 5.6) rotate(${frontElbowDeg.toFixed(2)})`
    );

    if (streaksRef.current) {
      streaksRef.current.setAttribute('opacity', (blend * 0.85).toFixed(2));
      const lenBoost = blend * 6;
      streak1Ref.current?.setAttribute('x2', (-16 - lenBoost).toFixed(1));
      streak2Ref.current?.setAttribute('x2', (-20 - lenBoost * 1.2).toFixed(1));
      streak3Ref.current?.setAttribute('x2', (-14 - lenBoost * 0.8).toFixed(1));
    }
  }, []);

  const samplePathPoint = useCallback((p) => {
    const lut = lutRef.current;
    if (!lut || lut.length < 2) {
      return { x: 28 + p * 464, y: 92 - p * 44, angle: 0 };
    }
    const maxIdx = lut.length - 1;
    const fIdx = clamp(p, 0, 1) * maxIdx;
    const i0 = Math.floor(fIdx);
    const i1 = Math.min(maxIdx, i0 + 1);
    const t = fIdx - i0;
    const a = lut[i0];
    const b = lut[i1];
    return {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      angle: a.angle + (b.angle - a.angle) * t,
    };
  }, []);

  const applyTrackVisuals = useCallback(
    (rawProgress) => {
      const p = clamp(rawProgress, 0, 1);
      const len = lenRef.current;
      const offsetStr = `${(len * (1 - p)).toFixed(2)}`;

      if (trailRef.current) {
        trailRef.current.style.strokeDashoffset = offsetStr;
      }
      if (trailGlowRef.current) {
        trailGlowRef.current.style.strokeDashoffset = offsetStr;
      }

      const pt = samplePathPoint(p);
      runnerGroupRef.current?.setAttribute(
        'transform',
        `translate(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)}) rotate(${pt.angle.toFixed(2)}) scale(${dirRef.current}, 1)`
      );

      const currentNode = clamp(Math.round(p * (STAGE_TS.length - 1)), 0, STAGE_TS.length - 1);
      let passedMask = 0;
      for (let i = 0; i < STAGE_TS.length; i++) {
        if (p >= STAGE_TS[i] - 0.015) passedMask |= 1 << i;
      }

      if (currentNode !== lastNodeRef.current || passedMask !== lastPassedMaskRef.current) {
        lastNodeRef.current = currentNode;
        lastPassedMaskRef.current = passedMask;

        for (let i = 0; i < STAGE_TS.length; i++) {
          const isPassed = (passedMask & (1 << i)) !== 0;
          const isCurrent = i === currentNode;

          const dot = stationDotRefs.current[i];
          if (dot) {
            dot.setAttribute('r', isCurrent ? '5.8' : '4.5');
            dot.setAttribute('fill', isPassed ? '#D4FF3F' : '#141612');
            dot.setAttribute(
              'stroke',
              isPassed ? '#0E0F0D' : 'rgba(244, 241, 232, 0.58)'
            );
          }

          const ring = stationRingRefs.current[i];
          if (ring) {
            ring.setAttribute('opacity', isCurrent ? '1' : '0');
          }

          const label = stationLabelRefs.current[i];
          if (label) {
            label.setAttribute(
              'fill',
              isCurrent
                ? '#D4FF3F'
                : isPassed
                  ? 'rgba(212, 255, 63, 0.72)'
                  : 'rgba(244, 241, 232, 0.58)'
            );
            label.setAttribute('font-weight', isCurrent ? '700' : '400');
          }
        }
      }
    },
    [samplePathPoint]
  );

  useLayoutEffect(() => {
    const pathEl = pathRef.current;
    if (!pathEl || typeof pathEl.getTotalLength !== 'function') return;

    const len = pathEl.getTotalLength();
    if (!len) return;
    lenRef.current = len;

    const samples = 200;
    const lut = new Array(samples + 1);
    for (let i = 0; i <= samples; i++) {
      const dist = (i / samples) * len;
      const pt = pathEl.getPointAtLength(dist);
      const ahead = pathEl.getPointAtLength(Math.min(len, dist + 3));
      const behind = pathEl.getPointAtLength(Math.max(0, dist - 3));
      const rawAngle =
        (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;
      lut[i] = {
        x: pt.x,
        y: pt.y,
        angle: clamp(rawAngle * 0.4, -18, 18),
      };
    }
    lutRef.current = lut;

    if (trailRef.current) {
      trailRef.current.style.strokeDasharray = `${len}`;
    }
    if (trailGlowRef.current) {
      trailGlowRef.current.style.strokeDasharray = `${len}`;
    }

    STAGE_TS.forEach((t, idx) => {
      const pt = pathEl.getPointAtLength(t * len);
      stationGroupRefs.current[idx]?.setAttribute(
        'transform',
        `translate(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)})`
      );
    });

    lastNodeRef.current = -1;
    applyTrackVisuals(progressRef.current);
    applyLimbPose(runBlendRef.current);
  }, [applyLimbPose, applyTrackVisuals]);

  useEffect(() => {
    const tick = (_time, deltaMs) => {
      const dt = Math.min(0.05, Math.max(0.001, (deltaMs || 16.67) / 1000));
      const curP = progressRef.current;
      const targetP = targetProgressRef.current;
      const diffP = targetP - curP;

      let posDirty = false;
      if (Math.abs(diffP) > 0.00015) {
        const alpha = 1 - Math.exp(-18 * dt);
        const step = diffP * alpha;
        const nextP = curP + step;
        progressRef.current = nextP;
        phaseRef.current += Math.abs(step) * 46;
        lastMoveTimeRef.current = performance.now();
        runBlendRef.current = Math.min(1, runBlendRef.current + (1 - runBlendRef.current) * Math.min(1, dt * 16));
        posDirty = true;
      } else if (curP !== targetP) {
        progressRef.current = targetP;
        posDirty = true;
      }

      const elapsedSinceMove = performance.now() - lastMoveTimeRef.current;
      const targetBlend = elapsedSinceMove < 130 ? 1 : 0;
      const curBlend = runBlendRef.current;
      const blendAlpha = 1 - Math.exp((targetBlend === 1 ? -14 : -9) * dt);
      const nextBlend = curBlend + (targetBlend - curBlend) * blendAlpha;
      const settledBlend = nextBlend < 0.01 && targetBlend === 0 ? 0 : nextBlend;
      const blendChanged = Math.abs(settledBlend - curBlend) > 0.002;

      if (blendChanged) {
        runBlendRef.current = settledBlend;
      }

      if (posDirty) {
        applyTrackVisuals(progressRef.current);
      }
      if (posDirty || blendChanged) {
        applyLimbPose(runBlendRef.current);
      }
    };

    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [applyLimbPose, applyTrackVisuals]);

  useImperativeHandle(
    ref,
    () => ({
      setProgress(nextProgress, velocity = 0) {
        const clamped = clamp(nextProgress, 0, 1);
        const delta = clamped - targetProgressRef.current;

        if (Math.abs(delta) > 0.00015 || Math.abs(velocity) > 12) {
          if (Math.abs(delta) > 0.0001) {
            dirRef.current = delta >= 0 ? 1 : -1;
          } else if (Math.abs(velocity) > 12) {
            dirRef.current = velocity >= 0 ? 1 : -1;
          }
          lastMoveTimeRef.current = performance.now();
        }

        targetProgressRef.current = clamped;
      },
    }),
    []
  );

  // Sync dot highlights when controlled externally in reduced-motion mode
  useEffect(() => {
    for (let i = 0; i < STAGE_TS.length; i++) {
      const isPassed = i <= activeIndex;
      const isCurrent = i === activeIndex;
      const dot = stationDotRefs.current[i];
      if (dot && runBlendRef.current === 0 && progressRef.current === 0 && activeIndex > 0) {
        dot.setAttribute('r', isCurrent ? '5.8' : '4.5');
        dot.setAttribute('fill', isPassed ? '#D4FF3F' : '#141612');
        dot.setAttribute(
          'stroke',
          isPassed ? '#0E0F0D' : 'rgba(244, 241, 232, 0.58)'
        );
        stationRingRefs.current[i]?.setAttribute('opacity', isCurrent ? '1' : '0');
        stationLabelRefs.current[i]?.setAttribute(
          'fill',
          isCurrent ? '#D4FF3F' : isPassed ? 'rgba(212, 255, 63, 0.72)' : 'rgba(244, 241, 232, 0.58)'
        );
      }
    }
  }, [activeIndex]);

  return (
    <div className="mb-3 w-full max-w-[540px] sm:mb-4">
      <svg
        viewBox="0 0 520 124"
        className="block h-[clamp(5.5rem,14vh,8.25rem)] w-full overflow-visible"
        fill="none"
        aria-label="Interactive training path with 4 gym facility checkpoints"
      >
        <defs>
          <radialGradient id="runnerFootGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(212, 255, 63, 0.55)" />
            <stop offset="100%" stopColor="rgba(212, 255, 63, 0)" />
          </radialGradient>
        </defs>

        {/* Base dim track */}
        <path
          ref={pathRef}
          d={TRACK_PATH}
          stroke="rgba(244, 241, 232, 0.22)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* Soft GPU halo behind progress trail (zero SVG blur filter overhead) */}
        <path
          ref={trailGlowRef}
          d={TRACK_PATH}
          stroke="rgba(212, 255, 63, 0.28)"
          strokeWidth="7.5"
          strokeLinecap="round"
        />

        {/* Crisp illuminated neon progress trail */}
        <path
          ref={trailRef}
          d={TRACK_PATH}
          stroke="#D4FF3F"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* 4 Milestone Points on the Line (0, 1/3, 2/3, 1) */}
        {FALLBACK_STATIONS.map((pt, idx) => (
          <g
            key={idx}
            ref={(el) => (stationGroupRefs.current[idx] = el)}
            transform={`translate(${pt.x}, ${pt.y})`}
            onClick={() => onSelectStage?.(idx)}
            className="cursor-pointer focus:outline-none"
            role="button"
            tabIndex={0}
            aria-label={`Jump to gym checkpoint ${idx + 1}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectStage?.(idx);
              }
            }}
          >
            <circle r="17" fill="transparent" />

            <circle
              ref={(el) => (stationRingRefs.current[idx] = el)}
              r="11.5"
              fill="rgba(212, 255, 63, 0.2)"
              stroke="rgba(212, 255, 63, 0.75)"
              strokeWidth="1.2"
              opacity={idx === 0 ? '1' : '0'}
            />

            <circle
              ref={(el) => (stationDotRefs.current[idx] = el)}
              r={idx === 0 ? 5.8 : 4.5}
              fill={idx === 0 ? '#D4FF3F' : '#141612'}
              stroke={idx === 0 ? '#0E0F0D' : 'rgba(244, 241, 232, 0.58)'}
              strokeWidth="1.7"
            />

            <text
              ref={(el) => (stationLabelRefs.current[idx] = el)}
              y="19"
              textAnchor="middle"
              fill={idx === 0 ? '#D4FF3F' : 'rgba(244, 241, 232, 0.58)'}
              fontSize="9.5"
              fontFamily="Space Mono, monospace"
              fontWeight={idx === 0 ? '700' : '400'}
              letterSpacing="0.08em"
            >
              0{idx + 1}
            </text>
          </g>
        ))}

        {/* Articulated Athlete Runner */}
        <g
          ref={runnerGroupRef}
          transform="translate(28, 92) rotate(0) scale(1, 1)"
          className="pointer-events-none"
        >
          <ellipse cx="0" cy="0.5" rx="11" ry="3.2" fill="url(#runnerFootGlow)" />

          {/* Velocity-reactive speed streaks */}
          <g ref={streaksRef} opacity="0">
            <line
              ref={streak1Ref}
              x1="-12"
              y1="-25"
              x2="-16"
              y2="-25"
              stroke="#D4FF3F"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <line
              ref={streak2Ref}
              x1="-14"
              y1="-19"
              x2="-20"
              y2="-19"
              stroke="rgba(244, 241, 232, 0.55)"
              strokeWidth="1"
              strokeLinecap="round"
            />
            <line
              ref={streak3Ref}
              x1="-11"
              y1="-13"
              x2="-14"
              y2="-13"
              stroke="rgba(212, 255, 63, 0.45)"
              strokeWidth="1"
              strokeLinecap="round"
            />
          </g>

          <g ref={bounceGroupRef} transform="translate(0, 0)">
            {/* Back arm */}
            <g ref={backArmRef} transform="translate(0.5, -24.5) rotate(-8)">
              <path
                d="M 0 0 L 0 5.6"
                stroke="#9C988C"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <g ref={backElbowRef} transform="translate(0, 5.6) rotate(-22)">
                <path
                  d="M 0 0 L 0 5.2"
                  stroke="#9C988C"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
                <circle cx="0" cy="5.5" r="1.3" fill="#9C988C" />
              </g>
            </g>

            {/* Back leg */}
            <g ref={backLegRef} transform="translate(-1.5, -14.5) rotate(5)">
              <path
                d="M 0 0 L 0.2 7.6"
                stroke="#9C988C"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <g ref={backKneeRef} transform="translate(0.2, 7.6) rotate(6)">
                <path
                  d="M 0 0 L -0.2 7.2"
                  stroke="#9C988C"
                  strokeWidth="2.7"
                  strokeLinecap="round"
                />
                <path d="M -1.4 7.1 L 3.4 7.5 L 3.1 8.9 L -1.8 8.7 Z" fill="#9CB82E" />
              </g>
            </g>

            {/* Sculpted athletic torso + shorts + head */}
            <g ref={torsoGroupRef} transform="translate(-1.5, -14.5) rotate(2)">
              <path
                d="M -2.5 0.5 L 2.8 0.5 L 2.2 -3.4 L -2.3 -3.4 Z"
                fill="#22261E"
                stroke="#D4FF3F"
                strokeWidth="0.6"
              />
              <path
                d="M -2.2 -3.2 L -3.1 -10.8 C -3.2 -12.3, -1.8 -13.2, 0.2 -13.2 C 2.3 -13.2, 3.4 -12.1, 3.2 -10.4 L 2 -3.2 Z"
                fill="#F4F1E8"
              />
              <path
                d="M 0.5 -12.6 L 1.4 -4.2"
                stroke="#D4FF3F"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <line
                x1="0.4"
                y1="-13.2"
                x2="0.8"
                y2="-15.3"
                stroke="#F4F1E8"
                strokeWidth="2.3"
                strokeLinecap="round"
              />
              <circle cx="1.2" cy="-18.3" r="3.2" fill="#F4F1E8" />
              <path
                d="M -2 -18.9 C -1.8 -21.2, 1.4 -21.8, 3.6 -20.2 C 2.2 -20.2, 0.4 -19.8, -1.6 -18.5 Z"
                fill="#1D201A"
              />
              <path
                d="M -1.8 -18.7 L 4.1 -18.4"
                stroke="#D4FF3F"
                strokeWidth="1.35"
                strokeLinecap="round"
              />
            </g>

            {/* Front leg */}
            <g ref={frontLegRef} transform="translate(-1.2, -14.5) rotate(-4)">
              <path
                d="M 0 0 L 0.2 7.6"
                stroke="#F4F1E8"
                strokeWidth="3.6"
                strokeLinecap="round"
              />
              <g ref={frontKneeRef} transform="translate(0.2, 7.6) rotate(8)">
                <path
                  d="M 0 0 L -0.2 7.2"
                  stroke="#F4F1E8"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <path d="M -1.4 7.0 L 3.8 7.5 L 3.4 9.0 L -1.8 8.7 Z" fill="#D4FF3F" />
                <line
                  x1="-1.6"
                  y1="8.9"
                  x2="3.4"
                  y2="9.1"
                  stroke="#0E0F0D"
                  strokeWidth="0.8"
                />
              </g>
            </g>

            {/* Front arm */}
            <g ref={frontArmRef} transform="translate(1.4, -24.5) rotate(6)">
              <path
                d="M 0 0 L 0 5.6"
                stroke="#F4F1E8"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <g ref={frontElbowRef} transform="translate(0, 5.6) rotate(-28)">
                <path
                  d="M 0 0 L 0 5.2"
                  stroke="#F4F1E8"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <line
                  x1="0"
                  y1="3.8"
                  x2="0"
                  y2="4.9"
                  stroke="#D4FF3F"
                  strokeWidth="2.4"
                />
                <circle cx="0" cy="5.6" r="1.4" fill="#F4F1E8" />
              </g>
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
});

export default RunnerTrackCurve;
