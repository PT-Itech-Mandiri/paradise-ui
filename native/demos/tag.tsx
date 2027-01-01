import * as React from "react";
import { Tag, TagList } from "@/registry/paradise/ui/tag";

export default function Demo() {
  const [tags, setTags] = React.useState(["Late", "Elbow joints", "Over 10 tons"]);
  return (
    <TagList style={{ minHeight: 32 }}>
      {tags.map((t) => (
        <Tag key={t} onRemove={() => setTags((all) => all.filter((x) => x !== t))}>
          {t}
        </Tag>
      ))}
      <Tag key="stays">Stays</Tag>
    </TagList>
  );
}
