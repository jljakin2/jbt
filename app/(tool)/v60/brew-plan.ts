const COFFEE_PER_PERSON = 15;
const WATER_PER_PERSON = 250;
const REFERENCE_COFFEE = 2 * COFFEE_PER_PERSON;
const MAX_PEOPLE_PER_ROUND = 4;
const BLOOM_SECONDS = 45;

const roundUpToFive = (seconds: number) => Math.ceil(seconds / 5) * 5;

// The recipe is written for 30g of coffee. Smaller brews keep its timings.
// Bigger ones stretch each pour so the water goes in at the same rate, and
// the final rest so the deeper bed has time to drain.
export function getBrewSchedule(coffee: number) {
  const water = (coffee / COFFEE_PER_PERSON) * WATER_PER_PERSON;
  const stretch = Math.max(1, coffee / REFERENCE_COFFEE);
  const pourSeconds = roundUpToFive(30 * stretch);
  const firstPourEnd = BLOOM_SECONDS + pourSeconds;
  const secondPourEnd = firstPourEnd + pourSeconds;
  const restStart = secondPourEnd + 30;

  return {
    coffee,
    water,
    bloomWater: coffee * 2,
    firstPourTarget: (water * 3) / 5,
    pourStart: BLOOM_SECONDS,
    firstPourEnd,
    secondPourEnd,
    swirlStart: secondPourEnd + 15,
    restStart,
    end: restStart + roundUpToFive(45 * stretch),
  };
}

export type BrewSchedule = ReturnType<typeof getBrewSchedule>;

export function getBrewPlan(people: number) {
  const rounds = people > MAX_PEOPLE_PER_ROUND ? 2 : 1;
  const schedule = getBrewSchedule((people * COFFEE_PER_PERSON) / rounds);

  return {
    rounds,
    schedule,
    totalCoffee: people * COFFEE_PER_PERSON,
    totalWater: people * WATER_PER_PERSON,
    needsLargeDripper: schedule.coffee > REFERENCE_COFFEE,
  };
}

export function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}
