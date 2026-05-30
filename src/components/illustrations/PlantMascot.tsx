import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

// Cropped from the supplied "plantie" logo (badge removed, ground shadow kept).
const VB = { x: 264, y: 62, w: 156, h: 280 };

type Props = {
  /** Rendered height in px. Width scales to keep aspect ratio. */
  height?: number;
};

export function PlantMascot({ height = 200 }: Props) {
  const width = (height * VB.w) / VB.h;
  return (
    <Svg
      width={width}
      height={height}
      viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}>
      {/* ground shadow */}
      <Ellipse cx={340} cy={304} rx={96} ry={16} fill="#34A853" opacity={0.12} />

      {/* pot */}
      <Path d="M286 226 H394 L376 312 Q373 326 358 326 H322 Q307 326 304 312 Z" fill="#F4914E" />
      <Rect x={276} y={206} width={128} height={32} rx={16} fill="#FF9E5E" />
      <Rect x={276} y={206} width={128} height={16} rx={16} fill="#FFB47D" />

      {/* stem */}
      <Path d="M340 206 Q340 180 340 156" stroke="#2E8B47" strokeWidth={11} strokeLinecap="round" fill="none" />

      {/* leaves */}
      <Path d="M340 180 Q288 170 270 122 Q326 114 344 162 Z" fill="#43C26A" />
      <Path d="M340 180 Q288 170 270 122 Q326 114 344 162 Z" fill="#3DB35F" opacity={0.25} />
      <Path d="M340 180 Q392 160 414 116 Q356 108 336 158 Z" fill="#43C26A" />
      <Path d="M340 164 Q318 122 330 70 Q376 102 364 158 Z" fill="#4FD877" />
      <Path d="M340 164 Q318 122 330 70 Q376 102 364 158 Z" fill="#46C56A" opacity={0.2} />

      {/* face */}
      <Circle cx={324} cy={128} r={7.5} fill="#1F3D2A" />
      <Circle cx={358} cy={128} r={7.5} fill="#1F3D2A" />
      <Circle cx={326} cy={125} r={2.5} fill="#FFFFFF" />
      <Circle cx={360} cy={125} r={2.5} fill="#FFFFFF" />
      <Path d="M325 146 Q341 158 357 146" stroke="#1F3D2A" strokeWidth={5} strokeLinecap="round" fill="none" />
      <Circle cx={312} cy={143} r={6} fill="#FF8FA3" opacity={0.55} />
      <Circle cx={370} cy={143} r={6} fill="#FF8FA3" opacity={0.55} />
    </Svg>
  );
}
