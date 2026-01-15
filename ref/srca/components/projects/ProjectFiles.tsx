import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  File, FileText, FileImage, FileVideo, FileAudio, 
  Upload, Download, Trash2, MoreVertical, Eye, 
  FolderOpen, Link2, Plus, ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export interface ProjectFile {
  id: string;
  project_id: string;
  name: string;
  type: 'document' | 'image' | 'video' | 'audio' | 'other';
  mime_type?: string;
  size: number; // in bytes
  url: string;
  thumbnail_url?: string;
  folder?: string;
  uploaded_by: string;
  uploaded_by_name: string;
  version?: number;
  created_at: string;
  updated_at?: string;
}

interface ProjectFilesProps {
  projectId: string;
  files: ProjectFile[];
  onChange?: (files: ProjectFile[]) => void;
  readOnly?: boolean;
}

// File type icons
const fileTypeIcons: Record<string, React.ElementType> = {
  document: FileText,
  image: FileImage,
  video: FileVideo,
  audio: FileAudio,
  other: File,
};

// File type colors
const fileTypeColors: Record<string, string> = {
  document: 'bg-blue-500/20 text-blue-600',
  image: 'bg-green-500/20 text-green-600',
  video: 'bg-purple-500/20 text-purple-600',
  audio: 'bg-orange-500/20 text-orange-600',
  other: 'bg-muted text-muted-foreground',
};

// Format file size
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

// Get file type from mime type or extension
const getFileType = (mimeType?: string, filename?: string): ProjectFile['type'] => {
  if (mimeType) {
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
    if (mimeType.includes('document') || mimeType.includes('pdf') || mimeType.includes('text')) return 'document';
  }
  if (filename) {
    const ext = filename.split('.').pop()?.toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext || '')) return 'image';
    if (['mp4', 'webm', 'mov', 'avi'].includes(ext || '')) return 'video';
    if (['mp3', 'wav', 'ogg'].includes(ext || '')) return 'audio';
    if (['pdf', 'doc', 'docx', 'txt', 'xls', 'xlsx', 'ppt', 'pptx'].includes(ext || '')) return 'document';
  }
  return 'other';
};

function FileItem({ file, onPreview, onDownload, onDelete, readOnly }: { 
  file: ProjectFile;
  onPreview: () => void;
  onDownload: () => void;
  onDelete: () => void;
  readOnly?: boolean;
}) {
  const Icon = fileTypeIcons[file.type];
  
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0 }}
      className="flex items-center gap-3 p-3 rounded-lg bg-muted/20 border border-border/50 hover:border-primary/20 transition-colors group"
    >
      {/* Icon */}
      <div className={cn(
        "w-10 h-10 rounded-lg flex items-center justify-center shrink-0",
        fileTypeColors[file.type]
      )}>
        <Icon className="w-5 h-5" />
      </div>
      
      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h4 className="font-medium text-sm text-foreground truncate">{file.name}</h4>
          {file.version && file.version > 1 && (
            <Badge variant="outline" className="text-[9px]">v{file.version}</Badge>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>{formatFileSize(file.size)}</span>
          <span>•</span>
          <span>{file.uploaded_by_name}</span>
          <span>•</span>
          <span>{formatDate(file.created_at)}</span>
        </div>
      </div>
      
      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {file.type === 'image' && (
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onPreview} title="Preview">
            <Eye className="w-3.5 h-3.5" />
          </Button>
        )}
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onDownload} title="Download">
          <Download className="w-3.5 h-3.5" />
        </Button>
        {!readOnly && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <MoreVertical className="w-3.5 h-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onPreview}>
                <Eye className="w-4 h-4 mr-2" /> Preview
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onDownload}>
                <Download className="w-4 h-4 mr-2" /> Download
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Link2 className="w-4 h-4 mr-2" /> Copy Link
              </DropdownMenuItem>
              <DropdownMenuItem className="text-destructive" onClick={onDelete}>
                <Trash2 className="w-4 h-4 mr-2" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </motion.div>
  );
}

export function ProjectFiles({ projectId, files, onChange, readOnly = false }: ProjectFilesProps) {
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<ProjectFile | null>(null);
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  
  // Get unique folders
  const folders = [...new Set(files.filter(f => f.folder).map(f => f.folder))];
  
  // Filter files by folder
  const filteredFiles = selectedFolder 
    ? files.filter(f => f.folder === selectedFolder)
    : files;

  const handleUpload = () => {
    // Simulate file upload
    const mockFile: ProjectFile = {
      id: Date.now().toString(),
      project_id: projectId,
      name: 'New Document.pdf',
      type: 'document',
      mime_type: 'application/pdf',
      size: 1024 * 1024 * 2.5, // 2.5 MB
      url: '#',
      uploaded_by: 'current-user',
      uploaded_by_name: 'You',
      version: 1,
      created_at: new Date().toISOString(),
    };
    
    onChange?.([...files, mockFile]);
    setIsUploadOpen(false);
    toast.success('File uploaded successfully');
  };

  const handleDelete = (id: string) => {
    onChange?.(files.filter(f => f.id !== id));
    toast.success('File deleted');
  };

  const handleDownload = (file: ProjectFile) => {
    toast.success(`Downloading ${file.name}...`);
    // In real implementation: window.open(file.url, '_blank');
  };

  const handlePreview = (file: ProjectFile) => {
    if (file.type === 'image') {
      setPreviewFile(file);
    } else {
      window.open(file.url, '_blank');
    }
  };

  // Calculate total size
  const totalSize = files.reduce((sum, f) => sum + f.size, 0);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FolderOpen className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium">Files & Attachments</span>
          <span className="text-xs text-muted-foreground">
            ({files.length} files • {formatFileSize(totalSize)})
          </span>
        </div>
        {!readOnly && (
          <Button variant="ghost" size="sm" className="h-7 gap-1" onClick={() => setIsUploadOpen(true)}>
            <Plus className="w-3 h-3" /> Upload
          </Button>
        )}
      </div>

      {/* Folder Filter */}
      {folders.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <Button
            variant={selectedFolder === null ? 'secondary' : 'outline'}
            size="sm"
            className="h-7 text-xs"
            onClick={() => setSelectedFolder(null)}
          >
            All Files
          </Button>
          {folders.map((folder) => (
            <Button
              key={folder}
              variant={selectedFolder === folder ? 'secondary' : 'outline'}
              size="sm"
              className="h-7 text-xs"
              onClick={() => setSelectedFolder(folder!)}
            >
              📁 {folder}
            </Button>
          ))}
        </div>
      )}

      {/* Files List */}
      {filteredFiles.length > 0 ? (
        <div className="space-y-2">
          <AnimatePresence>
            {filteredFiles.map((file) => (
              <FileItem
                key={file.id}
                file={file}
                onPreview={() => handlePreview(file)}
                onDownload={() => handleDownload(file)}
                onDelete={() => handleDelete(file.id)}
                readOnly={readOnly}
              />
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="p-6 border border-dashed rounded-xl text-center">
          <FolderOpen className="w-8 h-8 mx-auto text-muted-foreground/50 mb-2" />
          <p className="text-sm text-muted-foreground">No files attached</p>
          {!readOnly && (
            <p className="text-xs text-muted-foreground/70 mt-1">
              Upload files to share with your team
            </p>
          )}
        </div>
      )}

      {/* Upload Dialog */}
      <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Upload File</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div 
              className="border-2 border-dashed rounded-xl p-8 text-center hover:border-primary/50 transition-colors cursor-pointer"
              onClick={() => toast.info('File picker would open here')}
            >
              <Upload className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
              <p className="text-sm font-medium">Click to upload or drag and drop</p>
              <p className="text-xs text-muted-foreground mt-1">
                PDF, DOC, Images, Videos up to 50MB
              </p>
            </div>

            <div className="space-y-2">
              <Label>Or enter URL</Label>
              <Input placeholder="https://example.com/file.pdf" />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsUploadOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpload}>
              <Upload className="w-4 h-4 mr-2" /> Upload
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Image Preview Dialog */}
      <Dialog open={!!previewFile} onOpenChange={() => setPreviewFile(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{previewFile?.name}</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center p-4">
            {previewFile && (
              <img 
                src={previewFile.thumbnail_url || previewFile.url} 
                alt={previewFile.name}
                className="max-w-full max-h-[60vh] rounded-lg"
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
