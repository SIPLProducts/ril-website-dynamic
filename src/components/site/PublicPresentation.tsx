import { useEffect, type ReactNode } from "react";

/** Progressive enhancement only: content never depends on animation or JavaScript. */
export function PublicPresentation({ children, pageKey }: { children: ReactNode; pageKey: string }) {
  useEffect(() => {
    const main = document.querySelector<HTMLElement>(".public-site main");
    if (!main) return;
    const previousId = main.id;
    const previousTabIndex = main.getAttribute("tabindex");
    main.id = "main-content";
    main.tabIndex = -1;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer: IntersectionObserver | undefined;
    const targets = Array.from(main.querySelectorAll<HTMLElement>("section > div, .card-lift, .journey-card"));
    const stop = () => {
      observer?.disconnect();
      main.classList.remove("page-enter");
      targets.forEach((target) => target.classList.remove("section-enter"));
    };
    if (!media.matches) {
      main.classList.add("page-enter");
      if ("IntersectionObserver" in window) {
        observer = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("section-enter");
            observer?.unobserve(entry.target);
          });
        }, { threshold: 0.08 });
        // Animate only content below the initial view; never conceal headings or images.
        targets.filter((target) => target.getBoundingClientRect().top >= window.innerHeight)
          .forEach((target) => observer?.observe(target));
      }
    }
    const change = () => { if (media.matches) stop(); };
    media.addEventListener("change", change);
    return () => {
      stop();
      media.removeEventListener("change", change);
      main.id = previousId;
      if (previousTabIndex === null) main.removeAttribute("tabindex");
      else main.setAttribute("tabindex", previousTabIndex);
    };
  }, [pageKey]);

  return <div className="public-site contents">
    <a href="#main-content" className="skip-to-content">Skip to main content</a>
    {children}
  </div>;
}