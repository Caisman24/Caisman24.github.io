import { MapPinIcon } from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";

const ROMANIA_TIMEZONE = "Europe/Bucharest";

export function formatRomaniaTime(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: ROMANIA_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

export default function RomaniaTime() {
  const [time, setTime] = useState<string>(() => formatRomaniaTime(new Date()));

  useEffect(() => {
    const updateTime = () => setTime(formatRomaniaTime(new Date()));
    updateTime();

    const intervalId = window.setInterval(updateTime, 10_000);
    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <span className="inline-flex items-center gap-1.5 tabular-nums">
      <MapPinIcon aria-hidden="true" className="h-4 w-4 shrink-0" />
      <span>Romania</span>
      <span aria-hidden="true">&rarr;</span>
      <time dateTime={time} suppressHydrationWarning>
        {time}
      </time>
    </span>
  );
}
