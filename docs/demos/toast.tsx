import { Button } from "@/registry/paradise/ui/button";
import { toast } from "@/registry/paradise/ui/toast";

const work = () => new Promise<string>((done) => setTimeout(() => done("SO-1042"), 1500));
export default function Demo() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button
        variant="outline"
        onClick={() => {
          const id = toast.add({
            title: "SO-1042 is archived",
            type: "success",
            actionProps: { children: "Undo", onClick: () => toast.close(id) },
          });
        }}
      >
        With undo
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          void toast.promise(work(), {
            loading: { title: "Booking a truck" },
            success: (id) => ({ title: `Truck booked for ${id}`, type: "success" }),
            error: { title: "No truck is free", type: "error" },
          })
        }
      >
        That waits
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.add({
            title: "No connection",
            description: "We try again in ten seconds.",
            type: "error",
          })
        }
      >
        Bad news
      </Button>
    </div>
  );
}
