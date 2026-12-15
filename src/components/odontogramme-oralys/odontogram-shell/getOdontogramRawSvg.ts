import { ODONTOGRAM_SVG_URL } from './types';

let cached: Promise<string> | null = null;

export function getOdontogramRawSvg(): Promise<string> {
  cached ??= fetch(ODONTOGRAM_SVG_URL).then((r) => {
    if (!r.ok) throw new Error('Failed to load odontogram SVG');
    return r.text();
  });
  return cached;
}

export function parseOdontogramSvg(rawText: string): SVGSVGElement | null {
  const doc = new DOMParser().parseFromString(rawText, 'image/svg+xml');
  return doc.querySelector('svg');
}

export function serializeOdontogramSvg(svg: SVGSVGElement): string {
  return new XMLSerializer().serializeToString(svg);
}
