/** What paradise.js puts on the page, for TypeScript. */
type ParadiseLook = {
  style: string;
  accent: string;
  density: string | null;
  mode: "light" | "dark";
};
type ParadiseVariant = "info" | "success" | "warning" | "destructive" | "loading";
type ParadiseToast = {
  title: string;
  text?: string;
  variant?: ParadiseVariant;
  action?: { label: string; run: () => void };
  /** How long it stays, in milliseconds. 0 stays until somebody closes it. */
  time?: number;
  /** The same id again changes the one that is there. */
  id?: string;
};
interface Paradise {
  /** A dialog, a drawer or a popover, by its id or itself. */
  open(what: string | Element): void;
  close(what: string | Element): void;
  look(next: Partial<ParadiseLook>): void;
  wearing(): ParadiseLook;
  toast(what: string | ParadiseToast): {
    id: string;
    update(what: Partial<ParadiseToast>): void;
    close(): void;
  };
  /** Numbered pages in a box of their own. Call it again with the new page. */
  pages(
    box: Element,
    how: {
      page: number;
      total: number;
      size?: number;
      noun?: string;
      go?: (page: number) => void;
    },
  ): void;
  /** The errors of a server, or of your own check, on the fields with these names. A name left out is right again. */
  errors(form: string | HTMLFormElement, all?: Record<string, string>): void;
  /** The state of a save bar, by its id or itself, and other words for it. */
  saveBar(
    what: string | Element,
    state: "clean" | "unsaved" | "saving" | "saved" | "failed",
    message?: string,
  ): void;
  /** Opens a lightbox, by its id or itself, at one of its items. */
  lightbox(what: string | Element, index?: number): void;
  /** Adds a job to an upload dock, or changes the one with this id. Only a name brings a new one. */
  upload(
    dock: string | Element,
    job: {
      id: string;
      name?: string;
      status?: "queued" | "running" | "done" | "error";
      progress?: number | null;
      note?: string | null;
      error?: string | null;
    },
  ): void;
  removeUpload(dock: string | Element, id: string): void;
  /** The words of the script, to translate. */
  words: Record<string, unknown>;
}
declare const Paradise: Paradise;
interface Window {
  Paradise: Paradise;
}
