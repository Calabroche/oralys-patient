import React from 'react';
export type OdontogramSvgProps = {
  svgMarkup: string | null;
  containerRef: React.RefObject<HTMLDivElement | null>;
  layerId?: OdontogramLayerId;
  customCSS?: string;
  className?: string;
};

const BASE_CSS = `
  .odontogram-svg svg {
    display: block;
    width: auto;
    height: auto;
    max-width: 100%;
    max-height: min(50vh, 24rem);
    margin-inline: auto;
  }

  .odontogram-svg [data-highlighted="true"] {
    cursor: pointer;
  }
`;

export type OdontogramLayerId =
  | 'patient'
  | 'quotation'
  | 'observation'
  | 'override'
  | 'prosthesisRequest';

const scopeOdontogramCss = (
  layerId: OdontogramLayerId,
  css: string,
): string => {
  if (!css.trim()) return css;

  return css.replace(
    /\.odontogram-svg/g,
    `.odontogram-svg[data-odontogram-layer="${layerId}"]`,
  );
};

export function getOdontogramLayerSvgSelector(
  layerId: OdontogramLayerId,
): string {
  return `.odontogram-svg[data-odontogram-layer="${layerId}"] svg`;
}

export const OdontogramSvg = React.memo(function OdontogramSvg({
  svgMarkup,
  containerRef,
  layerId,
  customCSS = '',
}: OdontogramSvgProps) {
  const css =
    layerId == null
      ? [BASE_CSS, customCSS].filter(Boolean).join('\n')
      : [
          scopeOdontogramCss(layerId, BASE_CSS),
          scopeOdontogramCss(layerId, customCSS),
        ]
          .filter(Boolean)
          .join('\n');

  return (
    <>
      <div
        ref={containerRef}
        className="odontogram-svg flex min-h-0 w-full justify-center"
        data-odontogram-layer={layerId}
        dangerouslySetInnerHTML={svgMarkup ? { __html: svgMarkup } : undefined}
      />
      {css ? <style>{css}</style> : null}
    </>
  );
});
