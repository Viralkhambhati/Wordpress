import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ANIMATIONS } from './animations';

// runs only in preview and on the published site (PublicSite)
export default function useSiteAnimations(data, device) {
  useEffect(() => {
    if (!data?.page) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add({ reduce: '(prefers-reduced-motion: reduce)', all: 'all' }, ({ conditions }) => {
      document.querySelectorAll('.site [data-anim]').forEach((el) => {
        const preset = ANIMATIONS[el.dataset.anim];
        if (!preset?.from) return;
        gsap.from(el, {
          ...(conditions.reduce ? { opacity: 0 } : preset.from),
          duration: Number(el.dataset.animDuration) || 0.8,
          delay: Number(el.dataset.animDelay) || 0,
          ease: preset.ease || 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        });
      });
    });
    const refresh = () => ScrollTrigger.refresh();
    document.addEventListener('load', refresh, true); // images change the page height
    return () => {
      document.removeEventListener('load', refresh, true);
      media.revert();
    };
  }, [data?.page, device]);
}
