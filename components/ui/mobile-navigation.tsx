"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { ArrowUpRight, Menu, Palette, X } from "lucide-react";

import { cn } from "../../lib/utils";
import { Button } from "./button";
import { navigationMenu } from "./navigation";
import { Separator } from "./separator";
import { Switch } from "./switch";

const menuItems = [
  ...navigationMenu,
  { label: "Play", link: "/play", icon: <Palette /> },
];

const rowClassName =
  "flex min-h-11 touch-manipulation select-none items-center gap-3 rounded-md px-3 text-base";

const iconSwapClassName =
  "absolute size-5 text-muted-foreground transition-[opacity,transform,filter] duration-200 [transition-timing-function:cubic-bezier(0.2,0,0,1)] motion-reduce:transition-opacity";

const iconHiddenClassName =
  "scale-[0.25] opacity-0 blur-sm motion-reduce:scale-100 motion-reduce:blur-none";

export default function MobileNavigation() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const close = () => setIsOpen(false);
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);

  return (
    <PopoverPrimitive.Root open={isOpen} onOpenChange={setIsOpen} modal>
      <PopoverPrimitive.Trigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative start-3 size-11 md:hidden"
        >
          <Menu
            aria-hidden="true"
            className={cn(iconSwapClassName, isOpen && iconHiddenClassName)}
          />
          <X
            aria-hidden="true"
            className={cn(iconSwapClassName, !isOpen && iconHiddenClassName)}
          />
          <span className="sr-only">Menu</span>
        </Button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="end"
          alignOffset={12}
          sideOffset={8}
          collisionPadding={16}
          ref={contentRef}
          aria-label="Menu"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            contentRef.current?.focus();
          }}
          className="z-50 max-h-[var(--radix-popover-content-available-height)] w-60 origin-[var(--radix-popover-content-transform-origin)] overflow-y-auto overscroll-contain rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-lg outline-none [animation-timing-function:cubic-bezier(0.23,1,0.32,1)] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95 data-[state=open]:duration-200 data-[state=closed]:duration-150 motion-reduce:data-[state=open]:zoom-in-100 motion-reduce:data-[state=closed]:zoom-out-100 md:hidden"
        >
          <nav aria-label="Main">
            <ul className="flex flex-col gap-0.5">
              {menuItems.map((item) => {
                const isExternal = item.link.startsWith("http");
                const isActive = !isExternal && pathname.startsWith(item.link);

                return (
                  <li key={item.label}>
                    <Link
                      href={item.link}
                      aria-current={isActive ? "page" : undefined}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        rowClassName,
                        "outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring active:bg-accent active:text-accent-foreground [&_svg]:size-4 [&_svg]:shrink-0 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent [@media(hover:hover)_and_(pointer:fine)]:hover:text-accent-foreground",
                        isActive
                          ? "bg-accent font-medium text-accent-foreground"
                          : "text-muted-foreground",
                      )}
                    >
                      {item.icon}
                      {item.label}
                      {isExternal && (
                        <>
                          <ArrowUpRight
                            aria-hidden="true"
                            className="ms-auto"
                          />
                          <span className="sr-only">(opens in a new tab)</span>
                        </>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <Separator className="my-1.5" />
          <label
            htmlFor="mobile-nav-dark-mode"
            className={cn(
              rowClassName,
              "justify-between text-muted-foreground",
            )}
          >
            Dark mode
            <Switch
              id="mobile-nav-dark-mode"
              checked={resolvedTheme === "dark"}
              onCheckedChange={(checked) =>
                setTheme(checked ? "dark" : "light")
              }
            />
          </label>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
