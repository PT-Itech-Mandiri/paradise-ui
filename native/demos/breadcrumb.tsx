import { Breadcrumb } from "@/registry/paradise/ui/breadcrumb";

const nowhere = () => {};
export default function Demo() {
  return (
    <Breadcrumb
      aria-label="Where this product is"
      items={[
        { label: "Home", onPress: nowhere },
        { label: "Products", onPress: nowhere },
        { label: "Weld neck flange" },
      ]}
    />
  );
}
