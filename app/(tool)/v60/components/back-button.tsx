import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function BackButton({
  onClick,
  className,
}: {
  onClick: () => void;
  className?: string;
}) {
  return (
    <Button
      variant="ghost"
      onClick={onClick}
      className={cn(
        "absolute start-2 top-2 z-10 h-11 gap-1.5 rounded-2xl ps-2.5 pe-3.5 text-[#6c6c6c] hover:bg-[#f8f3e7] hover:text-[#4a4a4a] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4a4a4a]",
        className
      )}
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      Back
    </Button>
  );
}

export function focusOnMount(element: HTMLElement | null) {
  element?.focus({ preventScroll: true });
  element?.closest("[data-radix-scroll-area-viewport]")?.scrollTo(0, 0);
  window.scrollTo(0, 0);
}
