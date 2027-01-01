import { IconAnchor, IconBox, IconSettings, IconTruck } from "@/registry/paradise/lib/icons";
import {
  NavigationMenu,
  NavigationMenuCard,
  NavigationMenuItem,
  NavigationMenuLink,
} from "@/registry/paradise/ui/navigation-menu";

export default function Demo() {
  return (
    <NavigationMenu accessibilityLabel="Site">
      <NavigationMenuItem label="Goods">
        <NavigationMenuCard title="Flanges" icon={<IconBox />}>
          Weld neck, slip on, blind
        </NavigationMenuCard>
        <NavigationMenuCard title="Valves" icon={<IconSettings />}>
          Gate, ball, butterfly
        </NavigationMenuCard>
      </NavigationMenuItem>
      <NavigationMenuItem label="Service">
        <NavigationMenuCard title="By truck" icon={<IconTruck />}>
          Six days a week
        </NavigationMenuCard>
        <NavigationMenuCard title="By sea" icon={<IconAnchor />}>
          From the port
        </NavigationMenuCard>
      </NavigationMenuItem>
      <NavigationMenuLink>Reports</NavigationMenuLink>
    </NavigationMenu>
  );
}
