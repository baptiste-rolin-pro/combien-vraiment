import {
  Briefcase,
  Building2,
  Car,
  Clock,
  Coffee,
  Home,
  PiggyBank,
  Repeat,
  Rocket,
  ShoppingCart,
  TrendingUp,
  Wallet,
  type LucideProps,
} from "lucide-react";
import type { IconName } from "@/types/simulator";

const ICONS = {
  car: Car,
  briefcase: Briefcase,
  clock: Clock,
  home: Home,
  "piggy-bank": PiggyBank,
  repeat: Repeat,
  "trending-up": TrendingUp,
  "shopping-cart": ShoppingCart,
  wallet: Wallet,
  building: Building2,
  rocket: Rocket,
  coffee: Coffee,
} satisfies Record<IconName, React.ComponentType<LucideProps>>;

export function Icon({ name, ...props }: { name: IconName } & LucideProps) {
  const Component = ICONS[name];
  return <Component aria-hidden="true" {...props} />;
}
