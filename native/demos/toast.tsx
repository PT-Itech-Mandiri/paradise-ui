import { View } from "react-native";
import { Button } from "@/registry/paradise/ui/button";
import { toast } from "@/registry/paradise/ui/toast";

const work = () => new Promise<string>((done) => setTimeout(() => done("SO-1042"), 1500));
export default function Demo() {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
      <Button
        variant="outline"
        onPress={() => {
          const id = toast.add({
            title: "SO-1042 is archived",
            type: "success",
            actionProps: { children: "Undo", onPress: () => toast.close(id) },
          });
        }}
      >
        With undo
      </Button>
      <Button
        variant="outline"
        onPress={() =>
          void toast.promise(work(), {
            loading: "Booking a truck",
            success: (id) => `Truck booked for ${id}`,
            error: "No truck is free",
          })
        }
      >
        That waits
      </Button>
      <Button
        variant="outline"
        onPress={() =>
          toast.add({
            title: "No connection",
            description: "We try again in ten seconds.",
            type: "error",
          })
        }
      >
        Bad news
      </Button>
    </View>
  );
}
