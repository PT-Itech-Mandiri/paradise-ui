import { ScrollView } from "react-native";
import { FileItem } from "@/registry/paradise/ui/file-item";

export default function Demo() {
  return (
    <ScrollView contentContainerStyle={{ gap: 8 }}>
      <FileItem
        name="mill-certificate.pdf"
        size={2_410_000}
        note="Heat 77A120"
        href="https://example.com/mill-certificate.pdf"
      />
      <FileItem name="stock.xlsx" size={96_000} progress={62} onRemove={() => undefined} />
      <FileItem
        name="yard-from-above.jpg"
        size={48_000_000}
        error="Larger than 20 MB"
        onRemove={() => undefined}
      />
    </ScrollView>
  );
}
