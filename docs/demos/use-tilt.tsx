import { useTilt } from "@/registry/paradise/hooks/use-tilt";

export default function Demo() {
  const { ref, area } = useTilt({ max: 14 });
  return (
    <div ref={area} className="touch-pan-y">
      <div
        ref={ref}
        className="w-56 rounded-(--r-box) border-2 border-dashed border-edge bg-card p-5 text-card-foreground"
      >
        <p className="text-sm text-muted-foreground">Row 7, seat 12</p>
        <p className="mt-1 font-heading text-2xl font-extrabold">The late show</p>
        <p className="mt-6 text-sm font-semibold">Friday, half past nine</p>
      </div>
    </div>
  );
}
