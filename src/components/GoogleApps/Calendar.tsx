import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus, Clock, Trash2, Calendar as CalendarIcon, RefreshCw } from 'lucide-react';
import { CalendarEvent } from '../../types';
import { useGoogleAuth } from '../../context/GoogleAuthContext';
import { SyncGate } from './SyncGate';

export const Calendar: React.FC = () => {
  const { accessToken } = useGoogleAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [selectedDay, setSelectedDay] = useState<number | null>(new Date().getDate());
  const [loading, setLoading] = useState(true);

  // New event form state
  const [eventTitle, setEventTitle] = useState('');
  const [eventDesc, setEventDesc] = useState('');
  const [eventStart, setEventStart] = useState('10:00');
  const [eventEnd, setEventEnd] = useState('11:30');
  const [eventColor, setEventColor] = useState('bg-blue-500');

  const fetchCalendarEvents = async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      // Fetch events from one month ago to 6 months in the future to keep it performant
      const timeMin = new Date();
      timeMin.setMonth(timeMin.getMonth() - 1);
      
      const res = await fetch(
        `https://www.googleapis.com/calendar/v3/calendars/primary/events?singleEvents=true&orderBy=startTime&timeMin=${timeMin.toISOString()}&maxResults=100`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      const data = await res.json();

      if (data.items) {
        const mapped: CalendarEvent[] = data.items.map((item: any) => {
          const startDT = item.start?.dateTime || item.start?.date || '';
          const endDT = item.end?.dateTime || item.end?.date || '';
          
          const dateStr = startDT.substring(0, 10); // YYYY-MM-DD
          
          let startTimeStr = '00:00';
          let endTimeStr = '00:00';
          
          if (item.start?.dateTime) {
            const startDateObj = new Date(item.start.dateTime);
            startTimeStr = startDateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
          }
          if (item.end?.dateTime) {
            const endDateObj = new Date(item.end.dateTime);
            endTimeStr = endDateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
          }

          // Map summary/description
          return {
            id: item.id,
            title: item.summary || '(No Title)',
            description: item.description || '',
            date: dateStr,
            startTime: startTimeStr,
            endTime: endTimeStr,
            color: item.colorId ? mapColorIdToBg(item.colorId) : 'bg-blue-600',
          };
        });
        setEvents(mapped);
      } else {
        setEvents([]);
      }
    } catch (err) {
      console.error('Error fetching calendar events:', err);
    } finally {
      setLoading(false);
    }
  };

  const mapColorIdToBg = (colorId: string) => {
    const map: { [key: string]: string } = {
      '1': 'bg-blue-400',
      '2': 'bg-emerald-500',
      '3': 'bg-purple-500',
      '4': 'bg-red-400',
      '5': 'bg-amber-500',
      '6': 'bg-orange-500',
      '7': 'bg-teal-500',
      '8': 'bg-neutral-500',
      '9': 'bg-indigo-500',
      '10': 'bg-green-600',
      '11': 'bg-red-600',
    };
    return map[colorId] || 'bg-blue-600';
  };

  useEffect(() => {
    if (accessToken) {
      fetchCalendarEvents();
    }
  }, [accessToken]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const formatDayString = (day: number) => {
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    return `${year}-${mm}-${dd}`;
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle || !selectedDay || !accessToken) return;

    const eventDate = formatDayString(selectedDay);
    
    // Formulate ISO Datetimes
    const startDateTime = new Date(`${eventDate}T${eventStart}:00`).toISOString();
    const endDateTime = new Date(`${eventDate}T${eventEnd}:00`).toISOString();

    // MANDATORY confirmation dialog
    const confirmed = window.confirm(`Create event "${eventTitle}" on ${monthNames[month]} ${selectedDay}?`);
    if (!confirmed) return;

    try {
      const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          summary: eventTitle,
          description: eventDesc,
          start: { dateTime: startDateTime },
          end: { dateTime: endDateTime },
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to create event on Google Calendar.');
      }

      setEventTitle('');
      setEventDesc('');
      setShowAddEvent(false);
      
      // Refresh
      fetchCalendarEvents();
    } catch (err) {
      console.error('Error creating event:', err);
      alert('Failed to save event to Google Calendar.');
    }
  };

  const handleDeleteEvent = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // MANDATORY confirmation dialog
    const confirmed = window.confirm('Are you sure you want to delete this event from Google Calendar?');
    if (!confirmed) return;

    // Optimistic UI update
    setEvents(prev => prev.filter(ev => ev.id !== id));

    if (!accessToken) return;
    try {
      const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!res.ok) {
        throw new Error('Failed to delete event.');
      }
    } catch (e) {
      console.error('Error deleting calendar event:', e);
      alert('Failed to delete event from Google Calendar. Re-fetching events...');
      fetchCalendarEvents();
    }
  };

  const blanks = Array(firstDayIndex).fill(null);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const calendarCells = [...blanks, ...days];

  const selectedDayString = selectedDay ? formatDayString(selectedDay) : '';
  const selectedDayEvents = events.filter(ev => ev.date === selectedDayString);

  return (
    <SyncGate
      appName="Google Calendar"
      description="Access your live Google calendar schedule, view daily routines, and program new tasks with real-time sync in our desktop grid."
      brandColor="blue"
      icon={<CalendarIcon className="w-8 h-8 text-blue-500" />}
    >
      <div className="flex flex-1 h-full text-white font-sans overflow-hidden">
        {/* Calendar Grid Section */}
        <div className="flex-1 flex flex-col p-4 border-r border-white/10 bg-zinc-950/10 overflow-y-auto">
          {/* Month Header controls */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <CalendarIcon className="w-5 h-5 text-blue-400" />
              <h2 className="text-sm font-semibold">{monthNames[month]} {year}</h2>
            </div>
            <div className="flex gap-2 items-center">
              <button
                onClick={fetchCalendarEvents}
                disabled={loading}
                className="p-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white/70 hover:text-white transition-all disabled:opacity-50"
                title="Refresh Calendar"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <div className="flex gap-1 bg-white/5 border border-white/10 rounded-lg p-0.5">
                <button onClick={prevMonth} className="p-1 hover:bg-white/10 rounded-md cursor-pointer"><ChevronLeft className="w-4 h-4" /></button>
                <button onClick={() => setCurrentDate(new Date())} className="px-2.5 py-1 text-[10px] font-medium hover:bg-white/10 rounded-md cursor-pointer">Today</button>
                <button onClick={nextMonth} className="p-1 hover:bg-white/10 rounded-md cursor-pointer"><ChevronRight className="w-4 h-4" /></button>
              </div>
            </div>
          </div>

          {/* Days of week labels */}
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-white/40 uppercase mb-1">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <span key={d}>{d}</span>)}
          </div>

          {/* Calendar Day Grid */}
          <div className="grid grid-cols-7 gap-1.5 flex-1 select-none min-h-[300px]">
            {calendarCells.map((day, idx) => {
              if (day === null) {
                return <div key={`blank-${idx}`} className="bg-transparent" />;
              }

              const dayString = formatDayString(day);
              const dayEvents = events.filter(ev => ev.date === dayString);
              const todayObj = new Date();
              const isToday = day === todayObj.getDate() && month === todayObj.getMonth() && year === todayObj.getFullYear();
              const isSelected = selectedDay === day;

              return (
                <div
                  key={`day-${day}`}
                  onClick={() => setSelectedDay(day)}
                  className={`p-1.5 rounded-xl border flex flex-col justify-between transition-colors cursor-pointer relative ${
                    isSelected 
                      ? 'border-blue-500 bg-blue-500/10' 
                      : isToday 
                      ? 'border-white/30 bg-white/10' 
                      : 'border-white/5 bg-white/[0.02] hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[11px] font-semibold ${
                      isToday ? 'bg-blue-600 text-white w-5 h-5 rounded-full flex items-center justify-center' : 'text-white/80'
                    }`}>
                      {day}
                    </span>
                    
                    {dayEvents.length > 0 && (
                      <div className="flex gap-0.5">
                        {dayEvents.slice(0, 3).map(ev => (
                          <div key={ev.id} className={`w-1 h-1 rounded-full ${ev.color}`} />
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-1 flex-1 overflow-hidden flex flex-col gap-0.5 pointer-events-none">
                    {dayEvents.slice(0, 2).map(ev => (
                      <div key={ev.id} className={`text-[8px] px-1 py-0.5 rounded truncate text-white/90 ${ev.color} leading-none`}>
                        {ev.title}
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <div className="text-[7px] text-white/40 font-medium px-1">+{dayEvents.length - 2} more</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Events detail sidebar */}
        <div className="w-72 p-4 bg-zinc-950/25 flex flex-col overflow-y-auto">
          {selectedDay ? (
            <div className="flex flex-col gap-4 flex-1">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <div>
                  <h3 className="text-xs font-bold text-white">Events</h3>
                  <p className="text-[10px] text-white/40 mt-0.5">{monthNames[month]} {selectedDay}, {year}</p>
                </div>
                <button
                  onClick={() => setShowAddEvent(true)}
                  className="p-1.5 bg-blue-600/20 hover:bg-blue-600/35 border border-blue-500/20 rounded-lg text-xs text-blue-300 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add Event
                </button>
              </div>

              {/* Events list */}
              <div className="flex-1 flex flex-col gap-3">
                {loading && events.length === 0 ? (
                  <p className="text-[10px] text-white/30 text-center py-8">Loading schedule...</p>
                ) : selectedDayEvents.length === 0 ? (
                  <div className="text-center py-12 text-white/30 flex flex-col items-center">
                    <Clock className="w-8 h-8 mb-2 opacity-30" />
                    <p className="text-xs">No scheduled events</p>
                  </div>
                ) : (
                  selectedDayEvents.map(ev => (
                    <div key={ev.id} className="p-3 bg-white/[0.03] border border-white/5 rounded-xl flex flex-col gap-1.5 group relative hover:border-white/10">
                      <div className="flex items-center justify-between">
                        <span className={`w-2 h-2 rounded-full ${ev.color}`} />
                        <button
                          onClick={(e) => handleDeleteEvent(ev.id, e)}
                          className="p-1 text-white/30 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Delete event"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <h4 className="text-xs font-semibold text-white">{ev.title}</h4>
                      <div className="flex items-center gap-1 text-[10px] text-white/50">
                        <Clock className="w-3 h-3" />
                        <span>{ev.startTime} - {ev.endTime}</span>
                      </div>
                      {ev.description && (
                        <p className="text-[10px] text-white/40 leading-relaxed border-t border-white/5 pt-1.5">
                          {ev.description}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-white/30 text-center p-4">
              <Clock className="w-10 h-10 mb-2 opacity-30" />
              <p className="text-xs">Select any day on the calendar grid to manage events</p>
            </div>
          )}
        </div>

        {/* Add Event Overlay Dialog */}
        {showAddEvent && selectedDay && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-white/20 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
              <div className="bg-zinc-950/65 p-4 border-b border-white/10 flex items-center justify-between">
                <h3 className="text-xs font-semibold text-white">Add Calendar Event</h3>
                <button onClick={() => setShowAddEvent(false)} className="text-white/40 hover:text-white cursor-pointer text-sm">×</button>
              </div>
              <form onSubmit={handleAddEvent} className="p-4 flex flex-col gap-3">
                <div>
                  <label className="block text-[10px] text-white/50 uppercase font-bold tracking-wider mb-1.5">Title</label>
                  <input
                    type="text"
                    placeholder="Meeting, Birthday, etc..."
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-white/50 uppercase font-bold tracking-wider mb-1.5">Description</label>
                  <textarea
                    placeholder="Event details..."
                    rows={2}
                    value={eventDesc}
                    onChange={(e) => setEventDesc(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20 resize-none leading-relaxed"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-white/50 uppercase font-bold tracking-wider mb-1.5">Start Time</label>
                    <input
                      type="time"
                      value={eventStart}
                      onChange={(e) => setEventStart(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-white/50 uppercase font-bold tracking-wider mb-1.5">End Time</label>
                    <input
                      type="time"
                      value={eventEnd}
                      onChange={(e) => setEventEnd(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => setShowAddEvent(false)}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-xs font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium cursor-pointer shadow-lg"
                  >
                    Save Event
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </SyncGate>
  );
};
