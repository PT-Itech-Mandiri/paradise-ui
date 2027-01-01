import * as React from "react";
import { ScrollView } from "react-native";
import {
  FilterAdd,
  FilterBar,
  FilterChip,
  FilterChips,
  FilterClear,
} from "@/registry/paradise/ui/filter-bar";
import { MenuItem } from "@/registry/paradise/ui/menu";

const CHOICES = [
  { name: "Status", value: "Open" },
  { name: "Status", value: "Done" },
  { name: "Priority", value: "High" },
  { name: "Owner", value: "Me" },
];
const key = (f: (typeof CHOICES)[number]) => `${f.name}:${f.value}`;
export default function Demo() {
  const [on, setOn] = React.useState(CHOICES.slice(0, 1));
  const left = CHOICES.filter((c) => !on.some((f) => key(f) === key(c)));
  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <FilterBar>
        <FilterChips>
          {on.map((f) => (
            <FilterChip
              key={key(f)}
              name={f.name}
              value={f.value}
              onRemove={() => setOn((all) => all.filter((x) => key(x) !== key(f)))}
            />
          ))}
        </FilterChips>
        <FilterAdd disabled={!left.length}>
          {left.map((c) => (
            <MenuItem key={key(c)} onPress={() => setOn((all) => [...all, c])}>
              {c.name}: {c.value}
            </MenuItem>
          ))}
        </FilterAdd>
        {on.length > 0 && <FilterClear onPress={() => setOn([])} />}
      </FilterBar>
    </ScrollView>
  );
}
