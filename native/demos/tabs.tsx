import { IconAlertCircle, IconInbox, IconInfoCircle } from "@/registry/paradise/lib/icons";
import { Tab, TabPanel, Tabs, TabsList } from "@/registry/paradise/ui/tabs";

export default function Demo() {
  return (
    <Tabs defaultValue="goods">
      <TabsList accessibilityLabel="Parts of the order">
        <Tab value="goods">
          <IconInbox />
          Goods
        </Tab>
        <Tab value="papers">
          <IconInfoCircle />
          Papers
        </Tab>
        <Tab value="talk">
          <IconAlertCircle />
          Remarks
        </Tab>
      </TabsList>
      <TabPanel value="goods">36 pipes of 6 inch, in 3 bundles.</TabPanel>
      <TabPanel value="papers">The mill certificate and the packing list.</TabPanel>
      <TabPanel value="talk">Nobody has written yet.</TabPanel>
    </Tabs>
  );
}
