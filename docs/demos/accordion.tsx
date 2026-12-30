import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/paradise/ui/accordion";

export default function Demo() {
  return (
    <Accordion defaultValue={["cut"]} className="max-w-md">
      <AccordionItem value="cut">
        <AccordionTrigger>Do you cut pipe to length?</AccordionTrigger>
        <AccordionContent>Yes, from 30 cm. The cut is free from ten pieces.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="papers">
        <AccordionTrigger>Do I get a mill certificate?</AccordionTrigger>
        <AccordionContent>With every heat, as EN 10204 type 3.1.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="paint" disabled>
        <AccordionTrigger>Do you paint?</AccordionTrigger>
        <AccordionContent>From February.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
