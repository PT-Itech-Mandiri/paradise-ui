import { StatusBar } from "expo-status-bar";
import * as React from "react";
import { Platform, ScrollView, Text, View } from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { DEMOS } from "@/demos";
import { PARTS } from "@/docs/items";
import { useParadiseFonts } from "@/registry/paradise/lib/fonts";
import { type Look, letters, LookProvider, useLook, useTheme } from "@/registry/paradise/lib/theme";
import { STYLE_NAMES, type StyleId } from "@/registry/paradise/lib/themes";
import { IconArrowLeft } from "@/registry/paradise/lib/icons";
import { Card } from "@/registry/paradise/ui/card";
import { IconButton } from "@/registry/paradise/ui/icon-button";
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
    <Text accessibilityRole="header" style={letters(t, { role: "heading" })}>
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
/** A screen brings its own scrolling and its own messages. */
function Whole({ id, onBack }: { id: string; onBack?: () => void }) {
  const Screen = DEMOS[id]!;
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View testID="stage" style={{ flex: 1 }}>
      <Screen />
      {onBack && (
        <View style={{ position: "absolute", end: 12, bottom: insets.bottom + 12 }}>
          <IconButton
            label="All parts"
            variant="outline"
            onPress={onBack}
            style={{ backgroundColor: t.colors.card }}
          >
            <IconArrowLeft />
          </IconButton>
        </View>
      )}
    </View>
  );
}
function Page() {
  const insets = useSafeAreaInsets();
  const One = part ? DEMOS[part] : undefined;
  const [screen, setScreen] = React.useState<string | null>(null);
  if (part && PARTS[part]?.full) return <Whole id={part} />;
  if (screen) return <Whole id={screen} onBack={() => setScreen(null)} />;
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
      {One ? (
        <View testID="stage">
          <One />
        </View>
      ) : (
        <>
          <Choice />
          <View style={{ gap: 14 }}>
            <Heading>Screens</Heading>
            <Card>
              <List>
                {Object.entries(PARTS)
                  .filter(([, p]) => p.full)
                  .map(([id, p]) => (
                    <ListRow
                      key={id}
                      title={p.title}
                      text={p.about}
                      onPress={() => setScreen(id)}
                    />
                  ))}
              </List>
            </Card>
          </View>
          {Object.entries(DEMOS)
            .filter(([id]) => !PARTS[id]?.full)
            .map(([id, Demo]) => (
              <View key={id} testID={`part-${id}`} style={{ gap: 14 }}>
                <Heading>{PARTS[id]?.title ?? id}</Heading>
                <Demo />
              </View>
            ))}
          <Toaster />
        </>
      )}
      {One && <Toaster />}
    </ScrollView>
  );
}
/** In the docs it stands in a frame and follows the look of the page round it, which the browser keeps. */
function Follow() {
  const { setLook } = useLook();
  React.useEffect(() => {
    if (Platform.OS !== "web") return;
    const heard = (e: StorageEvent) => {
      if (e.key !== "paradise-ui" || !e.newValue) return;
      const { style, accent, density, mode } = JSON.parse(e.newValue) as Look;
      setLook({ style, accent, density, mode });
    };
    addEventListener("storage", heard);
    return () => removeEventListener("storage", heard);
  }, [setLook]);
  return null;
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
        <Follow />
        <Page />
      </LookProvider>
    </SafeAreaProvider>
  );
}
