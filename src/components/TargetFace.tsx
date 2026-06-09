import type { KeyboardEvent, MouseEvent } from "react";
import type { ArrowHit } from "../domain/types";

interface TargetFaceProps {
  hits: ArrowHit[];
  editable?: boolean;
  onAddHit?: (x: number, y: number) => void;
  onDeleteHit?: (id: string) => void;
}

const rings = [
  { radius: 50, fill: "#f4f1df" },
  { radius: 45, fill: "#f4f1df" },
  { radius: 40, fill: "#1e2632" },
  { radius: 35, fill: "#1e2632" },
  { radius: 30, fill: "#2769a6" },
  { radius: 25, fill: "#2769a6" },
  { radius: 20, fill: "#cc2936" },
  { radius: 15, fill: "#cc2936" },
  { radius: 10, fill: "#f6c945" },
  { radius: 5, fill: "#f6c945" }
];

function normalizeFromSvg(clientX: number, clientY: number, target: SVGSVGElement): { x: number; y: number } {
  if (typeof target.createSVGPoint === "function") {
    const point = target.createSVGPoint();
    point.x = clientX;
    point.y = clientY;

    const screenCtm = target.getScreenCTM?.();
    if (screenCtm) {
      const svgPoint = point.matrixTransform(screenCtm.inverse());

      return {
        x: Math.max(-1, Math.min(1, svgPoint.x / 50)),
        y: Math.max(-1, Math.min(1, svgPoint.y / 50))
      };
    }
  }

  const rect = target.getBoundingClientRect();

  if (rect.width === 0 || rect.height === 0) {
    return { x: 0, y: 0 };
  }

  const x = ((clientX - rect.left) / rect.width - 0.5) * 2;
  const y = ((clientY - rect.top) / rect.height - 0.5) * 2;

  return {
    x: Math.max(-1, Math.min(1, x)),
    y: Math.max(-1, Math.min(1, y))
  };
}

export function TargetFace({ hits, editable = false, onAddHit, onDeleteHit }: TargetFaceProps) {
  const interactiveHits = editable && typeof onDeleteHit === "function";

  function handleTargetClick(event: MouseEvent<SVGSVGElement>) {
    if (!editable || !onAddHit) {
      return;
    }

    const point = normalizeFromSvg(event.clientX, event.clientY, event.currentTarget);
    onAddHit(point.x, point.y);
  }

  return (
    <svg
      className="targetFace"
      viewBox="-50 -50 100 100"
      role="img"
      aria-label={editable ? "editable target face" : "target face"}
      onClick={handleTargetClick}
    >
      {rings.map((ring, index) => (
        <circle
          key={index}
          cx="0"
          cy="0"
          r={ring.radius}
          fill={ring.fill}
          stroke="#17201b"
          strokeWidth="0.35"
        />
      ))}
      <line x1="-50" y1="0" x2="50" y2="0" stroke="#17201b" strokeWidth="0.25" opacity="0.35" />
      <line x1="0" y1="-50" x2="0" y2="50" stroke="#17201b" strokeWidth="0.25" opacity="0.35" />
      {hits.map((hit) => (
        <g
          key={hit.id}
          transform={`translate(${hit.xNormalized * 50} ${hit.yNormalized * 50})`}
          {...(interactiveHits
            ? {
                role: "button" as const,
                tabIndex: 0,
                "aria-label": `arrow ${hit.arrowNumber} score ${hit.score}`,
                onClick: (event: MouseEvent<SVGGElement>) => {
                  event.stopPropagation();
                  onDeleteHit?.(hit.id);
                },
                onKeyDown: (event: KeyboardEvent<SVGGElement>) => {
                  if (
                    event.key === "Enter" ||
                    event.key === " " ||
                    event.key === "Delete" ||
                    event.key === "Backspace"
                  ) {
                    event.preventDefault();
                    event.stopPropagation();
                    onDeleteHit?.(hit.id);
                  }
                },
                className: "svgHitButton"
              }
            : {
                className: "svgHit"
              })}
        >
          <circle r="3.2" fill="#ffffff" stroke="#17201b" strokeWidth="0.75" />
          <text y="1.5" textAnchor="middle" fontSize="4" fontWeight="700" fill="#17201b">
            {hit.arrowNumber}
          </text>
        </g>
      ))}
    </svg>
  );
}
