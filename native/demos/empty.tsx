import { IconSearch } from "@/registry/paradise/lib/icons";
import { Button } from "@/registry/paradise/ui/button";
import { Empty } from "@/registry/paradise/ui/empty";

export default function Demo() {
  return (
    <Empty
      picture={<IconSearch />}
      title="No order fits"
      action={<Button variant="outline">Clear the filters</Button>}
    >
      Try another word, or fewer filters.
    </Empty>
  );
}
