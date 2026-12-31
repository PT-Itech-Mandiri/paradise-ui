import { BallValve } from "@/registry/paradise/ui/ball-valve";

export default function Demo() {
  return <BallValve label="Send stock to the shop" hint={["Paused", "Running"]} defaultChecked />;
}
