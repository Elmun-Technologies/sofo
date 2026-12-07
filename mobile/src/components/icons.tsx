/** Line icons (24-grid, 2px stroke) drawn with react-native-svg: no icon font to load. */
import Svg, { Circle, Path } from "react-native-svg";
import { color as palette } from "@/theme";

type P = { size?: number; color?: string; filled?: boolean };
const base = (size: number) => ({ width: size, height: size, viewBox: "0 0 24 24", fill: "none" as const });
const stroke = (c: string) => ({ stroke: c, strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const });

export const IconTonight = ({ size = 24, color = palette.text }: P) => (
  <Svg {...base(size)}>
    <Path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" {...stroke(color)} />
  </Svg>
);
export const IconBrowse = ({ size = 24, color = palette.text }: P) => (
  <Svg {...base(size)}>
    <Path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" {...stroke(color)} />
  </Svg>
);
export const IconSpark = ({ size = 24, color = palette.text }: P) => (
  <Svg {...base(size)}>
    <Path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" {...stroke(color)} />
    <Path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" {...stroke(color)} />
  </Svg>
);
export const IconBell = ({ size = 24, color = palette.text }: P) => (
  <Svg {...base(size)}>
    <Path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 21h4" {...stroke(color)} />
  </Svg>
);
export const IconMe = ({ size = 24, color = palette.text }: P) => (
  <Svg {...base(size)}>
    <Circle cx={12} cy={8} r={4} {...stroke(color)} />
    <Path d="M4 21a8 8 0 0 1 16 0" {...stroke(color)} />
  </Svg>
);
export const IconSearch = ({ size = 22, color = palette.text }: P) => (
  <Svg {...base(size)}>
    <Circle cx={11} cy={11} r={7} {...stroke(color)} />
    <Path d="M20 20l-4-4" {...stroke(color)} />
  </Svg>
);
export const IconBack = ({ size = 22, color = palette.text }: P) => (
  <Svg {...base(size)}>
    <Path d="M15 5l-7 7 7 7" {...stroke(color)} />
  </Svg>
);
export const IconShare = ({ size = 22, color = palette.text }: P) => (
  <Svg {...base(size)}>
    <Path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" {...stroke(color)} />
  </Svg>
);
export const IconSave = ({ size = 22, color = palette.text, filled = false }: P) => (
  <Svg {...base(size)}>
    <Path d="M6 3h12v18l-6-4-6 4z" {...stroke(color)} fill={filled ? color : "none"} />
  </Svg>
);
export const IconPlay = ({ size = 18, color = palette.text }: P) => (
  <Svg {...base(size)}>
    <Path d="M7 4l13 8-13 8z" fill={color} />
  </Svg>
);
export const IconOut = ({ size = 16, color = palette.onOrange }: P) => (
  <Svg {...base(size)}>
    <Path d="M7 17L17 7M8 7h9v9" {...stroke(color)} />
  </Svg>
);
export const IconCheck = ({ size = 18, color = palette.available }: P) => (
  <Svg {...base(size)}>
    <Path d="M5 12.5l4.5 4.5L19 7" {...stroke(color)} />
  </Svg>
);
export const IconClose = ({ size = 20, color = palette.text }: P) => (
  <Svg {...base(size)}>
    <Path d="M6 6l12 12M18 6L6 18" {...stroke(color)} />
  </Svg>
);
export const IconGlobe = ({ size = 20, color = palette.text }: P) => (
  <Svg {...base(size)}>
    <Circle cx={12} cy={12} r={9} {...stroke(color)} />
    <Path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" {...stroke(color)} />
  </Svg>
);
