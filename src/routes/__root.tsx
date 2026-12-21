import { siteSettingsQuery, useSiteSettings } from "@/lib/site-settings.functions";
import { themeCss, themeFontsHref } from "@/lib/site-settings";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { footerQuery } from "../lib/footer.functions";
import { hiddenPagesQuery } from "../lib/page-visibility.functions";
import { hiddenLinksCss, isUrlHidden } from "../lib/page-visibility";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "@tanstack/react-router";
import { Toaster } from "@/components/ui/sonner";
import { PublicPresentation } from "@/components/site/PublicPresentation";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Ramky Infrastructure" },
      {
        name: "description",
        content:
          "Ramky Infrastructure — integrated water, transportation, irrigation, environment and urban infrastructure development.",
      },
      { name: "author", content: "Ramky Infrastructure Limited" },
      { property: "og:title", content: "Ramky Infrastructure" },
      {
        property: "og:description",
        content: "Towards sustainable growth — integrated infrastructure development.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700;800&family=Hind:wght@400;500;600&display=swap",
      },
      { rel: "icon", href: "/favicon.png?v=ramky-2", type: "image/png" },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(footerQuery()).catch(() => undefined), // footer falls back to built-in text
      context.queryClient.ensureQueryData(hiddenPagesQuery()).catch(() => undefined),
      context.queryClient.ensureQueryData(siteSettingsQuery()).catch(() => undefined),
    ]);
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <VisibilityGate />
      <Toaster richColors position="top-right" />
    </QueryClientProvider>
  );
}

function VisibilityGate() {
  const { data: hidden = [] } = useQuery(hiddenPagesQuery());
  const loc = useLocation();
  const isAdmin = loc.pathname.startsWith("/admin");
  const theme = useSiteSettings().theme;
  if (isAdmin) return <Outlet />;
  const tCss = themeCss(theme); const tFonts = themeFontsHref(theme);
  const themed = <>{tFonts && <link rel="stylesheet" href={tFonts} />}{tCss && <style>{tCss}</style>}</>;
  if (hidden.length === 0) return <>{themed}<PublicPresentation pageKey={loc.href}><Outlet /></PublicPresentation></>;
  const search = typeof loc.searchStr === "string" ? loc.searchStr : "";
  if (isUrlHidden(hidden, loc.pathname, search)) return <NotFoundComponent />;
  const css = hiddenLinksCss(hidden);
  return (
    <>
      {themed}
      {css && <style>{css}</style>}
      <PublicPresentation pageKey={loc.href}><Outlet /></PublicPresentation>
    </>
  );
}
