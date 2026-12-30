import { IconDownload, IconSearch } from "@tabler/icons-react";
import { Avatar } from "@/registry/paradise/ui/avatar";
import { Breadcrumb } from "@/registry/paradise/ui/breadcrumb";
import { Button } from "@/registry/paradise/ui/button";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { PageHeader, TopBar, TopBarSpace } from "@/registry/paradise/ui/top-bar";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden rounded-(--r-field) border border-border bg-background">
      <TopBar className="static">
        <Breadcrumb
          items={[{ label: "Home", href: "#/components/top-bar" }, { label: "Orders" }]}
        />
        <TopBarSpace />
        <IconButton label="Search">
          <IconSearch />
        </IconButton>
        <Avatar name="Mira Gasket" size="sm" />
      </TopBar>
      <div className="p-5">
        <PageHeader title="Orders" note="87 since October">
          <Button variant="outline">
            <IconDownload />
            Export
          </Button>
        </PageHeader>
      </div>
    </div>
  );
}
