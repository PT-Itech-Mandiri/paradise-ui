import { DescriptionList } from "@/registry/paradise/ui/description-list";

export default function Demo() {
  return (
    <DescriptionList
      className="w-full max-w-md"
      items={[
        { term: "Standard", value: "ASME B16.5" },
        { term: "Class", value: "150#" },
        { term: "Steel", value: "ASTM A105" },
        { term: "Weight", value: "7.5 kg" },
      ]}
    />
  );
}
