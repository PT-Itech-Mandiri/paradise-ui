import { parse, type ParserPlugin } from "@babel/parser";

/** A node of the syntax tree, as far as we look at it. */
export type Node = {
  type: string;
  start: number;
  end: number;
  loc: { start: { line: number } };
  [k: string]: unknown;
};
export type Attr = {
  name: string;
  node: Node;
  /** The text when it is only a text, true when the name stands alone, null when it is worked out. */
  value: string | true | null;
  /** Every text in it: of `cond ? "a" : "b"` both. */
  texts: string[];
};
export type Element = {
  name: string;
  line: number;
  node: Node;
  open: Node;
  attrs: Map<string, Attr>;
  /** `{...props}`: more may come in. */
  spread: boolean;
  classes: string;
  up: Element | null;
  inside: Element[];
  /** Words a person reads in it, also when they are worked out. */
  text: string;
  /** Something is worked out between the tags. */
  dynamic: boolean;
};
export type Import = {
  from: string;
  names: { theirs: string; mine: string; type: boolean }[];
  line: number;
  node: Node;
};
export type Text = { value: string; start: number; end: number; line: number };
export type Scan = {
  file: string;
  code: string;
  elements: Element[];
  imports: Import[];
  /** Every text in the code except the names of imports. */
  texts: Text[];
  exports: string[];
  calls: { name: string; line: number }[];
  /** `style={{ ... }}` as pairs. */
  styles: { name: string; value: string; line: number; start: number; end: number }[];
};
const kids = (n: Node): Node[] => {
  const out: Node[] = [];
  for (const k in n) {
    if (
      k === "loc" ||
      k === "leadingComments" ||
      k === "trailingComments" ||
      k === "innerComments" ||
      k === "extra"
    )
      continue;
    const v = n[k];
    if (Array.isArray(v)) {
      for (const x of v) if (x && typeof (x as Node).type === "string") out.push(x as Node);
    } else if (v && typeof (v as Node).type === "string") out.push(v as Node);
  }
  return out;
};
export const nameOf = (n: Node | null | undefined): string => {
  if (!n) return "";
  if (n.type === "JSXMemberExpression" || n.type === "MemberExpression")
    return `${nameOf(n.object as Node)}.${nameOf(n.property as Node)}`;
  if (n.type === "StringLiteral") return String(n.value);
  return typeof n.name === "string" ? n.name : "";
};
const textsIn = (n: Node, out: string[] = []): string[] => {
  if (n.type === "StringLiteral") out.push(String(n.value));
  else if (n.type === "TemplateElement") out.push((n.value as { cooked?: string }).cooked ?? "");
  // A nested element has texts of its own.
  else if (!n.type.startsWith("JSXElement")) for (const k of kids(n)) textsIn(k, out);
  return out;
};
export function tree(file: string, code: string): Node {
  const plugins: ParserPlugin[] = ["decorators-legacy", "explicitResourceManagement"];
  if (/\.(tsx?|mts)$/.test(file)) plugins.push("typescript");
  if (!/\.m?ts$/.test(file)) plugins.push("jsx");
  return parse(code, { sourceType: "module", errorRecovery: true, plugins })
    .program as unknown as Node;
}
export function scan(file: string, code: string): Scan {
  const s: Scan = {
    file,
    code,
    elements: [],
    imports: [],
    texts: [],
    exports: [],
    calls: [],
    styles: [],
  };
  const visit = (n: Node, up: Element | null): void => {
    if (n.type === "ImportDeclaration") {
      s.imports.push({
        from: nameOf(n.source as Node),
        line: n.loc.start.line,
        node: n,
        names: (n.specifiers as Node[]).map((x) => ({
          theirs:
            x.type === "ImportSpecifier"
              ? nameOf(x.imported as Node)
              : x.type === "ImportDefaultSpecifier"
                ? "default"
                : "*",
          mine: nameOf(x.local as Node),
          type: n.importKind === "type" || x.importKind === "type",
        })),
      });
      return;
    }
    if (n.type === "ExportNamedDeclaration") {
      const d = n.declaration as Node | null;
      if (d?.type === "VariableDeclaration")
        for (const v of d.declarations as Node[]) s.exports.push(nameOf(v.id as Node));
      else if (d) s.exports.push(nameOf(d.id as Node));
      for (const x of (n.specifiers as Node[]) ?? []) s.exports.push(nameOf(x.exported as Node));
      if (n.source) return;
    }
    if (n.type === "ExportDefaultDeclaration") s.exports.push("default");
    if (n.type === "CallExpression")
      s.calls.push({ name: nameOf(n.callee as Node), line: n.loc.start.line });
    if (n.type === "StringLiteral" || n.type === "TemplateElement")
      s.texts.push({
        value:
          n.type === "StringLiteral"
            ? String(n.value)
            : ((n.value as { cooked?: string }).cooked ?? ""),
        start: n.start,
        end: n.end,
        line: n.loc.start.line,
      });
    if (n.type === "JSXText") {
      const t = String(n.value).trim();
      if (t) for (let e = up; e; e = e.up) e.text += `${t} `;
      return;
    }
    if (
      n.type === "JSXExpressionContainer" &&
      up &&
      (n.expression as Node).type !== "JSXEmptyExpression"
    ) {
      const inner = textsIn(n.expression as Node).join(" ");
      const only = (n.expression as Node).type === "StringLiteral";
      const makes =
        /^(Identifier|CallExpression|MemberExpression|OptionalMemberExpression|OptionalCallExpression|TemplateLiteral)$/;
      const what = n.expression as Node;
      const said =
        what.type === "ConditionalExpression" || what.type === "LogicalExpression"
          ? kids(what).slice(1)
          : [what];
      for (let e: Element | null = up; e; e = e.up) {
        if (only) e.text += `${inner} `;
        else if (said.some((x) => makes.test(x.type) || x.type === "StringLiteral"))
          e.dynamic = true;
      }
    }
    if (n.type === "JSXElement") {
      const open = n.openingElement as Node;
      const e: Element = {
        name: nameOf(open.name as Node),
        line: open.loc.start.line,
        node: n,
        open,
        attrs: new Map(),
        spread: false,
        classes: "",
        up,
        inside: [],
        text: "",
        dynamic: false,
      };
      for (const a of open.attributes as Node[]) {
        if (a.type === "JSXSpreadAttribute") {
          e.spread = true;
          continue;
        }
        const v = a.value as Node | null;
        const x = v?.type === "JSXExpressionContainer" ? (v.expression as Node) : v;
        const texts = v ? textsIn(v) : [];
        const name = nameOf(a.name as Node);
        e.attrs.set(name, {
          name,
          node: a,
          value: !x ? true : x.type === "StringLiteral" ? String(x.value) : null,
          texts,
        });
        if (name === "className" || name === "class") e.classes = texts.join(" ");
        if (name === "style" && x?.type === "ObjectExpression")
          for (const p of x.properties as Node[]) {
            const val = p.value as Node | undefined;
            if (p.type !== "ObjectProperty" || !val) continue;
            const text =
              val.type === "StringLiteral"
                ? String(val.value)
                : val.type === "NumericLiteral"
                  ? `${String(val.value)}`
                  : null;
            if (text !== null)
              s.styles.push({
                name: nameOf(p.key as Node),
                value: text,
                line: val.loc.start.line,
                start: val.start,
                end: val.end,
              });
          }
      }
      up?.inside.push(e);
      s.elements.push(e);
      for (const a of open.attributes as Node[])
        for (const k of kids(a)) if (k.type !== "JSXIdentifier") visit(k, null);
      for (const c of n.children as Node[]) visit(c, e);
      return;
    }
    for (const k of kids(n)) visit(k, up);
  };
  visit(tree(file, code), null);
  return s;
}
/** All elements inside, at any depth. */
export function* all(e: Element): Generator<Element> {
  for (const c of e.inside) {
    yield c;
    yield* all(c);
  }
}
export function within(e: Element, test: (up: Element) => boolean) {
  for (let u = e.up; u; u = u.up) if (test(u)) return true;
  return false;
}
/** Names somebody can be asked about: read from the code of one of our parts, or of a copy. */
export function shape(s: Scan) {
  const choices: Record<string, string[]> = {};
  const standard: Record<string, string> = {};
  const props = new Set<string>();
  const walk = (n: Node, inFunction = false) => {
    if (n.type === "CallExpression" && nameOf(n.callee as Node) === "cva") {
      const o = (n.arguments as Node[])[1];
      for (const p of (o?.properties as Node[] | undefined) ?? []) {
        const key = nameOf(p.key as Node);
        const value = p.value as Node;
        if (key === "variants")
          for (const c of value.properties as Node[])
            choices[nameOf(c.key as Node)] = (((c.value as Node).properties as Node[]) ?? []).map(
              (x) => nameOf(x.key as Node),
            );
        if (key === "defaultVariants")
          for (const c of value.properties as Node[])
            standard[nameOf(c.key as Node)] = nameOf(c.value as Node);
      }
    }
    if (/Function|ArrowFunctionExpression/.test(n.type))
      for (const p of (n.params as Node[]) ?? []) {
        const o = p.type === "AssignmentPattern" ? (p.left as Node) : p;
        if (o.type === "ObjectPattern")
          for (const x of o.properties as Node[])
            if (x.type === "ObjectProperty") props.add(nameOf(x.key as Node));
      }
    for (const k of kids(n)) walk(k, inFunction);
  };
  walk(tree(s.file, s.code));
  return { exports: [...new Set(s.exports.filter(Boolean))], choices, standard, props: [...props] };
}
