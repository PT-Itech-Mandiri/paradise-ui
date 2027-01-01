import * as React from "react";
import { ChatComposer } from "@/registry/paradise/ui/chat-composer";

export default function Demo() {
  const [sent, setSent] = React.useState<string[]>([]);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <ul aria-label="Sent" className="m-0 flex list-none flex-col gap-1 p-0">
        {sent.map((text, i) => (
          // oxlint-disable-next-line react/no-array-index-key
          <li key={i} className="whitespace-pre-wrap wrap-anywhere">
            {text}
          </li>
        ))}
      </ul>
      <ChatComposer
        onSend={({ text, files }) =>
          setSent((all) => [...all, [text, ...files.map((f) => f.name)].filter(Boolean).join("\n")])
        }
      />
    </div>
  );
}
