import type { MainDestination } from "@confetti/core/navigation";

export type MainNav = MainDestination;
export type FullNav = MainNav | "Add Button";

export type NavItem = {
  name: MainNav;
  href: string;
};

export type FullNavItem = {
  mand: FullNav;
  href: string;
};
