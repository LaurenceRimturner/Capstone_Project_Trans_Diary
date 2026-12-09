const MONTHS = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];

export function formatDay(day: string) {
  const [year, month, dayOfMonth] = day.split("-");
  return `${dayOfMonth} ${MONTHS[Number(month) - 1]} ${year.slice(2)}`;
}
