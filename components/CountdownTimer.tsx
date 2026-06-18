"use client";

import { useEffect, useState } from "react";

interface CountdownTimerProps {
  prefix?: string;
}

export default function CountdownTimer({ prefix = "마감까지" }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<string>("");
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);

    const calculateTimeLeft = () => {
      const now = new Date();
      // 오늘 밤 자정(23:59:59)을 마감 시간으로 설정
      const target = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        23,
        59,
        59
      );

      let difference = target.getTime() - now.getTime();

      // 만약 이미 자정이 지났다면 다음날 자정을 타겟으로 삼음
      if (difference < 0) {
        target.setDate(target.getDate() + 1);
        difference = target.getTime() - now.getTime();
      }

      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      const formatNum = (num: number) => String(num).padStart(2, "0");

      return `${formatNum(hours)}:${formatNum(minutes)}:${formatNum(seconds)}`;
    };

    // 최초 로드 시 계산
    setTimeLeft(calculateTimeLeft());

    // 1초마다 업데이트
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // SSR과 클라이언트 사이드 렌더링 간의 Hydration Mismatch 방지
  if (!mounted) {
    return (
      <span className="inline-flex items-center gap-1">
        {prefix} --:--:--
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 font-mono tracking-wider font-extrabold">
      <span className="text-[10px] font-bold text-red-500 mr-0.5">{prefix}</span>
      <span className="bg-red-600 px-1.5 py-0.5 rounded text-white text-xs font-black">
        {timeLeft.split(":")[0]}
      </span>
      <span className="text-red-600 text-xs font-bold">:</span>
      <span className="bg-red-600 px-1.5 py-0.5 rounded text-white text-xs font-black">
        {timeLeft.split(":")[1]}
      </span>
      <span className="text-red-600 text-xs font-bold">:</span>
      <span className="bg-red-600 px-1.5 py-0.5 rounded text-white text-xs font-black">
        {timeLeft.split(":")[2]}
      </span>
    </span>
  );
}
