import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, CheckCheck, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

interface Notification {
  id: string;
  type: 'mention' | 'assigned' | 'activity' | 'levelup';
  avatar: string;
  user: string;
  action: string;
  detail: string;
  time: string;
  read: boolean;
  date: 'today' | 'yesterday' | 'earlier';
}

// Notifications will be fetched from notifications table when created
// For now, show empty state for new users
const initialNotifications: Notification[] = [];

type FilterType = 'all' | 'mentions' | 'assigned' | 'activity';

// Swipeable Mobile Notification
function SwipeableNotification({ 
  notification, 
  onMarkRead 
}: { 
  notification: Notification; 
  onMarkRead: (id: string) => void;
}) {
  const x = useMotionValue(0);
  const background = useTransform(x, [0, 100], ['rgba(34, 197, 94, 0)', 'rgba(34, 197, 94, 0.2)']);
  const iconOpacity = useTransform(x, [0, 60], [0, 1]);

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x > 80) {
      onMarkRead(notification.id);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-xl">
      <motion.div 
        className="absolute inset-0 flex items-center px-6"
        style={{ background }}
      >
        <motion.div style={{ opacity: iconOpacity }} className="flex items-center gap-2 text-success">
          <Check className="w-5 h-5" />
          <span className="text-sm font-medium">مقروء</span>
        </motion.div>
      </motion.div>

      <motion.div
        drag={notification.read ? false : "x"}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.3}
        style={{ x }}
        onDragEnd={handleDragEnd}
        className={cn(
          "relative flex items-start gap-3 p-4 rounded-xl transition-colors",
          notification.read ? "bg-transparent" : "glass"
        )}
      >
        {!notification.read && (
          <div className="absolute right-3 top-3 w-2 h-2 rounded-full bg-info" />
        )}
        
        <Avatar className="w-10 h-10 shrink-0">
          <AvatarFallback className={cn(
            "text-sm",
            notification.type === 'levelup' ? "bg-primary/20 text-primary" :
            notification.type === 'assigned' ? "bg-info/20 text-info" :
            "bg-accent/20 text-accent"
          )}>
            {notification.avatar}
          </AvatarFallback>
        </Avatar>
        
        <div className="flex-1 min-w-0">
          <p className="text-sm text-foreground">
            <span className="font-semibold">{notification.user}</span>{' '}
            {notification.action}
          </p>
          <p className="text-sm text-foreground-secondary mt-0.5 line-clamp-2">{notification.detail}</p>
          <p className="text-xs text-foreground-muted mt-1">{notification.time}</p>
        </div>
      </motion.div>
    </div>
  );
}

function NotificationItem({ notification, onMarkRead }: { notification: Notification; onMarkRead: (id: string) => void }) {
  const { t } = useTranslation();
  
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className={cn(
        "flex items-start gap-4 p-4 rounded-xl transition-colors cursor-pointer group",
        notification.read ? "hover:bg-muted/30" : "bg-muted/50 hover:bg-muted/70"
      )}
    >
      {!notification.read && (
        <div className="w-2 h-2 rounded-full bg-info mt-3 shrink-0" />
      )}
      
      <Avatar className="w-10 h-10 shrink-0">
        <AvatarFallback className={cn(
          "text-sm",
          notification.type === 'levelup' ? "bg-primary/20 text-primary" :
          notification.type === 'assigned' ? "bg-info/20 text-info" :
          "bg-accent/20 text-accent"
        )}>
          {notification.avatar}
        </AvatarFallback>
      </Avatar>
      
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground">
          <span className="font-semibold">{notification.user}</span>{' '}
          {notification.action}
        </p>
        <p className="text-sm text-foreground-secondary mt-0.5 truncate">{notification.detail}</p>
        <p className="text-xs text-foreground-muted mt-1">{notification.time}</p>
      </div>
      
      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button variant="ghost" size="sm" className="h-8 gap-1">
          <Eye className="w-3 h-3" />
          {t('common.view')}
        </Button>
        {!notification.read && (
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8"
            onClick={(e) => {
              e.stopPropagation();
              onMarkRead(notification.id);
            }}
          >
            <Check className="w-4 h-4" />
          </Button>
        )}
      </div>
    </motion.div>
  );
}

export default function Inbox() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<FilterType>('all');
  const [notifs, setNotifs] = useState(initialNotifications);
  const isMobile = useIsMobile();
  
  const handleMarkRead = (id: string) => {
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };
  
  const handleMarkAllRead = () => {
    setNotifs(prev => prev.map(n => ({ ...n, read: true })));
  };
  
  const filteredNotifs = notifs.filter(n => {
    if (filter === 'all') return true;
    if (filter === 'mentions') return n.type === 'mention';
    if (filter === 'assigned') return n.type === 'assigned';
    if (filter === 'activity') return n.type === 'activity' || n.type === 'levelup';
    return true;
  });
  
  const groupedNotifs = {
    today: filteredNotifs.filter(n => n.date === 'today'),
    yesterday: filteredNotifs.filter(n => n.date === 'yesterday'),
    earlier: filteredNotifs.filter(n => n.date === 'earlier'),
  };
  
  const unreadCount = notifs.filter(n => !n.read).length;

  // Mobile Layout
  if (isMobile) {
    return (
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-foreground">{t('inbox.title')}</h1>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 text-xs font-medium bg-destructive text-destructive-foreground rounded-full">
                {unreadCount}
              </span>
            )}
          </div>
          
          <Button variant="ghost" size="sm" onClick={handleMarkAllRead}>
            <CheckCheck className="w-4 h-4" />
          </Button>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {(['all', 'mentions', 'assigned'] as FilterType[]).map((f) => (
            <motion.button
              key={f}
              whileTap={{ scale: 0.95 }}
              onClick={() => setFilter(f)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all",
                filter === f
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/50 text-foreground-secondary"
              )}
            >
              {t(`inbox.${f}`)}
            </motion.button>
          ))}
        </div>

        {/* Notifications */}
        <div className="space-y-4">
          {groupedNotifs.today.length > 0 && (
            <div>
              <h3 className="text-xs font-medium text-foreground-muted uppercase mb-2">{t('inbox.today')}</h3>
              <div className="space-y-2">
                {groupedNotifs.today.map((notif) => (
                  <SwipeableNotification key={notif.id} notification={notif} onMarkRead={handleMarkRead} />
                ))}
              </div>
            </div>
          )}
          
          {groupedNotifs.yesterday.length > 0 && (
            <div>
              <h3 className="text-xs font-medium text-foreground-muted uppercase mb-2">{t('inbox.yesterday')}</h3>
              <div className="space-y-2">
                {groupedNotifs.yesterday.map((notif) => (
                  <SwipeableNotification key={notif.id} notification={notif} onMarkRead={handleMarkRead} />
                ))}
              </div>
            </div>
          )}
        </div>
        
        {/* Swipe hint */}
        {unreadCount > 0 && (
          <p className="text-center text-xs text-foreground-muted">
            اسحب يميناً لتعليم كمقروء
          </p>
        )}
      </div>
    );
  }

  // Desktop Layout
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-foreground">{t('inbox.title')}</h1>
          {unreadCount > 0 && (
            <span className="px-2 py-0.5 text-xs font-medium bg-destructive text-destructive-foreground rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        
        <Button variant="outline" size="sm" className="gap-2" onClick={handleMarkAllRead}>
          <CheckCheck className="w-4 h-4" />
          {t('inbox.markAllRead')}
        </Button>
      </div>
      
      {/* Filter Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-lg bg-muted/50 w-fit">
        {(['all', 'mentions', 'assigned', 'activity'] as FilterType[]).map((f) => (
          <Button
            key={f}
            variant={filter === f ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setFilter(f)}
          >
            {t(`inbox.${f}`)}
          </Button>
        ))}
      </div>

      {/* Notifications List */}
      <Card className="glass border-border/50">
        <CardContent className="p-2">
          {filteredNotifs.length > 0 ? (
            <div className="space-y-4">
              {groupedNotifs.today.length > 0 && (
                <div>
                  <h3 className="text-xs font-medium text-foreground-muted uppercase tracking-wider px-4 py-2">
                    {t('inbox.today')}
                  </h3>
                  <div className="space-y-1">
                    {groupedNotifs.today.map((notif, i) => (
                      <motion.div
                        key={notif.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="group"
                      >
                        <NotificationItem notification={notif} onMarkRead={handleMarkRead} />
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
              
              {groupedNotifs.yesterday.length > 0 && (
                <div>
                  <h3 className="text-xs font-medium text-foreground-muted uppercase tracking-wider px-4 py-2">
                    {t('inbox.yesterday')}
                  </h3>
                  <div className="space-y-1">
                    {groupedNotifs.yesterday.map((notif) => (
                      <div key={notif.id} className="group">
                        <NotificationItem notification={notif} onMarkRead={handleMarkRead} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {groupedNotifs.earlier.length > 0 && (
                <div>
                  <h3 className="text-xs font-medium text-foreground-muted uppercase tracking-wider px-4 py-2">
                    {t('inbox.earlier')}
                  </h3>
                  <div className="space-y-1">
                    {groupedNotifs.earlier.map((notif) => (
                      <div key={notif.id} className="group">
                        <NotificationItem notification={notif} onMarkRead={handleMarkRead} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-12 text-center">
              <div className="text-6xl mb-4">🎉</div>
              <h3 className="text-xl font-semibold text-foreground mb-2">{t('inbox.noNotifications')}</h3>
              <p className="text-foreground-secondary">{t('inbox.noNotificationsDesc')}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
