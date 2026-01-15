import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight, Plus, Clock, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useEvents, CalendarEvent } from '@/hooks/useEvents';
import { EventModal } from '@/components/calendar/EventModal';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, addDays, addMonths, addWeeks, subMonths, subWeeks, subDays, isToday } from 'date-fns';

type ViewType = 'month' | 'week' | 'day' | 'upcoming';

const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const hours = Array.from({ length: 24 }, (_, i) => i);

export default function Calendar() {
  const { t } = useTranslation();
  const [view, setView] = useState<ViewType>('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Calculate date range based on view
  const dateRange = useMemo(() => {
    switch (view) {
      case 'month':
        return {
          start: startOfMonth(currentDate),
          end: endOfMonth(currentDate)
        };
      case 'week':
        return {
          start: startOfWeek(currentDate),
          end: endOfWeek(currentDate)
        };
      case 'day':
        return {
          start: currentDate,
          end: currentDate
        };
      case 'upcoming':
        return {
          start: new Date(),
          end: addMonths(new Date(), 3)
        };
    }
  }, [view, currentDate]);

  const { events, loading } = useEvents(dateRange.start, dateRange.end);

  // Generate calendar days for month view
  const monthDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentDate));
    const end = endOfWeek(endOfMonth(currentDate));
    return eachDayOfInterval({ start, end });
  }, [currentDate]);

  // Generate week days for week view
  const weekDaysArray = useMemo(() => {
    const start = startOfWeek(currentDate);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [currentDate]);

  const getEventsForDay = (day: Date) => {
    return events.filter(event => {
      const eventStart = new Date(event.start_time);
      return isSameDay(eventStart, day);
    });
  };

  const getEventsForHour = (day: Date, hour: number) => {
    return events.filter(event => {
      const eventStart = new Date(event.start_time);
      return isSameDay(eventStart, day) && eventStart.getHours() === hour;
    });
  };

  const navigate = (direction: 'prev' | 'next') => {
    const modifier = direction === 'prev' ? -1 : 1;
    switch (view) {
      case 'month':
        setCurrentDate(direction === 'prev' ? subMonths(currentDate, 1) : addMonths(currentDate, 1));
        break;
      case 'week':
        setCurrentDate(direction === 'prev' ? subWeeks(currentDate, 1) : addWeeks(currentDate, 1));
        break;
      case 'day':
        setCurrentDate(direction === 'prev' ? subDays(currentDate, 1) : addDays(currentDate, 1));
        break;
      case 'upcoming':
        // No navigation for upcoming view usually, but we could add if needed
        break;
    }
  };

  const goToToday = () => setCurrentDate(new Date());

  const handleDayClick = (day: Date) => {
    setSelectedDate(day);
    setSelectedEvent(null);
    setModalOpen(true);
  };

  const handleEventClick = (event: CalendarEvent, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedEvent(event);
    setSelectedDate(null);
    setModalOpen(true);
  };

  const getHeaderTitle = () => {
    switch (view) {
      case 'month':
        return format(currentDate, 'MMMM yyyy');
      case 'week':
        const weekStart = startOfWeek(currentDate);
        const weekEnd = endOfWeek(currentDate);
        return `${format(weekStart, 'MMM d')} - ${format(weekEnd, 'MMM d, yyyy')}`;
      case 'day':
        return format(currentDate, 'EEEE, MMMM d, yyyy');
      case 'upcoming':
        return 'Upcoming Events';
    }
  };

  return (
    <div className="space-y-6 h-full">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="text-2xl font-bold text-foreground">Calendar</h1>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-muted/50">
            {(['month', 'week', 'day', 'upcoming'] as ViewType[]).map((v) => (
              <Button
                key={v}
                variant={view === v ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setView(v)}
                className="capitalize"
              >
                {v}
              </Button>
            ))}
          </div>
          
          <Button className="gap-2" onClick={() => {
            setSelectedEvent(null);
            setSelectedDate(new Date());
            setModalOpen(true);
          }}>
            <Plus className="w-4 h-4" />
            New Event
          </Button>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => navigate('prev')}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={() => navigate('next')}>
            <ChevronRight className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={goToToday}>
            Today
          </Button>
        </div>
        <h2 className="text-xl font-semibold text-foreground">{getHeaderTitle()}</h2>
      </div>

      {/* Calendar Views */}
      <AnimatePresence mode="wait">
        {view === 'month' && (
          <motion.div
            key="month"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <Card className="glass border-border/50 overflow-hidden">
              <CardContent className="p-0">
                {/* Week Days Header */}
                <div className="grid grid-cols-7 border-b border-border/50">
                  {weekDays.map((day) => (
                    <div key={day} className="p-3 text-center text-sm font-medium text-foreground-muted">
                      {day}
                    </div>
                  ))}
                </div>
                
                {/* Days Grid */}
                <div className="grid grid-cols-7">
                  {monthDays.map((day, i) => {
                    const dayEvents = getEventsForDay(day);
                    const isCurrentMonth = isSameMonth(day, currentDate);
                    const isTodayDate = isToday(day);
                    
                    return (
                      <motion.div
                        key={day.toISOString()}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.01 }}
                        onClick={() => handleDayClick(day)}
                        className={cn(
                          "min-h-[100px] p-2 border-b border-r border-border/30 transition-colors hover:bg-muted/30 cursor-pointer",
                          !isCurrentMonth && "bg-muted/10"
                        )}
                      >
                        <div className={cn(
                          "w-7 h-7 rounded-full flex items-center justify-center text-sm mb-1",
                          isTodayDate && "bg-primary text-primary-foreground font-bold",
                          !isCurrentMonth && "text-foreground-muted"
                        )}>
                          {format(day, 'd')}
                        </div>
                        <div className="space-y-1">
                          {dayEvents.slice(0, 3).map((event) => (
                            <div
                              key={event.id}
                              onClick={(e) => handleEventClick(event, e)}
                              className="text-xs p-1 rounded truncate cursor-pointer hover:opacity-80"
                              style={{ backgroundColor: `${event.color}30`, color: event.color }}
                            >
                              {event.all_day ? '📅' : format(new Date(event.start_time), 'HH:mm')} {event.title}
                            </div>
                          ))}
                          {dayEvents.length > 3 && (
                            <div className="text-xs text-foreground-muted px-1">
                              +{dayEvents.length - 3} more
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {view === 'upcoming' && (
          <motion.div
            key="upcoming"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {events
              .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())
              .map((event, i) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card
                  className="glass border-border/50 hover:bg-muted/30 cursor-pointer transition-all"
                  onClick={(e) => handleEventClick(event, e as any)}
                >
                  <CardContent className="p-4 flex gap-4">
                     <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-muted/30 min-w-[70px]">
                        <span className="text-xs font-bold text-primary uppercase">{format(new Date(event.start_time), 'MMM')}</span>
                        <span className="text-2xl font-bold">{format(new Date(event.start_time), 'd')}</span>
                        <span className="text-xs text-foreground-muted">{format(new Date(event.start_time), 'EEE')}</span>
                     </div>
                     <div className="flex-1 space-y-1">
                        <div className="flex justify-between items-start">
                          <h3 className="font-bold text-foreground line-clamp-1">{event.title}</h3>
                          {event.all_day && <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded">All Day</span>}
                        </div>
                        <div className="flex items-center text-xs text-foreground-muted gap-2">
                           <Clock className="w-3 h-3" />
                           {event.all_day ? 'All Day' : `${format(new Date(event.start_time), 'HH:mm')} - ${format(new Date(event.end_time), 'HH:mm')}`}
                        </div>
                        {event.location && (
                          <div className="flex items-center text-xs text-foreground-muted gap-2">
                             <MapPin className="w-3 h-3" />
                             {event.location}
                          </div>
                        )}
                        {event.description && (
                          <p className="text-xs text-foreground-secondary line-clamp-2 mt-2">{event.description}</p>
                        )}
                     </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
            {events.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center py-12 text-foreground-muted">
                <Calendar className="w-12 h-12 mb-4 opacity-20" />
                <p>No upcoming events found</p>
                <Button variant="link" onClick={() => {
                  setSelectedEvent(null);
                  setSelectedDate(new Date());
                  setModalOpen(true);
                }}>Create one?</Button>
              </div>
            )}
          </motion.div>
        )}

        {view === 'week' && (
          <motion.div
            key="week"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <Card className="glass border-border/50 overflow-hidden">
              <CardContent className="p-0">
                {/* Week Header */}
                <div className="grid grid-cols-8 border-b border-border/50">
                  <div className="p-3 text-center text-sm font-medium text-foreground-muted border-r border-border/30">
                    <Clock className="w-4 h-4 mx-auto" />
                  </div>
                  {weekDaysArray.map((day) => (
                    <div 
                      key={day.toISOString()} 
                      className={cn(
                        "p-3 text-center border-r border-border/30",
                        isToday(day) && "bg-primary/10"
                      )}
                    >
                      <div className="text-xs text-foreground-muted">{format(day, 'EEE')}</div>
                      <div className={cn(
                        "text-lg font-semibold",
                        isToday(day) ? "text-primary" : "text-foreground"
                      )}>
                        {format(day, 'd')}
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Time Grid */}
                <div className="max-h-[600px] overflow-y-auto">
                  {hours.map((hour) => (
                    <div key={hour} className="grid grid-cols-8 border-b border-border/30">
                      <div className="p-2 text-xs text-foreground-muted text-right pr-3 border-r border-border/30">
                        {format(new Date().setHours(hour, 0), 'HH:mm')}
                      </div>
                      {weekDaysArray.map((day) => {
                        const hourEvents = getEventsForHour(day, hour);
                        return (
                          <div 
                            key={day.toISOString() + hour}
                            onClick={() => {
                              const clickedDate = new Date(day);
                              clickedDate.setHours(hour);
                              handleDayClick(clickedDate);
                            }}
                            className={cn(
                              "min-h-[50px] p-1 border-r border-border/30 hover:bg-muted/30 cursor-pointer",
                              isToday(day) && "bg-primary/5"
                            )}
                          >
                            {hourEvents.map((event) => (
                              <div
                                key={event.id}
                                onClick={(e) => handleEventClick(event, e)}
                                className="text-xs p-1 rounded mb-1 truncate"
                                style={{ backgroundColor: `${event.color}30`, color: event.color }}
                              >
                                {event.title}
                              </div>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {view === 'day' && (
          <motion.div
            key="day"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <Card className="glass border-border/50 overflow-hidden">
              <CardContent className="p-0">
                {/* Day Header */}
                <div className={cn(
                  "p-4 border-b border-border/50 text-center",
                  isToday(currentDate) && "bg-primary/10"
                )}>
                  <div className="text-sm text-foreground-muted">{format(currentDate, 'EEEE')}</div>
                  <div className={cn(
                    "text-3xl font-bold",
                    isToday(currentDate) ? "text-primary" : "text-foreground"
                  )}>
                    {format(currentDate, 'd')}
                  </div>
                  <div className="text-sm text-foreground-muted">{format(currentDate, 'MMMM yyyy')}</div>
                </div>
                
                {/* All Day Events */}
                {getEventsForDay(currentDate).filter(e => e.all_day).length > 0 && (
                  <div className="p-3 border-b border-border/50 bg-muted/20">
                    <div className="text-xs font-medium text-foreground-muted mb-2">All Day</div>
                    {getEventsForDay(currentDate).filter(e => e.all_day).map((event) => (
                      <div
                        key={event.id}
                        onClick={(e) => handleEventClick(event, e as any)}
                        className="p-2 rounded mb-1 cursor-pointer"
                        style={{ backgroundColor: `${event.color}30`, color: event.color }}
                      >
                        <div className="font-medium">{event.title}</div>
                        {event.location && (
                          <div className="text-xs opacity-80 flex items-center gap-1 mt-1">
                            <MapPin className="w-3 h-3" /> {event.location}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Time Grid */}
                <div className="max-h-[500px] overflow-y-auto">
                  {hours.map((hour) => {
                    const hourEvents = getEventsForHour(currentDate, hour);
                    return (
                      <div 
                        key={hour} 
                        className="flex border-b border-border/30 hover:bg-muted/30 cursor-pointer"
                        onClick={() => {
                          const clickedDate = new Date(currentDate);
                          clickedDate.setHours(hour);
                          handleDayClick(clickedDate);
                        }}
                      >
                        <div className="w-20 p-3 text-sm text-foreground-muted text-right border-r border-border/30">
                          {format(new Date().setHours(hour, 0), 'HH:mm')}
                        </div>
                        <div className="flex-1 min-h-[60px] p-2">
                          {hourEvents.map((event) => (
                            <div
                              key={event.id}
                              onClick={(e) => handleEventClick(event, e)}
                              className="p-3 rounded mb-1 cursor-pointer"
                              style={{ backgroundColor: `${event.color}30`, color: event.color }}
                            >
                              <div className="font-medium">{event.title}</div>
                              <div className="text-xs opacity-80 flex items-center gap-3 mt-1">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {format(new Date(event.start_time), 'HH:mm')} - {format(new Date(event.end_time), 'HH:mm')}
                                </span>
                                {event.location && (
                                  <span className="flex items-center gap-1">
                                    <MapPin className="w-3 h-3" /> {event.location}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Event Modal */}
      <EventModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelectedEvent(null);
          setSelectedDate(null);
        }}
        event={selectedEvent}
        defaultDate={selectedDate || undefined}
      />
    </div>
  );
}
