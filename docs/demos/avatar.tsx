import { Avatar, AvatarGroup } from "@/registry/paradise/ui/avatar";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center gap-5">
      <Avatar name="Ada Flange" size="sm" />
      <Avatar name="Mira Gasket" status="online" />
      <Avatar name="Rudi Elbow" size="lg" status="away" />
      <Avatar name="Tom Valve" size="xl" />
      <AvatarGroup
        names={[
          "Ada Flange",
          "Mira Gasket",
          "Rudi Elbow",
          "Tom Valve",
          "Sari Weldneck",
          "Budi Reducer",
        ]}
      />
    </div>
  );
}
