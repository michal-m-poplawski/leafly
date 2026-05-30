import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

// Cropped from the supplied red watering-can logo (badge removed, shadow kept).
const VB = { x: 218, y: 92, w: 240, h: 226 };

type Props = {
  /** Rendered height in px. Width scales to keep aspect ratio. */
  height?: number;
};

export function WateringCan({ height = 180 }: Props) {
  const width = (height * VB.w) / VB.h;
  return (
    <Svg
      width={width}
      height={height}
      viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}>
      {/* ground shadow */}
      <Ellipse cx={352} cy={298} rx={100} ry={16} fill="#34A853" opacity={0.12} />

      {/* spout */}
      <Path d="M318 176 L266 120" stroke="#E23B3B" strokeWidth={22} strokeLinecap="round" fill="none" />
      <Path d="M266 120 L246 112" stroke="#E23B3B" strokeWidth={26} strokeLinecap="round" fill="none" />

      {/* sprinkler rose */}
      <G rotation={-40} origin="240, 110">
        <Ellipse cx={240} cy={110} rx={14} ry={16} fill="#F2655F" />
        <Ellipse cx={240} cy={110} rx={14} ry={16} fill="none" stroke="#C72F2F" strokeWidth={3.5} />
      </G>
      <Circle cx={234} cy={104} r={2.3} fill="#FFFFFF" opacity={0.85} />
      <Circle cx={243} cy={107} r={1.8} fill="#FFFFFF" opacity={0.85} />
      <Circle cx={238} cy={113} r={1.8} fill="#FFFFFF" opacity={0.85} />
      <Circle cx={245} cy={116} r={1.5} fill="#FFFFFF" opacity={0.85} />

      {/* handle */}
      <Path d="M356 150 Q356 112 396 112 Q436 112 436 150" stroke="#E23B3B" strokeWidth={16} strokeLinecap="round" fill="none" />
      <Path d="M356 150 Q356 124 380 116" stroke="#F58880" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.6} />

      {/* body */}
      <Path d="M324 158 Q320 148 330 146 L432 146 Q444 148 442 160 L428 278 Q425 296 405 296 H351 Q331 296 328 278 Z" fill="#E23B3B" />
      <Path d="M324 158 Q320 148 330 146 L382 146 L378 296 H351 Q331 296 328 278 Z" fill="#F2554F" opacity={0.32} />
      <Rect x={318} y={144} width={130} height={22} rx={11} fill="#F2655F" />
      <Rect x={318} y={144} width={130} height={11} rx={11} fill="#F58880" />

      {/* face */}
      <Circle cx={368} cy={212} r={8} fill="#1F1414" />
      <Circle cx={406} cy={212} r={8} fill="#1F1414" />
      <Circle cx={370} cy={209} r={2.6} fill="#FFFFFF" />
      <Circle cx={408} cy={209} r={2.6} fill="#FFFFFF" />
      <Path d="M369 232 Q387 246 405 232" stroke="#1F1414" strokeWidth={5.5} strokeLinecap="round" fill="none" />
      <Circle cx={355} cy={228} r={6.5} fill="#FF8FA3" opacity={0.5} />
      <Circle cx={419} cy={228} r={6.5} fill="#FF8FA3" opacity={0.5} />

      {/* water drops */}
      <Path d="M232 132 q-6 11 -6 17 a6 6 0 1 0 12 0 q0 -6 -6 -17 Z" fill="#5BC8F5" />
      <Path d="M250 138 q-5 9 -5 14 a5 5 0 1 0 10 0 q0 -5 -5 -14 Z" fill="#5BC8F5" />
      <Path d="M242 158 q-4 7 -4 11 a4 4 0 1 0 8 0 q0 -4 -4 -11 Z" fill="#5BC8F5" />
    </Svg>
  );
}
