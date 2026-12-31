import { StatusBar } from "expo-status-bar";
import { Platform, ScrollView, Text, View } from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { DEMOS } from "@/demos";
import { useParadiseFonts } from "@/registry/paradise/lib/fonts";
import { type Look, letters, LookProvider, useLook, useTheme } from "@/registry/paradise/lib/theme";
import { STYLE_NAMES, type StyleId } from "@/registry/paradise/lib/themes";
import { Card } from "@/registry/paradise/ui/card";
import { List, ListRow } from "@/registry/paradise/ui/list-row";
import { Switch } from "@/registry/paradise/ui/switch";
import { Tab, Tabs, TabsList } from "@/registry/paradise/ui/tabs";
import { Toaster } from "@/registry/paradise/ui/toast";

/** In a browser the address chooses: `?part=button&style=pop&mode=dark&rtl=1`. The pictures and the docs use this. */
const asked = new URLSearchParams(Platform.OS === "web" ? globalThis.location?.search : "");
const first: Partial<Look> = {
  ...(asked.get("style") && { style: asked.get("style") as StyleId }),
  ...(asked.get("accent") && { accent: asked.get("accent") as Look["accent"] }),
  ...(asked.get("density") && { density: asked.get("density") as Look["density"] }),
  ...(asked.get("mode") && { mode: asked.get("mode") as Look["mode"] }),
};
const part = asked.get("part");

function Heading({ children }: { children: string }) {
  const t = useTheme();
  return (
    <Text
      accessibilityRole="header"
      style={letters(t, {
        size: 18,
        weight: t.letters.title,
        track: t.letters.track,
        lead: 1.3,
        font: "heading",
      })}
    >
      {children}
    </Text>
  );
}
function Choice() {
  const { look, setLook } = useLook();
  const t = useTheme();
  return (
    <View style={{ gap: 16 }}>
      <Tabs value={look.style} onValueChange={(v) => setLook({ style: v as StyleId })}>
        <TabsList accessibilityLabel="Style">
          {Object.entries(STYLE_NAMES).map(([id, { name }]) => (
            <Tab key={id} value={id}>
              {name}
            </Tab>
          ))}
        </TabsList>
      </Tabs>
      <Card>
        <List>
          <ListRow
            title="Dark"
            text={STYLE_NAMES[look.style].about}
            control={
              <Switch
                checked={t.mode === "dark"}
                onCheckedChange={(on) => setLook({ mode: on ? "dark" : "light" })}
              />
            }
          />
        </List>
      </Card>
    </View>
  );
}
function Page() {
  const insets = useSafeAreaInsets();
  const one = part ? DEMOS[part] : undefined;
  return (
    <ScrollView
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        gap: 36,
        padding: 20,
        paddingTop: insets.top + 20,
        paddingBottom: insets.bottom + 40,
        width: "100%",
        maxWidth: 640,
        alignSelf: "center",
      }}
    >
      {one ? (
        <View testID="stage">
          <one.Demo />
        </View>
      ) : (
        <>
          <Choice />
          {Object.entries(DEMOS).map(([id, { title, Demo }]) => (
            <View key={id} testID={`part-${id}`} style={{ gap: 14 }}>
              <Heading>{title}</Heading>
              <Demo />
            </View>
          ))}
        </>
      )}
    </ScrollView>
  );
}
function Bar() {
  return <StatusBar style={useTheme().mode === "dark" ? "light" : "dark"} />;
}
export default function App() {
  if (!useParadiseFonts()) return null;
  return (
    <SafeAreaProvider>
      <LookProvider first={first} remember={null} rtl={asked.has("rtl") || undefined}>
        <Bar />
        <Page />
        <Toaster />
      </LookProvider>
    </SafeAreaProvider>
  );
}
