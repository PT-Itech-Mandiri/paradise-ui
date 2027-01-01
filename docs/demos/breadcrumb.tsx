import { Breadcrumb } from "@/registry/paradise/ui/breadcrumb";

export default function Demo() {
  return (
    <Breadcrumb
      aria-label="Where this product is"
      items={[
        { label: "Home", href: "#/components/breadcrumb" },
        { label: "Products", href: "#/components/breadcrumb" },
        { label: "Weld neck flange" },
      ]}
    />
  );
}
