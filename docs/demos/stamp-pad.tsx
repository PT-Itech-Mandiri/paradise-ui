import { StampPad } from "@/registry/paradise/ui/stamp-pad";

export default function Demo() {
  return (
    <StampPad
      label="Quotation Q-2211"
      by="R. Place"
      on="14 Jan 2027"
      options={[
        { value: "yes", label: "Approve", mark: "Approved", tone: "teal" },
        { value: "no", label: "Reject", mark: "Rejected", tone: "red" },
      ]}
    />
  );
}
