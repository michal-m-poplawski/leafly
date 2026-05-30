import Svg, { Ellipse, Path } from 'react-native-svg';

import { Leafly } from '@/constants/leafly';

type Props = {
  /** Rendered height in px. Width scales to keep aspect ratio. */
  height?: number;
  color?: string;
  /** Dim the drop (used for "spent" days in the indicator row). */
  faded?: boolean;
};

// viewBox 0 0 24 32
export function WaterDrop({ height = 24, color = Leafly.drop, faded = false }: Props) {
  const width = (height * 24) / 32;
  return (
    <Svg width={width} height={height} viewBox="0 0 24 32" opacity={faded ? 0.22 : 1}>
      <Path
        d="M12 2 C12 2 4 14 4 21 a8 8 0 1 0 16 0 C20 14 12 2 12 2 Z"
        fill={color}
      />
      <Ellipse cx={9} cy={21} rx={2.4} ry={3.2} fill="#FFFFFF" opacity={0.55} />
    </Svg>
  );
}
