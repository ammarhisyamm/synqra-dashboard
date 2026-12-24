import { useEffect } from 'react';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// Marks every [data-reveal] element with `data-in` the first time it scrolls into
// view. Stagger comes from the `--i` custom property set on each element.
export function useReveal(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const targets = [...root.querySelectorAll('[data-reveal]')];
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.setAttribute('data-in', ''));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.setAttribute('data-in', '');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [rootRef]);
}

// Scroll-linked values, written as CSS custom properties so the browser does
// the interpolation work:
//   [data-parallax="0.1"]  → --py: px offset relative to the viewport centre
//   [data-through]         → --t: 0..1 as the reading line moves through the element
//   [data-enter]           → --e: 0..1 as the element rises from the bottom edge to the middle of the viewport
//   root                   → --scroll: 0..1 for the whole page
export function useScrollMotion(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return undefined;
    const parallax = [...root.querySelectorAll('[data-parallax]')];
    const through = [...root.querySelectorAll('[data-through]')];
    const entering = [...root.querySelectorAll('[data-enter]')];
    let frame = 0;

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      parallax.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > vh + 200) return;
        const speed = Number(el.dataset.parallax) || 0.1;
        const offset = (rect.top + rect.height / 2 - vh / 2) * -speed;
        el.style.setProperty('--py', `${offset.toFixed(1)}px`);
      });
      through.forEach((el) => {
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--t', clamp((vh * 0.6 - rect.top) / Math.max(rect.height, 1), 0, 1).toFixed(3));
      });
      entering.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const value = clamp((vh - rect.top) / (vh * 0.55), 0, 1);
        el.style.setProperty('--e', value.toFixed(3));
      });
      const max = document.documentElement.scrollHeight - vh;
      root.style.setProperty('--scroll', max > 0 ? clamp(window.scrollY / max, 0, 1).toFixed(4) : '0');
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [rootRef]);
}

// Lights the grid cell under the pointer and lets it fade, leaving a short trail.
// `ref` is an empty layer; the listener sits on its parent.
export function useCellTrail(ref, size = 44) {
  useEffect(() => {
    const layer = ref.current;
    const host = layer?.parentElement;
    if (!host || prefersReducedMotion() || !window.matchMedia('(hover: hover)').matches) return undefined;
    let last = '';
    const onMove = (event) => {
      const rect = layer.getBoundingClientRect();
      const x = Math.floor((event.clientX - rect.left) / size);
      const y = Math.floor((event.clientY - rect.top) / size);
      if (`${x}:${y}` === last) return;
      last = `${x}:${y}`;
      const cell = document.createElement('i');
      cell.style.cssText = `left:${x * size}px;top:${y * size}px;width:${size}px;height:${size}px`;
      cell.addEventListener('animationend', () => cell.remove());
      layer.append(cell);
    };
    host.addEventListener('pointermove', onMove, { passive: true });
    return () => host.removeEventListener('pointermove', onMove);
  }, [ref, size]);
}

// A row of thin bars that rise towards the pointer. Draws only when it changes.
export function useBars(ref) {
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const still = prefersReducedMotion();
    const step = 7;
    let bars = [];
    let width = 0;
    let height = 0;
    let pointer = null;
    let frame = 0;

    const draw = () => {
      frame = 0;
      ctx.clearRect(0, 0, width, height);
      let moving = false;
      bars.forEach((bar, index) => {
        const x = index * step;
        const lift = pointer === null ? 0 : Math.exp(-(((x - pointer) / 110) ** 2));
        const target = Math.min(1, bar.base + lift * (0.45 + bar.base * 0.5));
        bar.now += still ? target - bar.now : (target - bar.now) * 0.14;
        if (Math.abs(target - bar.now) > 0.002) moving = true;
        const top = height - bar.now * height;
        ctx.fillStyle = `rgba(17, 27, 48, ${0.2 + lift * 0.6})`;
        // Dashes get shorter towards the tip.
        for (let y = height; y > top; y -= 9) ctx.fillRect(x, Math.max(top, y - 6), 2, Math.min(6, y - top));
      });
      if (moving) schedule();
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      bars = Array.from({ length: Math.ceil(width / step) }, (_, i) => {
        const wave = Math.sin(i * 0.11) * 0.5 + Math.sin(i * 0.037 + 2) * 0.5;
        const jitter = Math.abs(Math.sin(i * 127.1) * 43758.5) % 1;
        const base = 0.12 + (wave * 0.5 + 0.5) * 0.26 + jitter * 0.26;
        return { base, now: still ? base : 0 };
      });
      schedule();
    };
    const onMove = (event) => { pointer = event.clientX - canvas.getBoundingClientRect().left; schedule(); };
    const onLeave = () => { pointer = null; schedule(); };
    const host = canvas.parentElement;
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    if (!still) {
      host.addEventListener('pointermove', onMove, { passive: true });
      host.addEventListener('pointerleave', onLeave);
    }
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
    };
  }, [ref]);
}

export { prefersReducedMotion };
