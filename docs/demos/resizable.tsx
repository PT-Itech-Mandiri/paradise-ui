import { ResizableGroup, ResizableHandle, ResizablePanel } from "@/registry/paradise/ui/resizable";

export default function Demo() {
  return (
    <div className="h-56 w-full max-w-xl overflow-hidden rounded-(--r-field) border border-edge bg-card">
      <ResizableGroup>
        <ResizablePanel defaultSize="35%" minSize="20%" className="p-4">
          Orders
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel minSize="30%" className="p-4">
          The order that is open
        </ResizablePanel>
      </ResizableGroup>
    </div>
  );
}
