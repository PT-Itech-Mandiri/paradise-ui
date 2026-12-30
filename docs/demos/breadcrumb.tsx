import { Breadcrumb } from "@/registry/paradise/ui/breadcrumb";

export default function Demo() {
  return (
    <Breadcrumb
      items={[
        { label: "Home", href: "#/components/breadcrumb" },
        { label: "Products", href: "#/components/breadcrumb" },
        { label: "Weld neck flange" },
      ]}
    />
  );
}
