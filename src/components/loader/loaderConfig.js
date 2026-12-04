
/* ==================================================================
   إعدادات شاشة التحميل (كل التوقيتات بالـ ms)
================================================================== */

export const SHOW_ON_PAGE_LOAD = false;

export const TIMINGS = {
  overlayIn: 250,
  ghostDelay: 150,
  ghostDur: 500,
  fillDelay: 500,
  fillDur: 1100,
  covered: 1700,
  outStart: 1900,
  outDur: 600,
};

export const TOTAL = TIMINGS.outStart + TIMINGS.outDur;
