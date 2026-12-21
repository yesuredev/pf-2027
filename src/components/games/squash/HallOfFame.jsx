import { levels, points } from "./rankings.js";
import s from "./HallOfFame.module.scss";

export default function HallOfFame({ board, match, onRename }) {
  function commit(event) {
    const input = event.currentTarget;
    const name = input.value.trim() || board.name;
    input.value = name;
    onRename(name);
  }

  return (
    <aside className={s.board} aria-label="명예의 전당">
      <h3>HALL OF FAME<span>.</span></h3>
      <div className={s.player}>
        <label>
          NICKNAME
          <input
            aria-label="닉네임"
            defaultValue={board.name}
            maxLength={12}
            autoComplete="off"
            onFocus={event => event.target.select()}
            onBlur={commit}
            onKeyDown={event => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === "Escape") event.currentTarget.value = board.name;
              if (["Escape", "Enter"].includes(event.key)) event.currentTarget.blur();
            }}
          />
        </label>
        <div>PTS<strong>{points(match)}</strong></div>
      </div>
      {board.status && <p role="status">{board.status}</p>}
      <ol>
        {Array.from({ length: 5 }, (_, index) => {
          const row = board.records[index];
          return (
            <li key={index} className={row && index === 0 ? s.first : undefined}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <b title={row?.name}>{row?.name ?? "—"}</b>
              <small>{row && levels[row.level]}</small>
              <strong>{row?.total ?? "—"}</strong>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
