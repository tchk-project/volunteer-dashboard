export const milestones = [5, 10, 20, 40, 80];
export const levels = ["Капля за каплей", "Источник", "Круги по воде", "Человек дождя", "Борец с буллингом"];
export const initialResults = { total: 4, notes: false };
export const groups = [
  { title: "Обучение", items: [
    { label: "Конспект видео Тарасова", flag: "notes", detail: "Конспект помогает вернуться к нужному фрагменту и обсудить его с другими волонтёрами." },
    { label: "Первые два сопровождения", target: 2, field: "total", detail: "Первый опыт самостоятельного сопровождения." },
    { label: "Три лёгких сопровождения", target: 3, value: 1, subset: true, detail: "Опыт сопровождения в ситуациях лёгкой травли." },
    { label: "Три тяжёлых сопровождения", target: 3, value: 0, subset: true, detail: "Опыт сопровождения в ситуациях тяжёлой травли." },
  ] },
  { title: "Вклад", items: [
    { label: "12 идей для команды", target: 12, value: 3, detail: "Предложения волонтёра о том, как улучшить работу команды." },
    { label: "Две реализованные идеи", target: 2, value: 1, detail: "Идеи волонтёра, которые коллеги применили на практике." },
    { label: "Инструмент для команды", achieved: true, booklet: true },
  ] },
  { title: "Общий прогресс", items: milestones.map((target, index) => ({
    label: target + " сопровождений", target, field: "total", level: levels[index],
    detail: "Щит учитывает все завершённые сопровождения волонтёра.",
  })) },
  { title: "Качества и навыки", items: [
    { label: "Две опубликованные истории", target: 2, value: 1, detail: "Опубликованные разборы помогают другим людям узнать, как действует команда." },
    { label: "Постоянно на связи", achieved: true, detail: "Руководитель отметил, что на волонтёра можно рассчитывать в переписке." },
  ] },
  { title: "Качества и участие", items: [] },
  { title: "Участие в конкурсах", items: [] },
];
export const storageKey = "tchk-volunteer-card.v1";
export function validTotal(value) {
  return Number.isSafeInteger(value) && value >= 0 && value <= 9999;
}
export function readResults() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (validTotal(saved?.total) && typeof saved.notes === "boolean") {
      return { total: saved.total, notes: saved.notes };
    }
  } catch { /* Local storage can be disabled or contain an obsolete record. */ }
  return initialResults;
}
export function progressOf(item, result) {
  if (!item.target) {
    const earned = item.flag ? result[item.flag] : item.achieved;
    return { earned, started: false };
  }
  const raw = item.field ? result[item.field] : item.value;
  const count = Math.min(item.target, item.subset ? Math.min(raw, result.total) : raw);
  return { count, earned: count === item.target, started: count > 0 && count < item.target };
}
export function levelAt(total) {
  return levels[milestones.filter(target => target <= total).length - 1];
}
export function sameResults(a, b) {
  return a.total === b.total && a.notes === b.notes;
}
export function stories(n) {
  const last = n % 10, tens = n % 100;
  if (last === 1 && tens !== 11) return "сопровождение";
  if (last >= 2 && last <= 4 && (tens < 12 || tens > 14)) return "сопровождения";
  return "сопровождений";
}
