import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageCircle, Reply, MoreVertical, Edit2, Trash2, 
  ThumbsUp, Heart, Smile, Send, ChevronDown, ChevronUp 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export interface TaskComment {
  id: string;
  task_id: string;
  user_id: string;
  user_name: string;
  user_avatar?: string;
  content: string;
  html_content?: string;
  parent_id?: string; // For threading
  is_pinned?: boolean;
  is_edited?: boolean;
  reactions?: {
    type: 'like' | 'love' | 'smile';
    count: number;
    users: string[];
  }[];
  replies?: TaskComment[]; // Nested replies
  created_at: string;
  updated_at?: string;
}

interface TaskCommentsProps {
  taskId: string;
  comments: TaskComment[];
  onChange?: (comments: TaskComment[]) => void;
  readOnly?: boolean;
  currentUserId?: string;
}

const reactionEmojis = {
  like: '👍',
  love: '❤️',
  smile: '😊',
};

function CommentItem({ 
  comment, 
  onReply, 
  onEdit, 
  onDelete, 
  onReaction,
  currentUserId,
  depth = 0 
}: { 
  comment: TaskComment;
  onReply: (id: string) => void;
  onEdit: (id: string, content: string) => void;
  onDelete: (id: string) => void;
  onReaction: (id: string, type: 'like' | 'love' | 'smile') => void;
  currentUserId?: string;
  depth?: number;
}) {
  const [showReplies, setShowReplies] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const isOwner = currentUserId === comment.user_id;
  
  const formatDate = (date: string) => {
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString();
  };

  const handleSaveEdit = () => {
    onEdit(comment.id, editContent);
    setIsEditing(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "group",
        depth > 0 && "ml-8 pl-4 border-l-2 border-muted"
      )}
    >
      <div className="flex gap-3 p-3 rounded-lg hover:bg-muted/30 transition-colors">
        <Avatar className="w-8 h-8 shrink-0">
          <AvatarFallback className="bg-primary/10 text-primary text-xs">
            {comment.user_name.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-sm text-foreground">{comment.user_name}</span>
            <span className="text-xs text-muted-foreground">{formatDate(comment.created_at)}</span>
            {comment.is_edited && (
              <span className="text-xs text-muted-foreground">(edited)</span>
            )}
            {comment.is_pinned && (
              <span className="text-xs px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-600">📌 Pinned</span>
            )}
          </div>
          
          {isEditing ? (
            <div className="space-y-2">
              <Textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="min-h-[60px] text-sm"
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={handleSaveEdit}>Save</Button>
                <Button size="sm" variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-foreground-secondary whitespace-pre-wrap">{comment.content}</p>
          )}
          
          {/* Reactions & Actions */}
          {!isEditing && (
            <div className="flex items-center gap-3 mt-2">
              {/* Existing reactions */}
              {comment.reactions && comment.reactions.length > 0 && (
                <div className="flex gap-1">
                  {comment.reactions.map((reaction) => (
                    <button
                      key={reaction.type}
                      onClick={() => onReaction(comment.id, reaction.type)}
                      className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted/50 hover:bg-muted text-xs"
                      title={reaction.users.join(', ')}
                    >
                      <span>{reactionEmojis[reaction.type]}</span>
                      <span>{reaction.count}</span>
                    </button>
                  ))}
                </div>
              )}
              
              {/* Action buttons */}
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => onReaction(comment.id, 'like')}
                  className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground"
                  title="Like"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onReaction(comment.id, 'love')}
                  className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground"
                  title="Love"
                >
                  <Heart className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onReply(comment.id)}
                  className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground"
                  title="Reply"
                >
                  <Reply className="w-3.5 h-3.5" />
                </button>
                
                {isOwner && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground">
                        <MoreVertical className="w-3.5 h-3.5" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      <DropdownMenuItem onClick={() => setIsEditing(true)}>
                        <Edit2 className="w-4 h-4 mr-2" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        className="text-destructive"
                        onClick={() => onDelete(comment.id)}
                      >
                        <Trash2 className="w-4 h-4 mr-2" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Nested Replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="mt-1">
          <button
            onClick={() => setShowReplies(!showReplies)}
            className="flex items-center gap-1 text-xs text-primary hover:underline ml-11 mb-2"
          >
            {showReplies ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            {comment.replies.length} {comment.replies.length === 1 ? 'reply' : 'replies'}
          </button>
          
          <AnimatePresence>
            {showReplies && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
              >
                {comment.replies.map((reply) => (
                  <CommentItem
                    key={reply.id}
                    comment={reply}
                    onReply={onReply}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onReaction={onReaction}
                    currentUserId={currentUserId}
                    depth={depth + 1}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}

export function TaskComments({ 
  taskId, 
  comments, 
  onChange, 
  readOnly = false,
  currentUserId = 'current-user'
}: TaskCommentsProps) {
  const [newComment, setNewComment] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);
  
  const handleAddComment = () => {
    if (!newComment.trim()) return;
    
    const comment: TaskComment = {
      id: Date.now().toString(),
      task_id: taskId,
      user_id: currentUserId,
      user_name: 'You',
      content: newComment.trim(),
      parent_id: replyTo || undefined,
      created_at: new Date().toISOString(),
    };
    
    if (replyTo) {
      // Add as reply to parent comment
      const addReply = (items: TaskComment[]): TaskComment[] => {
        return items.map(c => {
          if (c.id === replyTo) {
            return { ...c, replies: [...(c.replies || []), comment] };
          }
          if (c.replies) {
            return { ...c, replies: addReply(c.replies) };
          }
          return c;
        });
      };
      onChange?.(addReply(comments));
      toast.success('Reply added');
    } else {
      onChange?.([...comments, comment]);
      toast.success('Comment added');
    }
    
    setNewComment('');
    setReplyTo(null);
  };
  
  const handleReply = (parentId: string) => {
    setReplyTo(parentId);
  };
  
  const handleEdit = (id: string, content: string) => {
    const editComment = (items: TaskComment[]): TaskComment[] => {
      return items.map(c => {
        if (c.id === id) {
          return { ...c, content, is_edited: true, updated_at: new Date().toISOString() };
        }
        if (c.replies) {
          return { ...c, replies: editComment(c.replies) };
        }
        return c;
      });
    };
    onChange?.(editComment(comments));
    toast.success('Comment updated');
  };
  
  const handleDelete = (id: string) => {
    const deleteComment = (items: TaskComment[]): TaskComment[] => {
      return items.filter(c => {
        if (c.id === id) return false;
        if (c.replies) {
          c.replies = deleteComment(c.replies);
        }
        return true;
      });
    };
    onChange?.(deleteComment(comments));
    toast.success('Comment deleted');
  };
  
  const handleReaction = (id: string, type: 'like' | 'love' | 'smile') => {
    const addReaction = (items: TaskComment[]): TaskComment[] => {
      return items.map(c => {
        if (c.id === id) {
          const reactions = c.reactions || [];
          const existing = reactions.find(r => r.type === type);
          if (existing) {
            // Toggle reaction
            if (existing.users.includes(currentUserId)) {
              existing.count--;
              existing.users = existing.users.filter(u => u !== currentUserId);
              if (existing.count === 0) {
                return { ...c, reactions: reactions.filter(r => r.type !== type) };
              }
            } else {
              existing.count++;
              existing.users.push(currentUserId);
            }
            return { ...c, reactions: [...reactions] };
          } else {
            return { 
              ...c, 
              reactions: [...reactions, { type, count: 1, users: [currentUserId] }] 
            };
          }
        }
        if (c.replies) {
          return { ...c, replies: addReaction(c.replies) };
        }
        return c;
      });
    };
    onChange?.(addReaction(comments));
  };
  
  // Get parent comment name for reply indicator
  const getReplyToName = () => {
    const findComment = (items: TaskComment[]): string | undefined => {
      for (const c of items) {
        if (c.id === replyTo) return c.user_name;
        if (c.replies) {
          const found = findComment(c.replies);
          if (found) return found;
        }
      }
      return undefined;
    };
    return findComment(comments);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <MessageCircle className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-medium">Comments</span>
        <span className="text-xs text-muted-foreground">({comments.length})</span>
      </div>
      
      {/* Comments List */}
      <div className="space-y-1 max-h-[300px] overflow-y-auto">
        {comments.length > 0 ? (
          comments.filter(c => !c.parent_id).map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              onReply={handleReply}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onReaction={handleReaction}
              currentUserId={currentUserId}
            />
          ))
        ) : (
          <div className="py-6 text-center">
            <MessageCircle className="w-8 h-8 mx-auto text-muted-foreground/50 mb-2" />
            <p className="text-sm text-muted-foreground">No comments yet</p>
            <p className="text-xs text-muted-foreground/70">Be the first to add a comment</p>
          </div>
        )}
      </div>
      
      {/* Add Comment */}
      {!readOnly && (
        <div className="space-y-2">
          {replyTo && (
            <div className="flex items-center gap-2 text-xs text-primary">
              <Reply className="w-3 h-3" />
              <span>Replying to {getReplyToName()}</span>
              <button 
                onClick={() => setReplyTo(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                ✕
              </button>
            </div>
          )}
          <div className="flex gap-2">
            <Textarea
              placeholder={replyTo ? "Write a reply..." : "Add a comment..."}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="min-h-[60px] text-sm flex-1"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.ctrlKey) {
                  handleAddComment();
                }
              }}
            />
            <Button 
              size="icon" 
              onClick={handleAddComment}
              disabled={!newComment.trim()}
              className="shrink-0 self-end"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-[10px] text-muted-foreground">Press Ctrl+Enter to send</p>
        </div>
      )}
    </div>
  );
}
