import { IconArrowRight, IconPlus } from "@tabler/icons-react";
import { Button } from "@/registry/paradise/ui/button";
import { IconButton } from "@/registry/paradise/ui/icon-button";

export default function Demo() {
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button>Send order</Button>
        <Button variant="secondary">Keep draft</Button>
        <Button variant="outline">Preview</Button>
        <Button variant="ghost">Cancel</Button>
        <Button variant="destructive">Delete</Button>
        <Button variant="link">Read more</Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button size="sm">Small</Button>
        <Button>
          <IconPlus />
          Usual
        </Button>
        <Button size="lg">
          Large
          <IconArrowRight />
        </Button>
        <IconButton label="Add" variant="outline">
          <IconPlus />
        </IconButton>
        <Button loading>Sending</Button>
        <Button disabled>Not now</Button>
      </div>
    </div>
  );
}
