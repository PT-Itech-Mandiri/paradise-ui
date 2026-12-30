import { IconAnchor, IconTruck } from "@tabler/icons-react";
import { flange, valve } from "@/registry/paradise/lib/glyphs";
import { Glyph } from "@/registry/paradise/ui/glyph";
import {
  NavigationMenu,
  NavigationMenuCard,
  NavigationMenuItem,
  NavigationMenuLink,
} from "@/registry/paradise/ui/navigation-menu";

const HERE = "#/components/navigation-menu";
export default function Demo() {
  return (
    <NavigationMenu aria-label="Site">
      <NavigationMenuItem label="Goods">
        <NavigationMenuCard href={HERE} title="Flanges" icon={<Glyph icon={flange} />}>
          Weld neck, slip on, blind
        </NavigationMenuCard>
        <NavigationMenuCard href={HERE} title="Valves" icon={<Glyph icon={valve} />}>
          Gate, ball, butterfly
        </NavigationMenuCard>
      </NavigationMenuItem>
      <NavigationMenuItem label="Service">
        <NavigationMenuCard href={HERE} title="By truck" icon={<IconTruck />}>
          Six days a week
        </NavigationMenuCard>
        <NavigationMenuCard href={HERE} title="By sea" icon={<IconAnchor />}>
          From the port
        </NavigationMenuCard>
      </NavigationMenuItem>
      <NavigationMenuLink href={HERE}>Prices</NavigationMenuLink>
    </NavigationMenu>
  );
}
