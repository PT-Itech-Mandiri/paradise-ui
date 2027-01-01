import { CodeBlock } from "@/registry/paradise/ui/code-block";

const LOG = `08:00:01 start  worker 1
08:00:02 info   reading the queue, 12 jobs waiting
08:00:04 warn   job 7 took longer than 2 s
08:00:05 error  job 9 failed: the file could not be opened, it will be tried again in a minute
08:00:06 info   11 jobs done`;

export default function Demo() {
  return (
    <CodeBlock
      label="worker.log"
      className="max-h-72 w-full max-w-xl"
      code={LOG}
      lineTone={(line) =>
        line.includes(" error ") ? "error" : line.includes(" warn ") ? "warning" : undefined
      }
    />
  );
}
