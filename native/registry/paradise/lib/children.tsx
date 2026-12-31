import * as React from "react";
import { Text, type TextProps, type TextStyle } from "react-native";

type Drawn = { color?: unknown; size?: unknown; children?: React.ReactNode };
/** Parts whose `size` is a word of their own, such as an avatar. They keep it. */
export const OWN_SIZE = new WeakSet<object>();
/**
 * On the web an icon takes the colour and the size of the words beside it. Here this does it: words become `Text`, and an icon
 * gets `color` and `size` unless it has them.
 */
export function dressed(
  children: React.ReactNode,
  { color, size, text, props }: { color: string; size: number; text: TextStyle; props?: TextProps },
): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let words = "";
  const flush = () => {
    if (!words) return;
    out.push(
      <Text key={`words-${out.length}`} style={[text, { color, flexShrink: 1 }]} {...props}>
        {words}
      </Text>,
    );
    words = "";
  };
  const walk = (nodes: React.ReactNode) => {
    // An array of its own, not `toArray`: words and numbers beside each other have to stay one piece.
    React.Children.forEach(nodes, (n) => {
      if (typeof n === "string" || typeof n === "number") {
        words += String(n);
        return;
      }
      if (!React.isValidElement<Drawn>(n)) return;
      flush();
      if (n.type === React.Fragment) {
        walk(n.props.children);
        flush();
        return;
      }
      const own = typeof n.type === "function" && OWN_SIZE.has(n.type);
      out.push(
        React.cloneElement(n, {
          key: n.key ?? `piece-${out.length}`,
          color: n.props.color ?? color,
          ...(own ? null : { size: n.props.size ?? size }),
        } as Partial<Drawn>),
      );
    });
  };
  walk(children);
  flush();
  return out;
}
/** The words in what someone wrote between two tags, for a screen reader. */
export function wordsOf(children: React.ReactNode): string {
  let words = "";
  React.Children.forEach(children, (n) => {
    if (typeof n === "string" || typeof n === "number") words += String(n);
    else if (React.isValidElement<Drawn>(n)) words += wordsOf(n.props.children);
  });
  return words;
}
/** `render={<Button variant="outline" />}`: draws that, with the words and the press of the one who uses it. */
export function drawAs(
  render: React.ReactElement | undefined,
  usual: React.ReactElement,
  props: { onPress: (e?: unknown) => void; children?: React.ReactNode; [more: string]: unknown },
) {
  const el = (render ?? usual) as React.ReactElement<Record<string, unknown>>;
  const own = el.props.onPress as ((e: unknown) => void) | undefined;
  return React.cloneElement(el, {
    ...props,
    children: props.children ?? el.props.children,
    onPress: (e: unknown) => {
      own?.(e);
      props.onPress(e);
    },
  });
}
/** A value the part keeps itself, or that comes from outside. */
export function useKept<T>(value: T | undefined, first: T, onChange?: (next: T) => void) {
  const [own, setOwn] = React.useState(first);
  const now = value === undefined ? own : value;
  const set = (next: T) => {
    if (value === undefined) setOwn(next);
    onChange?.(next);
  };
  return [now, set] as const;
}
