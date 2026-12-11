import React, { useEffect, useRef, useState } from "react";
import bars from "./assets/bars.webp";
import { BookCover, Icon, Rook, Shield } from "./Marks";
import { Achievement, Booklet, EditResults } from "./Dialogs";
import { Shelf } from "./Shelf";
import { levelAt, milestones, readResults, sameResults, storageKey, stories } from "./model";

function Profile({ result, onOpen }) {
  const currentLevel = levelAt(result.total);
  const next = milestones.find(n => n > result.total);
  return <div className="spread">
    <section className="identity" aria-label="Профиль Барса">
      <div className="profile-top">
        <div className="portrait-mount"><img className="portrait" src={bars} width="440" height="440" alt=""/></div>
        <div className="person"><span className="team"><i/>ТЧК-Москва</span><h1>Барс</h1>
          <p>Волонтёр сопровождения</p>
          {currentLevel && <span className="rank"><Shield count={1} target={1}/>{currentLevel}</span>}
        </div>
      </div>
      <div className="progress-strip"><Shield count={result.total} target={next || milestones.at(-1)}/>
        <div><strong>{result.total} {stories(result.total)}</strong>
          <small>{next ? 'Следующий щит за ' + next + ' сопровождений' : 'Все пять щитов на полке'}</small></div>
      </div>
    </section>
    <section className="feature" aria-labelledby="feature-title">
      <div className="feature-copy"><span className="eyebrow"><Rook achieved/>Вклад в команду</span>
        <h2 id="feature-title">Памятка для передачи сопровождения</h2>
        <p>Три вопроса, чтобы коллега мог подхватить начатое.</p>
        <button className="read" onClick={onOpen}>Открыть памятку <Icon name="arrow"/></button>
      </div><BookCover/>
    </section>
  </div>;
}

export function App() {
  const [result, setResult] = useState(readResults);
  const [panel, setPanel] = useState(null);
  const [notice, setNotice] = useState(null);
  const [status, setStatus] = useState("");
  const latest = useRef(result);
  useEffect(() => {
    function sync(event) {
      if (event.key !== storageKey && event.key !== null) return;
      const updated = readResults();
      latest.current = updated;
      setResult(updated); setPanel(null); setNotice(null);
      setStatus("Карточка обновлена в другой вкладке.");
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function write(next, text) {
    try { localStorage.setItem(storageKey, JSON.stringify(next)); }
    catch { text += ' Изменения доступны до закрытия страницы.'; }
    latest.current = next;
    setResult(next); setPanel(null); setStatus(text);
  }
  function save(next) {
    const before = latest.current;
    const earned = levelAt(next.total);
    let text = 'Результаты обновлены.';
    if (earned && earned !== levelAt(before.total) && next.total > before.total) text = 'Новый щит на полке · «' + earned + '».';
    if (next.notes && !before.notes) text = text === 'Результаты обновлены.' ? 'Ладья за конспект теперь на полке.' : text + ' Получена и ладья за конспект.';
    setNotice({ before, after: next });
    write(next, text);
  }
  function undo() {
    if (!notice || !sameResults(latest.current, notice.after)) return;
    write(notice.before, 'Последнее изменение отменено.');
    setNotice(null);
  }
  const close = () => setPanel(null);
  return <><a className="skip" href="#card">К карточке</a>
    <header className="mast"><div className="wrap mast-inner"><div className="wordmark">ТЧК</div>
      <span className="mast-name">Волонтёры сопровождения</span><span className="demo">Демоверсия</span></div></header>
    <main className="wrap" id="card">
      <article aria-label="Карточка волонтёра Барс">
        <div className="context"><span>Карточка волонтёра</span><button className="edit" onClick={() => setPanel('edit')}><Icon name="edit"/>Обновить результаты</button></div>
        <Profile result={result} onOpen={() => setPanel('book')}/>
        <div className={'feedback' + (status ? ' active' : '')}>
          <div role="status">{status}</div>{notice && <button className="undo" onClick={undo}>Отменить</button>}
        </div>
        <Shelf result={result} notice={notice} onOpen={item => setPanel(item.booklet ? 'book' : item)}/>
      </article>
      <footer><span>Товарищи Человека из Кемерова</span><span>Пример карточки с вымышленными результатами</span></footer>
    </main>
    {panel === 'edit' && <EditResults result={result} onSave={save} onClose={close}/>}
    {panel === 'book' && <Booklet onClose={close}/>}
    {panel && typeof panel === 'object' && <Achievement item={panel} result={result} onClose={close}/>}
  </>;
}
