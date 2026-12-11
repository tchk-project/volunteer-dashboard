import React, { useEffect, useRef, useState } from "react";
import { BookCover, Icon, Mark, Rook } from "./Marks";
import { groups, progressOf, stories } from "./model";

const filters = [["earned", "На полке"], ["all", "Все"], ["started", "В процессе"]];

function Showcase({ entries, next, result, onOpen, isFresh }) {
  const columns = Math.min(5, entries.length + (next ? 1 : 0));
  return <ul className="showcase" style={{'--cases': columns}} aria-label="Полученные достижения и место для следующего щита">
    {entries.map(({ item, progress }) => <li key={item.label}>
      <button className={'exhibit' + (isFresh(item) ? ' fresh' : '')} onClick={() => onOpen(item)}>
        <span className="plinth"><span className="object">
          {item.booklet ? <BookCover/> : <Mark item={item} progress={progress}/>}
        </span></span>
        <span className="plaque"><strong>{item.level || item.label}</strong>
          <small>{item.booklet ? 'Открыть памятку' : item.level ? item.label : item.target ? 'Щит за опыт' : 'Ладья за вклад'}</small></span>
      </button></li>)}
    {next && <li><button className="exhibit upcoming" onClick={() => onOpen(next)}>
      <span className="plinth"><span className="socket" aria-hidden="true"/></span>
      <span className="plaque"><strong>Место для щита</strong><small>Ещё {next.target - result.total} {stories(next.target - result.total)}</small></span>
    </button></li>}
  </ul>;
}

export function Shelf({ result, onOpen, notice }) {
  const shelf = useRef(null);
  const [filter, setFilter] = useState("earned");
  const [position, setPosition] = useState({ first: 0, last: 0 });
  const panels = groups.map(group => ({
    ...group,
    entries: group.items.map(item => ({ item, progress: progressOf(item, result) })),
  }));
  const entries = panels.flatMap(group => group.entries);
  const earned = entries.filter(({ progress }) => progress.earned);
  // New milestone shields take the vacant place after the existing collection.
  const displayOrder = [...earned.filter(({ item }) => !item.level), ...earned.filter(({ item }) => item.level)];
  const next = entries.find(({ item, progress }) => item.level && !progress.earned)?.item;
  const counts = { all: entries.length, earned: earned.length, started: entries.filter(entry => entry.progress.started).length };
  const visible = panels.map(group => ({
    ...group,
    entries: group.entries.filter(({ progress }) => filter === 'all' || progress[filter]),
  })).filter(group => group.entries.length);
  function isFresh(item) {
    return notice && !progressOf(item, notice.before).earned && progressOf(item, notice.after).earned;
  }
  useEffect(() => {
    if (notice && groups.some(group => group.items.some(item =>
      !progressOf(item, notice.before).earned && progressOf(item, notice.after).earned))) setFilter('earned');
  }, [notice]);
  function sync() {
    const el = shelf.current;
    if (!el?.firstElementChild) return;
    const width = el.firstElementChild.getBoundingClientRect().width;
    const step = width + parseFloat(getComputedStyle(el).columnGap);
    if (!step) return;
    const first = Math.round(el.scrollLeft / step);
    const shown = Math.max(1, Math.round((el.clientWidth + step - width) / step));
    setPosition({ first, last: Math.min(el.children.length - 1, first + shown - 1) });
  }
  useEffect(() => {
    const el = shelf.current;
    if (!el) return;
    el.scrollLeft = 0;
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    return () => observer.disconnect();
  }, [filter, visible.length]);
  function move(direction) {
    const el = shelf.current;
    const step = el.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap);
    el.scrollTo({ left: (position.first + direction) * step,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
  const hasPages = filter !== 'earned' && (position.first > 0 || position.last < visible.length - 1);
  return <section className="collection" aria-labelledby="shelf-name">
    <div className="shelf-heading">
      <h2 id="shelf-name">Полка достижений</h2>
      <div className="filter" role="group" aria-label="Какие достижения показать">
        {filters.map(([id, label]) => <button key={id} type="button" aria-pressed={filter === id}
          aria-label={label + ', ' + counts[id]} onClick={() => setFilter(id)}>{label}<span aria-hidden="true">{counts[id]}</span></button>)}
      </div>
    </div>
    {filter === 'earned' ? <Showcase entries={displayOrder} next={next} result={result} isFresh={isFresh} onOpen={onOpen}/> : <>
      <div className="shelf-caption">
        <span className="guide"><Rook achieved/> Ладья за задачу <span className="guide-divider"/> <span className="tiny-shield" aria-hidden="true"/> Щит за прогресс</span>
        {hasPages && <div className="shelf-nav"><span aria-live="polite">{position.first + 1}{position.last > position.first ? '–' + (position.last + 1) : ''} из {visible.length}</span>
          <button aria-label="Предыдущий столбец" disabled={position.first === 0} onClick={() => move(-1)}><Icon name="left"/></button>
          <button aria-label="Следующий столбец" disabled={position.last >= visible.length - 1} onClick={() => move(1)}><Icon name="right"/></button></div>}
      </div>
      {visible.length ? <div className="shelf" ref={shelf} onScroll={sync} role="region" tabIndex="0"
        aria-label="Столбцы достижений" style={{'--group-count':visible.length}}>
        {visible.map(group => <section key={group.title} className="group" aria-label={group.title}><ul>
          {group.entries.map(({ item, progress }) => <li key={item.label}><button type="button"
              className={['entry', progress.earned ? 'earned' : '', isFresh(item) ? 'fresh' : ''].join(' ')}
              onClick={() => onOpen(item)}>
              <span className="token"><Mark item={item} progress={progress}/></span>
              <span className="entry-copy"><strong>{item.label}</strong><small>{progress.earned
                ? (item.level || 'На полке') : (item.target ? progress.count + ' из ' + item.target : 'Место для ладьи')}</small></span>
            </button></li>)}
        </ul></section>)}
      </div> : <p className="empty">Сейчас здесь нет достижений. Остальные можно посмотреть во вкладке «Все».</p>}
    </>}
  </section>;
}
