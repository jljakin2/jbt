"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import MainPlant from "./main-plant";
import BackButton, { focusOnMount } from "./back-button";
import { BrewSchedule, formatTime, getBrewPlan } from "../brew-plan";
import { Play, Pause, RotateCcw, CircleCheck } from "lucide-react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface BrewingStep {
  time: number;
  title: string;
  subTitle: string;
  hint: string;
  gifUrl: string;
}

function getBrewingSteps(schedule: BrewSchedule): BrewingStep[] {
  return [
    {
      time: 0,
      title: `Add ${schedule.bloomWater}g of water`,
      subTitle: `Wait until ${formatTime(schedule.pourStart)}`,
      hint: "This is the bloom phase. Be patient here. This is flavor town, baby 😋",
      gifUrl: "https://djg4kctbfokfu.cloudfront.net/tools/v60/bloom.gif",
    },
    {
      time: schedule.pourStart,
      title: "Pour water in circular motion",
      subTitle: `Aim to reach ${schedule.firstPourTarget}g by ${formatTime(schedule.firstPourEnd)}`,
      hint: "This is somewhat fast pouring. Keep the water flow steady. No need to be perfect though 🙂.",
      gifUrl: "https://djg4kctbfokfu.cloudfront.net/tools/v60/initial-pour.gif",
    },
    {
      time: schedule.firstPourEnd,
      title: "Continue pouring but slower",
      subTitle: `Aim to reach ${schedule.water}g by ${formatTime(schedule.secondPourEnd)}`,
      hint: "Your cone should be quite full during this time. This helps to retain the heat ☕.",
      gifUrl: "https://djg4kctbfokfu.cloudfront.net/tools/v60/second-pour.gif",
    },
    {
      time: schedule.secondPourEnd,
      title: "Stir the coffee",
      subTitle: "Stir once in both directions",
      hint: "Make this a calm stir. No tornadoes, please 🌪️.",
      gifUrl: "https://djg4kctbfokfu.cloudfront.net/tools/v60/stir.gif",
    },
    {
      time: schedule.swirlStart,
      title: "Give it one last swirl",
      subTitle: "Pick it up and swirl it in your hand",
      hint: "After the coffee has drained a bit, give the cone a good swirl. We want a flat bed of coffee grounds to drain from.",
      gifUrl: "https://djg4kctbfokfu.cloudfront.net/tools/v60/swirl.gif",
    },
    {
      time: schedule.restStart,
      title: "Let it rest",
      subTitle: "Let gravity do its thing",
      hint: "You've done all the hard work. Congrats 🎊. Now just wait until all the coffee has drained.",
      gifUrl: "https://djg4kctbfokfu.cloudfront.net/tools/v60/rest.gif",
    },
  ];
}

interface BrewingProcessProps {
  onBack: () => void;
  onRestart: () => void;
  people: number;
}

const stepVariants = {
  initial: {
    opacity: 0,
    x: "100%",
  },
  in: {
    opacity: 1,
    x: 0,
  },
  out: {
    opacity: 0,
    x: "-100%",
  },
};

const stepTransition = {
  type: "tween",
  ease: "anticipate",
  duration: 0.5,
};

export default function BrewingProcess({
  onBack,
  onRestart,
  people,
}: BrewingProcessProps) {
  const { rounds, schedule } = getBrewPlan(people);
  const brewingSteps = getBrewingSteps(schedule);
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [round, setRound] = useState(1);
  const [hasStarted, setHasStarted] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [isEntering, setIsEntering] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning && time < schedule.end) {
      interval = setInterval(() => {
        setTime((prevTime) => prevTime + 1);
      }, 1000);
    }
    if (time >= schedule.end) {
      setIsFinished(true);
      setIsRunning(false);
    }
    return () => clearInterval(interval);
  }, [isRunning, time, schedule.end]);

  const nextStep = brewingSteps.findIndex((step) => step.time > time);
  const currentStep = nextStep === -1 ? brewingSteps.length - 1 : nextStep - 1;

  const handleStart = () => {
    setIsEntering(true);
    setHasStarted(true);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setIsEntering(false);
    setTime(0);
    setIsFinished(false);
  };

  const handleBack = () => {
    resetTimer();
    setHasStarted(false);
  };

  const handleNextRound = () => {
    resetTimer();
    setRound(round + 1);
    setIsEntering(true);
  };

  const handleEntered = (definition: unknown) => {
    if (definition === "in" && isEntering) {
      setIsEntering(false);
      setIsRunning(true);
    }
  };

  const isCounting = isRunning || isEntering;

  return (
    <div className="w-full max-w-md mx-auto max-h-[90vh] flex flex-col">
      <div className="relative flex-grow">
        <MainPlant className="absolute left-1/2 -translate-x-1/2 -top-52 w-80 z-10" />
        <Card className="bg-white rounded-3xl shadow-xl overflow-hidden relative z-50 h-full flex flex-col">
          <p role="status" className="sr-only">
            {hasStarted &&
              !isFinished &&
              `${brewingSteps[currentStep].title}. ${brewingSteps[currentStep].subTitle}.`}
          </p>
          <ScrollArea className="p-8 relative flex-grow">
            {hasStarted && <BackButton onClick={handleBack} />}
            {!hasStarted ? (
              <section
                ref={focusOnMount}
                tabIndex={-1}
                aria-labelledby="v60-ready-title"
                className="pt-5 text-center outline-none"
              >
                <BackButton onClick={onBack} />
                <h2
                  id="v60-ready-title"
                  className="text-3xl font-bold mb-4 text-[#4a4a4a]"
                >
                  Ready to go?
                </h2>
                <p className="mb-6 text-pretty text-[#6c6c6c]">
                  You are about to go through a series of steps.
                  {rounds > 1 && " We’ll do this twice, one round at a time."}
                </p>
                <p className="mb-6 text-[#6c6c6c]">
                  Pay close attention to the timer on the screen and the grams
                  on your scale. The timer will continue as the screen changes.
                </p>
                <p className="mb-6 text-[#6c6c6c]">
                  There will be instructions at each step along with a visual to
                  help you.
                </p>
                <p className="mb-6 text-[#6c6c6c]">
                  No need to be perfect. You'll end up with coffee at the end of
                  this no matter what, so all is good 🤙.
                </p>
                <p className="text-lg font-bold mb-8 text-[#6c6c6c]">
                  You got this!{" "}
                </p>
                <Button
                  className="bg-[#8FA967] hover:bg-[#8fa967e0] text-white rounded-lg transition-all duration-300 ease-in-out"
                  size="lg"
                  onClick={handleStart}
                >
                  <CircleCheck className="w-4 h-4 mr-2" />
                  I'm ready
                </Button>
              </section>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${isFinished ? "finished" : "brewing"}-${round}`}
                  initial="initial"
                  animate="in"
                  exit="out"
                  variants={stepVariants}
                  transition={stepTransition}
                  onAnimationComplete={handleEntered}
                >
                  {isFinished && round < rounds ? (
                    <div className="pt-5 text-center">
                      <h3
                        ref={focusOnMount}
                        tabIndex={-1}
                        className="text-xl text-balance font-semibold mb-2 text-[#4a4a4a] outline-none"
                      >
                        Round {round} of {rounds} done ☕
                      </h3>
                      <p className="mb-8 text-pretty text-[#6c6c6c]">
                        Pop in a fresh filter with {schedule.coffee}g more
                        coffee and boil another {schedule.water}ml. The timer
                        starts once you hit the button.
                      </p>
                      <Button
                        className="bg-[#8FA967] hover:bg-[#8fa967e0] text-white rounded-lg"
                        size="lg"
                        onClick={handleNextRound}
                      >
                        Start round {round + 1}
                      </Button>
                    </div>
                  ) : isFinished ? (
                    <div className="pt-5 text-center">
                      <h3
                        ref={focusOnMount}
                        tabIndex={-1}
                        className="text-xl text-balance font-semibold mb-2 text-[#4a4a4a] outline-none"
                      >
                        All done. Have a great day 👋
                      </h3>

                      <div className="mb-4 rounded-lg overflow-hidden flex justify-center">
                        <iframe
                          src="https://giphy.com/embed/DrJm6F9poo4aA"
                          width="480"
                          height="280"
                          className="giphy-embed"
                          allowFullScreen
                        ></iframe>
                      </div>
                      <Button
                        className="bg-[#8FA967] hover:bg-[#8fa967e0] text-white rounded-lg transition-all duration-300 ease-in-out mt-8"
                        onClick={onRestart}
                      >
                        Make another cup
                      </Button>
                    </div>
                  ) : (
                    <>
                      {rounds > 1 && (
                        <p className="mb-1 text-sm font-medium text-center text-[#6c6c6c]">
                          Round {round} of {rounds}
                        </p>
                      )}
                      <h2 className="text-5xl font-bold mb-3 text-center tabular-nums text-[#4a4a4a]">
                        {formatTime(time)}
                      </h2>

                      <AnimatePresence mode="wait">
                        <motion.div
                          key={currentStep}
                          initial="initial"
                          animate="in"
                          exit="out"
                          variants={stepVariants}
                          transition={stepTransition}
                          className="mb-4 text-center"
                        >
                          <h3 className="text-xl font-semibold mb-1 text-[#4a4a4a]">
                            {brewingSteps[currentStep].title}
                          </h3>
                          <p className="text-lg mb-3 text-[#6c6c6c]">
                            {brewingSteps[currentStep].subTitle}
                          </p>
                          <div className="mb-3 rounded-lg overflow-hidden w-3/4 mx-auto">
                            <Image
                              src={brewingSteps[currentStep].gifUrl}
                              alt={`Step ${currentStep + 1}`}
                              width={150}
                              height={112}
                              layout="responsive"
                            />
                          </div>
                          <p className="text-sm text-[#8c8c8c]">
                            {brewingSteps[currentStep].hint}
                          </p>
                        </motion.div>
                      </AnimatePresence>

                      <div className="flex justify-center space-x-8">
                        <Button
                          ref={focusOnMount}
                          aria-label={
                            isCounting
                              ? "Pause timer"
                              : time === 0
                                ? "Start timer"
                                : "Resume timer"
                          }
                          className={cn(
                            "text-white p-6",
                            isCounting
                              ? "bg-[#c97064] hover:bg-[#a85a50]"
                              : "bg-[#7ca982] hover:bg-[#5a7d60]"
                          )}
                          onClick={() => {
                            setIsEntering(false);
                            setIsRunning(!isCounting);
                          }}
                        >
                          {isCounting ? (
                            <Pause className="size-6" aria-hidden="true" />
                          ) : (
                            <Play className="size-6" aria-hidden="true" />
                          )}
                        </Button>
                        <Button
                          aria-label="Reset timer"
                          className="bg-[#6c6c6c] hover:bg-[#4a4a4a] text-white p-6"
                          onClick={resetTimer}
                        >
                          <RotateCcw className="size-6" aria-hidden="true" />
                        </Button>
                      </div>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </ScrollArea>
        </Card>
      </div>
    </div>
  );
}
