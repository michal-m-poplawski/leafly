import Svg, { Ellipse, Path, Rect } from 'react-native-svg';

// Cropped from the supplied trash-can logo (badge removed). Used as the delete icon.
const VB = { x: 256, y: 88, w: 168, h: 235 };

type Props = {
  /** Rendered height in px. Width scales to keep aspect ratio. */
  height?: number;
  /** Hide the soft ground shadow (useful when shown small as an icon). */
  shadow?: boolean;
};

export function TrashCan({ height = 200, shadow = true }: Props) {
  const width = (height * VB.w) / VB.h;
  return (
    <Svg
      width={width}
      height={height}
      viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}>
      {shadow && (
        <Ellipse cx={340} cy={300} rx={104} ry={15} fill="#34A853" opacity={0.12} />
      )}

      {/* lid knob */}
      <Rect x={318} y={96} width={44} height={14} rx={7} fill="#8A93A6" />

      {/* lid top */}
      <Rect x={268} y={112} width={144} height={30} rx={15} fill="#9AA3B5" />
      <Rect x={268} y={112} width={144} height={15} rx={15} fill="#B3BACA" />

      {/* body */}
      <Path d="M280 146 H400 L386 284 Q384 298 370 298 H310 Q296 298 294 284 Z" fill="#8A93A6" />
      <Path d="M280 146 H340 L330 298 H310 Q296 298 294 284 Z" fill="#A6AEC0" opacity={0.4} />

      {/* ridges */}
      <Path d="M312 170 L305 278" stroke="#717A8C" strokeWidth={7} strokeLinecap="round" />
      <Path d="M332 170 L330 278" stroke="#717A8C" strokeWidth={7} strokeLinecap="round" />
      <Path d="M352 170 L354 278" stroke="#717A8C" strokeWidth={7} strokeLinecap="round" />
      <Path d="M372 170 L379 278" stroke="#717A8C" strokeWidth={7} strokeLinecap="round" />

      {/* lid band */}
      <Rect x={264} y={138} width={152} height={16} rx={8} fill="#9AA3B5" />
      <Rect x={264} y={138} width={152} height={8} rx={8} fill="#B3BACA" />
    </Svg>
  );
}
