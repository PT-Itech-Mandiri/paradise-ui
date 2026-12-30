import { IconBox, IconFile, IconMessage } from "@tabler/icons-react";
import { Tab, TabPanel, Tabs, TabsList } from "@/registry/paradise/ui/tabs";

export default function Demo() {
  return (
    <Tabs defaultValue="goods" className="w-full max-w-md">
      <TabsList aria-label="Parts of the order">
        <Tab value="goods">
          <IconBox />
          Goods
        </Tab>
        <Tab value="papers">
          <IconFile />
          Papers
        </Tab>
        <Tab value="talk">
          <IconMessage />
          Remarks
        </Tab>
      </TabsList>
      <TabPanel value="goods">36 pipes of 6 inch, in 3 bundles.</TabPanel>
      <TabPanel value="papers">The mill certificate and the packing list.</TabPanel>
      <TabPanel value="talk">Nobody has written yet.</TabPanel>
    </Tabs>
  );
}
