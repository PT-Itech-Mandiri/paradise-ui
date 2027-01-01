import * as React from "react";
import { ScrollView } from "react-native";
import { FileItem } from "@/registry/paradise/ui/file-item";
import { FileUpload, type PickedFile, type Refused } from "@/registry/paradise/ui/file-upload";

export default function Demo() {
  const [files, setFiles] = React.useState<PickedFile[]>([]);
  const [refused, setRefused] = React.useState<Refused[]>([]);
  return (
    <ScrollView contentContainerStyle={{ gap: 8 }}>
      <FileUpload
        onFiles={(f) => setFiles((all) => [...all, ...f])}
        onRefused={setRefused}
        accept=".pdf,image/*"
        maxSize={5e6}
        note="PDF or pictures, up to 5 MB"
      />
      {files.map((f) => (
        <FileItem
          key={f.uri}
          name={f.name}
          size={f.size}
          onRemove={() => setFiles((all) => all.filter((x) => x !== f))}
        />
      ))}
      {refused.map(({ file, why }) => (
        <FileItem key={file.uri} name={file.name} error={why} onRemove={() => setRefused([])} />
      ))}
    </ScrollView>
  );
}
