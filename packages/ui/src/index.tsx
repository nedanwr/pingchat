import { cva, type VariantProps } from "class-variance-authority";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Dialog, DropdownMenu, Slot } from "radix-ui";
import { X } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg px-4 h-10 font-semibold disabled:opacity-60 [&_svg]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-white hover:bg-violet-700",
        ghost: "hover:bg-foreground/10",
        danger: "bg-red-700 text-white hover:bg-red-800",
      },
    },
    defaultVariants: { variant: "default" },
  },
);
export function Button({
  className,
  variant,
  asChild,
  ...props
}: ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp className={cn(buttonVariants({ variant }), className)} {...props} />;
}
export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cn("h-11 w-full min-w-0 rounded-lg border bg-rail px-3 font-normal", className)}
      {...props}
    />
  );
}
export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 max-h-[90dvh] w-[min(92vw,28rem)] -translate-1/2 overflow-auto rounded-2xl border bg-background p-6 shadow-xl"
        >
          <Dialog.Title className="mb-5 pr-10 text-xl font-bold">{title}</Dialog.Title>
          {children}
          <Dialog.Close asChild>
            <Button variant="ghost" aria-label="Close" className="absolute top-3 right-3 w-10">
              <X />
            </Button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export { DropdownMenu };
export function DropdownMenuItem(props: ComponentProps<typeof DropdownMenu.Item>) {
  return (
    <DropdownMenu.Item
      className="flex items-center gap-3 rounded-md p-3 cursor-pointer data-highlighted:bg-primary data-highlighted:text-white [&_svg]:size-4"
      {...props}
    />
  );
}
