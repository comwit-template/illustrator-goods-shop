"use client";
import { useEffect, useState } from "react";

/**
 * 지금 시각(밀리초). 처음에는 서버가 내용을 만든 시각으로 그리고, 화면이 뜬 뒤에는 이 기기의 시계를 따라간다.
 * 그래서 화면을 열어 둔 채 여는 시각이나 마감 시각이 지나도 상태가 바뀐다. 주문을 받을지는 서버가 다시 정한다.
 */
export function useNow(asOf: number, every = 10_000): number {
  const [now, setNow] = useState(asOf);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = window.setInterval(tick, every);
    return () => window.clearInterval(timer);
  }, [every]);
  return Math.max(now, asOf);
}
