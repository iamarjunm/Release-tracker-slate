'use client';

import { useEffect, useState } from 'react';
import { parseLocalDate } from '@/lib/utils';

export interface CountdownState {
  ready: boolean;
  isPast: boolean;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  nowMs: number;
}

const PAD = (n: number) => String(Math.max(0, n)).padStart(2, '0');

export function useCountdown(targetDateStr?: string): CountdownState {
  const [nowMs, setNowMs] = useState<number>(0);

  useEffect(() => {
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!nowMs || !targetDateStr) {
    return {
      ready: false,
      isPast: false,
      days: '--',
      hours: '--',
      minutes: '--',
      seconds: '--',
      nowMs: 0,
    };
  }

  const target = parseLocalDate(targetDateStr).getTime();
  const diff = target - nowMs;
  if (diff <= 0) {
    return {
      ready: true,
      isPast: true,
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
      nowMs,
    };
  }

  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  return {
    ready: true,
    isPast: false,
    days: PAD(days),
    hours: PAD(hours),
    minutes: PAD(minutes),
    seconds: PAD(seconds),
    nowMs,
  };
}
