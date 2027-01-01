import * as React from "react";
import { View } from "react-native";
import { AppShell, type Navigate } from "@/registry/paradise/components/app-shell";
import { IconColumns3, IconUpload } from "@/registry/paradise/lib/icons";
import { Beside } from "@/registry/paradise/lib/layout";
import { Picture } from "@/registry/paradise/lib/picture";
import { Press } from "@/registry/paradise/lib/press";
import { useTheme } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";
import {
  Card,
  CardAction,
  CardBody,
  CardHeader,
  CardText,
  CardTitle,
} from "@/registry/paradise/ui/card";
import {
  Carousel,
  CarouselNext,
  CarouselPages,
  CarouselPrevious,
  CarouselSlide,
  CarouselThumbnails,
  CarouselViewport,
} from "@/registry/paradise/ui/carousel";
import { ColorPicker } from "@/registry/paradise/ui/color-picker";
import { type ChooserColumn, ColumnChooser } from "@/registry/paradise/ui/column-chooser";
import { CopyButton } from "@/registry/paradise/ui/copy-button";
import { Drawing, Empty } from "@/registry/paradise/ui/empty";
import { fileSize } from "@/registry/paradise/ui/file-item";
import { FilePreview } from "@/registry/paradise/ui/file-preview";
import {
  FilterAdd,
  FilterBar,
  FilterChip,
  FilterChips,
  FilterClear,
} from "@/registry/paradise/ui/filter-bar";
import { Gallery } from "@/registry/paradise/ui/gallery";
import { ImageCompare } from "@/registry/paradise/ui/image-compare";
import { Lightbox, LightboxContent, LightboxTrigger } from "@/registry/paradise/ui/lightbox";
import { MenuItem } from "@/registry/paradise/ui/menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/paradise/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/paradise/ui/table";
import { toast } from "@/registry/paradise/ui/toast";
import { PageHeader } from "@/registry/paradise/ui/top-bar";
import { type Job, UploadDock } from "@/registry/paradise/ui/upload-dock";
import { COLOURS, type Doc, DOCS, NOTE, PICTURES, WELD } from "./data";

type Column = ChooserColumn & { id: "name" | "kind" | "by" | "size" | "added" };
const COLUMNS: Column[] = [
  { id: "name", label: "Name", locked: true },
  { id: "kind", label: "Kind" },
  { id: "by", label: "Added by" },
  { id: "size", label: "Size" },
  { id: "added", label: "Added" },
];
const cellOf = (doc: Doc, id: Column["id"]) => (id === "size" ? fileSize(doc.size) : doc[id]);

const SLIDES = PICTURES.slice(0, 5);
const FILTERS = {
  Kind: ["Drawing", "Photo", "Report"],
  By: ["Welder", "Fitter", "Inspector"],
} as const;
type Filter = { name: keyof typeof FILTERS; value: string };
const JOBS: Job[] = [
  { id: "a", name: "weld-root.jpg", status: "running", progress: 35, note: "2.1 MB" },
  { id: "b", name: "line-12.pdf", status: "queued", note: "480 KB" },
  { id: "c", name: "count-sheet.csv", status: "error", error: "The connection broke" },
  { id: "d", name: "fit-up.jpg", status: "done" },
];

export function Library({ onNavigate }: { onNavigate?: Navigate }) {
  const t = useTheme();
  const [filters, setFilters] = React.useState<Filter[]>([{ name: "Kind", value: "Photo" }]);
  const [columns, setColumns] = React.useState(COLUMNS);
  const [colour, setColour] = React.useState(COLOURS[0]!.value);
  const [jobs, setJobs] = React.useState(JOBS);
  const running = jobs.some((j) => j.status === "running" || j.status === "queued");
  React.useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setJobs((list) => {
        const next = list.map((j): Job => {
          if (j.status !== "running") return j;
          const progress = (j.progress ?? 0) + 5;
          return progress >= 100 ? { ...j, status: "done", progress: 100 } : { ...j, progress };
        });
        const waiting = next.findIndex((j) => j.status === "queued");
        if (waiting >= 0 && !next.some((j) => j.status === "running"))
          next[waiting] = { ...next[waiting]!, status: "running", progress: 0 };
        return next;
      });
    }, 900);
    return () => clearInterval(timer);
  }, [running]);
  const patch = (id: string, to: Partial<Job>) =>
    setJobs((list) => list.map((j) => (j.id === id ? { ...j, ...to } : j)));
  const drop = (job: Job) => setJobs((list) => list.filter((j) => j.id !== job.id));

  const add = (filter: Filter) =>
    setFilters((list) => [...list.filter((f) => f.name !== filter.name), filter]);
  const docs = DOCS.filter((d) =>
    filters.every((f) => (f.name === "Kind" ? d.kind : d.by) === f.value),
  );
  const shown = columns.filter((c) => c.locked || !c.hidden);

  return (
    <AppShell
      page="library"
      crumbs={[{ label: "Home", page: "dashboard" }, { label: "Library" }]}
      onNavigate={onNavigate}
    >
      <PageHeader title="Library" note="Pictures, drawings and reports of the workshop">
        <Button
          onPress={() =>
            setJobs((list) => [
              ...list,
              { id: String(Date.now()), name: `photo-${list.length + 1}.jpg`, status: "queued" },
            ])
          }
        >
          <IconUpload />
          Add files
        </Button>
      </PageHeader>
      <Beside from={840} share={[2, 1]} style={{ alignItems: "flex-start" }}>
        <View style={{ gap: t.size.gapBox }}>
          <Card>
            <CardHeader>
              <CardTitle>This week</CardTitle>
              <CardText>Press a picture to look closer</CardText>
            </CardHeader>
            <CardBody>
              <Lightbox items={SLIDES}>
                <Carousel label="This week">
                  <CarouselViewport>
                    {SLIDES.map((item, i) => (
                      <CarouselSlide key={item.src}>
                        <LightboxTrigger
                          index={i}
                          render={
                            <Press
                              accessibilityRole="button"
                              accessibilityLabel={`Open ${item.alt}`}
                              style={{
                                borderRadius: t.radius.box,
                                overflow: "hidden",
                                backgroundColor: t.colors.muted,
                              }}
                            />
                          }
                        >
                          <Picture
                            src={item.src}
                            alt=""
                            style={{ width: "100%", aspectRatio: 16 / 9 }}
                          />
                        </LightboxTrigger>
                      </CarouselSlide>
                    ))}
                  </CarouselViewport>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                    }}
                  >
                    <CarouselPrevious />
                    <CarouselPages />
                    <CarouselNext />
                  </View>
                  <CarouselThumbnails items={SLIDES} />
                </Carousel>
                <LightboxContent label="This week" />
              </Lightbox>
            </CardBody>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>All pictures</CardTitle>
            </CardHeader>
            <CardBody>
              <Gallery label="All pictures" items={PICTURES} size={8} noun="pictures" />
            </CardBody>
          </Card>
          <Card style={{ overflow: "hidden" }}>
            <CardHeader>
              <CardTitle>Files</CardTitle>
              <CardAction>
                <Popover>
                  <PopoverTrigger render={<Button variant="outline" size="sm" />}>
                    <IconColumns3 />
                    Columns
                  </PopoverTrigger>
                  <PopoverContent align="end" style={{ width: 240, padding: 8 }}>
                    <ColumnChooser columns={columns} onColumnsChange={setColumns} />
                  </PopoverContent>
                </Popover>
              </CardAction>
            </CardHeader>
            <CardBody style={{ gap: 12 }}>
              <FilterBar>
                <FilterChips>
                  {filters.map((f) => (
                    <FilterChip
                      key={f.name}
                      name={f.name}
                      value={f.value}
                      onRemove={() => setFilters((list) => list.filter((x) => x.name !== f.name))}
                    />
                  ))}
                </FilterChips>
                <FilterAdd>
                  {Object.entries(FILTERS).flatMap(([name, values]) =>
                    values.map((value) => (
                      <MenuItem
                        key={`${name} ${value}`}
                        onPress={() => add({ name: name as Filter["name"], value })}
                      >
                        {`${name}: ${value}`}
                      </MenuItem>
                    )),
                  )}
                </FilterAdd>
                {filters.length > 0 && <FilterClear onPress={() => setFilters([])} />}
              </FilterBar>
              {docs.length ? (
                <Table label="Files" stickFirst>
                  <TableHead>
                    <TableRow>
                      {shown.map((c) => (
                        <TableHeader key={c.id}>{c.label}</TableHeader>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {docs.map((d) => (
                      <TableRow key={d.id}>
                        {shown.map((c) => (
                          <TableCell key={c.id}>{cellOf(d, c.id)}</TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <Empty title="No file fits" picture={<Drawing of="joint" size={96} />} />
              )}
            </CardBody>
          </Card>
        </View>
        <View style={{ gap: t.size.gapBox }}>
          <UploadDock
            style={{ width: "100%", maxWidth: "100%" }}
            jobs={jobs}
            onCancel={drop}
            onRemove={drop}
            onRetry={(job) => patch(job.id, { status: "queued", error: undefined })}
          />
          <Card>
            <CardHeader>
              <CardTitle>Before and after</CardTitle>
              <CardText>Pull the line across</CardText>
            </CardHeader>
            <CardBody>
              <ImageCompare
                before={WELD.before}
                after={WELD.after}
                style={{ aspectRatio: 4 / 3 }}
              />
            </CardBody>
          </Card>
          <FilePreview
            src={`data:text/plain,${encodeURIComponent(NOTE)}`}
            name="joint-14-check.txt"
            size={NOTE.length}
            text={NOTE}
          />
          <Card>
            <CardHeader>
              <CardTitle>Label colour</CardTitle>
              <CardAction>
                <CopyButton
                  text={colour}
                  label="Copy the colour"
                  onCopy={(value) => toast.add({ title: `Copied ${value}`, type: "success" })}
                />
              </CardAction>
            </CardHeader>
            <CardBody>
              <ColorPicker
                style={{ width: "100%", maxWidth: "100%" }}
                value={colour}
                onValueChange={setColour}
                swatches={COLOURS}
              />
            </CardBody>
          </Card>
        </View>
      </Beside>
    </AppShell>
  );
}
