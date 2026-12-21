import { Children, useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Keep the page link separate from the touch/keyboard submenu toggle. */
export function HeaderDropdown({
  id,
  label,
  active,
  onChange,
  style,
  mega = false,
  link,
  children,
}: {
  id: string;
  label: string;
  active: string | null;
  onChange: (id: string | null) => void;
  style: CSSProperties;
  mega?: boolean;
  link: ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const columns = Math.min(3, Math.max(1, Children.count(children)));
  const open = active === id;
  useEffect(() => {
    if (!open) return;
    const align = () => {
      if (!trigger.current || !rail.current || !content.current) return;
      const bounds = rail.current.getBoundingClientRect();
      const start = trigger.current.getBoundingClientRect().left - bounds.left;
      const offset = Math.max(0, Math.min(start, bounds.width - content.current.getBoundingClientRect().width));
      content.current.style.marginLeft = `${offset}px`;
    };
    align();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(align);
    if (rail.current) observer.observe(rail.current);
    if (trigger.current) observer.observe(trigger.current);
    return () => observer.disconnect();
  }, [open, columns, mega]);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !ref.current?.contains(event.target)) onChange(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      onChange(null);
      toggle.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open, onChange]);

  return (
    <div
      ref={ref}
      style={style}
      className="static"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") onChange(id);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse" && !ref.current?.contains(document.activeElement))
          onChange(null);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) onChange(null);
      }}
    >
      <div ref={trigger} className="flex items-center">
        {link}
        <Button
          ref={toggle}
          type="button"
          variant="ghost"
          size="icon"
          className="h-11 w-7 shrink-0"
          aria-label={`${label} submenu`}
          aria-expanded={open}
          aria-controls={`header-${id}-panel`}
          onClick={() => onChange(open ? null : id)}
        >
          <ChevronDown className={`size-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
        </Button>
      </div>
      {open && <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-5" />}
      <div
        id={`header-${id}-panel`}
        hidden={!open}
        className="header-panel absolute inset-x-0 top-full w-full"
      >
        <div
          className="max-h-[calc(100dvh-110px)] overflow-y-auto border-y border-border bg-background shadow-xl"
          onClick={(event) => {
            if (event.target instanceof Element && event.target.closest("a")) onChange(null);
          }}
        >
          <div className="mx-auto max-w-[1400px] px-5 py-6 xl:px-10">
            <div ref={rail}>
              <div ref={content} style={{ width: `min(100%, ${mega ? 960 : columns * 260}px)` }}>
                {!mega && <p className="mb-4 border-b border-border pb-3 font-display text-lg font-semibold text-brand-blue">{label}</p>}
                {mega ? children : <div className="grid gap-x-10 gap-y-2" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>{children}</div>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
