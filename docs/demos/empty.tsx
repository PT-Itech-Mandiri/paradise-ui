import { Button } from "@/registry/paradise/ui/button";
import { Drawing, Empty } from "@/registry/paradise/ui/empty";

export default function Demo() {
  return (
    <div className="grid w-full gap-x-6 gap-y-2 sm:grid-cols-2">
      <Empty
        picture={<Drawing of="rack" />}
        title="No order fits"
        action={<Button variant="outline">Clear the filters</Button>}
      >
        Try another word, or fewer filters.
      </Empty>
      <Empty title="Nothing in stock yet" action={<Button>Take in goods</Button>}>
        What comes in at the gate stands here.
      </Empty>
      <Empty picture={<Drawing of="joint" />} title="Nobody to write to">
        Add a customer to start a talk.
      </Empty>
      <Empty picture={<Drawing of="packed" />} title="All packed">
        The last truck leaves at four.
      </Empty>
    </div>
  );
}
