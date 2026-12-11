export const milestones = [5, 10, 20, 40, 80];
export const initialResults = { total: 4, notes: false };
export const groups = [
  { title: "Обучение", items: [
    { label: "Сдал конспект видео Тарасова", flag: "notes" },
    { label: "Закрыл два сопровождения", target: 2, field: "total" },
    { label: "Закрыл три лёгких сопровождения", target: 3, value: 1 },
    { label: "Закрыл три тяжёлых сопровождения", target: 3, value: 0 },
  ] },
  { title: "Вклад", items: [
    { label: "Предложил 12 идей", target: 12, value: 3 },
    { label: "Две идеи вошли в работу", target: 2, value: 1 },
    { label: "Помог разработать инструмент", achieved: true },
  ] },
  { title: "Общий прогресс", items: milestones.map(target => ({
    label: target + " сопровождений", target, field: "total",
  })) },
  { title: "Качества и навыки", items: [
    { label: "Две публикации историй сопровождения", target: 2, value: 1 },
    { label: "Постоянно на связи", achieved: true },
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
    if (validTotal(saved?.total) && typeof saved.notes === "boolean") return saved;
  } catch { /* Storage is optional in local previews. */ }
  return initialResults;
}
