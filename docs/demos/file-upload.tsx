import * as React from "react";
import { Presence } from "@/registry/paradise/lib/motion";
import { FileItem } from "@/registry/paradise/ui/file-item";
import { FileUpload, type Refused } from "@/registry/paradise/ui/file-upload";

export default function Demo() {
  const [files, setFiles] = React.useState<File[]>([]);
  const [refused, setRefused] = React.useState<Refused[]>([]);
  return (
    <div className="grid w-full max-w-md gap-2">
      <FileUpload
        onFiles={(f) => setFiles((all) => [...all, ...f])}
        onRefused={setRefused}
        accept=".pdf,image/*"
        maxSize={5e6}
        note="PDF or pictures, up to 5 MB"
      />
      <Presence>
        {files.map((f) => (
          <FileItem
            key={f.name}
            name={f.name}
            size={f.size}
            onRemove={() => setFiles((all) => all.filter((x) => x !== f))}
          />
        ))}
        {refused.map(({ file, why }) => (
          <FileItem key={file.name} name={file.name} error={why} onRemove={() => setRefused([])} />
        ))}
      </Presence>
    </div>
  );
}
