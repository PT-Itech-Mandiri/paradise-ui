import * as React from "react";
import { ScrollView } from "react-native";
import { FilePreview } from "@/registry/paradise/ui/file-preview";
import { SegmentedControl } from "@/registry/paradise/ui/segmented-control";

const drawing = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="#2f5d8a"/><circle cx="320" cy="180" r="100" fill="#f2c14e"/></svg>`)}`;

/** Half a second of a soft tone, made here. */
function tone() {
  const rate = 8000;
  const length = rate / 2;
  const word = (n: number, bytes = 4) =>
    String.fromCharCode(...Array.from({ length: bytes }, (_, i) => (n >> (8 * i)) & 255));
  const wave = Array.from({ length }, (_, i) =>
    String.fromCharCode(128 + Math.round(40 * Math.sin(i * 0.35) * (1 - i / length))),
  ).join("");
  const head = `RIFF${word(36 + length)}WAVEfmt ${word(16)}${word(1, 2)}${word(1, 2)}${word(rate)}${word(rate)}${word(1, 2)}${word(8, 2)}data${word(length)}`;
  return `data:audio/wav;base64,${btoa(head + wave)}`;
}
/** One page with one line. */
function page() {
  const line = "BT /F1 24 Tf 40 90 Td (A page with one line.) Tj ET";
  const parts = [
    "<</Type/Catalog/Pages 2 0 R>>",
    "<</Type/Pages/Kids[3 0 R]/Count 1>>",
    "<</Type/Page/Parent 2 0 R/MediaBox[0 0 360 200]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>",
    `<</Length ${line.length}>>stream\n${line}\nendstream`,
    "<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>",
  ];
  let out = "%PDF-1.4\n";
  const at = parts.map((part, i) => {
    const from = out.length;
    out += `${i + 1} 0 obj${part}endobj\n`;
    return `${String(from).padStart(10, "0")} 00000 n \n`;
  });
  const table = out.length;
  out += `xref\n0 ${parts.length + 1}\n0000000000 65535 f \n${at.join("")}trailer<</Size ${parts.length + 1}/Root 1 0 R>>\nstartxref\n${table}\n%%EOF`;
  return `data:application/pdf;base64,${btoa(out)}`;
}

const NOTES = "# Notes\n\n- Text is shown as it is.\n- Long lines wrap.\n";
const FILES = {
  picture: { name: "sun.svg", src: drawing },
  sound: { name: "tone.wav", src: tone() },
  pdf: { name: "page.pdf", src: page() },
  text: { name: "notes.md", src: `data:text/markdown,${encodeURIComponent(NOTES)}` },
  other: { name: "parts.zip", src: "data:application/zip;base64,UEsFBgAAAAAAAAAAAAAAAAAAAAAAAA==" },
};
type Kind = keyof typeof FILES;

export default function Demo() {
  const [kind, setKind] = React.useState<Kind>("picture");
  return (
    <ScrollView contentContainerStyle={{ gap: 12 }}>
      <SegmentedControl
        label="Kind of file"
        value={kind}
        onValueChange={setKind}
        options={(Object.keys(FILES) as Kind[]).map((value) => ({ value, label: value }))}
        style={{ alignSelf: "stretch" }}
      />
      <FilePreview key={kind} {...FILES[kind]} />
    </ScrollView>
  );
}
