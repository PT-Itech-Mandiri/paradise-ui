import { Link } from "@/registry/paradise/ui/link";
import { Text } from "@/registry/paradise/ui/text";

const nowhere = () => {};
export default function Demo() {
  return (
    <Text style={{ lineHeight: 26 }}>
      The pipe is made to <Link onPress={nowhere}>the steel grade sheet</Link>, see the{" "}
      <Link quiet onPress={nowhere}>
        list of sizes
      </Link>{" "}
      or the{" "}
      <Link external href="https://example.com">
        page of the standard
      </Link>
      .
    </Text>
  );
}
