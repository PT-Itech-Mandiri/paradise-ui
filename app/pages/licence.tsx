import type * as React from "react";
import { Card, CardBody, CardHeader, CardTitle } from "@/registry/paradise/ui/card";
import { Link } from "@/registry/paradise/ui/link";
import { PageHeader } from "@/registry/paradise/ui/top-bar";

const Lines = ({ title, children }: { title: string; children: string[] }) => (
  <Card>
    <CardHeader>
      <CardTitle render="h2">{title}</CardTitle>
    </CardHeader>
    <CardBody>
      <ul className="m-0 flex list-disc flex-col gap-2 pl-5 leading-relaxed">
        {children.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
    </CardBody>
  </Card>
);
const P = (props: React.ComponentProps<"p">) => (
  <p className="m-0 max-w-[68ch] leading-relaxed text-muted-foreground" {...props} />
);
export default function Licence() {
  return (
    <article className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <PageHeader title="Licence" note="In plain words. The text in the file is what counts." />
      <div className="grid gap-5 md:grid-cols-2">
        <Lines title="You may">
          {[
            "Use it for free, for yourself, at work and for clients",
            "Change every part",
            "Put it in a product or a website that you sell",
            "Keep what you make: a project from a starter is yours",
          ]}
        </Lines>
        <Lines title="You may not">
          {[
            "Sell it as a UI kit, a component library, a theme or a set of templates",
            "Take out the notice of the licence when you pass the parts on",
            "Use the name Paradise, the logo, or the characters Pipo, Flo and Flavo as your own",
          ]}
        </Lines>
      </div>
      <P>
        The licence is MIT with the Commons Clause, held by PT Paradise Perkasa. The source is there
        for everybody to read and change. Because it may not be sold as it is, it is not open source
        by the usual definition.
      </P>
      <P>
        The parts called Pipo and Mascot empty state show the characters. They are here so you can
        see them at work. Leave them out of a product of your own.
      </P>
      <P>It comes without a warranty: test what you build with it.</P>
      <P>
        <Link href={`${import.meta.env.BASE_URL}LICENSE.txt`}>The whole licence</Link>
        {" · "}
        <Link href={`${import.meta.env.BASE_URL}THIRD-PARTY.txt`}>
          What Paradise UI is built on, with its notices
        </Link>
      </P>
    </article>
  );
}
