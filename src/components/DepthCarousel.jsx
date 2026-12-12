import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import './DepthCarousel.css';

const DEFAULT_ITEMS = [
  { image: '/images/gym-05.jpg', alt: 'Forge House Barbell Pit' },
  { image: '/images/gym-12.avif', alt: 'Forge House Combat Turf' },
  { image: '/images/gym-07.jpg', alt: 'Forge House AirRunner Deck' },
  { image: '/images/gym-13.jpeg', alt: 'Forge House Rig and Recovery' },
];

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const normalizeItem = (it) => (typeof it === 'string' ? { image: it, alt: '' } : it);

const DepthCarousel = forwardRef(function DepthCarousel(
  {
    items = DEFAULT_ITEMS,
    renderItem,
    cardWidth = 760,
    cardHeight = 590,
    radius = 32,
    tint = '#05060a',
    depth = 180,
    spread = 50,
    tilt = 14,
    tiltDirection = 'right',
    perspective = 1400,
    visibleCards = 3,
    falloff = 0.22,
    blur = 4,
    duration = 600,
    ease = 'power3.out',
    autoplay = false,
    autoplayDelay = 3200,
    loop = true,
    scrollDriven = false,
    captureWheel = true,
    showControls = true,
    showIndicators = true,
    onChange,
    onRequestIndex,
    className = '',
  },
  ref
) {
  const data = useMemo(
    () => (Array.isArray(items) ? items : []).map(normalizeItem),
    [items]
  );
  const count = data.length;
  const effectiveLoop = scrollDriven ? false : loop;
  const effectiveAutoplay = scrollDriven ? false : autoplay;

  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const overlayRefs = useRef([]);
  const lastFiltersRef = useRef([]);

  const posRef = useRef(0);
  const targetPosRef = useRef(0);
  const focusRef = useRef(0);
  const tweenRef = useRef(null);
  const scaleRef = useRef(1);
  const cfgRef = useRef({});
  const onChangeRef = useRef(onChange);
  const onRequestIndexRef = useRef(onRequestIndex);

  const dragRef = useRef(null);
  const wheelTimerRef = useRef(null);
  const autoTimerRef = useRef(null);
  const reducedRef = useRef(false);

  const [active, setActive] = useState(0);

  onChangeRef.current = onChange;
  onRequestIndexRef.current = onRequestIndex;
  cfgRef.current = {
    count,
    depth,
    spread,
    tilt,
    tiltDirection,
    visibleCards,
    falloff,
    blur,
    duration,
    ease,
    loop: effectiveLoop,
    scrollDriven,
    cardWidth,
    cardHeight,
    autoplayDelay,
  };

  const layout = useCallback((pos) => {
    const cfg = cfgRef.current;
    const n = cfg.count;
    if (!n) return;
    const dir = cfg.tiltDirection === 'left' ? -1 : 1;
    const sc = scaleRef.current;

    for (let i = 0; i < n; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;

      let d = i - pos;
      if (cfg.loop && n > 1) {
        d = ((d % n) + n) % n;
        if (d > n / 2) d -= n;
      }

      const back = Math.max(0, d);
      const az = Math.abs(d);
      const shown = az <= cfg.visibleCards + 0.5;

      const tz = -cfg.depth * d;
      const tx = dir * cfg.spread * d;
      const ry = dir * cfg.tilt * clamp(d, 0, 1);

      const opacity = !shown ? 0 : d < 0 ? Math.max(0, 1 + d) : 1;

      const brightness = Math.max(0.22, 1 - back * cfg.falloff);
      const rawBlur =
        cfg.blur > 0 && back > 0.08
          ? Math.min(cfg.blur, (back / Math.max(1, cfg.visibleCards)) * cfg.blur)
          : 0;
      const blurPx = Math.round(rawBlur * 2) / 2;
      const brightQ = Math.round(brightness * 25) / 25;
      const zi = Math.round(2000 - d * 20);

      el.style.transform = `translate3d(-50%, -50%, 0) scale(${sc.toFixed(4)}) translateX(${tx.toFixed(2)}px) translateZ(${tz.toFixed(2)}px) rotateY(${ry.toFixed(3)}deg)`;
      el.style.opacity = opacity.toFixed(3);
      el.style.zIndex = String(zi);
      el.style.pointerEvents = shown && opacity > 0.05 ? 'auto' : 'none';

      const nextFilter =
        cfg.blur <= 0 || back <= 0.05
          ? ''
          : blurPx > 0
            ? `brightness(${brightQ}) blur(${blurPx}px)`
            : `brightness(${brightQ})`;
      if (lastFiltersRef.current[i] !== nextFilter) {
        lastFiltersRef.current[i] = nextFilter;
        el.style.filter = nextFilter;
      }

      const ov = overlayRefs.current[i];
      if (ov) ov.style.opacity = clamp(back * cfg.falloff * 1.25, 0, 0.86).toFixed(3);
    }
  }, []);

  const notify = useCallback(
    (idx) => {
      setActive(idx);
      onChangeRef.current?.(idx, data[idx]);
    },
    [data]
  );

  const tweenTo = useCallback(
    (target, animate) => {
      tweenRef.current?.kill();
      const cfg = cfgRef.current;
      const proxy = { p: posRef.current };
      const dur = animate && !reducedRef.current ? cfg.duration / 1000 : 0;
      tweenRef.current = gsap.to(proxy, {
        p: target,
        duration: dur,
        ease: cfg.ease,
        onUpdate: () => {
          posRef.current = proxy.p;
          layout(proxy.p);
        },
        onComplete: () => {
          const n = cfg.count;
          if (n > 0) {
            posRef.current = cfg.loop
              ? ((posRef.current % n) + n) % n
              : clamp(posRef.current, 0, n - 1);
          }
          layout(posRef.current);
        },
      });
    },
    [layout]
  );

  const setFocus = useCallback(
    (rawIndex, animate = true) => {
      const cfg = cfgRef.current;
      const n = cfg.count;
      if (!n) return;
      const idx = cfg.loop ? ((rawIndex % n) + n) % n : clamp(rawIndex, 0, n - 1);
      let delta = idx - posRef.current;
      if (cfg.loop && n > 1) {
        delta = ((delta % n) + n) % n;
        if (delta > n / 2) delta -= n;
      }
      tweenTo(posRef.current + delta, animate);
      if (idx !== focusRef.current) {
        focusRef.current = idx;
        notify(idx);
      }
    },
    [tweenTo, notify]
  );

  useEffect(() => {
    if (!scrollDriven) return undefined;
    const tick = (_time, deltaMs) => {
      const dt = Math.min(0.05, Math.max(0.001, (deltaMs || 16.67) / 1000));
      const diff = targetPosRef.current - posRef.current;
      if (Math.abs(diff) > 0.0005) {
        const alpha = 1 - Math.exp(-16 * dt);
        posRef.current += diff * alpha;
        layout(posRef.current);
      } else if (posRef.current !== targetPosRef.current) {
        posRef.current = targetPosRef.current;
        layout(posRef.current);
      }
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [scrollDriven, layout]);

  useImperativeHandle(
    ref,
    () => ({
      setPosition(floatPos) {
        const n = cfgRef.current.count;
        if (!n) return;
        const clamped = clamp(floatPos, 0, Math.max(0, n - 1));
        tweenRef.current?.kill();
        targetPosRef.current = clamped;
        if (reducedRef.current) {
          posRef.current = clamped;
          layout(clamped);
        }

        const rounded = clamp(Math.round(clamped), 0, n - 1);
        if (rounded !== focusRef.current) {
          focusRef.current = rounded;
          notify(rounded);
        }
      },
      snapTo(index) {
        setFocus(index, true);
      },
    }),
    [layout, notify, setFocus]
  );

  const requestTarget = useCallback(
    (rawIndex) => {
      const n = cfgRef.current.count;
      if (!n) return;
      const idx = cfgRef.current.loop
        ? ((rawIndex % n) + n) % n
        : clamp(rawIndex, 0, n - 1);
      if (cfgRef.current.scrollDriven && onRequestIndexRef.current) {
        onRequestIndexRef.current(idx);
        return;
      }
      setFocus(idx, true);
    },
    [setFocus]
  );

  const navigateBy = useCallback(
    (step) => requestTarget(focusRef.current + step),
    [requestTarget]
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ro = new ResizeObserver((entries) => {
      const { width: w, height: h } = entries[0].contentRect;
      const cfg = cfgRef.current;
      const neededW = cfg.cardWidth + Math.abs(cfg.spread) * 0.35;
      const scaleW = w / neededW;
      const scaleH = h > 0 ? h / (cfg.cardHeight + 6) : 1;
      scaleRef.current = clamp(Math.min(scaleW, scaleH), 0.45, 1.85);
      layout(posRef.current);
    });
    ro.observe(root);
    return () => ro.disconnect();
  }, [layout]);

  useEffect(() => {
    if (scrollDriven || !captureWheel) return undefined;
    const el = rootRef.current;
    if (!el) return;
    const onWheel = (e) => {
      const cfg = cfgRef.current;
      if (cfg.count < 2) return;
      e.preventDefault();
      tweenRef.current?.kill();
      const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const delta = e.deltaMode === 1 ? raw * 24 : raw;
      const step = clamp(delta / (cfg.cardWidth * 0.9), -0.6, 0.6);
      posRef.current += step;
      layout(posRef.current);
      if (wheelTimerRef.current) clearTimeout(wheelTimerRef.current);
      wheelTimerRef.current = setTimeout(
        () => setFocus(Math.round(posRef.current), true),
        130
      );
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
      if (wheelTimerRef.current) clearTimeout(wheelTimerRef.current);
    };
  }, [scrollDriven, captureWheel, layout, setFocus]);

  const onPointerDown = useCallback(
    (e) => {
      if (scrollDriven) return;
      const cfg = cfgRef.current;
      if (cfg.count < 2) return;
      tweenRef.current?.kill();
      dragRef.current = {
        x: e.clientX,
        startPos: posRef.current,
        lastX: e.clientX,
        lastT: performance.now(),
        v: 0,
        moved: false,
        id: e.pointerId,
      };
    },
    [scrollDriven]
  );

  const onPointerMove = useCallback(
    (e) => {
      if (scrollDriven) return;
      const drag = dragRef.current;
      if (!drag) return;
      const cfg = cfgRef.current;
      const stepPx = Math.max(cfg.cardWidth * 0.55 * scaleRef.current, 40);
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 4) {
        drag.moved = true;
        rootRef.current?.setPointerCapture(drag.id);
      }
      if (!drag.moved) return;
      const now = performance.now();
      const dt = Math.max(now - drag.lastT, 1);
      drag.v = (e.clientX - drag.lastX) / dt;
      drag.lastX = e.clientX;
      drag.lastT = now;
      posRef.current = drag.startPos - dx / stepPx;
      layout(posRef.current);
    },
    [scrollDriven, layout]
  );

  const onPointerEnd = useCallback(() => {
    if (scrollDriven) return;
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    if (!drag.moved) return;
    const cfg = cfgRef.current;
    const stepPx = Math.max(cfg.cardWidth * 0.55 * scaleRef.current, 40);
    const projected = posRef.current - (drag.v * 180) / stepPx;
    setFocus(Math.round(projected), true);
  }, [scrollDriven, setFocus]);

  const onKeyDown = useCallback(
    (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateBy(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateBy(1);
      }
    },
    [navigateBy]
  );

  const onCardClick = useCallback(
    (index) => {
      if (dragRef.current?.moved) return;
      if (index === focusRef.current) return;
      requestTarget(index);
    },
    [requestTarget]
  );

  useEffect(() => {
    reducedRef.current =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!effectiveAutoplay || reducedRef.current || count < 2) return;
    const root = rootRef.current;
    let hovered = false;
    let focused = false;
    const stop = () => {
      if (autoTimerRef.current) clearInterval(autoTimerRef.current);
      autoTimerRef.current = null;
    };
    const start = () => {
      stop();
      autoTimerRef.current = window.setInterval(
        () => {
          if (!hovered && !focused) navigateBy(1);
        },
        Math.max(cfgRef.current.autoplayDelay, 600)
      );
    };
    const onEnter = () => {
      hovered = true;
    };
    const onLeave = () => {
      hovered = false;
    };
    const onFocusIn = () => {
      focused = true;
    };
    const onFocusOut = () => {
      focused = false;
    };
    root?.addEventListener('mouseenter', onEnter);
    root?.addEventListener('mouseleave', onLeave);
    root?.addEventListener('focusin', onFocusIn);
    root?.addEventListener('focusout', onFocusOut);
    start();
    return () => {
      stop();
      root?.removeEventListener('mouseenter', onEnter);
      root?.removeEventListener('mouseleave', onLeave);
      root?.removeEventListener('focusin', onFocusIn);
      root?.removeEventListener('focusout', onFocusOut);
    };
  }, [effectiveAutoplay, autoplayDelay, count, navigateBy]);

  useEffect(() => {
    layout(posRef.current);
  }, [
    layout,
    depth,
    spread,
    tilt,
    tiltDirection,
    visibleCards,
    falloff,
    blur,
    cardWidth,
    cardHeight,
    radius,
    count,
  ]);

  useEffect(
    () => () => {
      tweenRef.current?.kill();
      if (wheelTimerRef.current) clearTimeout(wheelTimerRef.current);
      if (autoTimerRef.current) clearInterval(autoTimerRef.current);
    },
    []
  );

  return (
    <div
      ref={rootRef}
      className={`depth-carousel ${scrollDriven ? 'depth-carousel--scroll-driven' : ''} ${className}`.trim()}
      style={{ '--dc-perspective': `${perspective}px` }}
      role="group"
      aria-roledescription="carousel"
      aria-label="Forge House training zones"
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onKeyDown={onKeyDown}
    >
      <div className="depth-carousel__stage" ref={stageRef}>
        {data.map((item, i) => {
          const isActive = active === i;
          return (
            <div
              key={item.id || i}
              className={`depth-carousel__card${isActive ? ' is-active' : ''}`}
              ref={(el) => (cardRefs.current[i] = el)}
              style={{ width: cardWidth, height: cardHeight, borderRadius: radius }}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              aria-hidden={!isActive}
              onClick={() => onCardClick(i)}
            >
              {renderItem ? (
                renderItem(item, i, isActive)
              ) : (
                <img
                  className="depth-carousel__img"
                  src={item.image}
                  alt={item.alt || ''}
                  draggable={false}
                />
              )}
              <span
                className="depth-carousel__tint"
                ref={(el) => (overlayRefs.current[i] = el)}
                style={{ background: tint }}
              />
            </div>
          );
        })}
      </div>

      {showControls && count > 1 && (
        <>
          <button
            type="button"
            className="depth-carousel__arrow depth-carousel__arrow--prev"
            aria-label="Previous slide"
            onClick={() => navigateBy(-1)}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path
                d="M15 5l-7 7 7 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            type="button"
            className="depth-carousel__arrow depth-carousel__arrow--next"
            aria-label="Next slide"
            onClick={() => navigateBy(1)}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path
                d="M9 5l7 7-7 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </>
      )}

      {showIndicators && count > 1 && (
        <div className="depth-carousel__dots" role="tablist" aria-label="Slides">
          {data.map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={active === i}
              aria-label={`Go to slide ${i + 1}`}
              className={`depth-carousel__dot${active === i ? ' is-active' : ''}`}
              onClick={() => requestTarget(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
});

export default DepthCarousel;
