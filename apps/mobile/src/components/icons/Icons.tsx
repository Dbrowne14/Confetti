import Svg, { Circle, Path, Rect } from "react-native-svg";
import type { MainDestination } from "@confetti/core/navigation";
import { colours } from "@/theme";

// The web app's icon set (components/layout/NavIcons.tsx), drawn with
// react-native-svg. Decorative: the control around an icon carries the label.

type IconProps = { size?: number; colour?: string };
type NavIconProps = IconProps & { isActive: boolean };

const stroke = (colour: string) => ({
  stroke: colour,
  strokeWidth: 1.3,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

const NavSvg = ({ size = 18, children }: { size?: number; children: React.ReactNode }) => (
  <Svg width={size} height={size} viewBox="0 0 16 16" fill="none" accessible={false}>
    {children}
  </Svg>
);

const navIcons: Record<MainDestination, (props: NavIconProps) => React.ReactElement> = {
  Calendar: ({ isActive, size, colour = colours.ink }) => (
    <NavSvg size={size}>
      <Rect
        x={0.95}
        y={0.95}
        width={14.1}
        height={14.1}
        rx={4.6}
        fill={isActive ? colour : "none"}
        {...stroke(colour)}
      />
    </NavSvg>
  ),
  Upcoming: ({ size, colour = colours.ink }) => (
    <NavSvg size={size}>
      <Path d="M0.8 2.9h14.4M0.8 13.1h14.4" {...stroke(colour)} />
    </NavSvg>
  ),
  Circles: ({ isActive, size, colour = colours.ink }) => (
    <NavSvg size={size}>
      <Circle cx={8} cy={8} r={7.05} fill={isActive ? colour : "none"} {...stroke(colour)} />
    </NavSvg>
  ),
  Reminders: ({ isActive, size, colour = colours.ink }) => (
    <NavSvg size={size}>
      <Path
        d="M1.7 15.05V8a6.3 6.3 0 0 1 12.6 0v7.05z"
        fill={isActive ? colour : "none"}
        {...stroke(colour)}
      />
    </NavSvg>
  ),
};

export const NavIcon = ({ name, ...props }: NavIconProps & { name: MainDestination }) => {
  const Icon = navIcons[name];
  return <Icon {...props} />;
};

const LineIcon = ({
  d,
  size = 16,
  colour = colours.ink,
  strokeWidth = 1.6,
}: IconProps & { d: string; strokeWidth?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 16 16" fill="none" accessible={false}>
    <Path d={d} stroke={colour} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const PlusIcon = (props: IconProps & { strokeWidth?: number }) => <LineIcon d="M8 2v12M2 8h12" {...props} />;
export const CloseIcon = (props: IconProps) => <LineIcon d="M3.5 3.5l9 9M12.5 3.5l-9 9" {...props} />;
export const ChevronRightIcon = (props: IconProps) => <LineIcon d="M6 3.5l4.5 4.5L6 12.5" {...props} />;
export const ChevronLeftIcon = (props: IconProps) => <LineIcon d="M10 3.5L5.5 8l4.5 4.5" {...props} />;

export const PersonIcon = ({ size = 18, colour = colours.ink }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 16 16" fill="none" accessible={false}>
    <Circle cx={8} cy={5.5} r={3} stroke={colour} strokeWidth={1.3} />
    <Path d="M2.5 14.5a5.5 5.5 0 0 1 11 0" stroke={colour} strokeWidth={1.3} strokeLinecap="round" />
  </Svg>
);

export const SearchIcon = ({ size = 18, colour = colours.ink }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 16 16" fill="none" accessible={false}>
    <Circle cx={7} cy={7} r={4.75} stroke={colour} strokeWidth={1.6} />
    <Path d="M10.5 10.5l3.5 3.5" stroke={colour} strokeWidth={1.6} strokeLinecap="round" />
  </Svg>
);

export const ClearIcon = ({ size = 18, colour = colours.muted }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 16 16" fill="none" accessible={false}>
    <Circle cx={8} cy={8} r={7} fill={colour} />
    <Path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke={colours.raised} strokeWidth={1.5} strokeLinecap="round" />
  </Svg>
);

// A person with a tick ("Add from your birthdays").
export const PersonCheckIcon = ({ size = 18, colour = colours.ink }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 16 16" fill="none" accessible={false}>
    <Circle cx={6} cy={5.5} r={2.75} stroke={colour} strokeWidth={1.3} />
    <Path d="M1 14.5a5 5 0 0 1 9.2-2.7" stroke={colour} strokeWidth={1.3} strokeLinecap="round" />
    <Path d="M10.5 11.5l1.6 1.6 3-3.2" stroke={colour} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const CheckIcon = (props: IconProps & { strokeWidth?: number }) => (
  <LineIcon d="M3.5 8.5l3 3 6-7" {...props} />
);
