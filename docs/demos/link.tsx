import { Link } from "@/registry/paradise/ui/link";

export default function Demo() {
  return (
    <p className="max-w-md leading-relaxed">
      The pipe is made to <Link href="#/components/link">ASTM A106</Link>, see the{" "}
      <Link quiet href="#/components/link">
        list of sizes
      </Link>{" "}
      or the{" "}
      <Link external href="https://base-ui.com">
        page of Base UI
      </Link>
      .
    </p>
  );
}
