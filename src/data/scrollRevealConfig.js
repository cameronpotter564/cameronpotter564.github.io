export const defaultProps = {
  easing: "cubic-bezier(0.5, 0, 0, 1)",
  distance: "30px",
  duration: 1000,
  desktop: true,
  mobile: true,
};

export const targetElements = [
  {
    element: ".hero-title",
    animation: { delay: 300, origin: window.innerWidth > 768 ? "left" : "bottom" },
  },
  {
    element: ".hero-cta",
    animation: { delay: 600, origin: window.innerWidth > 768 ? "left" : "bottom" },
  },
  {
    element: ".timeline-item",
    animation: { delay: 100, origin: "bottom", distance: "20px" },
  },
  {
    element: ".project-card",
    animation: { delay: 100, origin: "bottom", distance: "20px", interval: 120 },
  },
];
