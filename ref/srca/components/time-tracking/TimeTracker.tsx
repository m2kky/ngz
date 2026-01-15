import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Clock, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useTimeTracking, formatTime, formatTimeCompact } from '@/hooks/useTimeTracking';

interface TimeTrackerProps {
  taskId: string;
  compact?: boolean;
}

export function TimeTracker({ taskId, compact = false }: TimeTrackerProps) {
  const { 
    isRunning, 
    elapsedTime, 
    entries, 
    totalTrackedTime, 
    startTimer, 
    stopTimer,
    addManualEntry,
    deleteEntry,
    loading 
  } = useTimeTracking(taskId);
  
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [manualHours, setManualHours] = useState('');
  const [manualMinutes, setManualMinutes] = useState('');
  const [manualDescription, setManualDescription] = useState('');

  const handleStopTimer = () => {
    stopTimer();
  };

  const handleAddManual = async () => {
    const hours = parseInt(manualHours) || 0;
    const minutes = parseInt(manualMinutes) || 0;
    const totalSeconds = (hours * 3600) + (minutes * 60);
    
    if (totalSeconds > 0) {
      await addManualEntry(totalSeconds, manualDescription);
      setManualHours('');
      setManualMinutes('');
      setManualDescription('');
      setShowManualEntry(false);
    }
  };

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={isRunning ? handleStopTimer : startTimer}
          className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center transition-colors",
            isRunning 
              ? "bg-destructive text-destructive-foreground animate-pulse" 
              : "bg-primary/20 text-primary hover:bg-primary/30"
          )}
        >
          {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </motion.button>
        
        <div className="text-sm">
          {isRunning ? (
            <span className="font-mono text-primary">{formatTime(elapsedTime)}</span>
          ) : (
            <span className="text-foreground-muted">
              <Clock className="w-3 h-3 inline mr-1" />
              {formatTimeCompact(totalTrackedTime)}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Timer Control */}
      <div className="glass rounded-xl p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={isRunning ? handleStopTimer : startTimer}
              className={cn(
                "w-12 h-12 rounded-full flex items-center justify-center transition-all",
                isRunning 
                  ? "bg-destructive text-destructive-foreground shadow-lg shadow-destructive/30" 
                  : "bg-primary text-primary-foreground shadow-lg shadow-primary/30"
              )}
            >
              {isRunning ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
            </motion.button>
            
            <div>
              <div className="font-mono text-2xl font-bold text-foreground">
                {formatTime(isRunning ? elapsedTime : 0)}
              </div>
              <div className="text-xs text-foreground-muted">
                {isRunning ? 'Recording...' : 'Press to start'}
              </div>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowManualEntry(!showManualEntry)}
          >
            <Plus className="w-4 h-4 mr-1" />
            Manual
          </Button>
        </div>

        {/* Manual Entry Form */}
        <AnimatePresence>
          {showManualEntry && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-border/50 pt-4 space-y-3"
            >
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="text-xs text-foreground-muted mb-1 block">Hours</label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={manualHours}
                    onChange={(e) => setManualHours(e.target.value)}
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs text-foreground-muted mb-1 block">Minutes</label>
                  <Input
                    type="number"
                    min="0"
                    max="59"
                    placeholder="0"
                    value={manualMinutes}
                    onChange={(e) => setManualMinutes(e.target.value)}
                  />
                </div>
              </div>
              <Input
                placeholder="What did you work on?"
                value={manualDescription}
                onChange={(e) => setManualDescription(e.target.value)}
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={handleAddManual}>Add Entry</Button>
                <Button size="sm" variant="ghost" onClick={() => setShowManualEntry(false)}>Cancel</Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Total Time */}
      <div className="flex items-center justify-between px-2">
        <span className="text-sm text-foreground-muted">Total Tracked</span>
        <span className="text-lg font-semibold text-foreground">
          {formatTime(totalTrackedTime + (isRunning ? elapsedTime : 0))}
        </span>
      </div>

      {/* Time Entries List */}
      {entries.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-foreground-muted">Recent Entries</h4>
          {entries.slice(0, 5).map((entry) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center justify-between p-3 rounded-lg bg-muted/30 group"
            >
              <div>
                <div className="text-sm font-medium text-foreground">
                  {formatTime(entry.duration)}
                </div>
                {entry.description && (
                  <div className="text-xs text-foreground-muted">{entry.description}</div>
                )}
                <div className="text-xs text-foreground-muted">
                  {new Date(entry.started_at).toLocaleDateString()}
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => deleteEntry(entry.id)}
              >
                <Trash2 className="w-4 h-4 text-destructive" />
              </Button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
