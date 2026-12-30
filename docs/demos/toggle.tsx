import { IconBold, IconHeart } from "@tabler/icons-react";
import { Toggle } from "@/registry/paradise/ui/toggle";

export default function Demo() {
  return (
    <div className="flex items-center gap-3">
      <Toggle aria-label="Bold" defaultPressed>
        <IconBold />
      </Toggle>
      <Toggle>
        <IconHeart />
        Keep in my list
      </Toggle>
      <Toggle disabled>Off</Toggle>
    </div>
  );
}
