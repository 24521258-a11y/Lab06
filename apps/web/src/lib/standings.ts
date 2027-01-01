import { z } from "zod";

export const clubs = [
  "Hải Đăng",
  "Bình Minh",
  "Sông Lam",
  "Sao Mai",
  "Man Dan FC",
  "Tây Hồ",
] as const;
export const team = clubs[4];
const goals = z.number().int().min(0).max(99);
const Round = z
  .strictObject({
    round: z.number().int().positive(),
    games: z
      .array(z.tuple([z.enum(clubs), goals, goals, z.enum(clubs)]))
      .length(clubs.length / 2),
    fan: z.string().min(1),
    story: z.string().min(1),
  })
  .refine(
    (r) =>
      new Set(r.games.flatMap(([a, , , b]) => [a, b])).size === clubs.length,
    "Each club plays once",
  );
const [a, b, c, d, m, t] = clubs;
// Each event represents a completed round, from Man Dan's perspective.
export const schedule = z.array(Round).parse([
  {
    round: 1,
    games: [
      [m, 1, 1, d],
      [a, 2, 0, t],
      [b, 1, 1, c],
    ],
    fan: "Gia Hân",
    story: "Gỡ hòa ở phút 88! Mình đã đứng dậy chuẩn bị về rồi.",
  },
  {
    round: 2,
    games: [
      [m, 0, 2, a],
      [b, 2, 0, t],
      [c, 1, 1, d],
    ],
    fan: "Tuấn Anh",
    story:
      "Hai lần để trống cánh trái, hai lần thủng lưới. Mong vòng tới đội bọc lót tốt hơn.",
  },
  {
    round: 3,
    games: [
      [m, 1, 2, b],
      [c, 3, 0, t],
      [d, 0, 0, a],
    ],
    fan: "Minh Thư",
    story: "Cú sút chạm xà ngang cuối trận làm cả khán đài tiếc ngẩn ngơ.",
  },
  {
    round: 4,
    games: [
      [m, 0, 1, c],
      [d, 2, 0, t],
      [a, 2, 2, b],
    ],
    fan: "Bảo An",
    story:
      "Thêm một trận thua sát nút. Vòng sau gặp Tây Hồ, mình vẫn sẽ ra sân cổ vũ.",
  },
  {
    round: 5,
    games: [
      [m, 1, 3, t],
      [a, 2, 0, c],
      [b, 1, 0, d],
    ],
    fan: "Minh Quân",
    story:
      "Đã dẫn trước mà vẫn để Tây Hồ vượt lên. Giờ đội mình rơi xuống cuối bảng rồi.",
  },
  {
    round: 6,
    games: [
      [m, 2, 0, d],
      [a, 1, 0, t],
      [b, 2, 1, c],
    ],
    fan: "Hà Vy",
    story: "Cuối cùng cũng thắng! Cả khu B hát mãi sau tiếng còi kết thúc.",
  },
  {
    round: 7,
    games: [
      [m, 1, 1, a],
      [b, 0, 0, t],
      [c, 1, 0, d],
    ],
    fan: "Đức Nam",
    story: "Giữ được một điểm trước Hải Đăng. Pha cản phá cuối trận quá hay!",
  },
]);
type Result = "W" | "D" | "L";
export function lossStreak(form: Result[]) {
  let n = 0;
  for (let i = form.length - 1; i >= 0 && form[i] === "L"; i--) n++;
  return n;
}
export function standings(events: unknown) {
  const rounds = z.array(Round).parse(events);
  const rows = clubs.map((name) => ({ name, points: 0, gd: 0, gf: 0 }));
  const form: Result[] = [];
  const latest = new Map(rounds.map((r) => [r.round, r]));
  for (const { games } of [...latest.values()].sort(
    (x, y) => x.round - y.round,
  )) {
    for (const [home, x, y, away] of games) {
      for (const [name, scored, against] of [
        [home, x, y],
        [away, y, x],
      ] as const) {
        const row = rows.find((r) => r.name === name)!;
        const result = scored > against ? "W" : scored === against ? "D" : "L";
        row.points += result === "W" ? 3 : result === "D" ? 1 : 0;
        row.gd += scored - against;
        row.gf += scored;
        if (name === team) form.push(result);
      }
    }
  }
  rows.sort(
    (x, y) =>
      y.points - x.points ||
      y.gd - x.gd ||
      y.gf - x.gf ||
      clubs.indexOf(x.name) - clubs.indexOf(y.name),
  );
  const index = rows.findIndex((r) => r.name === team);
  const penultimate = rows.length - 2;
  return {
    rows,
    form,
    losses: lossStreak(form),
    rank: index + 1,
    delta: rows[index].points - rows[penultimate].points,
    places: penultimate - index,
  };
}
