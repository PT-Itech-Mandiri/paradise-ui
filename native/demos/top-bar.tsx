import { View } from "react-native";
import { IconArrowLeft, IconDownload, IconSearch } from "@/registry/paradise/lib/icons";
import { Avatar } from "@/registry/paradise/ui/avatar";
import { Button } from "@/registry/paradise/ui/button";
import { Card } from "@/registry/paradise/ui/card";
import { IconButton } from "@/registry/paradise/ui/icon-button";
import { PageHeader, TopBar, TopBarTitle } from "@/registry/paradise/ui/top-bar";

export default function Demo() {
  return (
    <Card style={{ overflow: "hidden" }}>
      <TopBar safe={false}>
        <IconButton label="Back">
          <IconArrowLeft />
        </IconButton>
        <TopBarTitle>Orders</TopBarTitle>
        <IconButton label="Search">
          <IconSearch />
        </IconButton>
        <Avatar name="Mira Gasket" size="sm" />
      </TopBar>
      <View style={{ padding: 20 }}>
        <PageHeader title="Orders" note="87 since October">
          <Button variant="outline">
            <IconDownload />
            Export
          </Button>
        </PageHeader>
      </View>
    </Card>
  );
}
