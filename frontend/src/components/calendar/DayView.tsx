import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Clock, Plus } from 'lucide-react';
import { format, isSameDay } from 'date-fns';
import type { Event } from '../../backend';
import { getEventsForDay, formatEventTime } from './dateUtils';
import { backendErrorToMessage } from '../events/backendErrorToMessage';

interface DayViewProps {
  selectedDate: Date;
  events: Event[];
  onEditEvent: (event: Event) => void;
  onAddEvent: () => void;
  isLoading: boolean;
  error: Error | null;
}

export default function DayView({
  selectedDate,
  events,
  onEditEvent,
  onAddEvent,
  isLoading,
  error,
}: DayViewProps) {
  const dayEvents = getEventsForDay(events, selectedDate).sort(
    (a, b) => Number(a.startTime) - Number(b.startTime)
  );

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{backendErrorToMessage(error)}</AlertDescription>
      </Alert>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{format(selectedDate, 'EEEE, MMMM d, yyyy')}</span>
          <Button onClick={onAddEvent} size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            Add Event
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-20" />
            ))}
          </div>
        ) : dayEvents.length === 0 ? (
          <div className="text-center py-12 space-y-4">
            <img
              src="/assets/generated/empty-state-illustration.dim_1200x800.png"
              alt="No events"
              className="w-64 h-auto mx-auto opacity-60"
            />
            <div className="space-y-2">
              <p className="text-lg font-medium text-muted-foreground">No events scheduled</p>
              <p className="text-sm text-muted-foreground">
                Add your first event to start planning your day
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {dayEvents.map((event) => (
              <button
                key={event.id}
                onClick={() => onEditEvent(event)}
                className="w-full text-left p-4 rounded-lg border-2 border-border hover:border-primary hover:bg-accent/50 transition-all"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg mb-1">{event.title}</h3>
                    <p className="text-sm text-muted-foreground mb-2">
                      {formatEventTime(event)}
                    </p>
                    {event.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {event.description}
                      </p>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
