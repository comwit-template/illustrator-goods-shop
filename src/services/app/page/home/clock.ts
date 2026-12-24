const TIME = /^([01]?\d|2[0-3]):([0-5]\d)$/;
const minutes = (value: string) => {
  const match = TIME.exec(value.trim());
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
};

/**
 * 긴 그림을 넘긴 만큼 흐른 시각. `position` 은 0(첫 장)부터 마지막 장까지이고 장 사이는 두 시각을 이어 센다.
 * 자정을 넘기면 다음 날로 이어진다. 시각이 아닌 제목이 섞여 있으면 가장 가까운 장의 제목을 그대로 돌려준다.
 */
export function clockAt(titles: string[], position: number): string {
  const last = titles.length - 1;
  if (last < 0) return "";
  const at = Math.min(Math.max(position, 0), last);
  const times: number[] = [];
  for (const title of titles) {
    const value = minutes(title);
    if (value === null) return titles[Math.round(at)];
    const before = times.at(-1);
    times.push(
      before !== undefined && value <= before % 1440
        ? value + (Math.floor(before / 1440) + 1) * 1440
        : value + Math.floor((before ?? 0) / 1440) * 1440,
    );
  }
  const from = Math.floor(at);
  const next = Math.min(from + 1, last);
  const total = Math.round(
    times[from] + (times[next] - times[from]) * (at - from),
  );
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(Math.floor(total / 60) % 24)}:${pad(total % 60)}`;
}

/** 스크롤한 만큼을 몇 번째 장쯤인지로 바꾼다. `stops` 는 장마다 맨 앞에 오는 자리다. */
export function positionAt(stops: number[], left: number): number {
  let index = stops.length - 1;
  while (index > 0 && left < stops[index]) index--;
  const from = stops[index] ?? 0;
  const next = stops[index + 1];
  return next === undefined || next <= from
    ? Math.max(index, 0)
    : index + Math.min(1, Math.max(0, left - from) / (next - from));
}
