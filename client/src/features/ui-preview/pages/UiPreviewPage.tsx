import { useEffect, useState } from "react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Select,
} from "@routeiq/ui";

const buttonVariants = ["primary", "secondary", "outline", "ghost", "destructive"] as const;
const badgeVariants = ["default", "success", "warning", "danger", "info", "outline"] as const;

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

export default function UiPreviewPage() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const previousTheme = document.documentElement.dataset.theme;
    return () => {
      if (previousTheme) {
        document.documentElement.dataset.theme = previousTheme;
      } else {
        delete document.documentElement.dataset.theme;
      }
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <main className="mx-auto grid max-w-7xl gap-5 p-4 text-foreground sm:p-8">
      <header>
        <h1 className="m-0 text-2xl font-semibold">UI component showcase</h1>
        <p className="mt-2 leading-relaxed text-muted-foreground">
          A live reference for the shared RouteIQ UI components, their variants, and common states.
        </p>
      </header>

      <div className="flex flex-col justify-between gap-4 rounded-md border border-border bg-card p-3 text-sm sm:flex-row sm:items-center sm:p-4">
        <span className="text-muted-foreground">
          Preview theme:{" "}
          <strong className="text-foreground">{theme === "light" ? "Light" : "Dark"}</strong>
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setTheme((current) => (current === "light" ? "dark" : "light"))}
        >
          Switch to {theme === "light" ? "dark" : "light"} mode
        </Button>
      </div>

      <div className="grid items-start gap-4 md:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Buttons</CardTitle>
            <CardDescription>
              Variants, sizes, icon positions, icon-only actions, and disabled state.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <p className="m-0 text-xs font-semibold text-muted-foreground">Variants</p>
              <div className="flex flex-wrap items-center gap-2.5">
                {buttonVariants.map((variant) => (
                  <Button key={variant} variant={variant} icon={<SearchIcon />}>
                    {variant[0].toUpperCase() + variant.slice(1)}
                  </Button>
                ))}
              </div>
            </div>
            <div className="grid gap-2">
              <p className="m-0 text-xs font-semibold text-muted-foreground">Sizes</p>
              <div className="flex flex-wrap items-center gap-2.5">
                <Button size="sm" icon={<MailIcon />}>
                  Small
                </Button>
                <Button size="md" icon={<MailIcon />}>
                  Medium
                </Button>
                <Button size="lg" icon={<MailIcon />}>
                  Large
                </Button>
                <Button size="md" icon={<MailIcon />} disabled>
                  Disabled
                </Button>
              </div>
            </div>
            <div className="grid gap-2">
              <p className="m-0 text-xs font-semibold text-muted-foreground">Icon positions</p>
              <div className="flex flex-wrap items-center gap-2.5">
                <Button icon={<MailIcon />}>Icon on left</Button>
                <Button variant="outline" icon={<SearchIcon />} iconPosition="right">
                  Icon on right
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  icon={<SearchIcon />}
                  aria-label="Search routes"
                  title="Search routes"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Badges</CardTitle>
            <CardDescription>Status and emphasis variants.</CardDescription>
          </CardHeader>
          <CardContent className="flex min-h-12 flex-wrap content-center items-center gap-2.5">
            {badgeVariants.map((variant) => (
              <Badge key={variant} variant={variant}>
                {variant[0].toUpperCase() + variant.slice(1)}
              </Badge>
            ))}
          </CardContent>
        </Card>

        <Card className="min-w-0 md:col-span-2">
          <CardHeader>
            <CardTitle>Inputs</CardTitle>
            <CardDescription>
              Labels, sizes, icon positions, helper text, validation, and disabled state.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
            <Input label="Small input" size="sm" placeholder="Small size" />
            <Input label="Default input" size="md" placeholder="Medium size" />
            <Input label="Large input" size="lg" placeholder="Large size" />
            <Input
              label="Email address"
              type="email"
              placeholder="you@company.com"
              icon={<MailIcon />}
              helperText="We'll use this for account notifications."
            />
            <Input
              label="Search routes"
              placeholder="Route name or ID"
              icon={<SearchIcon />}
              iconPosition="right"
            />
            <Input label="Required field" required placeholder="This field is required" />
            <Input
              label="Validation error"
              defaultValue="not-an-email"
              error="Enter a valid email address."
            />
            <Input label="Disabled input" disabled placeholder="Not currently available" />
            <Input type="select" label="Dropdown input" defaultValue="in-transit">
              <option value="queued">Queued</option>
              <option value="in-transit">In transit</option>
              <option value="delivered">Delivered</option>
            </Input>
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Select</CardTitle>
            <CardDescription>Native select with shared control styling.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <label className="grid gap-1.5" htmlFor="preview-status">
              <span className="text-xs font-semibold text-foreground-secondary">Order status</span>
              <Select id="preview-status" defaultValue="in-transit">
                <option value="queued">Queued</option>
                <option value="in-transit">In transit</option>
                <option value="delivered">Delivered</option>
              </Select>
            </label>
            <label className="grid gap-1.5" htmlFor="preview-disabled-select">
              <span className="text-xs font-semibold text-foreground-secondary">
                Disabled select
              </span>
              <Select id="preview-disabled-select" disabled defaultValue="unavailable">
                <option value="unavailable">Unavailable</option>
              </Select>
            </label>
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Card composition</CardTitle>
            <CardDescription>
              Header, title, description, content, and footer parts.
            </CardDescription>
          </CardHeader>
          <CardContent className="max-w-lg">
            <Card>
              <CardHeader>
                <CardTitle>North hub dispatch</CardTitle>
                <CardDescription>Today · 24 active deliveries</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="mt-2 leading-relaxed text-muted-foreground">
                  All routes are assigned and ready for dispatch.
                </p>
              </CardContent>
              <CardFooter>
                <Badge variant="success">On schedule</Badge>
                <Button size="sm">View routes</Button>
              </CardFooter>
            </Card>
          </CardContent>
        </Card>
      </div>
      <footer className="py-3 text-center text-xs text-muted-foreground">
        RouteIQ UI · Shared component preview
      </footer>
    </main>
  );
}
