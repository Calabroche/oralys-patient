/** Pipeline to transform the SVG markup */
export type SvgMarkupTransform = {
  name: string;
  apply: (svg: SVGSVGElement) => void;
};

/** Pipeline to apply handlers to the SVG markup */
export type SvgHandler = {
  name: string;
  apply: (svg: SVGSVGElement) => (() => void) | void;
};
const DEBUG = false;

export const runMarkupTransforms = (
  svg: SVGSVGElement,
  transforms: SvgMarkupTransform[],
) => {
  for (const t of transforms) {
    if (DEBUG) console.time(`[markup] ${t.name}`);

    t.apply(svg);

    if (DEBUG) console.timeEnd(`[markup] ${t.name}`);
  }
};

export const attachHandlers = (
  svg: SVGSVGElement,
  handlers: SvgHandler[],
): (() => void) => {
  const cleanups: Array<() => void> = [];

  for (const handler of handlers) {
    if (DEBUG) console.time(`[mount] ${handler.name}`);

    const cleanup = handler.apply(svg);
    if (cleanup) {
      cleanups.push(cleanup);
    }

    if (DEBUG) console.timeEnd(`[mount] ${handler.name}`);
  }

  return () => {
    for (const c of cleanups.reverse()) {
      c();
    }
  };
};
