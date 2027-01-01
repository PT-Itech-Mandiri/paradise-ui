import * as React from "react";
import { ScrollView } from "react-native";
import { Button } from "@/registry/paradise/ui/button";
import { type Job, UploadDock } from "@/registry/paradise/ui/upload-dock";

const START: Job[] = [
  { id: "a", name: "drawing.pdf", status: "running", progress: 20 },
  { id: "b", name: "photos.zip", status: "running", progress: null, note: "Packing" },
  { id: "c", name: "notes.txt", status: "error", error: "The connection was lost" },
  { id: "d", name: "table.csv", status: "queued" },
];
export default function Demo() {
  const [jobs, setJobs] = React.useState(START);
  const set = (id: string, to: Partial<Job>) =>
    setJobs((all) => all.map((j) => (j.id === id ? { ...j, ...to } : j)));
  React.useEffect(() => {
    const timer = setInterval(
      () =>
        setJobs((all) =>
          all.map((j): Job => {
            if (j.status === "queued") return { ...j, status: "running", progress: 0 };
            if (j.status !== "running" || j.progress == null) return j;
            const progress = Math.min(100, j.progress + 7);
            return { ...j, progress, status: progress === 100 ? "done" : "running" };
          }),
        ),
      900,
    );
    return () => clearInterval(timer);
  }, []);
  const remove = (job: Job) => setJobs((all) => all.filter((j) => j.id !== job.id));
  return (
    <ScrollView contentContainerStyle={{ alignItems: "center", gap: 12 }}>
      <UploadDock
        jobs={jobs}
        onCancel={remove}
        onRemove={remove}
        onRetry={(j) => set(j.id, { status: "running", progress: 0 })}
      />
      <Button variant="outline" size="sm" onPress={() => setJobs(START)}>
        Start again
      </Button>
    </ScrollView>
  );
}
