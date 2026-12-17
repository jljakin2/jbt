"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { ArrowUpRight, Menu, Palette } from "lucide-react";

import { cn } from "../../lib/utils";
import { Button } from "./button";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "./drawer";
import { navigationMenu } from "./navigation";
import { Separator } from "./separator";
import { Switch } from "./switch";

const menuItems = [
  ...navigationMenu,
  { label: "Play", link: "/play", icon: <Palette /> },
];

const rowClassName =
  "flex min-h-11 touch-manipulation select-none items-center gap-3 rounded-md px-3 text-base";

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
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative start-3 size-11 md:hidden"
        >
          <Menu aria-hidden="true" className="size-5 text-muted-foreground" />
          <span className="sr-only">Menu</span>
        </Button>
      </DrawerTrigger>
      <DrawerContent
        ref={contentRef}
        aria-describedby={undefined}
        onOpenAutoFocus={() => contentRef.current?.focus()}
      >
        <DrawerTitle className="sr-only">Menu</DrawerTitle>
        <div className="overflow-y-auto overscroll-contain px-3 pb-3 pt-2">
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
        </div>
      </DrawerContent>
    </Drawer>
  );
}
