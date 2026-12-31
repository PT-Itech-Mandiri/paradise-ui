import { IconBox, IconFile, IconMessage } from "@tabler/icons-react";
import { Tab, TabPanel, TabPanels, Tabs, TabsList } from "@/registry/paradise/ui/tabs";

export default function Demo() {
  return (
    <Tabs defaultValue="goods" className="min-h-36 w-full max-w-md">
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
      <TabPanels>
        <TabPanel value="goods">36 pipes of 6 inch, in 3 bundles.</TabPanel>
        <TabPanel value="papers">
          The mill certificate and the packing list. The inspection report follows with the goods,
          and the paint report when the paint is dry.
        </TabPanel>
        <TabPanel value="talk">Nobody has written yet.</TabPanel>
      </TabPanels>
    </Tabs>
  );
}
