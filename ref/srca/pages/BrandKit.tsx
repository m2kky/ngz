import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Upload, Download, Search, Trash2, Edit2, Copy, Check, FileJson, FileCode, FileType, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from '@/integrations/supabase/client';
import { UploadAssetsModal } from '@/components/brand/UploadAssetsModal';

const initialBrandColors = [
  { id: '1', name: 'Primary', hex: '#3b82f6', hsl: '217, 91%, 60%' },
  { id: '2', name: 'Secondary', hex: '#8b5cf6', hsl: '258, 90%, 66%' },
  { id: '3', name: 'Accent', hex: '#22c55e', hsl: '142, 71%, 45%' },
  { id: '4', name: 'Background', hex: '#09090b', hsl: '240, 10%, 4%' },
];

const fontOptions = [
  { name: 'Inter', type: 'Sans Serif' },
  { name: 'Roboto', type: 'Sans Serif' },
  { name: 'Poppins', type: 'Sans Serif' },
  { name: 'Playfair Display', type: 'Serif' },
  { name: 'Merriweather', type: 'Serif' },
  { name: 'Montserrat', type: 'Sans Serif' },
];

export default function BrandKit() {
  const { t } = useTranslation();

  // State
  const [colors, setColors] = useState(initialBrandColors);
  const [assets, setAssets] = useState<any[]>([]);
  const [headingFont, setHeadingFont] = useState('Inter');
  const [bodyFont, setBodyFont] = useState('Inter');
  const [loading, setLoading] = useState(false);

  // Dialog States
  const [isColorDialogOpen, setIsColorDialogOpen] = useState(false);
  const [isFontDialogOpen, setIsFontDialogOpen] = useState(false);
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Editing State
  const [editingColorId, setEditingColorId] = useState<string | null>(null);
  const [colorForm, setColorForm] = useState({ name: '', hex: '#000000' });
  const [editingFontType, setEditingFontType] = useState<'heading' | 'body' | null>(null);

  // File Upload
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
     fetchAssets();
  }, []);

  const fetchAssets = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('brand_assets')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
       console.error(error);
       toast.error("Failed to load assets");
    } else {
       // Transform to UI format
       setAssets(data.map((a: any) => ({
          id: a.id,
          name: a.name,
          type: a.file_type,
          size: a.size || 'Unknown',
          icon: a.file_type.includes('image') ? '🖼️' : a.file_type.includes('pdf') ? '📑' : '📄',
          url: a.file_url
       })));
    }
    setLoading(false);
  };

  // Upload handler
  const handleUploadSuccess = () => {
    fetchAssets();
  };

  // Handlers
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const fileName = `${Date.now()}_${file.name}`;

      const uploadToast = toast.loading(`Uploading ${file.name}...`);

      try {
         // 1. Upload to Storage
         const { data: uploadData, error: uploadError } = await supabase.storage
            .from('brand_assets')
            .upload(fileName, file);

         if (uploadError) throw uploadError;

         // 2. Get Public URL
         const { data: { publicUrl } } = supabase.storage
            .from('brand_assets')
            .getPublicUrl(fileName);

         // 3. Save to Database
         const user = (await supabase.auth.getUser()).data.user;
         const { error: dbError } = await supabase.from('brand_assets').insert({
            user_id: user?.id,
            name: file.name,
            file_url: publicUrl,
            file_type: file.type,
            size: `${(file.size / 1024).toFixed(1)} KB`
         });

         if (dbError) throw dbError;

         toast.dismiss(uploadToast);
         toast.success("Upload successful");
         fetchAssets();

      } catch (err: any) {
         toast.dismiss(uploadToast);
         toast.error("Upload failed: " + err.message);
      }
    }
  };

  const handleDownloadAsset = (asset: any) => {
     if (asset.url) {
        window.open(asset.url, '_blank');
     }
  };

  const handleDeleteAsset = async (id: string) => {
     if(window.confirm("Delete this asset?")) {
        // Optimistic UI
        setAssets(assets.filter(a => a.id !== id));

        const { error } = await supabase.from('brand_assets').delete().eq('id', id);
        if (error) {
           toast.error("Failed to delete asset");
           fetchAssets();
        } else {
           toast.success("Asset deleted");
        }
     }
  };

  const handleSaveColor = () => {
    if (!colorForm.name) {
      toast.error("Please enter a color name");
      return;
    }

    if (editingColorId) {
      setColors(colors.map(c => c.id === editingColorId ? { ...c, ...colorForm } : c));
      toast.success("Color updated");
    } else {
      setColors([...colors, { id: crypto.randomUUID(), ...colorForm, hsl: 'Unknown' }]);
      toast.success("Color added");
    }
    setIsColorDialogOpen(false);
    setEditingColorId(null);
    setColorForm({ name: '', hex: '#000000' });
  };

  const handleEditColor = (color: typeof initialBrandColors[0]) => {
    setEditingColorId(color.id);
    setColorForm({ name: color.name, hex: color.hex });
    setIsColorDialogOpen(true);
  };

  const handleDeleteColor = (id: string) => {
    setColors(colors.filter(c => c.id !== id));
    toast.success("Color removed");
  };

  const openAddColor = () => {
    setEditingColorId(null);
    setColorForm({ name: '', hex: '#000000' });
    setIsColorDialogOpen(true);
  };

  const handleSaveFont = (fontName: string) => {
    if (editingFontType === 'heading') setHeadingFont(fontName);
    if (editingFontType === 'body') setBodyFont(fontName);
    setIsFontDialogOpen(false);
    toast.success("Typography updated");
  };

  return (
    <div className="space-y-6">
      <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Brand Kit</h1>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" className="gap-2" onClick={() => setIsExportDialogOpen(true)}>
            <Download className="w-4 h-4" />
            Export Kit
          </Button>
          <Button size="sm" className="gap-2" onClick={() => setIsUploadModalOpen(true)}>
            <Upload className="w-4 h-4" />
            Upload Assets
          </Button>
        </div>
      </div>

      {/* Brand Overview */}
      <Card className="glass border-border/50">
        <CardContent className="p-6">
          <div className="flex items-center gap-6">
            <div className="w-32 h-32 rounded-2xl bg-primary/20 flex items-center justify-center text-4xl font-bold text-primary">
              AA
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground mb-1">Agency Alpha</h2>
              <p className="text-foreground-secondary mb-3">Brand for: TechCorp Inc.</p>
              <div className="flex gap-4 text-sm text-foreground-muted">
                <span>Industry: Technology</span>
                <span>•</span>
                <span>Created: Nov 15, 2024</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Color Palette */}
        <Card className="glass border-border/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Color Palette</CardTitle>
            <Button variant="ghost" size="sm" className="gap-1" onClick={openAddColor}>
              <Plus className="w-4 h-4" /> Add
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {colors.map((color, i) => (
                <motion.div
                  key={color.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="group relative"
                >
                  <div 
                    className="w-full aspect-square rounded-xl mb-2 border border-border/20 relative overflow-hidden"
                    style={{ backgroundColor: color.hex }}
                  >
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <Button
                        size="icon"
                        variant="secondary"
                        className="h-8 w-8"
                        onClick={() => handleEditColor(color)}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="destructive"
                        className="h-8 w-8"
                        onClick={() => handleDeleteColor(color.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-foreground">{color.name}</p>
                    <p
                      className="text-xs text-foreground-muted cursor-pointer hover:text-primary transition-colors"
                      onClick={() => {
                        navigator.clipboard.writeText(color.hex);
                        toast.success("Copied to clipboard");
                      }}
                    >
                      {color.hex}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Typography */}
        <Card className="glass border-border/50">
          <CardHeader>
            <CardTitle className="text-lg">Typography</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-6">
              <div
                className="p-4 rounded-xl bg-muted/30 hover:bg-muted/50 cursor-pointer transition-colors border border-transparent hover:border-border/50"
                onClick={() => { setEditingFontType('heading'); setIsFontDialogOpen(true); }}
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-foreground-muted">Heading Font</p>
                  <Edit2 className="w-3 h-3 text-foreground-muted" />
                </div>
                <p className="text-2xl font-bold text-foreground mb-1" style={{ fontFamily: headingFont }}>{headingFont}</p>
                <p className="text-foreground-secondary" style={{ fontFamily: headingFont }}>The quick brown fox</p>
                <p className="text-foreground-muted text-sm mt-2">Bold, 700</p>
              </div>

              <div
                className="p-4 rounded-xl bg-muted/30 hover:bg-muted/50 cursor-pointer transition-colors border border-transparent hover:border-border/50"
                onClick={() => { setEditingFontType('body'); setIsFontDialogOpen(true); }}
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-foreground-muted">Body Font</p>
                  <Edit2 className="w-3 h-3 text-foreground-muted" />
                </div>
                <p className="text-2xl font-bold text-foreground mb-1" style={{ fontFamily: bodyFont }}>{bodyFont}</p>
                <p className="text-foreground-secondary" style={{ fontFamily: bodyFont }}>jumps over the lazy dog</p>
                <p className="text-foreground-muted text-sm mt-2">Regular, 400</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Assets */}
      <Card className="glass border-border/50">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Assets ({assets.length} files)</CardTitle>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search assets..." className="pl-9 h-9 w-[200px] bg-muted/30" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {assets.map((asset, i) => (
              <motion.div
                key={asset.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-4 rounded-xl bg-muted/30 hover:bg-muted/50 cursor-pointer transition-colors text-center group relative border border-transparent hover:border-border/50"
              >
                <div className="text-4xl mb-3">{asset.icon}</div>
                <p className="text-sm font-medium text-foreground truncate" title={asset.name}>{asset.name}</p>
                <p className="text-xs text-foreground-muted">{asset.size}</p>

                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1">
                  <Button size="icon" variant="ghost" className="h-6 w-6 hover:bg-background/50" onClick={() => handleDownloadAsset(asset)}>
                     <Download className="w-3 h-3" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-6 w-6 text-destructive hover:bg-background/50" onClick={() => handleDeleteAsset(asset.id)}>
                     <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Dialogs */}
      <ColorDialog
        open={isColorDialogOpen}
        onOpenChange={setIsColorDialogOpen}
        name={colorForm.name}
        hex={colorForm.hex}
        setName={(n) => setColorForm(prev => ({ ...prev, name: n }))}
        setHex={(h) => setColorForm(prev => ({ ...prev, hex: h }))}
        onSave={handleSaveColor}
        isEditing={!!editingColorId}
      />

      <FontDialog
        open={isFontDialogOpen}
        onOpenChange={setIsFontDialogOpen}
        currentFont={editingFontType === 'heading' ? headingFont : bodyFont}
        onSelect={handleSaveFont}
      />

      <ExportDialog
        open={isExportDialogOpen}
        onOpenChange={setIsExportDialogOpen}
        colors={colors}
        fonts={{ heading: headingFont, body: bodyFont }}
      />

      {/* Upload Modal */}
      <UploadAssetsModal
        open={isUploadModalOpen}
        onOpenChange={setIsUploadModalOpen}
        onUploadComplete={handleUploadSuccess}
      />
    </div>
  );
}

// ----------------------------------------------------------------------------------
// Sub-Components
// ----------------------------------------------------------------------------------

interface ColorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  name: string;
  hex: string;
  setName: (name: string) => void;
  setHex: (hex: string) => void;
  onSave: () => void;
  isEditing: boolean;
}

function ColorDialog({ open, onOpenChange, name, hex, setName, setHex, onSave, isEditing }: ColorDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Color' : 'Add New Color'}</DialogTitle>
          <DialogDescription>Manage your brand palette color.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label>Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Primary Dark" />
          </div>
          <div className="grid gap-2">
            <Label>Color</Label>
            <div className="flex gap-2">
              <Input type="color" value={hex} onChange={(e) => setHex(e.target.value)} className="w-12 h-10 p-1 cursor-pointer" />
              <Input value={hex} onChange={(e) => setHex(e.target.value)} placeholder="#000000" />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={onSave}>{isEditing ? 'Update Color' : 'Add Color'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface FontDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentFont: string;
  onSelect: (fontName: string) => void;
}

function FontDialog({ open, onOpenChange, currentFont, onSelect }: FontDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Select Typography</DialogTitle>
          <DialogDescription>Choose a font family from the library.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2 py-4">
          {fontOptions.map(font => (
            <div
              key={font.name}
              className={`flex items-center justify-between p-3 rounded-lg cursor-pointer border ${currentFont === font.name ? 'border-primary bg-primary/5' : 'border-border/40 hover:bg-muted/50'}`}
              onClick={() => onSelect(font.name)}
            >
              <div className="flex-1">
                <p className="font-medium" style={{ fontFamily: font.name }}>{font.name}</p>
                <p className="text-xs text-muted-foreground">{font.type}</p>
              </div>
              {currentFont === font.name && <Check className="w-4 h-4 text-primary" />}
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  colors: typeof initialBrandColors;
  fonts: { heading: string; body: string };
}

function ExportDialog({ open, onOpenChange, colors, fonts }: ExportDialogProps) {
  const [format, setFormat] = useState('css');
  const [selectedSections, setSelectedSections] = useState({ colors: true, typography: true, assets: true });

  const generateCode = () => {
    if (format === 'css') {
      return `:root {
  /* Brand Colors */
${colors.map((c) => `  --color-${c.name.toLowerCase().replace(/\s+/g, '-')}: ${c.hex};`).join('\n')}

  /* Typography */
  --font-heading: '${fonts.heading}', sans-serif;
  --font-body: '${fonts.body}', sans-serif;
}`;
    }
    if (format === 'tailwind') {
      return `// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
${colors.map((c) => `        '${c.name.toLowerCase().replace(/\s+/g, '-')}': '${c.hex}',`).join('\n')}
      },
      fontFamily: {
        heading: ['${fonts.heading}', 'sans-serif'],
        body: ['${fonts.body}', 'sans-serif'],
      }
    }
  }
}`;
    }
    if (format === 'json') {
      return JSON.stringify({ colors, fonts, version: "1.0.0" }, null, 2);
    }
    return '';
  };

  const handleDownload = () => {
     const code = generateCode();
     const blob = new Blob([code], { type: 'text/plain' });
     const url = URL.createObjectURL(blob);
     const link = document.createElement('a');
     link.href = url;
     link.download = `brand-kit.${format === 'tailwind' ? 'js' : format}`;
     document.body.appendChild(link);
     link.click();
     document.body.removeChild(link);
     URL.revokeObjectURL(url);
     toast.success("Download started!");
     onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] h-[80vh] flex flex-col p-0">
        <div className="p-6 pb-0">
          <DialogHeader>
            <DialogTitle className="text-xl">Export Brand Kit</DialogTitle>
            <DialogDescription>
              Download your brand assets and code tokens in your preferred format.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="flex flex-1 overflow-hidden mt-6">
          {/* Sidebar Controls */}
          <div className="w-[280px] p-6 border-r border-border/50 space-y-8 h-full flex flex-col bg-muted/10">
            <div className="space-y-4">
              <h4 className="text-sm font-medium text-foreground-muted uppercase tracking-wider">Include</h4>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox id="include-colors" checked={selectedSections.colors} onCheckedChange={(c) => setSelectedSections(prev => ({ ...prev, colors: !!c }))} />
                  <label htmlFor="include-colors" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Color Palette</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="include-typography" checked={selectedSections.typography} onCheckedChange={(c) => setSelectedSections(prev => ({ ...prev, typography: !!c }))} />
                  <label htmlFor="include-typography" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Typography</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="include-assets" checked={selectedSections.assets} onCheckedChange={(c) => setSelectedSections(prev => ({ ...prev, assets: !!c }))} />
                  <label htmlFor="include-assets" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Brand Assets</label>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-sm font-medium text-foreground-muted uppercase tracking-wider">Format</h4>
              <div className="space-y-2">
                <Button
                  variant={format === 'css' ? 'default' : 'outline'}
                  className="w-full justify-start"
                  onClick={() => setFormat('css')}
                >
                  <FileCode className="w-4 h-4 mr-2" /> CSS Variables
                </Button>
                <Button
                  variant={format === 'tailwind' ? 'default' : 'outline'}
                  className="w-full justify-start"
                  onClick={() => setFormat('tailwind')}
                >
                  <FileType className="w-4 h-4 mr-2" /> Tailwind Config
                </Button>
                <Button
                  variant={format === 'json' ? 'default' : 'outline'}
                  className="w-full justify-start"
                  onClick={() => setFormat('json')}
                >
                  <FileJson className="w-4 h-4 mr-2" /> JSON Data
                </Button>
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="flex-1 flex flex-col h-full bg-[#0d1117]">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border/10 bg-white/5">
              <span className="text-xs text-muted-foreground font-mono">
                {format === 'css' ? 'styles.css' : format === 'tailwind' ? 'tailwind.config.js' : 'brand.json'}
              </span>
              <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-foreground" onClick={() => {
                navigator.clipboard.writeText(generateCode());
                toast.success("Copied code!");
              }}>
                <Copy className="w-3 h-3" />
              </Button>
            </div>
            <ScrollArea className="flex-1 p-4">
              <pre className="font-mono text-sm text-[rgb(201,209,217)] leading-relaxed">
                <code>{generateCode()}</code>
              </pre>
            </ScrollArea>
            <div className="p-4 border-t border-border/10 bg-white/5 flex justify-end gap-3">
              <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button onClick={handleDownload}>
                <Download className="w-4 h-4 mr-2" /> Download Package
              </Button>
            </div>
          </div>
         </div>
       </DialogContent>
     </Dialog>
   );
}
