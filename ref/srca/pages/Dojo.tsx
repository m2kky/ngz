import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Star, Trophy, Medal, Lock, TrendingUp, Zap, CheckCircle2, Target, Users, Flame, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface Achievement {
  id: string;
  icon: string;
  name: string;
  description: string;
  xp: number;
  unlocked: boolean;
  unlockedAt?: string;
  // New fields from gap analysis
  category: 'tasks' | 'projects' | 'collaboration' | 'streak' | 'special';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  progress?: number; // 0-100 for partially completed
  requirement?: string;
  is_hidden?: boolean;
}

interface LeaderboardUser {
  rank: number;
  avatar: string;
  name: string;
  level: number;
  xp: number;
  isCurrentUser?: boolean;
  streak?: number; // Current streak days
  trend?: 'up' | 'down' | 'same';
}

// XP Transaction for history
interface XPTransaction {
  id: string;
  xp: number;
  action: string;
  description: string;
  timestamp: string;
}

// Rarity colors
const rarityColors: Record<string, string> = {
  common: 'bg-muted/50 border-muted',
  rare: 'bg-blue-500/10 border-blue-500/30',
  epic: 'bg-purple-500/10 border-purple-500/30',
  legendary: 'bg-amber-500/10 border-amber-500/30',
};

const rarityBadgeColors: Record<string, string> = {
  common: 'bg-muted text-muted-foreground',
  rare: 'bg-blue-500/20 text-blue-500',
  epic: 'bg-purple-500/20 text-purple-500',
  legendary: 'bg-amber-500/20 text-amber-500',
};

// Sample achievements with enhanced data
const achievements: Achievement[] = [
  { id: '1', icon: '🚀', name: 'First Task', description: 'Complete your first task', xp: 50, unlocked: true, unlockedAt: 'Dec 20', category: 'tasks', rarity: 'common' },
  { id: '2', icon: '🔥', name: 'On Fire', description: '5-day streak', xp: 100, unlocked: true, unlockedAt: 'Dec 23', category: 'streak', rarity: 'rare', progress: 100 },
  { id: '3', icon: '⭐', name: 'Star Performer', description: 'Complete 10 tasks on time', xp: 200, unlocked: false, category: 'tasks', rarity: 'epic', progress: 70, requirement: '7/10 tasks' },
  { id: '4', icon: '👑', name: 'Project Master', description: 'Lead 5 successful projects', xp: 500, unlocked: false, category: 'projects', rarity: 'legendary', progress: 40, requirement: '2/5 projects' },
  { id: '5', icon: '🤝', name: 'Team Player', description: 'Collaborate on 20 tasks', xp: 150, unlocked: false, category: 'collaboration', rarity: 'rare', progress: 55, requirement: '11/20 tasks' },
  { id: '6', icon: '💎', name: 'Diamond Streak', description: '30-day streak', xp: 1000, unlocked: false, category: 'streak', rarity: 'legendary', progress: 23, requirement: '7/30 days', is_hidden: true },
];

// Sample leaderboard
const leaderboard: LeaderboardUser[] = [
  { rank: 1, avatar: 'S', name: 'Sarah M.', level: 12, xp: 8540, streak: 14, trend: 'up' },
  { rank: 2, avatar: 'A', name: 'Ahmed K.', level: 11, xp: 7890, streak: 7, trend: 'same' },
  { rank: 3, avatar: 'M', name: 'Mohamed N.', level: 10, xp: 6230, streak: 21, trend: 'up' },
  { rank: 4, avatar: 'L', name: 'Layla A.', level: 9, xp: 5420, isCurrentUser: true, streak: 7, trend: 'up' },
  { rank: 5, avatar: 'O', name: 'Omar H.', level: 8, xp: 4100, streak: 3, trend: 'down' },
];

// Sample XP transactions
const xpTransactions: XPTransaction[] = [
  { id: '1', xp: 50, action: 'Task Completed', description: 'Finished "Design Homepage"', timestamp: '2 hours ago' },
  { id: '2', xp: 100, action: 'Achievement Unlocked', description: 'Earned "On Fire" badge', timestamp: '1 day ago' },
  { id: '3', xp: 25, action: 'Comment Added', description: 'Commented on project update', timestamp: '2 days ago' },
];

// User stats with enhanced data
const userStats = {
  name: 'Layla A.',
  username: '@layla',
  level: 9,
  xp: 5420,
  xpToNext: 1000,
  rank: 4,
  achievementsUnlocked: 2,
  totalAchievements: 6,
  currentStreak: 7,
  longestStreak: 14,
  tasksCompleted: 47,
  thisWeekXP: 320,
};

type TabType = 'progress' | 'leaderboard' | 'achievements';

function AchievementCard({ achievement }: { achievement: Achievement }) {
  // Don't show hidden achievements that aren't unlocked
  if (achievement.is_hidden && !achievement.unlocked) {
    return (
      <motion.div
        className="glass rounded-xl p-4 text-center opacity-50 border-2 border-dashed border-muted"
      >
        <div className="text-4xl mb-2 grayscale">❓</div>
        <h4 className="font-semibold text-sm text-foreground mb-1">Hidden Achievement</h4>
        <p className="text-xs text-foreground-secondary mb-2">Keep playing to discover</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      whileHover={achievement.unlocked ? { scale: 1.02 } : undefined}
      className={cn(
        "glass rounded-xl p-4 text-center transition-all border-2",
        achievement.unlocked 
          ? "cursor-pointer card-hover" 
          : "opacity-70 cursor-default",
        rarityColors[achievement.rarity]
      )}
    >
      {/* Rarity badge */}
      <div className="flex justify-end mb-1">
        <Badge className={cn("text-[9px] capitalize", rarityBadgeColors[achievement.rarity])}>
          {achievement.rarity}
        </Badge>
      </div>
      
      <div className={cn(
        "text-4xl mb-2",
        !achievement.unlocked && "grayscale"
      )}>
        {achievement.unlocked ? achievement.icon : '🔒'}
      </div>
      <h4 className="font-semibold text-sm text-foreground mb-1">{achievement.name}</h4>
      <p className="text-xs text-foreground-secondary mb-2">{achievement.description}</p>
      
      {/* Progress bar for locked achievements with progress */}
      {!achievement.unlocked && achievement.progress !== undefined && (
        <div className="mb-2">
          <Progress value={achievement.progress} className="h-1.5" />
          {achievement.requirement && (
            <p className="text-[10px] text-muted-foreground mt-1">{achievement.requirement}</p>
          )}
        </div>
      )}

      <div className={cn(
        "text-xs font-medium",
        achievement.unlocked ? "text-primary" : "text-foreground-muted"
      )}>
        {achievement.unlocked ? `✓ +${achievement.xp} XP` : `+${achievement.xp} XP`}
      </div>
      
      {achievement.unlockedAt && (
        <p className="text-[10px] text-muted-foreground mt-1">Earned {achievement.unlockedAt}</p>
      )}
    </motion.div>
  );
}

function LeaderboardRow({ user }: { user: LeaderboardUser }) {
  const rankIcon = user.rank === 1 ? '🥇' : user.rank === 2 ? '🥈' : user.rank === 3 ? '🥉' : user.rank;
  
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className={cn(
        "flex items-center gap-4 p-4 rounded-xl transition-colors",
        user.isCurrentUser ? "bg-primary/10 border border-primary/30" : "hover:bg-muted/50"
      )}
    >
      <div className="text-2xl w-10 text-center font-bold">
        {typeof rankIcon === 'string' ? rankIcon : `#${rankIcon}`}
      </div>
      <Avatar className="w-10 h-10">
        <AvatarFallback className={cn(
          "text-sm",
          user.isCurrentUser ? "bg-primary text-primary-foreground" : "bg-accent/20 text-accent"
        )}>
          {user.avatar}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <p className="font-semibold text-foreground flex items-center gap-2">
          {user.name} {user.isCurrentUser && <Badge variant="outline" className="text-[10px]">You</Badge>}
          {user.trend === 'up' && <TrendingUp className="w-3 h-3 text-success" />}
        </p>
        <div className="flex items-center gap-2 text-sm text-foreground-secondary">
          <span>Level {user.level}</span>
          {user.streak && user.streak > 0 && (
            <span className="flex items-center gap-1 text-amber-500">
              <Flame className="w-3 h-3" /> {user.streak}d
            </span>
          )}
        </div>
      </div>
      <div className="text-right">
        <p className="font-bold text-foreground">{user.xp.toLocaleString()}</p>
        <p className="text-sm text-foreground-muted">XP</p>
      </div>
    </motion.div>
  );
}

export default function Dojo() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<TabType>('progress');
  
  const xpProgress = (userStats.xp / userStats.xpToNext) * 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">{t('dojo.title')}</h1>
        
        {/* Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-lg bg-muted/50">
          {(['progress', 'leaderboard', 'achievements'] as TabType[]).map((t_tab) => (
            <Button
              key={t_tab}
              variant={tab === t_tab ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setTab(t_tab)}
            >
              {t(`dojo.${t_tab === 'progress' ? 'myProgress' : t_tab}`)}
            </Button>
          ))}
        </div>
      </div>

      {/* Profile Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-6 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-accent/10 to-transparent" />
        <div className="relative flex items-center gap-6">
          {/* Avatar */}
          <div className="relative">
            <Avatar className="w-24 h-24 border-4 border-primary">
              <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">AM</AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-2 -right-2 bg-primary text-primary-foreground text-sm font-bold w-10 h-10 rounded-full flex items-center justify-center border-4 border-card">
              {userStats.level}
            </div>
          </div>
          
          {/* Info */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h2 className="text-2xl font-bold text-foreground">{userStats.name}</h2>
              <Star className="w-6 h-6 text-primary" />
            </div>
            <p className="text-foreground-secondary mb-4">{userStats.username}</p>
            
            {/* XP Bar */}
            <div className="max-w-md">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-foreground-secondary">
                  {userStats.xp}/{userStats.xpToNext} XP to Level {userStats.level + 1}
                </span>
              </div>
              <div className="h-3 bg-muted rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${xpProgress}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="h-full xp-bar rounded-full"
                />
              </div>
            </div>
          </div>
          
          {/* Stats */}
          <div className="flex gap-6">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 text-2xl font-bold text-foreground">
                <Medal className="w-6 h-6 text-warning" />
                #{userStats.rank}
              </div>
              <p className="text-sm text-foreground-secondary">{t('dojo.rank')} {t('dojo.inWorkspace')}</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 text-2xl font-bold text-foreground">
                <Trophy className="w-6 h-6 text-accent" />
                {userStats.achievementsUnlocked}
              </div>
              <p className="text-sm text-foreground-secondary">{t('dojo.achievementsUnlocked')}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Content based on tab */}
      {tab === 'achievements' && (
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-4">{t('dojo.achievements')}</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {achievements.map((achievement, i) => (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <AchievementCard achievement={achievement} />
              </motion.div>
            ))}
          </div>
        </div>
      )}
      
      {tab === 'leaderboard' && (
        <Card className="glass border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-primary" />
              {t('dojo.leaderboard')} - {t('dojo.thisMonth')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {leaderboard.map((user, i) => (
              <motion.div
                key={user.rank}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <LeaderboardRow user={user} />
              </motion.div>
            ))}
          </CardContent>
        </Card>
      )}
      
      {tab === 'progress' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Achievements */}
          <Card className="glass border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">Recent Achievements</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {achievements.filter(a => a.unlocked).slice(0, 4).map((achievement) => (
                  <AchievementCard key={achievement.id} achievement={achievement} />
                ))}
              </div>
            </CardContent>
          </Card>
          
          {/* Leaderboard Preview */}
          <Card className="glass border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-lg">
                <span>Top Ninjas</span>
                <Button variant="ghost" size="sm" onClick={() => setTab('leaderboard')}>
                  View All
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {leaderboard.slice(0, 3).map((user) => (
                <LeaderboardRow key={user.rank} user={user} />
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
