import * as React from "react";
import { ScrollView } from "react-native";
import { addDays } from "@/registry/paradise/lib/dates";
import { Gantt, type Task } from "@/registry/paradise/ui/gantt";

const now = new Date();
const task = (id: string, name: string, from: number, to: number, tone?: Task["tone"]): Task => ({
  id,
  name,
  start: addDays(now, from),
  end: addDays(now, to),
  tone,
});
export default function Demo() {
  const [tasks, setTasks] = React.useState(() => [
    task("plan", "Plan the work", -6, -3, "success"),
    task("draw", "Draw the screens", -2, 3),
    task("build", "Build it", 2, 12),
    task("test", "Test on slow machines", 10, 15, "warning"),
    task("ship", "Ship", 16, 16, "info"),
  ]);
  return (
    <ScrollView>
      <Gantt label="Plan of the release" tasks={tasks} onTasksChange={setTasks} />
    </ScrollView>
  );
}
