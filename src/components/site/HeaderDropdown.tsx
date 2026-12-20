import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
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
  const open = active === id;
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
      className={mega ? "static" : "relative"}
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
      <div className="flex items-center">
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
      {mega && open && <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-5" />}
      <div
        id={`header-${id}-panel`}
        hidden={!open}
        className={
          mega
            ? "absolute inset-x-0 top-full w-full"
            : `absolute ${id === "careers" ? "right-0" : "left-0"} top-full min-w-60 pt-5`
        }
      >
        <div
          className={mega
            ? "max-h-[calc(100dvh-110px)] overflow-y-auto border-y border-border bg-background shadow-xl"
            : "max-h-[calc(100dvh-110px)] overflow-y-auto rounded-sm border border-border bg-background p-4 shadow-xl"}
          onClick={(event) => {
            if (event.target instanceof Element && event.target.closest("a")) onChange(null);
          }}
        >
          {mega ? <div className="mx-auto max-w-[1400px] px-5 py-6 xl:px-10">{children}</div> : children}
        </div>
      </div>
    </div>
  );
}
