import { ScrollView } from "react-native";
import { DescriptionList } from "@/registry/paradise/ui/description-list";

export default function Demo() {
  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <DescriptionList
        items={[
          { term: "Standard", value: "ASME B16.5" },
          { term: "Class", value: "150#" },
          { term: "Steel", value: "ASTM A105" },
          { term: "Weight", value: "7.5 kg" },
        ]}
      />
    </ScrollView>
  );
}
