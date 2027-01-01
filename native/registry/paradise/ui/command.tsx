import * as React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { dressed } from "@/registry/paradise/lib/children";
import { IconSearch, IconX } from "@/registry/paradise/lib/icons";
import { Shade } from "@/registry/paradise/lib/open";
import { Overlay } from "@/registry/paradise/lib/overlay";
import { Press } from "@/registry/paradise/lib/press";
import { FONTS, letters, TOUCH, useTheme, web } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";
import { Kbd } from "@/registry/paradise/ui/kbd";

export type CommandLine = {
  id: string;
  label: string;
  icon?: React.ReactNode;
  keys?: string;
  words?: string;
  run: () => void;
};
export type CommandSet = { label: string; items: CommandLine[] };
type Key = {
  key: string;
  metaKey?: boolean;
  ctrlKey?: boolean;
  preventDefault: () => void;
};
type Listens = {
  addEventListener?: (type: string, on: (e: Key) => void) => void;
  removeEventListener?: (type: string, on: (e: Key) => void) => void;
};
/**
 * Every page and every action from one field. It opens without a movement: who works with keys opens it a hundred times a day.
 */
export function CommandPalette({
  open,
  onOpenChange,
  groups,
  placeholder = "Search pages and actions",
  hotkey = true,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: readonly CommandSet[];
  placeholder?: string;
  /** Ctrl K, or Command K on a Mac. Only where there is a browser. */
  hotkey?: boolean;
}) {
  const change = React.useRef(onOpenChange);
  React.useEffect(() => {
    change.current = onOpenChange;
  });
  React.useEffect(() => {
    const page = globalThis as Listens;
    if (Platform.OS !== "web" || !hotkey) return;
    const key = (e: Key) => {
      if (e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey)) return;
      e.preventDefault();
      change.current(!open);
    };
    page.addEventListener?.("keydown", key);
    return () => page.removeEventListener?.("keydown", key);
  }, [hotkey, open]);
  return (
    <Overlay shown={open} onClose={() => onOpenChange(false)}>
      {open && <Palette onOpenChange={onOpenChange} groups={groups} placeholder={placeholder} />}
    </Overlay>
  );
}
/** Made anew at every opening, so the search starts empty. */
function Palette({
  onOpenChange,
  groups,
  placeholder,
}: {
  onOpenChange: (open: boolean) => void;
  groups: readonly CommandSet[];
  placeholder: string;
}) {
  const t = useTheme();
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const id = React.useId();
  const [search, setSearch] = React.useState("");
  const [active, setActive] = React.useState(0);
  const needle = search.trim().toLocaleLowerCase();
  const found = groups.flatMap((g) => {
    const items = g.items.filter((i) =>
      `${i.label} ${i.words ?? ""}`.toLocaleLowerCase().includes(needle),
    );
    return items.length ? [{ label: g.label, items }] : [];
  });
  const lines = found.flatMap((g) => g.items);
  const at = Math.min(active, Math.max(0, lines.length - 1));
  const close = () => onOpenChange(false);
  const run = (line: CommandLine) => {
    close();
    line.run();
  };
  const rows = React.useRef(new Map<string, unknown>());
  const move = (to: number) => {
    const next = (to + lines.length) % Math.max(1, lines.length);
    setActive(next);
    const row = rows.current.get(lines[next]?.id ?? "") as
      | { scrollIntoView?: (how: object) => void }
      | undefined;
    row?.scrollIntoView?.({ block: "nearest" });
  };
  const muted = letters(t, { size: t.size.fsSmall, weight: "600", ink: "mutedForeground" });
  return (
    <>
      <Shade here onPress={close} />
      <KeyboardAvoidingView
        behavior="padding"
        style={{
          flex: 1,
          alignItems: "center",
          paddingTop: insets.top + Math.min(window.height * 0.16, 144),
          paddingBottom: insets.bottom + 16,
          paddingHorizontal: 16,
          pointerEvents: "box-none",
        }}
      >
        <View
          accessibilityLabel="Commands"
          style={{
            width: "100%",
            maxWidth: 576,
            maxHeight: Math.min(window.height * 0.7, 480),
            flexShrink: 1,
            overflow: "hidden",
            borderRadius: t.radius.box,
            borderWidth: t.line.pop,
            borderColor: t.colors.edge,
            backgroundColor: t.colors.popover,
            boxShadow: t.shadow.pop,
          }}
        >
          <View
            style={{
              minHeight: 56,
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              paddingStart: 16,
              paddingEnd: 8,
              borderBottomWidth: 1,
              borderColor: t.colors.border,
            }}
          >
            <IconSearch color={t.colors.mutedForeground} size={20} />
            <TextInput
              autoFocus
              accessibilityLabel={placeholder}
              placeholder={placeholder}
              placeholderTextColor={t.colors.mutedForeground}
              selectionColor={t.colors.primary}
              cursorColor={t.colors.primary}
              keyboardAppearance={t.mode}
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="go"
              submitBehavior="submit"
              underlineColorAndroid="transparent"
              value={search}
              onChangeText={(text) => {
                setSearch(text);
                setActive(0);
              }}
              onKeyPress={(e) => {
                const { key } = e.nativeEvent;
                if (key !== "ArrowDown" && key !== "ArrowUp") return;
                e.preventDefault();
                move(at + (key === "ArrowDown" ? 1 : -1));
              }}
              onSubmitEditing={() => {
                const line = lines[at];
                if (line) run(line);
              }}
              {...web({
                role: "combobox",
                "aria-expanded": true,
                "aria-controls": `${id}list`,
                "aria-activedescendant": lines[at] ? `${id}${lines[at].id}` : undefined,
              })}
              style={[
                {
                  flex: 1,
                  minWidth: 0,
                  minHeight: TOUCH,
                  fontSize: 16,
                  ...(FONTS.sans ? { fontFamily: FONTS.sans } : null),
                  color: t.colors.popoverForeground,
                  textAlign: Platform.OS !== "web" ? "start" : t.rtl ? "right" : "left",
                },
                web({ outlineStyle: "none" }),
              ]}
            />
            {Platform.OS === "web" ? (
              <Kbd>Esc</Kbd>
            ) : (
              <Button variant="ghost" size="icon-sm" accessibilityLabel="Close" onPress={close}>
                <IconX color={t.colors.mutedForeground} />
              </Button>
            )}
          </View>
          {!lines.length && (
            <Text
              aria-live="polite"
              style={[
                letters(t, { size: t.size.fsControl, ink: "mutedForeground" }),
                { textAlign: "center", paddingVertical: 40, paddingHorizontal: 16 },
              ]}
            >
              No page or action with that name
            </Text>
          )}
          <ScrollView
            nativeID={`${id}list`}
            {...web({ role: "listbox" })}
            keyboardShouldPersistTaps="handled"
            style={{ flexGrow: 0, flexShrink: 1 }}
            contentContainerStyle={lines.length ? { padding: 8, gap: 4 } : undefined}
          >
            {found.map((group) => (
              <View key={group.label} accessibilityLabel={group.label} {...web({ role: "group" })}>
                <Text style={[muted, { paddingHorizontal: 10, paddingTop: 8, paddingBottom: 4 }]}>
                  {group.label}
                </Text>
                {group.items.map((line) => {
                  const on = lines[at] === line;
                  return (
                    <Press
                      key={line.id}
                      {...{ ref: (row: unknown) => void rows.current.set(line.id, row) }}
                      nativeID={`${id}${line.id}`}
                      accessibilityRole="button"
                      accessibilityLabel={line.label}
                      {...web({
                        role: "option",
                        "aria-selected": on,
                        tabIndex: -1,
                        onPointerMove: () => setActive(lines.indexOf(line)),
                      })}
                      shifts={false}
                      look={{ backgroundColor: t.colors.accent }}
                      onPress={() => run(line)}
                      style={{
                        minHeight: Math.max(TOUCH, t.size.hItem),
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 10,
                        paddingHorizontal: 10,
                        borderRadius: t.radius.item,
                        backgroundColor: on ? t.colors.accent : "transparent",
                      }}
                    >
                      {dressed(line.icon, {
                        color: t.colors.mutedForeground,
                        size: 18,
                        text: muted,
                      })}
                      <Text
                        numberOfLines={1}
                        style={[
                          letters(t, { size: t.size.fsControl + 1, ink: "popoverForeground" }),
                          { flex: 1 },
                        ]}
                      >
                        {line.label}
                      </Text>
                      {line.keys && <Kbd>{line.keys}</Kbd>}
                    </Press>
                  );
                })}
              </View>
            ))}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </>
  );
}
