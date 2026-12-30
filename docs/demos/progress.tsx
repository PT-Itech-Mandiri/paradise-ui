import { Progress } from "@/registry/paradise/ui/progress";

export default function Demo() {
  return (
    <div className="grid w-full max-w-sm gap-5">
      <Progress label="Counting the yard" value={65} />
      <Progress label="Asking the server" value={null} showValue={false} />
    </div>
  );
}
