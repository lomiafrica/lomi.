import { EYE_LEFT, EYE_RIGHT, MARK_CENTER, MARK_VIEWBOX, SILHOUETTE_REST, type MarkSilhouette } from "./mark/shapes";

type Props = {
  shape: MarkSilhouette;
  size?: number;
  fill?: string;
  eye?: string;
};

/** A Nomad bot body at rest, with the pebble eye pair knocked out in the background color. */
export function Silhouette({ shape, size = 96, fill = "#FFF4E6", eye = "#1C7ED6" }: Props) {
  const rest = SILHOUETTE_REST[shape];
  const scale = `translate(${MARK_CENTER} ${MARK_CENTER}) scale(${rest.scale}) translate(${-MARK_CENTER} ${-MARK_CENTER})`;
  return (
    <svg width={size} height={size} viewBox={MARK_VIEWBOX} aria-hidden style={{ display: "block" }}>
      <g transform={scale}>
        <path d={rest.body} fill={fill} />
        <path d={EYE_LEFT} transform={rest.eyes[0]} fill={eye} />
        <path d={EYE_RIGHT} transform={rest.eyes[1]} fill={eye} />
      </g>
    </svg>
  );
}
