import * as React from "react";
import { View } from "react-native";
import { Field, FieldLabel } from "@/registry/paradise/ui/field";
import { Input } from "@/registry/paradise/ui/input";
import { SaveBar, type SaveState } from "@/registry/paradise/ui/save-bar";

export default function Demo() {
  const [kept, setKept] = React.useState("Weekly summary");
  const [title, setTitle] = React.useState(kept);
  const [state, setState] = React.useState<SaveState>("clean");
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const save = () => {
    setState("saving");
    timer.current = setTimeout(() => {
      // An empty title stands for work that the server turns down.
      if (!title.trim()) return setState("failed");
      setKept(title);
      setState("saved");
      timer.current = setTimeout(() => setState("clean"), 1500);
    }, 900);
  };
  return (
    <View style={{ width: "100%", maxWidth: 448, gap: 16 }}>
      <Field>
        <FieldLabel>Title (save it empty to see it fail)</FieldLabel>
        <Input
          value={title}
          disabled={state === "saving"}
          onChangeText={(text) => {
            clearTimeout(timer.current);
            setTitle(text);
            setState(text === kept ? "clean" : "unsaved");
          }}
        />
      </Field>
      <SaveBar
        state={state}
        onSave={save}
        onDiscard={() => {
          setTitle(kept);
          setState("clean");
        }}
      />
    </View>
  );
}
