import Link from "next/link";
import { ThemeSwitch } from "./theme-switch";
import Navigation from "./navigation";
import MobileNavigation from "./mobile-navigation";
import { Button } from "@/components/ui/button";
import { ConfettiSideCannons } from "../confetti-side-cannons";

export default function Header() {
  return (
    <header className="mb-2">
      <div className="flex items-center justify-between h-20 before:block">
        <Navigation />
        <div className="flex grow items-center justify-end gap-2">
          {/* Search form */}
          {/* <form className="w-full max-w-[276px]">
            <div className="flex flex-wrap">
              <div className="w-full">
                <label className="block text-sm sr-only" htmlFor="search">
                  Search
                </label>
                <div className="relative flex items-center">
                  <input
                    id="search"
                    type="search"
                    className="form-input py-1 w-full pl-10"
                  />
                  <div className="absolute inset-0 right-auto flex items-center justify-center">
                    <svg
                      className="w-4 h-4 shrink-0 mx-3"
                      viewBox="0 0 16 16"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        className="fill-slate-400"
                        d="M7 14c-3.86 0-7-3.14-7-7s3.14-7 7-7 7 3.14 7 7-3.14 7-7 7zM7 2C4.243 2 2 4.243 2 7s2.243 5 5 5 5-2.243 5-5-2.243-5-5-5zm8.707 12.293a.999.999 0 11-1.414 1.414L11.9 13.314a8.019 8.019 0 001.414-1.414l2.393 2.393z"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </form> */}

          {/* Light switch */}
          <div className="hidden md:block">
            <ThemeSwitch />
          </div>
          <ConfettiSideCannons />
          <MobileNavigation />

          {/* Button */}

          {/* <Button className="text-white">
            <Link href="/subscribe">Subscribe</Link>
          </Button> */}
        </div>
      </div>
    </header>
  );
}
