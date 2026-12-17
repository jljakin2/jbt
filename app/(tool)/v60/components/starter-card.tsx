"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import BrewingProcess from "./brewing-process";
import BackButton, { focusOnMount } from "./back-button";
import { getBrewPlan } from "../brew-plan";
import MainPlant from "./main-plant";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

// Import illustrations
import V60 from "./illustrations/v60";
import Beans from "./illustrations/beans";
import Kettle from "./illustrations/kettle";
import Scale from "./illustrations/scale";
import Cup from "./illustrations/cup";
import { Coffee, ThumbsUp, Minus, Plus } from "lucide-react";

export default function StarterCard() {
  const [step, setStep] = useState<"intro" | "inventory" | "brewing">("intro");
  const [hasMoved, setHasMoved] = useState(false);
  const [isScrollable, setIsScrollable] = useState(false);
  const [people, setPeople] = useState(2);
  const contentRef = useRef<HTMLDivElement>(null);
  const plan = getBrewPlan(people);

  const inventoryItems = [
    {
      name: plan.needsLargeDripper
        ? "Size 03 V60 dripper and filter paper"
        : "V60 dripper and filter paper",
      icon: <V60 className="w-12 h-12" />,
    },
    {
      name: `${plan.schedule.coffee}g of medium ground coffee`,
      icon: <Beans className="w-12 h-12" />,
    },
    {
      name: `${plan.schedule.water}ml of hot water in kettle`,
      icon: <Kettle className="w-12 h-12" />,
    },
    { name: "Food scale", icon: <Scale className="w-12 h-12" /> },
    { name: "Favorite mug", icon: <Cup className="w-12 h-12" /> },
  ];

  useEffect(() => {
    const checkScrollable = () => {
      if (contentRef.current) {
        setIsScrollable(
          contentRef.current.scrollHeight > contentRef.current.clientHeight
        );
      }
    };

    checkScrollable();
    window.addEventListener("resize", checkScrollable);
    return () => window.removeEventListener("resize", checkScrollable);
  }, [step]);

  const goTo = (nextStep: typeof step) => {
    setStep(nextStep);
    setHasMoved(true);
  };

  if (step === "brewing") {
    return (
      <BrewingProcess
        onBack={() => goTo("inventory")}
        onRestart={() => goTo("intro")}
        people={people}
      />
    );
  }

  const showInventory = step === "inventory";

  return (
    <div className="w-full max-w-md mx-auto max-h-[90vh] flex flex-col">
      <div className="relative flex-grow">
        <MainPlant className="absolute left-1/2 -translate-x-1/2 -top-52 w-80 z-10" />
        <Card className="bg-white rounded-3xl shadow-xl overflow-hidden relative z-50 h-full flex flex-col py-1">
          <ScrollArea
            ref={contentRef}
            className={`p-8 relative flex-grow ${
              isScrollable ? "overflow-y-auto" : ""
            }`}
          >
            {!showInventory && (
              <>
                <h1
                  ref={hasMoved ? focusOnMount : undefined}
                  tabIndex={-1}
                  className="text-3xl font-bold mb-6 text-center text-balance text-[#4a4a4a] outline-none"
                >
                  It’s coffee time 😄
                </h1>
                <p className="mb-8 text-center text-[#6c6c6c]">
                  Craft the perfect v60 pour-over based on this{" "}
                  <a
                    href="https://www.youtube.com/watch?v=AI4ynXzkSQo"
                    target="_blank"
                    className="text-[#8FA967] hover:text-[#acc782] transition-all duration-300 ease-in-out transform hover:scale-105"
                  >
                    guide
                  </a>{" "}
                  from James Hoffman.
                </p>
                <div className="flex flex-col items-center mb-8">
                  <p className="text-sm text-[#6c6c6c] mb-3">How many people?</p>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => setPeople((p) => Math.max(1, p - 1))}
                      disabled={people === 1}
                      className="w-9 h-9 rounded-full border border-[#8FA967] text-[#8FA967] flex items-center justify-center disabled:opacity-30 hover:bg-[#8FA967] hover:text-white transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-2xl font-bold text-[#4a4a4a] w-6 text-center">
                      {people}
                    </span>
                    <button
                      onClick={() => setPeople((p) => Math.min(6, p + 1))}
                      disabled={people === 6}
                      className="w-9 h-9 rounded-full border border-[#8FA967] text-[#8FA967] flex items-center justify-center disabled:opacity-30 hover:bg-[#8FA967] hover:text-white transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-pretty text-[#6c6c6c] mt-2">
                    {plan.totalCoffee}g coffee · {plan.totalWater}ml water
                    {plan.rounds > 1
                      ? ` · ${plan.rounds} rounds`
                      : plan.needsLargeDripper && " · 03 dripper"}
                  </p>
                </div>
              </>
            )}
            {!showInventory ? (
              <div className="flex justify-center">
                <Button
                  className="bg-[#8FA967] hover:bg-[#8fa967e0] text-white rounded-lg transition-all duration-300 ease-in-out"
                  onClick={() => goTo("inventory")}
                  size="lg"
                >
                  <Coffee className="w-4 h-4 mr-2" />
                  Start
                </Button>
              </div>
            ) : (
              <section
                ref={focusOnMount}
                tabIndex={-1}
                aria-labelledby="v60-inventory-title"
                className="pt-5 outline-none"
              >
                <BackButton className="top-1" onClick={() => goTo("intro")} />
                <h2
                  id="v60-inventory-title"
                  className="text-2xl text-center text-balance font-semibold mb-8 text-[#4a4a4a]"
                >
                  You’re gonna need some stuff
                </h2>
                {plan.needsLargeDripper && (
                  <p className="-my-4 text-sm text-center text-pretty text-[#6c6c6c]">
                    {plan.rounds > 1
                      ? `Too much for one brew, so we’ll do ${plan.rounds} rounds. Amounts are per round. `
                      : "Big batch! "}
                    Grab the larger 03 dripper and grind{" "}
                    {plan.schedule.coffee >= 60 ? "noticeably" : "a touch"}{" "}
                    coarser.
                  </p>
                )}
                <div className="grid grid-cols-3 gap-4 my-12">
                  {inventoryItems.slice(0, 3).map((item, index) => (
                    <div key={index} className="flex flex-col items-center">
                      <div className="mb-2">{item.icon}</div>
                      <p className="text-sm text-center text-[#707070]">
                        {item.name}
                      </p>
                    </div>
                  ))}
                  <div className="col-span-3 flex justify-center mt-4 md:mt-10">
                    {inventoryItems.slice(3).map((item, index) => (
                      <div
                        key={index + 3}
                        className="flex flex-col items-center px-6"
                      >
                        <div className="mb-2">{item.icon}</div>
                        <p className="text-sm text-center text-[#707070]">
                          {item.name}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex justify-center">
                  <Button
                    className="bg-[#8FA967] hover:bg-[#8fa967e0] text-white rounded-lg transition-all duration-300 ease-in-out"
                    onClick={() => goTo("brewing")}
                    size="lg"
                  >
                    <ThumbsUp className="w-4 h-4 mr-2" />
                    Got all my stuff
                  </Button>
                </div>
              </section>
            )}
          </ScrollArea>
        </Card>
      </div>
    </div>
  );
}
