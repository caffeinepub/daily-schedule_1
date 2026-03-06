import { startOfDay, endOfDay, isWithinInterval, format } from 'date-fns';
import type { Event } from '../../backend';

export function getEventsForDay(events: Event[], date: Date): Event[] {
  const dayStart = startOfDay(date);
  const dayEnd = endOfDay(date);

  return events.filter((event) => {
    const eventStart = new Date(Number(event.startTime) / 1_000_000);
    const eventEnd = new Date(Number(event.endTime) / 1_000_000);

    return (
      isWithinInterval(eventStart, { start: dayStart, end: dayEnd }) ||
      isWithinInterval(eventEnd, { start: dayStart, end: dayEnd }) ||
      (eventStart <= dayStart && eventEnd >= dayEnd)
    );
  });
}

export function formatEventTime(event: Event): string {
  const start = new Date(Number(event.startTime) / 1_000_000);
  const end = new Date(Number(event.endTime) / 1_000_000);

  return `${format(start, 'h:mm a')} - ${format(end, 'h:mm a')}`;
}

export function isToday(date: Date): boolean {
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}
