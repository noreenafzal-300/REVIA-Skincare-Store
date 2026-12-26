"use client";

// Side panel based on the shadcn/ui Sheet (MIT licence), styled for REVIA.
import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useRef } from "react";

export default function Sheet({
  open,
  onOpenChange,
  title,
  side = "right",
  className = "",
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  side?: "left" | "right";
  className?: string;
  children: React.ReactNode;
}) {
  const openedFrom = useRef<Element | null>(null);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="sheet-overlay" />
        <Dialog.Content
          className={`sheet sheet-${side} ${className}`}
          aria-describedby={undefined}
          onOpenAutoFocus={() => {
            openedFrom.current = document.activeElement;
          }}
          onCloseAutoFocus={(event) => {
            // Keyboard users return to the button that opened the panel.
            event.preventDefault();
            if (openedFrom.current instanceof HTMLElement) {
              openedFrom.current.focus({ preventScroll: true });
            }
          }}
        >
          <div className="sheet-heading">
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close className="icon-button" aria-label="Close">
              <X size={22} strokeWidth={1.5} aria-hidden="true" />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
