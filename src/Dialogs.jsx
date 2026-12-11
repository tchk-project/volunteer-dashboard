import React, { useEffect, useRef, useState } from "react";
import { Icon, Mark, BookCover } from "./Marks";
import { levelAt, milestones, progressOf, sameResults, validTotal } from "./model";

export function Dialog({ title, children, onClose, className = "" }) {
  const dialog = useRef(null);
  useEffect(() => {
    const el = dialog.current;
    const previouslyFocused = document.activeElement;
    el.showModal();
    return () => { el.close(); previouslyFocused?.focus({preventScroll: true}); };
  }, []);
  return <dialog ref={dialog} onCancel={onClose} aria-labelledby="dialog-title" className={className}>
    <div className="dialog-head"><h2 id="dialog-title">{title}</h2><button className="close" type="button" aria-label="Закрыть" onClick={onClose}><Icon name="close"/></button></div>
    {children}
  </dialog>;
}

export function Booklet({ onClose }) {
  return <Dialog title="Памятка для передачи сопровождения" className="book-dialog" onClose={onClose}>
    <div className="book-intro"><BookCover/><p>Три вопроса помогают коллеге подхватить работу с того места, где остановился волонтёр.</p></div>
    <dl className="chapters">
      <div><dt>Что уже сделано?</dt><dd>Какие шаги пройдены и на какой из них уже получен ответ.</dd></div>
      <div><dt>О чём договорились?</dt><dd>Какие договорённости ещё действуют и чего ждёт семья.</dd></div>
      <div><dt>Кто выйдет на связь?</dt><dd>Кто отвечает за следующий шаг и когда его ждут.</dd></div>
    </dl>
    <p className="footnote">Памятка составлена для демоверсии карточки.</p>
  </Dialog>;
}

export function Achievement({ item, result, onClose }) {
  const progress = progressOf(item, result);
  return <Dialog title={item.label} onClose={onClose}>
    <div className="detail-mark"><Mark item={item} progress={progress}/>
      <div><strong>{item.level || (item.target ? 'Щит' : 'Ладья')}</strong><small>{progress.earned ? 'Уже на полке' : (item.target ? progress.count + ' из ' + item.target : 'Пока не получено')}</small></div>
    </div><p>{item.detail}</p>
    {!progress.earned && <p className="footnote">{item.target ? 'Щит заполнится, когда будет достигнута цель.' : 'Ладья займёт своё место, когда руководитель отметит результат.'}</p>}
  </Dialog>;
}

export function EditResults({ result, onSave, onClose }) {
  const [total, setTotal] = useState(String(result.total));
  const [notes, setNotes] = useState(result.notes);
  const number = Number(total);
  const valid = /^\d+$/.test(total) && validTotal(number);
  const changed = valid && !sameResults(result, { total: number, notes });
  const earned = valid && milestones.some(n => result.total < n && number >= n);
  return <Dialog title="Обновить результаты" onClose={onClose}>
    <p className="dialog-sub">Барс · ТЧК-Москва</p>
    <form onSubmit={event => {event.preventDefault(); if (changed) onSave({ total: number, notes });}}>
      <label className="field-name" htmlFor="total">Всего завершено сопровождений</label>
      <div className="counter"><input id="total" type="number" inputMode="numeric" name="total" autoComplete="off" min="0" max="9999" step="1" value={total} onChange={event => setTotal(event.target.value)} aria-invalid={!valid} aria-describedby="count-help" required/>
        <button type="button" className="add" disabled={!valid || number >= 9999} onClick={() => setTotal(String(number + 1))}><Icon name="plus"/>1 сопровождение</button>
      </div>
      <p className={'field-help' + (valid ? '' : ' invalid')} id="count-help">{valid ? 'Можно вписать итог за неделю или прибавить одно.' : 'Введи целое число от 0 до 9999.'}</p>
      <label className="notes"><input type="checkbox" name="notes" checked={notes} onChange={e => setNotes(e.target.checked)}/><span>Сдал конспект видео Тарасова</span></label>
      <p className="preview-change" role="status">{earned ? 'На полке появится щит «' + levelAt(number) + '».' : notes && !result.notes ? 'На полке появится ладья за конспект.' : ''}</p>
      <p className="footnote">Изменения в демоверсии видны только в этом браузере.</p>
      <button className="primary save" disabled={!changed} type="submit">Сохранить</button>
    </form>
  </Dialog>;
}
