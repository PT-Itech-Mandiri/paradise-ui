import { ThrottleLever } from "@/registry/paradise/ui/throttle-lever";

export default function Demo() {
  return (
    <ThrottleLever
      label="Priority"
      defaultValue="normal"
      options={[
        { value: "later", label: "Can wait" },
        { value: "normal", label: "Normal" },
        { value: "soon", label: "Soon" },
        { value: "now", label: "Now" },
      ]}
    />
  );
}
