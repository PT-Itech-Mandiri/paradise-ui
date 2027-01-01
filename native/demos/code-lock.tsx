import { CodeLock } from "@/registry/paradise/ui/code-lock";

export default function Demo() {
  return (
    <CodeLock
      label="Type 2468 to release the batch"
      check={async (code) => code === "2468"}
      right="Released"
    />
  );
}
