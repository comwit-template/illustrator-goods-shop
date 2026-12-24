/** Format a KST date, e.g. '2026. 07. 20.'. */
export function kstDate(date: Date): string {
  return date.toLocaleDateString('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
}

/** Format KST date/time in 24-hour notation, e.g. '2026. 07. 20. 15:04:05'. */
export function kstDateTime(date: Date): string {
  const time = date.toLocaleTimeString('en-GB', {
    timeZone: 'Asia/Seoul',
    hourCycle: 'h23',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  return `${kstDate(date)} ${time}`
}

/** Compact exact KST minute for operational tables; keep the year across years. */
export function kstCompactDateTime(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );
  return `${values.year}.${values.month}.${values.day} ${values.hour}:${values.minute}`;
}

/** 한국 날짜, 예: '2026-07-20'. */
export function kstDay(date: Date): string {
  return new Date(date.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

/** 한국 시각, 예: '09:30'. */
export function kstTime(date: Date): string {
  return new Date(date.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(11, 16)
}

/** 한국 날짜와 시각을 실제 시점으로 바꾼다. 브라우저나 서버의 시간대와 상관없다. */
export const fromKst = (day: string, time = '00:00'): Date => new Date(`${day}T${time}:00+09:00`)

/** 'YYYY-MM-DD' 에 날수를 더한다. */
export function addDays(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/**
 * API display labels for activity/created/updated timestamps; months/years use 30/365 days.
 * Treat future activity as clock skew and display the localized equivalent of "just now".
 */
export function kstRelativeTime(date: Date, now = new Date()): string {
  const elapsed = Math.max(0, now.getTime() - date.getTime())

  if (elapsed < MINUTE) return '방금 전'
  if (elapsed < HOUR) return `${Math.floor(elapsed / MINUTE)}분 전`
  if (elapsed < DAY) return `${Math.floor(elapsed / HOUR)}시간 전`
  if (elapsed < DAY * 2) return '어제'
  if (elapsed < DAY * 7) return `${Math.floor(elapsed / DAY)}일 전`
  if (elapsed < DAY * 30) return `${Math.floor(elapsed / (DAY * 7))}주 전`
  if (elapsed < DAY * 365) return `${Math.floor(elapsed / (DAY * 30))}개월 전`

  return `${Math.floor(elapsed / (DAY * 365))}년 전`
}
