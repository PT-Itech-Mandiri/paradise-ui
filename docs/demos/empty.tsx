import { think } from "@/registry/paradise/lib/pipo-poses";
import { Button } from "@/registry/paradise/ui/button";
import { Empty } from "@/registry/paradise/ui/empty";
import { Pipo } from "@/registry/paradise/ui/pipo";

export default function Demo() {
  return (
    <Empty
      picture={<Pipo pose={think} />}
      title="No order fits"
      action={<Button variant="outline">Clear the filters</Button>}
    >
      Try another word, or fewer filters.
    </Empty>
  );
}
