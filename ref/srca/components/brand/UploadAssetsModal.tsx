import { useState } from 'react';
import { X, Upload, Image as ImageIcon, FileText, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface FileWithMetadata {
  file: File;
  id: string;
  name: string;
  category: string;
  preview?: string;
}

interface UploadAssetsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUploadComplete: () => void;
}

const CATEGORIES = [
  { value: 'logo', label: '🎨 Logo', icon: ImageIcon },
  { value: 'image', label: '🖼️ Image', icon: ImageIcon },
  { value: 'icon', label: '⭐ Icon', icon: ImageIcon },
  { value: 'document', label: '📄 Document', icon: FileText },
  { value: 'other', label: '📁 Other', icon: FileText },
];

export function UploadAssetsModal({ open, onOpenChange, onUploadComplete }: UploadAssetsModalProps) {
  const [files, setFiles] = useState<FileWithMetadata[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);

  const handleFileSelect = (selectedFiles: FileList | null) => {
    if (!selectedFiles) return;

    const newFiles: FileWithMetadata[] = Array.from(selectedFiles).map((file) => ({
      file,
      id: crypto.randomUUID(),
      name: file.name.replace(/\.[^/.]+$/, ''), // Remove extension
      category: file.type.startsWith('image/') ? 'image' : 'document',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));

    setFiles((prev) => [...prev, ...newFiles]);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files);
    }
  };

  const removeFile = (id: string) => {
    setFiles((prev) => {
      const file = prev.find((f) => f.id === id);
      if (file?.preview) {
        URL.revokeObjectURL(file.preview);
      }
      return prev.filter((f) => f.id !== id);
    });
  };

  const updateFileName = (id: string, name: string) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, name } : f)));
  };

  const updateFileCategory = (id: string, category: string) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, category } : f)));
  };

  const handleUploadAll = async () => {
    if (files.length === 0) return;

    setUploading(true);
    setUploadProgress(0);

    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('User not authenticated');

      const totalFiles = files.length;
      let completed = 0;

      for (const fileData of files) {
        const fileName = `${Date.now()}_${fileData.file.name}`;

        // 1. Upload to storage
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('brand-assets')
          .upload(fileName, fileData.file);

        if (uploadError) throw uploadError;

        // 2. Get public URL
        const {
          data: { publicUrl },
        } = supabase.storage.from('brand-assets').getPublicUrl(fileName);

        // 3. Save to database with custom name
        const { error: dbError } = await supabase.from('brand_assets').insert({
          user_id: user.id,
          name: fileData.name, // Custom name from user
          file_url: publicUrl,
          file_type: fileData.file.type,
          size: `${(fileData.file.size / 1024).toFixed(1)} KB`,
          file_size_bytes: fileData.file.size,
          category: fileData.category,
        });

        if (dbError) throw dbError;

        completed++;
        setUploadProgress((completed / totalFiles) * 100);
      }

      toast.success(`Successfully uploaded ${totalFiles} file${totalFiles > 1 ? 's' : ''}!`);
      setFiles([]);
      onUploadComplete();
      onOpenChange(false);
    } catch (error: any) {
      toast.error('Upload failed: ' + error.message);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const getCategoryIcon = (category: string) => {
    const cat = CATEGORIES.find((c) => c.value === category);
    return cat ? cat.icon : FileText;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Upload Brand Assets
          </DialogTitle>
          <DialogDescription>
            Upload multiple files at once. You can customize the name and category for each asset.
          </DialogDescription>
        </DialogHeader>

        {/* Drop Zone */}
        <div
          className={cn(
            'border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer',
            dragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
          )}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => document.getElementById('file-input')?.click()}
        >
          <Upload className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
          <p className="text-foreground font-medium mb-1">Click to upload or drag and drop</p>
          <p className="text-sm text-muted-foreground">
            Images, documents, icons, and more (Max 50MB per file)
          </p>
          <input
            id="file-input"
            type="file"
            multiple
            className="hidden"
            onChange={(e) => handleFileSelect(e.target.files)}
            accept="image/*,.pdf,.doc,.docx,.svg"
          />
        </div>

        {/* Files List */}
        {files.length > 0 && (
          <div className="space-y-3 mt-4">
            <div className="flex items-center justify-between">
              <Label className="text-base">Selected Files ({files.length})</Label>
              <Button variant="ghost" size="sm" onClick={() => setFiles([])}>
                Clear All
              </Button>
            </div>

            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
              {files.map((fileData) => {
                const Icon = getCategoryIcon(fileData.category);
                return (
                  <div
                    key={fileData.id}
                    className="flex items-start gap-3 p-3 border rounded-lg bg-muted/30"
                  >
                    {/* Preview */}
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted flex items-center justify-center shrink-0">
                      {fileData.preview ? (
                        <img
                          src={fileData.preview}
                          alt={fileData.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Icon className="w-8 h-8 text-muted-foreground" />
                      )}
                    </div>

                    {/* Metadata */}
                    <div className="flex-1 space-y-2">
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Asset Name</Label>
                        <Input
                          value={fileData.name}
                          onChange={(e) => updateFileName(fileData.id, e.target.value)}
                          placeholder="Enter asset name"
                          className="h-8"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Category</Label>
                        <Select
                          value={fileData.category}
                          onValueChange={(val) => updateFileCategory(fileData.id, val)}
                        >
                          <SelectTrigger className="h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {CATEGORIES.map((cat) => (
                              <SelectItem key={cat.value} value={cat.value}>
                                {cat.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {fileData.file.type} • {(fileData.file.size / 1024).toFixed(1)} KB
                      </p>
                    </div>

                    {/* Remove Button */}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="shrink-0 text-destructive hover:bg-destructive/10"
                      onClick={() => removeFile(fileData.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Upload Progress */}
        {uploading && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Uploading...</span>
              <span className="font-medium">{Math.round(uploadProgress)}%</span>
            </div>
            <Progress value={uploadProgress} />
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={uploading}>
            Cancel
          </Button>
          <Button
            onClick={handleUploadAll}
            disabled={files.length === 0 || uploading}
            className="gap-2"
          >
            <Upload className="w-4 h-4" />
            Upload {files.length > 0 && `(${files.length})`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
