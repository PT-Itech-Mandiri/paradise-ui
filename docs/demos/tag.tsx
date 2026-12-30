import * as React from "react";
import { Tag } from "@/registry/paradise/ui/tag";

export default function Demo() {
  const [tags, setTags] = React.useState(["Late", "Rudi Elbow", "Over 10 tons"]);
  return (
    <div className="flex min-h-8 flex-wrap gap-2">
      {tags.map((t) => (
        <Tag key={t} onRemove={() => setTags((all) => all.filter((x) => x !== t))}>
          {t}
        </Tag>
      ))}
      <Tag>Stays</Tag>
    </div>
  );
}
