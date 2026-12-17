"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, Palette } from "lucide-react";

import { cn } from "../../lib/utils";
import { Button } from "./button";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "./drawer";
import { navigationMenu } from "./navigation";
import { ThemeSweep } from "./theme-sweep";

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

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const close = () => setIsOpen(false);
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger asChild>
        {/* The negative margin is the icon's inset in the button plus the Menu glyph's 4/24 side bearing, so the lines end on the page margin. */}
        <Button
          variant="ghostTouch"
          size="icon"
          className="relative -me-[calc(theme(spacing.2)+theme(spacing.5)/6)] after:absolute after:-inset-1 md:hidden"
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
        <ThemeSweep className="absolute end-3 top-1 size-11" />
        <div className="mt-8 overflow-y-auto overscroll-contain px-3 pb-6 pt-0.5">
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
        </div>
      </DrawerContent>
    </Drawer>
  );
}
