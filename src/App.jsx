import React, { useEffect, useRef, useState } from "react";
import bars from "./assets/bars.webp";
import { groups, milestones, readResults, storageKey, validTotal } from "./model";

function Icon({ name }) {
  const paths = {
    left: "m14 5-7 7 7 7",
    right: "m10 5 7 7-7 7",
    edit: "m14 5 5 5 M4 20l5-1 12-12-5-5L4 14z",
    close: "m5 5 14 14m0-14L5 19",
    check: "m4 12 5 5L20 6",
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}

function Shield({ count, target }) {
  const fraction = Math.min(1, count / target);
  return <span aria-hidden="true" className={'shield ' + (fraction === 1 ? 'complete' : '')} style={{'--turn': (fraction * 360) + 'deg'}}>
    <span className="shield-face"><span /></span>
  </span>;
}

function Rook({ achieved }) {
  return <svg className={'rook ' + (achieved ? 'earned' : '')} aria-hidden="true" viewBox="0 0 48 48">
    <path d="M10 6h6v5h5V6h6v5h5V6h6v11l-5 5 2 12H13l2-12-5-5zM12 38h24l2 5H10z" strokeWidth="2.3" strokeLinejoin="round" />
  </svg>;
}

function Entry({ item, result }) {
  if (item.target) {
    const count = item.field ? result[item.field] : item.value;
    const complete = count >= item.target;
    return <li><Shield count={count} target={item.target} /><div><strong>{item.label}</strong><small>{complete ? "Получено" : Math.min(count, item.target) + " из " + item.target}</small></div></li>;
  }
  const done = item.flag ? result[item.flag] : item.achieved;
  return <li><Rook achieved={done} /><div><strong>{item.label}</strong><small>{done ? "Получено" : "Пока не получено"}</small></div></li>;
}

function Shelf({ result }) {
  const shelf = useRef(null);
  const [offset, setOffset] = useState({ first: 0, last: 0 });
  function sync() {
    const el = shelf.current;
    if (!el) return;
    const start = el.getBoundingClientRect().left;
    const end = start + el.clientWidth;
    const panels = Array.from(el.children);
    const visible = panels.map((panel, index) => {
      const box = panel.getBoundingClientRect();
      return box.left >= start - 3 && box.right <= end + 3 ? index : -1;
    }).filter(index => index >= 0);
    if (visible.length) setOffset({ first: visible[0], last: visible[visible.length - 1] });
  }
  useEffect(() => {
    const observer = new ResizeObserver(sync);
    observer.observe(shelf.current);
    sync();
    return () => observer.disconnect();
  }, []);
  function move(direction) {
    const el = shelf.current;
    const index = Math.max(0, Math.min(groups.length - 1, offset.first + direction));
    const delta = el.children[index].getBoundingClientRect().left - el.getBoundingClientRect().left;
    el.scrollBy({ left: delta, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
  return <section className="collection" aria-labelledby="shelf-name">
    <div className="collection-head"><h2 id="shelf-name">Полка достижений</h2>
      <div className="shelf-nav"><span aria-live="polite">{offset.first === offset.last ? offset.first + 1 : (offset.first + 1) + '–' + (offset.last + 1)} из 6</span>
      <button aria-label="Предыдущий столбец" disabled={offset.first === 0} onClick={() => move(-1)}><Icon name="left" /></button>
      <button aria-label="Следующий столбец" disabled={offset.last === groups.length - 1} onClick={() => move(1)}><Icon name="right" /></button></div>
    </div>
    <div className="shelf" ref={shelf} onScroll={sync} role="region" tabIndex="0" aria-label="Шесть столбцов достижений">
      {groups.map(group => <section key={group.title} className="group" aria-label={group.title}>
        {group.items.length ? <ul>{group.items.map(item => <Entry key={item.label} item={item} result={result} />)}</ul> :
        <p className="reserved">{group.title}<small>Достижения для этого раздела пока не заданы</small></p>}
      </section>)}
    </div>
  </section>;
}

function EditResults({ result, onSave, onClose }) {
  const dialog = useRef(null);
  const [mode, setMode] = useState(result.total === 9999 ? "total" : "add");
  const [total, setTotal] = useState(String(result.total));
  const [notes, setNotes] = useState(result.notes);
  useEffect(() => { const el = dialog.current; el.showModal(); return () => el.close(); }, []);
  const next = mode === "add" ? result.total + 1 : Number(total);
  const valid = validTotal(next) && (mode === "add" || /^\d+$/.test(total));
  return <dialog ref={dialog} onCancel={onClose} aria-labelledby="dialog-title">
    <form onSubmit={event => {event.preventDefault(); if (valid) onSave({ total: next, notes });}}>
      <div className="dialog-head"><h2 id="dialog-title">Обновить результаты</h2><button className="close" type="button" aria-label="Закрыть" onClick={onClose}><Icon name="close"/></button></div>
      <p className="dialog-sub">Барс · ТЧК-Москва</p>
      <fieldset><legend>Завершённые сопровождения</legend>
        <label className="option"><input type="radio" name="mode" checked={mode === 'add'} disabled={result.total === 9999} onChange={() => setMode("add")} /><span><b>Добавить одно сопровождение</b><small>Сейчас {result.total}{result.total < 9999 ? ', станет ' + (result.total + 1) : ''}</small></span></label>
        <label className="option"><input type="radio" name="mode" checked={mode === 'total'} onChange={() => setMode("total")} /><span><b>Ввести общее количество</b><small>Например, при еженедельной сверке</small></span></label>
        {mode === 'total' && <label className="number-entry">Всего завершено<input type="number" inputMode="numeric" min="0" max="9999" step="1" value={total} onChange={event => setTotal(event.target.value)} required /></label>}
      </fieldset>
      <label className="notes"><input type="checkbox" checked={notes} onChange={e => setNotes(e.target.checked)}/> Сдал конспект видео Тарасова</label>
      <p className="footnote">Демонстрационные данные сохраняются в этом браузере.</p>
      <button className="primary save" disabled={!valid} type="submit">Сохранить</button>
    </form>
  </dialog>;
}

export function App() {
  const [result, setResult] = useState(readResults);
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState("");
  useEffect(() => {
    function sync(event) { if (event.key === storageKey || event.key === null) setResult(readResults()); }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const target = milestones.find(n => n > result.total) ?? milestones.at(-1);
  function save(next) {
    const earned = milestones.filter(n => n > result.total && n <= next.total);
    let note = earned.length ? 'Получено достижение «' + earned.at(-1) + ' сопровождений».' : 'Результаты обновлены.';
    try { localStorage.setItem(storageKey, JSON.stringify(next)); }
    catch { note += ' Изменения доступны до закрытия страницы.'; }
    setResult(next); setEditing(false); setStatus(note);
  }
  return <><header className="mast"><div className="wrap mast-inner"><div className="wordmark">ТЧК</div><span className="mast-name">Волонтёры сопровождения</span><span className="demo">Демоверсия</span></div></header>
  <main className="wrap">
    <article aria-label="Карточка волонтёра Барс">
      <div className="identity"><div className="who"><img className="portrait" src={bars} alt="" /><div className="person"><span className="team"><i/>ТЧК-Москва</span><h1>Барс</h1><p>Волонтёр сопровождения</p></div></div>
      <div className="goal"><Shield count={result.total} target={target}/><div><span>{result.total >= 80 ? "Последний рубеж пройден" : "Ближайшее достижение"}</span><strong>{target} сопровождений</strong><small>Завершено {result.total}</small></div></div></div>
      <div className="toolbar"><div className="legend"><span><Rook achieved/>Качественный результат</span><span><Shield count={1} target={2}/>Количественный прогресс</span></div><button className="edit" onClick={() => {setStatus("");setEditing(true);}}><Icon name="edit"/>Обновить результаты</button></div>
      <div className="status" role="status">{status}</div>
      <Shelf result={result}/>
    </article>
    <footer>Товарищи Человека из Кемерова <span>Данные для примера</span></footer>
  </main>{editing && <EditResults result={result} onSave={save} onClose={() => setEditing(false)}/>}</>;
}
