export const ANIMATIONS = {
  none: { label: 'None' },
  fadeIn: { label: 'Fade in', from: { opacity: 0 } },
  fadeUp: { label: 'Fade up', from: { opacity: 0, y: 60 } },
  fadeDown: { label: 'Fade down', from: { opacity: 0, y: -60 } },
  slideLeft: { label: 'Slide from left', from: { opacity: 0, x: -80 } },
  slideRight: { label: 'Slide from right', from: { opacity: 0, x: 80 } },
  zoomIn: { label: 'Zoom in', from: { opacity: 0, scale: 0.8 } },
  flip: { label: 'Flip', from: { opacity: 0, rotationX: -80, transformPerspective: 800 } },
  bounce: { label: 'Bounce', from: { opacity: 0, y: 80 }, ease: 'bounce.out' },
};
