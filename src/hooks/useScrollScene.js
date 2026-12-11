import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

export function useScrollScene({
  sectionRef,
  runnerRef,
  carouselRef,
  watermarkRef,
  cardCount = 4,
  stickyTop = 64,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const stRef = useRef(null);
  const scrollTweenRef = useRef(null);
  const activeIdxRef = useRef(0);
  const hasScrolledRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion || cardCount < 2) return undefined;

    const ctx = gsap.context(() => {
      const syncFromTrigger = (self, isRefresh = false) => {
        const p = clamp(self.progress, 0, 1);
        const velocity = isRefresh ? 0 : self.getVelocity();

        runnerRef.current?.setProgress(p, velocity);
        carouselRef.current?.setPosition(p * (cardCount - 1));

        if (watermarkRef?.current) {
          watermarkRef.current.style.transform = `translate3d(0, ${(-p * 32).toFixed(2)}px, 0)`;
        }

        if (!hasScrolledRef.current && p > 0.015) {
          hasScrolledRef.current = true;
          setHasScrolled(true);
        }

        const nextIdx = clamp(Math.round(p * (cardCount - 1)), 0, cardCount - 1);
        if (nextIdx !== activeIdxRef.current) {
          activeIdxRef.current = nextIdx;
          setActiveIndex(nextIdx);
        }
      };

      const st = ScrollTrigger.create({
        trigger: section,
        start: () => `top ${stickyTop}px`,
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true,
        snap: {
          snapTo: 1 / (cardCount - 1),
          duration: { min: 0.22, max: 0.42 },
          delay: 0.28,
          ease: 'power3.out',
        },
        onUpdate: (self) => syncFromTrigger(self, false),
        onRefresh: (self) => syncFromTrigger(self, true),
      });

      stRef.current = st;
    }, sectionRef);

    const handleRefresh = () => {
      ScrollTrigger.refresh();
    };

    window.addEventListener('load', handleRefresh);
    let cancelled = false;
    document.fonts?.ready?.then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      scrollTweenRef.current?.kill();
      stRef.current = null;
      window.removeEventListener('load', handleRefresh);
      ctx.revert();
    };
  }, [sectionRef, runnerRef, carouselRef, watermarkRef, cardCount, stickyTop, reducedMotion]);

  const scrollToIndex = useCallback(
    (index) => {
      const targetIdx = clamp(index, 0, Math.max(0, cardCount - 1));
      if (reducedMotion || !stRef.current) {
        activeIdxRef.current = targetIdx;
        setActiveIndex(targetIdx);
        const fraction = cardCount > 1 ? targetIdx / (cardCount - 1) : 0;
        runnerRef.current?.setProgress(fraction, 0);
        carouselRef.current?.snapTo(targetIdx);
        return;
      }

      const st = stRef.current;
      const fraction = cardCount > 1 ? targetIdx / (cardCount - 1) : 0;
      const targetY = st.start + fraction * (st.end - st.start);
      scrollTweenRef.current?.kill();
      const proxy = { y: window.scrollY };
      scrollTweenRef.current = gsap.to(proxy, {
        y: targetY,
        duration: 0.55,
        ease: 'power3.out',
        onUpdate: () => window.scrollTo(0, proxy.y),
      });
    },
    [cardCount, reducedMotion, runnerRef, carouselRef]
  );

  return {
    activeIndex,
    hasScrolled,
    reducedMotion,
    scrollToIndex,
  };
}
