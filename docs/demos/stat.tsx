import { Sparkline } from "@/registry/paradise/ui/chart";
import { Stat } from "@/registry/paradise/ui/stat";

export default function Demo() {
  return (
    <div className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
      <Stat label="Sold in December" value="1,084" unit="t" change={8} note="on November">
        <Sparkline
          label="Rising since September"
          values={[771, 831, 789, 899, 938, 1084]}
          className="mt-2"
        />
      </Stat>
      <Stat label="Late orders" value="6" change={20} good={false} note="on last week" />
    </div>
  );
}
