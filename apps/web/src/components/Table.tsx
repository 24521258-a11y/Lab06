import { useState, useEffect } from "react";
import { SkipForward, RotateCcw, ShieldHalf } from "lucide-react";
import { team, standings, schedule } from "../lib/standings";
import "./table.css";

const initial = 4;
const signed = (n: number) => (n > 0 ? "+" + n : String(n));
const label = { W: "Thắng", D: "Hòa", L: "Thua" };
export function Table() {
  const [round, setRound] = useState(initial);
  const [auto, setAuto] = useState(false);
  const [selected, select] = useState(initial);
  const ended = round === schedule.length;
  useEffect(() => {
    if (!auto || ended) return;
    const timer = window.setTimeout(() => {
      setRound(round + 1);
      select(round + 1);
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [round, auto, ended]);
  function jump(to: number) {
    setAuto(false);
    setRound(to);
    select(to);
  }
  const { form, losses, rank, rows, delta, places } = standings(
    schedule.slice(0, round),
  );
  const { games, fan, story } = schedule[selected - 1];
  const [, x, y, opponent] = games[0];
  return (
    <div className="tracker">
      <div className="match-head">
        <div>
          <h1>Man Dan FC</h1>
          <p>
            Giải đấu mô phỏng · Vòng {round} / {schedule.length}
          </p>
        </div>
        <div className="controls">
          <button
            disabled={ended}
            aria-pressed={auto && !ended}
            onClick={() => setAuto(!auto)}
          >
            {auto && !ended ? "Tạm dừng" : "Tự chạy 8 giây/vòng"}
          </button>
          <button
            className="primary"
            disabled={ended}
            onClick={() => jump(round + 1)}
          >
            Vòng tiếp <SkipForward size={16} />
          </button>
          <button aria-label="Đặt lại giải đấu" onClick={() => jump(initial)}>
            <RotateCcw size={18} />
          </button>
        </div>
      </div>
      <section
        className="strip"
        aria-label="Tình hình Man Dan FC"
        aria-live="polite"
        aria-atomic="true"
      >
        <div>
          <small>Chuỗi thua liên tiếp</small>
          <b>{losses} trận</b>
          <div className="form-row">
            {form.map((r, i) => (
              <span key={i} className={r} aria-label={label[r]} role="img">
                {r}
              </span>
            ))}
          </div>
        </div>
        <div>
          <small>Vị trí hiện tại</small>
          <b>
            Hạng {rank} / {rows.length}
          </b>
          <p>
            {places === 0
              ? "Áp chót"
              : places < 0
                ? "Cuối bảng"
                : "Trên nhóm cuối"}
          </p>
        </div>
        <div>
          <small>So với đội áp chót</small>
          <b>{signed(delta)} điểm</b>
          <p>Chênh lệch {signed(places)} bậc</p>
        </div>
      </section>
      <div className="board">
        <section>
          <h2>Bảng xếp hạng</h2>
          <table aria-label={"Xếp hạng vòng " + round}>
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Đội bóng</th>
                <th scope="col">Hiệu số</th>
                <th scope="col">Điểm</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ name, gd, points }, i) => (
                <tr key={name} className={name === team ? "current" : ""}>
                  <td>{i + 1}</td>
                  <th scope="row">{name}</th>
                  <td>{signed(gd)}</td>
                  <td>{points}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <small>Xét điểm, hiệu số, bàn thắng rồi thứ tự đăng ký.</small>
        </section>
        <section>
          <h2>Chuyện khán đài</h2>
          <div className="rounds">
            {schedule.slice(0, round).map((r) => (
              <button
                key={r.round}
                aria-pressed={r.round === selected}
                aria-label={"Vòng " + r.round}
                onClick={() => select(r.round)}
              >
                {r.round}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            <div className="score">
              <ShieldHalf />
              <small>Vòng {selected} · Kết thúc</small>
              <b>
                {x} – {y}
              </b>
              {team} gặp {opponent}
            </div>
            <h3>{fan}</h3>
            <p>{story}</p>
          </div>
        </section>
      </div>
    </div>
  );
}
