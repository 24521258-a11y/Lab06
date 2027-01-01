import { it, expect } from "vitest";
import {
  lossStreak,
  schedule,
  standings,
} from "../../apps/web/src/lib/standings";
it("counts only consecutive final losses", () => {
  expect(lossStreak([])).toBe(0);
  expect(lossStreak(["L", "L", "L"])).toBe(3);
  expect(lossStreak(["L", "W"])).toBe(0);
  expect(lossStreak(["L", "D"])).toBe(0);
  expect(lossStreak(["L", "D", "L", "L"])).toBe(2);
});
it("deduplicates rounds before computing points in chronological order", () => {
  const events = schedule.slice(0, 4);
  const result = standings(events);
  expect(standings([events[2], ...events.reverse()])).toEqual(result);
  expect(result).toMatchObject({ rank: 5, losses: 3, delta: 0, places: 0 });
});
it("updates the reference team when Man Dan falls to last then wins", () => {
  expect(standings(schedule.slice(0, 5))).toMatchObject({
    rank: 6,
    losses: 4,
    delta: -2,
    places: -1,
  });
  expect(standings(schedule.slice(0, 6))).toMatchObject({
    rank: 5,
    losses: 0,
    delta: 0,
  });
  expect(standings(schedule).form.at(-1)).toBe("D");
});
it("rejects incomplete rounds, repeated clubs and negative goals", () => {
  const first = schedule[0];
  expect(() => standings([{ ...first, games: [] }])).toThrow();
  for (const change of ["Sao Mai", -1] as const) {
    const invalid = structuredClone(first);
    if (typeof change === "string") invalid.games[0][0] = change;
    else invalid.games[0][1] = change;
    expect(() => standings([invalid])).toThrow();
  }
});
it("breaks points ties by goal difference then goals scored and registration", () => {
  expect(standings(schedule.slice(0, 1)).rows.map((r) => r.name)).toEqual([
    "Hải Đăng",
    "Bình Minh",
    "Sông Lam",
    "Sao Mai",
    "Man Dan FC",
    "Tây Hồ",
  ]);
});
