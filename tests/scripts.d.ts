declare module "*/cloud-ui.mjs" {
  export function found(path: string, text: string, people?: string[]): string[];
  export function untar(tarball: Uint8Array): Generator<[string, Buffer]>;
  export function check(
    out: string,
    people: string[],
  ): { bad: string[]; files: number; size: number };
  export function headers(html: string): string;
  export function serve(out: string, port: number): Promise<import("node:http").Server>;
}
