"use client";
import {
  IconArrowLeft,
  IconEye,
  IconEyeOff,
  IconLock,
  IconMail,
  IconTruckDelivery,
} from "@tabler/icons-react";
import * as React from "react";
import { flange, pipestack, valve, warehouse } from "@/registry/paradise/lib/glyphs";
import { Turn } from "@/registry/paradise/lib/motion";
import { Button } from "@/registry/paradise/ui/button";
import { Checkbox } from "@/registry/paradise/ui/checkbox";
import { Drawing } from "@/registry/paradise/ui/empty";
import { Field, FieldError, FieldHelp, FieldItem, FieldLabel } from "@/registry/paradise/ui/field";
import { Form } from "@/registry/paradise/ui/form";
import { Glyph } from "@/registry/paradise/ui/glyph";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/registry/paradise/ui/input-group";
import { Link } from "@/registry/paradise/ui/link";
import {
  NavigationMenu,
  NavigationMenuCard,
  NavigationMenuItem,
  NavigationMenuLink,
} from "@/registry/paradise/ui/navigation-menu";
import { OtpField } from "@/registry/paradise/ui/otp-field";
import { Separator } from "@/registry/paradise/ui/separator";

/** `onSignIn` gets the mail and, in the second step, the code. Give back a text when something is wrong. */
export function SignIn({
  onSignIn,
  logo = <Glyph icon={pipestack} filled className="size-7 text-primary" />,
  name = "Example Pipe Co.",
}: {
  onSignIn?: (
    step: "password" | "code",
    values: Record<string, unknown>,
  ) => Promise<string | undefined>;
  /** Your logo, 28 pixels high, and the name beside it. */
  logo?: React.ReactNode;
  name?: string;
}) {
  const [step, setStep] = React.useState<"password" | "code">("password");
  const [seen, setSeen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [wrong, setWrong] = React.useState<Record<string, string>>({});
  const main = React.useRef<HTMLElement>(null);
  const first = React.useRef(true);
  // The keys go on in the step that came, not at the top of the page.
  React.useEffect(() => {
    if (!first.current) main.current?.querySelector("input")?.focus();
    first.current = false;
  }, [step]);
  const send = async (values: Record<string, unknown>) => {
    setBusy(true);
    const error = await (onSignIn?.(step, values) ??
      new Promise<undefined>((r) => setTimeout(r, 700)));
    setBusy(false);
    if (error) setWrong({ [step]: error });
    else if (step === "password") setStep("code");
    else location.hash = "/screens/dashboard";
  };
  return (
    <div className="grid min-h-dvh bg-card lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-5 py-4 sm:px-10">
        <header className="flex items-center gap-4">
          <span className="flex items-center gap-2 font-heading font-(weight:--w-title)">
            {logo}
            <span className="max-sm:sr-only">{name}</span>
          </span>
          <NavigationMenu className="ml-auto" aria-label="Site">
            <NavigationMenuItem label="Goods">
              <NavigationMenuCard
                href="#/screens/product"
                title="Flanges"
                icon={<Glyph icon={flange} />}
              >
                Weld neck, slip on, blind
              </NavigationMenuCard>
              <NavigationMenuCard
                href="#/screens/product"
                title="Valves"
                icon={<Glyph icon={valve} />}
              >
                Gate, ball, butterfly
              </NavigationMenuCard>
            </NavigationMenuItem>
            <NavigationMenuItem label="Service">
              <NavigationMenuCard
                href="#/screens/orders"
                title="Delivery"
                icon={<IconTruckDelivery />}
              >
                Our trucks, six days a week
              </NavigationMenuCard>
              <NavigationMenuCard
                href="#/screens/orders"
                title="Storage"
                icon={<Glyph icon={warehouse} />}
              >
                We keep it until you need it
              </NavigationMenuCard>
            </NavigationMenuItem>
            <NavigationMenuLink href="#/screens/sign-in" className="max-sm:hidden">
              Help
            </NavigationMenuLink>
          </NavigationMenu>
        </header>
        <main
          ref={main}
          className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10"
        >
          <Turn as="div" way="side" on={step === "code" ? 1 : 0}>
            {step === "password" ? (
              <Form errors={wrong} onFormSubmit={(v) => void send(v)} className="gap-5">
                <div>
                  <h1 className="text-3xl font-heading font-(weight:--w-title) tracking-(--track-title)">
                    Sign in
                  </h1>
                  <p className="mt-1 text-muted-foreground">Welcome back to the yard.</p>
                </div>
                <Field name="mail">
                  <FieldLabel>Mail</FieldLabel>
                  <InputGroup>
                    <InputGroupAddon>
                      <IconMail />
                    </InputGroupAddon>
                    <InputGroupInput
                      type="email"
                      required
                      autoComplete="username"
                      placeholder="name@example.com"
                      defaultValue="mira@example.com"
                    />
                  </InputGroup>
                  <FieldError match="valueMissing">Your mail address is missing</FieldError>
                  <FieldError match="typeMismatch">That is not a mail address</FieldError>
                </Field>
                <Field name="password">
                  <div className="flex items-baseline justify-between">
                    <FieldLabel>Password</FieldLabel>
                    <Link
                      href="#/screens/sign-in"
                      className="text-(length:--fs-small) font-semibold"
                    >
                      Forgotten?
                    </Link>
                  </div>
                  <InputGroup>
                    <InputGroupAddon>
                      <IconLock />
                    </InputGroupAddon>
                    <InputGroupInput
                      type={seen ? "text" : "password"}
                      required
                      minLength={8}
                      autoComplete="current-password"
                      defaultValue="not a real one"
                    />
                    <InputGroupButton
                      aria-label={seen ? "Hide the password" : "Show the password"}
                      aria-pressed={seen}
                      onClick={() => setSeen(!seen)}
                    >
                      <Turn on={seen} way="pop" className="flex">
                        {seen ? <IconEyeOff /> : <IconEye />}
                      </Turn>
                    </InputGroupButton>
                  </InputGroup>
                  <FieldError />
                </Field>
                <FieldItem>
                  <Checkbox name="stay" defaultChecked />
                  <FieldLabel>Stay signed in on this computer</FieldLabel>
                </FieldItem>
                <Button type="submit" size="lg" loading={busy}>
                  Sign in
                </Button>
                <Separator label="or" />
                <Button variant="outline" size="lg">
                  <IconMail />
                  Send me a link
                </Button>
              </Form>
            ) : (
              <Form errors={wrong} onFormSubmit={(v) => void send(v)} className="gap-5">
                <div>
                  <h1 className="text-3xl font-heading font-(weight:--w-title) tracking-(--track-title)">
                    Your code
                  </h1>
                  <p className="mt-1 text-muted-foreground">
                    We sent six numbers to mira@example.com.
                  </p>
                </div>
                <Field name="code">
                  <FieldLabel>Code</FieldLabel>
                  <OtpField split={3} required autoSubmit />
                  <FieldHelp>It works for ten minutes.</FieldHelp>
                  <FieldError />
                </Field>
                <Button type="submit" size="lg" loading={busy}>
                  Go on
                </Button>
                <Button variant="ghost" onClick={() => setStep("password")}>
                  <IconArrowLeft />
                  Another address
                </Button>
              </Form>
            )}
          </Turn>
        </main>
      </div>
      <aside aria-hidden className="relative hidden overflow-hidden bg-[#f5c400] lg:block">
        <Glyph icon={flange} className="absolute -top-28 -right-28 size-110 text-[#15181e]/8" />
        <div className="absolute inset-x-0 bottom-0 h-[24%] bg-[#dfb200]" />
        <Drawing
          of="line"
          className="absolute bottom-[13%] left-1/2 h-auto w-[72%] max-w-xl -translate-x-1/2 text-[#15181e] [--card:#fbf6ec] [--muted:#f3dd86] [--primary:#d2161d]"
        />
      </aside>
    </div>
  );
}
