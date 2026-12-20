import { createFileRoute, redirect } from "@tanstack/react-router";

// Preserve old bookmarks while keeping a single office-management editor.
export const Route = createFileRoute("/admin/company/offices")({
  ssr: false,
  beforeLoad: () => { throw redirect({ to: "/admin/footer/contact", replace: true }); },
});
