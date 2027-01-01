import * as React from "react";
import { KeyboardAvoidingView, ScrollView, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Navigate } from "@/registry/paradise/components/app-shell";
import { flange, pipestack, valve, warehouse } from "@/registry/paradise/lib/glyphs";
import {
  IconArrowLeft,
  IconEye,
  IconEyeOff,
  IconLock,
  IconMail,
  IconTruckDelivery,
} from "@/registry/paradise/lib/icons";
import { useTheme } from "@/registry/paradise/lib/theme";
import { Button } from "@/registry/paradise/ui/button";
import { Checkbox } from "@/registry/paradise/ui/checkbox";
import { Drawing } from "@/registry/paradise/ui/empty";
import { FieldHelp, FieldItem, FieldLabel } from "@/registry/paradise/ui/field";
import { Form, FormField, FormSubmit } from "@/registry/paradise/ui/form";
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
import { Text } from "@/registry/paradise/ui/text";

type Step = "password" | "code";

/** `onSignIn` gets the mail and, in the second step, the code. Give back a text when something is wrong. */
export function SignIn({
  onSignIn,
  onNavigate,
  logo,
  name = "Pipe trade",
}: {
  onSignIn?: (step: Step, values: Record<string, unknown>) => Promise<string | undefined>;
  onNavigate?: Navigate;
  /** Your logo, 28 points high, and the name beside it. */
  logo?: React.ReactNode;
  name?: string;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const aside = window.width >= 1024;
  const [step, setStep] = React.useState<Step>("password");
  const [seen, setSeen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [wrong, setWrong] = React.useState<Record<string, string>>({});
  const [mail, setMail] = React.useState("lead@example.com");
  const send = async (values: Record<string, unknown>) => {
    setBusy(true);
    const error = await (onSignIn?.(step, values) ??
      new Promise<undefined>((r) => setTimeout(r, 700)));
    setBusy(false);
    if (error) setWrong({ [step === "password" ? "password" : "code"]: error });
    else if (step === "password") setStep("code");
    else onNavigate?.("dashboard");
  };
  const heading = (title: string, line: string) => (
    <View style={{ gap: 4 }}>
      <Text role="display">{title}</Text>
      <Text ink="mutedForeground">{line}</Text>
    </View>
  );
  const to = (page: string) => () => onNavigate?.(page);
  return (
    <View style={{ flex: 1, flexDirection: "row", backgroundColor: t.colors.card }}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            flexGrow: 1,
            paddingTop: insets.top + 16,
            paddingBottom: insets.bottom + 16,
            paddingHorizontal: window.width >= 640 ? 40 : 20,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12, zIndex: 1 }}>
            <View
              accessible
              accessibilityLabel={name}
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              {logo ?? <Glyph icon={pipestack} filled size={28} color={t.colors.primary} />}
              {window.width >= 640 && <Text role="heading">{name}</Text>}
            </View>
            <NavigationMenu accessibilityLabel="Site" style={{ marginStart: "auto" }}>
              <NavigationMenuItem label="Goods">
                <NavigationMenuCard
                  title="Flanges"
                  icon={<Glyph icon={flange} />}
                  onPress={to("product")}
                >
                  Weld neck, slip on, blind
                </NavigationMenuCard>
                <NavigationMenuCard
                  title="Valves"
                  icon={<Glyph icon={valve} />}
                  onPress={to("product")}
                >
                  Gate, ball, butterfly
                </NavigationMenuCard>
              </NavigationMenuItem>
              <NavigationMenuItem label="Service">
                <NavigationMenuCard
                  title="Delivery"
                  icon={<IconTruckDelivery />}
                  onPress={to("orders")}
                >
                  Our trucks, six days a week
                </NavigationMenuCard>
                <NavigationMenuCard
                  title="Storage"
                  icon={<Glyph icon={warehouse} />}
                  onPress={to("orders")}
                >
                  We keep it until you need it
                </NavigationMenuCard>
              </NavigationMenuItem>
              {window.width >= 480 && <NavigationMenuLink>Help</NavigationMenuLink>}
            </NavigationMenu>
          </View>
          <View
            style={{
              flexGrow: 1,
              justifyContent: "center",
              width: "100%",
              maxWidth: 384,
              alignSelf: "center",
              paddingVertical: 40,
            }}
          >
            {step === "password" ? (
              <Form key="password" errors={wrong} onFormSubmit={(v) => void send(v)}>
                {heading("Sign in", "Welcome back to the yard.")}
                <FormField
                  name="mail"
                  value={mail}
                  onValueChange={setMail}
                  required
                  pattern={/^[^\s@]+@[^\s@]+\.[^\s@]+$/}
                  messages={{
                    valueMissing: "Your mail address is missing",
                    patternMismatch: "That is not a mail address",
                  }}
                >
                  {({ input, invalid }) => (
                    <>
                      <FieldLabel>Mail</FieldLabel>
                      <InputGroup invalid={invalid}>
                        <InputGroupAddon>
                          <IconMail />
                        </InputGroupAddon>
                        <InputGroupInput
                          inputMode="email"
                          autoCapitalize="none"
                          autoComplete="username"
                          placeholder="name@example.com"
                          {...input}
                        />
                      </InputGroup>
                    </>
                  )}
                </FormField>
                <FormField name="password" defaultValue="not a real one" required minLength={8}>
                  {({ input, invalid }) => (
                    <>
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <FieldLabel>Password</FieldLabel>
                        <Text role="small">
                          <Link onPress={() => undefined}>Forgotten?</Link>
                        </Text>
                      </View>
                      <InputGroup invalid={invalid}>
                        <InputGroupAddon>
                          <IconLock />
                        </InputGroupAddon>
                        <InputGroupInput
                          secureTextEntry={!seen}
                          autoCapitalize="none"
                          autoComplete="current-password"
                          {...input}
                        />
                        <InputGroupButton
                          accessibilityLabel={seen ? "Hide the password" : "Show the password"}
                          onPress={() => setSeen(!seen)}
                        >
                          {seen ? <IconEyeOff /> : <IconEye />}
                        </InputGroupButton>
                      </InputGroup>
                    </>
                  )}
                </FormField>
                <FormField<boolean> name="stay" defaultValue>
                  {({ value, set }) => (
                    <FieldItem>
                      <Checkbox checked={value} onCheckedChange={set} />
                      <FieldLabel>Stay signed in on this device</FieldLabel>
                    </FieldItem>
                  )}
                </FormField>
                <FormSubmit size="lg" loading={busy}>
                  Sign in
                </FormSubmit>
                <Separator label="or" />
                <Button variant="outline" size="lg">
                  <IconMail />
                  Send me a link
                </Button>
              </Form>
            ) : (
              <Form key="code" errors={wrong} onFormSubmit={(v) => void send(v)}>
                {heading("Your code", `We sent six numbers to ${mail}.`)}
                <FormField
                  name="code"
                  required
                  minLength={6}
                  messages={{
                    valueMissing: "Type the six numbers",
                    tooShort: "Type the six numbers",
                  }}
                >
                  {({ value, set, invalid }) => (
                    <>
                      <FieldLabel>Code</FieldLabel>
                      <OtpField
                        split={3}
                        autoFocus
                        invalid={invalid}
                        value={value}
                        onValueChange={set}
                        onValueComplete={(code) => void send({ code })}
                      />
                      <FieldHelp>It works for ten minutes.</FieldHelp>
                    </>
                  )}
                </FormField>
                <FormSubmit size="lg" loading={busy}>
                  Go on
                </FormSubmit>
                <Button variant="ghost" onPress={() => setStep("password")}>
                  <IconArrowLeft />
                  Another address
                </Button>
              </Form>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      {aside && (
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{ flex: 1.05, overflow: "hidden", backgroundColor: "#f5c400" }}
        >
          <View style={{ position: "absolute", top: -112, right: -112, opacity: 0.08 }}>
            <Glyph icon={flange} size={440} color="#15181e" />
          </View>
          <View
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: "24%",
              backgroundColor: "#dfb200",
            }}
          />
          <View
            style={{ position: "absolute", left: 0, right: 0, bottom: "13%", alignItems: "center" }}
          >
            <Drawing of="line" size={220} color="#15181e" />
          </View>
        </View>
      )}
    </View>
  );
}
