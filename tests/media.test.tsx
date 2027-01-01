import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { afterEach, expect, test, vi } from "vite-plus/test";
import {
  Carousel,
  CarouselNext,
  CarouselPages,
  CarouselPlay,
  CarouselPrevious,
  CarouselSlide,
  CarouselThumbnails,
  CarouselViewport,
} from "@/registry/paradise/ui/carousel";
import { fileKind, FilePreview } from "@/registry/paradise/ui/file-preview";
import { Gallery } from "@/registry/paradise/ui/gallery";
import { ImageCompare } from "@/registry/paradise/ui/image-compare";
import { Lightbox, LightboxContent, LightboxTrigger } from "@/registry/paradise/ui/lightbox";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const ITEMS = [1, 2, 3, 4, 5].map((n) => ({
  src: `data:image/svg+xml,${n}`,
  alt: `drawing ${n}`,
  caption: `Caption ${n}`,
}));
const current = () =>
  screen.getByRole("navigation", { name: "Slides" }).querySelector("[aria-current]")?.textContent;

function Slides(props: { loop?: boolean; autoplay?: number; onIndexChange?: (i: number) => void }) {
  return (
    <Carousel label="Drawings" {...props}>
      <CarouselViewport>
        {ITEMS.map((i) => (
          <CarouselSlide key={i.alt}>{i.alt}</CarouselSlide>
        ))}
      </CarouselViewport>
      <CarouselPrevious />
      <CarouselPages />
      <CarouselPlay />
      <CarouselNext />
      <CarouselThumbnails items={ITEMS} />
    </Carousel>
  );
}

test("a carousel goes on by buttons, numbers, thumbnails and keys, and stops at the ends", async () => {
  const user = userEvent.setup();
  const told = vi.fn();
  render(<Slides onIndexChange={told} />);
  const previous = screen.getByRole("button", { name: "Previous slide" });
  expect(previous.getAttribute("aria-disabled")).toBe("true");
  expect(screen.queryByRole("button", { name: "Stop the slides" })).toBeNull();
  await user.click(screen.getByRole("button", { name: "Next slide" }));
  expect(current()).toBe("2");
  await user.click(screen.getByRole("button", { name: "Slide 4" }));
  expect(current()).toBe("4");
  await user.click(screen.getByRole("button", { name: "Show drawing 1" }));
  expect(current()).toBe("1");
  await user.keyboard("{ArrowRight}{ArrowRight}");
  expect(current()).toBe("3");
  await user.keyboard("{End}{ArrowRight}");
  expect(current()).toBe("5");
  await user.keyboard("{Home}{ArrowLeft}");
  expect(current()).toBe("1");
  expect(told).toHaveBeenLastCalledWith(0);
});
test("with loop the last leads to the first", async () => {
  const user = userEvent.setup();
  render(<Slides loop />);
  await user.click(screen.getByRole("button", { name: "Previous slide" }));
  await waitFor(() => expect(current()).toBe("5"));
});
test("autoplay moves only when asked, and waits under the mouse, with the focus and when stopped", async () => {
  vi.useFakeTimers();
  const { act } = React;
  const pass = () => act(() => vi.advanceTimersByTime(1000));
  const { rerender } = render(<Slides />);
  await pass();
  expect(current()).toBe("1");
  rerender(<Slides autoplay={1000} />);
  await pass();
  expect(current()).toBe("2");
  const box = screen.getByRole("region", { name: "Drawings" });
  fireEvent.pointerEnter(box, { pointerType: "mouse" });
  await pass();
  expect(current()).toBe("2");
  fireEvent.pointerLeave(box);
  fireEvent.focus(screen.getByRole("button", { name: "Next slide" }));
  await pass();
  expect(current()).toBe("2");
  fireEvent.blur(screen.getByRole("button", { name: "Next slide" }));
  await pass();
  expect(current()).toBe("3");
  fireEvent.click(screen.getByRole("button", { name: "Stop the slides" }));
  await pass();
  expect(current()).toBe("3");
});

const open = () => screen.getByRole("dialog");
const shown = () => within(open()).getByRole("img").getAttribute("alt");
const zoomed = () => Number(open().querySelector("[data-zoom]")?.getAttribute("data-zoom"));

test("the lightbox opens where asked, goes on with the keys, zooms and saves", async () => {
  const user = userEvent.setup();
  const clicked = vi.fn();
  render(
    <Lightbox items={ITEMS}>
      <LightboxTrigger index={1} onClick={clicked}>
        Look
      </LightboxTrigger>
      <LightboxContent />
    </Lightbox>,
  );
  await user.click(screen.getByRole("button", { name: "Look" }));
  expect(clicked).toHaveBeenCalledOnce();
  expect(shown()).toBe("drawing 2");
  expect(within(open()).getByText("Caption 2")).toBeTruthy();
  await user.keyboard("{ArrowRight}");
  expect(shown()).toBe("drawing 3");
  await user.keyboard("+");
  expect(zoomed()).toBe(1.5);
  // Zoomed in, the arrows move the picture.
  await user.keyboard("{ArrowRight}");
  expect(shown()).toBe("drawing 3");
  await user.keyboard("0");
  expect(zoomed()).toBe(1);
  fireEvent.doubleClick(open().querySelector("[data-zoom]")!);
  expect(zoomed()).toBe(2.5);
  fireEvent.wheel(open().querySelector("[data-zoom]")!, { deltaY: 10_000 });
  expect(zoomed()).toBe(1);
  await user.keyboard("{End}");
  expect(shown()).toBe("drawing 5");
  expect(zoomed()).toBe(1);
  const next = within(open()).getByRole("button", { name: "Next" });
  expect(next.getAttribute("aria-disabled")).toBe("true");
  expect(within(open()).getByRole("link", { name: "Download" }).getAttribute("href")).toBe(
    ITEMS[4]?.src,
  );
  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});
test("a swipe turns the page, two fingers zoom and never turn it", async () => {
  render(
    <Lightbox items={ITEMS} defaultOpen>
      <LightboxContent />
    </Lightbox>,
  );
  const stage = () => open().querySelector("[data-zoom]")!;
  const at = (x: number, pointerId = 1) => ({ pointerId, button: 0, clientX: x, clientY: 0 });
  fireEvent.pointerDown(stage(), at(200));
  fireEvent.pointerUp(stage(), at(50));
  expect(shown()).toBe("drawing 2");
  fireEvent.pointerDown(stage(), at(100));
  fireEvent.pointerDown(stage(), at(200, 2));
  fireEvent.pointerMove(stage(), at(400, 2));
  expect(zoomed()).toBeGreaterThan(2);
  fireEvent.pointerUp(stage(), at(400, 2));
  fireEvent.pointerUp(stage(), at(100));
  expect(shown()).toBe("drawing 2");
});
test("a video has controls and no zoom", () => {
  render(
    <Lightbox items={[{ src: "data:video/mp4,", alt: "a clip", type: "video" }]} defaultOpen>
      <LightboxContent />
    </Lightbox>,
  );
  expect(open().querySelector("video")?.controls).toBe(true);
  expect(within(open()).queryByRole("button", { name: "Zoom in" })).toBeNull();
});

const tiles = () =>
  within(screen.getByRole("list", { name: "Drawings" }))
    .getAllByRole("button")
    .map((b) => b.getAttribute("aria-label"));
test("a gallery comes in pages, and the large view turns the page behind it", async () => {
  const user = userEvent.setup();
  render(<Gallery label="Drawings" items={ITEMS} size={2} />);
  expect(tiles()).toEqual(["Open drawing 1", "Open drawing 2"]);
  await user.click(screen.getByRole("button", { name: "Page 2" }));
  expect(tiles()).toEqual(["Open drawing 3", "Open drawing 4"]);
  await user.click(screen.getByRole("button", { name: "Open drawing 4" }));
  expect(shown()).toBe("drawing 4");
  await user.keyboard("{ArrowRight}");
  expect(shown()).toBe("drawing 5");
  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(tiles()).toEqual(["Open drawing 5"]);
  await waitFor(() =>
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Open drawing 5"),
  );
});

test("the kind of a file comes from its type, else from its name", () => {
  expect(fileKind("a.PNG")).toBe("image");
  expect(fileKind("a.mov")).toBe("video");
  expect(fileKind("a.wav")).toBe("audio");
  expect(fileKind("a.pdf")).toBe("pdf");
  expect(fileKind("a.csv")).toBe("text");
  expect(fileKind("a.zip")).toBe("other");
  expect(fileKind("a.pdf", "text/html")).toBe("text");
  expect(fileKind("a", "application/json")).toBe("text");
});
test("each kind has its own view, and every one can be downloaded", () => {
  const view = (name: string, text?: string) => {
    cleanup();
    return render(<FilePreview name={name} src={`data:,${name}`} text={text} />).container;
  };
  expect(view("a.png").querySelector("img")?.alt).toBe("a.png");
  expect(view("a.mp4").querySelector("video")).toBeTruthy();
  expect(view("a.mp3").querySelector("audio")).toBeTruthy();
  expect(view("a.pdf").querySelector("iframe")?.title).toBe("a.pdf");
  expect(view("a.txt", "<b>plain</b>").querySelector("pre")?.textContent).toBe("<b>plain</b>");
  expect(view("a.bin").textContent).toContain("no preview");
  expect(screen.getAllByRole("link", { name: "Download" })[0]?.getAttribute("download")).toBe(
    "a.bin",
  );
  const broken = view("b.png");
  fireEvent.error(broken.querySelector("img")!);
  expect(broken.textContent).toContain("could not be shown");
});
test("text is fetched when it is not given, and a failure offers the file", async () => {
  const fetched = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(new Response("from far"))
    .mockResolvedValueOnce(new Response("", { status: 404 }));
  const { rerender } = render(<FilePreview name="a.txt" src="/a.txt" />);
  expect(await screen.findByText("from far")).toBeTruthy();
  rerender(<FilePreview name="b.txt" src="/b.txt" />);
  expect(await screen.findByText("This file could not be read.")).toBeTruthy();
  fetched.mockRestore();
});

test("the line of a comparison moves with the keys", async () => {
  const user = userEvent.setup();
  const told = vi.fn();
  const { container } = render(
    <ImageCompare
      before={{ src: "data:,a", alt: "old" }}
      after={{ src: "data:,b", alt: "new" }}
      onValueChange={told}
    />,
  );
  const line = screen.getByRole("slider", { name: "Compare the two pictures" });
  const clip = () =>
    container.querySelector<HTMLElement>("[data-slot=image-compare-before]")!.style.clipPath;
  expect(clip()).toContain("50%");
  line.focus();
  await user.keyboard("{ArrowRight}");
  expect(told).toHaveBeenLastCalledWith(51);
  await user.keyboard("{Home}");
  expect(told).toHaveBeenLastCalledWith(0);
  expect(clip()).toContain("100%");
});
