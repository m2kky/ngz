import { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { ResponsiveModal, ResponsiveModalBody, ResponsiveModalFooter } from '@/components/ui/responsive-modal';
import { CalendarEvent, useEvents } from '@/hooks/useEvents';
import { format } from 'date-fns';

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  event?: CalendarEvent | null;
  defaultDate?: Date;
}

const eventColors = [
  { value: '#3b82f6', label: 'Blue' },
  { value: '#22c55e', label: 'Green' },
  { value: '#a855f7', label: 'Purple' },
  { value: '#f97316', label: 'Orange' },
  { value: '#ef4444', label: 'Red' },
  { value: '#ec4899', label: 'Pink' },
  { value: '#14b8a6', label: 'Teal' },
  { value: '#eab308', label: 'Yellow' },
];

export function EventModal({ isOpen, onClose, event, defaultDate }: EventModalProps) {
  const { createEvent, updateEvent, deleteEvent } = useEvents();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('10:00');
  const [allDay, setAllDay] = useState(false);
  const [color, setColor] = useState('#3b82f6');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);

  const isEditMode = !!event;

  useEffect(() => {
    if (event) {
      setTitle(event.title);
      setDescription(event.description || '');
      setStartDate(format(new Date(event.start_time), 'yyyy-MM-dd'));
      setStartTime(format(new Date(event.start_time), 'HH:mm'));
      setEndDate(format(new Date(event.end_time), 'yyyy-MM-dd'));
      setEndTime(format(new Date(event.end_time), 'HH:mm'));
      setAllDay(event.all_day);
      setColor(event.color);
      setLocation(event.location || '');
    } else if (defaultDate) {
      const dateStr = format(defaultDate, 'yyyy-MM-dd');
      setStartDate(dateStr);
      setEndDate(dateStr);
    } else {
      const today = format(new Date(), 'yyyy-MM-dd');
      setStartDate(today);
      setEndDate(today);
    }
  }, [event, defaultDate, isOpen]);

  const handleSubmit = async () => {
    if (!title.trim() || !startDate || !endDate) return;

    setLoading(true);

    const startDateTime = allDay
      ? new Date(`${startDate}T00:00:00`).toISOString()
      : new Date(`${startDate}T${startTime}:00`).toISOString();

    const endDateTime = allDay
      ? new Date(`${endDate}T23:59:59`).toISOString()
      : new Date(`${endDate}T${endTime}:00`).toISOString();

    const eventData = {
      title,
      description: description || null,
      start_time: startDateTime,
      end_time: endDateTime,
      all_day: allDay,
      color,
      location: location || null,
      project_id: null,
      recurrence: null,
    };

    if (isEditMode && event) {
      await updateEvent(event.id, eventData);
    } else {
      await createEvent(eventData);
    }

    setLoading(false);
    resetAndClose();
  };

  const handleDelete = async () => {
    if (!event) return;
    setLoading(true);
    await deleteEvent(event.id);
    setLoading(false);
    resetAndClose();
  };

  const resetAndClose = () => {
    setTitle('');
    setDescription('');
    setStartDate('');
    setStartTime('09:00');
    setEndDate('');
    setEndTime('10:00');
    setAllDay(false);
    setColor('#3b82f6');
    setLocation('');
    onClose();
  };

  return (
    <ResponsiveModal
      open={isOpen}
      onOpenChange={(open) => !open && onClose()}
      title={isEditMode ? 'Edit Event' : 'New Event'}
    >
      <ResponsiveModalBody className="max-h-[60vh] overflow-y-auto">
        <div className="space-y-2">
          <Label>Title</Label>
          <Input
            placeholder="Event title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
          />
        </div>

        <div className="space-y-2">
          <Label>Description</Label>
          <Textarea
            placeholder="Add details..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
          />
        </div>

        <div className="flex items-center justify-between">
          <Label className="flex items-center gap-2">
            <Calendar className="w-4 h-4" /> All Day
          </Label>
          <Switch checked={allDay} onCheckedChange={setAllDay} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Start Date</Label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          {!allDay && (
            <div className="space-y-2">
              <Label>Start Time</Label>
              <Input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>End Date</Label>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          {!allDay && (
            <div className="space-y-2">
              <Label>End Time</Label>
              <Input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <MapPin className="w-4 h-4" /> Location
          </Label>
          <Input
            placeholder="Add location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Palette className="w-4 h-4" /> Color
          </Label>
          <div className="flex gap-2 flex-wrap">
            {eventColors.map((c) => (
              <button
                key={c.value}
                onClick={() => setColor(c.value)}
                className={`w-8 h-8 rounded-full transition-all ${
                  color === c.value
                    ? 'ring-2 ring-offset-2 ring-offset-background ring-primary scale-110'
                    : ''
                }`}
                style={{ backgroundColor: c.value }}
              />
            ))}
          </div>
        </div>
      </ResponsiveModalBody>

      <ResponsiveModalFooter>
        {isEditMode && (
          <Button variant="destructive" onClick={handleDelete} disabled={loading}>
            Delete
          </Button>
        )}
        <div className="flex-1" />
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={loading || !title.trim()}>
          {loading ? 'Saving...' : isEditMode ? 'Save' : 'Create'}
        </Button>
      </ResponsiveModalFooter>
    </ResponsiveModal>
  );
}
