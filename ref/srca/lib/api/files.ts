import { supabase } from '@/integrations/supabase/client';

export interface ProjectFile {
  id: string;
  project_id: string;
  name: string;
  file_type: string;
  file_url: string;
  size_bytes: number;
  folder?: string;
  version: number;
  uploaded_by: string;
  created_at?: string;
}

export interface TaskComment {
  id: string;
  task_id: string;
  user_id: string;
  content: string;
  parent_id?: string;
  reactions?: Record<string, string[]>;
  created_at?: string;
  updated_at?: string;
}

export const fileService = {
  async getProjectFiles(projectId: string) {
    const { data, error } = await supabase
      .from('project_files')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as ProjectFile[];
  },

  async uploadFile(projectId: string, file: File, folder?: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Upload to storage
    const filePath = `projects/${projectId}/${Date.now()}_${file.name}`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('project-files')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('project-files')
      .getPublicUrl(filePath);

    // Create file record
    const { data, error } = await supabase
      .from('project_files')
      .insert([{
        project_id: projectId,
        name: file.name,
        file_type: file.type,
        file_url: urlData.publicUrl,
        size_bytes: file.size,
        folder: folder || 'general',
        version: 1,
        uploaded_by: user.id
      }])
      .select()
      .single();

    if (error) throw error;
    return data as ProjectFile;
  },

  async deleteFile(id: string, fileUrl: string) {
    // Delete from storage
    const filePath = fileUrl.split('/').slice(-3).join('/');
    await supabase.storage.from('project-files').remove([filePath]);

    // Delete record
    const { error } = await supabase
      .from('project_files')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }
};

export const commentService = {
  async getTaskComments(taskId: string) {
    const { data, error } = await supabase
      .from('task_comments')
      .select('*')
      .eq('task_id', taskId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data as TaskComment[];
  },

  async createComment(comment: Partial<TaskComment>) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('task_comments')
      .insert([{
        ...comment,
        user_id: user.id
      }])
      .select()
      .single();

    if (error) throw error;
    return data as TaskComment;
  },

  async updateComment(id: string, content: string) {
    const { data, error } = await supabase
      .from('task_comments')
      .update({ 
        content, 
        updated_at: new Date().toISOString() 
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as TaskComment;
  },

  async deleteComment(id: string) {
    const { error } = await supabase
      .from('task_comments')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async addReaction(commentId: string, reaction: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Get current reactions
    const { data: comment } = await supabase
      .from('task_comments')
      .select('reactions')
      .eq('id', commentId)
      .single();

    const reactions = comment?.reactions || {};
    const reactionUsers = reactions[reaction] || [];
    
    // Toggle reaction
    if (reactionUsers.includes(user.id)) {
      reactions[reaction] = reactionUsers.filter((id: string) => id !== user.id);
    } else {
      reactions[reaction] = [...reactionUsers, user.id];
    }

    const { data, error } = await supabase
      .from('task_comments')
      .update({ reactions })
      .eq('id', commentId)
      .select()
      .single();

    if (error) throw error;
    return data as TaskComment;
  }
};
