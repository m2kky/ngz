import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { 
  Settings as SettingsIcon, 
  Users, 
  Link2, 
  CreditCard, 
  Building,
  Upload,
  Save,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { useTheme } from '@/components/ThemeProvider';

// Import existing components for tabs
import Squad from './Squad';
import Integrations from './Integrations';

export default function Settings() {
  const { t } = useTranslation();
  const { 
    brandColor, setBrandColor, 
    themeVariant, setThemeVariant,
    bgMode, setBgMode,
    bgValue, setBgValue,
    bgOverlay, setBgOverlay 
  } = useTheme();
  const [workspaceName, setWorkspaceName] = useState('Agency Alpha');
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveGeneral = () => {
    setIsSaving(true);
    // Simulate API call
    setTimeout(() => {
      setIsSaving(false);
      toast.success(t('settings.savedSuccessfully') || 'Changes saved successfully');
    }, 1000);
  };

  return (
    <>
      <Helmet>
        <title>{t('nav.settings')} | Ninja Platform</title>
      </Helmet>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 rounded-xl bg-primary/10 neon-glow">
              <SettingsIcon className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground text-gradient">{t('nav.settings')}</h1>
              <p className="text-muted-foreground">{t('settings.subtitle') || 'Manage your workspace preferences'}</p>
            </div>
          </div>

          <Tabs defaultValue="general" className="space-y-6">
            <TabsList className="bg-transparent p-0 h-auto flex flex-wrap justify-start gap-2 w-full overflow-x-auto no-scrollbar">
              <TabsTrigger
                value="general"
                className="gap-2 px-4 py-2 rounded-full border border-border bg-card/50 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:border-primary/50 data-[state=active]:neon-glow flex-grow md:flex-grow-0"
              >
                <Building className="w-4 h-4" />
                {t('settings.general') || 'General'}
              </TabsTrigger>
              <TabsTrigger
                value="members"
                className="gap-2 px-4 py-2 rounded-full border border-border bg-card/50 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:border-primary/50 data-[state=active]:neon-glow flex-grow md:flex-grow-0"
              >
                <Users className="w-4 h-4" />
                {t('nav.squad')}
              </TabsTrigger>
              <TabsTrigger
                value="integrations"
                className="gap-2 px-4 py-2 rounded-full border border-border bg-card/50 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:border-primary/50 data-[state=active]:neon-glow flex-grow md:flex-grow-0"
              >
                <Link2 className="w-4 h-4" />
                {t('nav.integrations')}
              </TabsTrigger>
              <TabsTrigger
                value="billing"
                className="gap-2 px-4 py-2 rounded-full border border-border bg-card/50 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:border-primary/50 data-[state=active]:neon-glow flex-grow md:flex-grow-0"
              >
                <CreditCard className="w-4 h-4" />
                {t('settings.billing') || 'Billing'}
              </TabsTrigger>
            </TabsList>

            {/* General Settings */}
            <TabsContent value="general">
              <div className="grid gap-6">
                {/* Workspace Profile */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass p-6 rounded-2xl space-y-6"
                >
                  <div className="space-y-1">
                    <h3 className="text-lg font-semibold text-gradient">{t('settings.workspaceProfile') || 'Workspace Profile'}</h3>
                    <p className="text-sm text-muted-foreground">{t('settings.workspaceProfileDesc') || 'Update your workspace identity'}</p>
                  </div>

                  <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                    <Avatar className="w-24 h-24 border-4 border-muted/50 neon-glow">
                      <AvatarImage src="/placeholder.svg" />
                      <AvatarFallback className="text-2xl font-bold bg-primary/10 text-primary">AA</AvatarFallback>
                    </Avatar>
                    <div className="space-y-4 w-full">
                      <div className="space-y-2">
                        <Label htmlFor="workspaceName" className="text-foreground/80">{t('settings.workspaceName') || 'Workspace Name'}</Label>
                        <Input
                          id="workspaceName"
                          value={workspaceName}
                          onChange={(e) => setWorkspaceName(e.target.value)}
                          className="bg-background/20 border-white/10 focus:border-primary/50 transition-colors"
                        />
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <Button variant="outline" size="sm" className="gap-2 flex-1 md:flex-none bg-transparent border-white/10 hover:bg-white/5 hover:text-primary hover:border-primary/50">
                          <Upload className="w-4 h-4" />
                          {t('common.upload') || 'Upload Logo'}
                        </Button>
                        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10 flex-1 md:flex-none">
                          {t('common.remove') || 'Remove'}
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        JPG, PNG or GIF. Max size 2MB.
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4 border-t border-white/5">
                    <Button onClick={handleSaveGeneral} disabled={isSaving} className="neon-glow glow-hover transition-all">
                      {isSaving ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          {t('common.saving') || 'Saving...'}
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          {t('common.saveChanges') || 'Save Changes'}
                        </>
                      )}
                    </Button>
                  </div>
                </motion.div>

                {/* Theme Customization */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="glass p-6 rounded-2xl space-y-6"
                >
                  <div className="space-y-1">
                    <h3 className="text-lg font-semibold text-gradient">{t('settings.theme') || 'Theme & Appearance'}</h3>
                    <p className="text-sm text-muted-foreground">{t('settings.themeDesc') || 'Customize your workspace look and feel'}</p>
                  </div>

                  <div className="space-y-4">
                    <Label className="text-foreground/80">Brand Color</Label>
                    <div className="flex items-center gap-3 flex-wrap p-4 rounded-xl bg-background/20 border border-white/5">
                      {[
                        { name: 'Neon Lime', value: '#ccff00' },
                        { name: 'Violet', value: '#7c3aed' },
                        { name: 'Blue', value: '#2563eb' },
                        { name: 'Orange', value: '#f97316' },
                        { name: 'Pink', value: '#ec4899' },
                        { name: 'Red', value: '#dc2626' },
                        { name: 'Teal', value: '#14b8a6' },
                      ].map((color) => (
                        <button
                          key={color.value}
                          onClick={() => setBrandColor(color.value)}
                            className={`w-10 h-10 rounded-full border-2 transition-all shadow-lg ${brandColor?.toLowerCase() === color.value ? 'border-white scale-110 neon-glow' : 'border-transparent hover:scale-110'
                              }`}
                            style={{ backgroundColor: color.value }}
                            title={color.name}
                          />
                        ))}
                      <div className="w-px h-8 bg-white/10 mx-2" />
                      <div className="flex items-center gap-2">
                        <div className="relative">
                             <Input 
                                type="color" 
                                value={brandColor} 
                                onChange={(e) => setBrandColor(e.target.value)}
                            className="w-10 h-10 p-0 rounded-lg cursor-pointer border-0 overflow-hidden opacity-0 absolute inset-0 z-10" 
                             />
                          <div
                            className="w-10 h-10 rounded-lg border border-white/10 flex items-center justify-center font-bold text-xs"
                            style={{ backgroundColor: brandColor }}
                          >
                            #
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator className="bg-white/5" />

                  <div className="space-y-4">
                    <Label className="text-foreground/80">Theme Variant</Label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {[
                        { id: 'professional', label: 'Professional', desc: 'Clean & Solid', style: {} },
                        { id: 'tint', label: 'Tinted', desc: 'Subtle Color', style: { backgroundColor: `${brandColor}10` } },
                        { id: 'vibrant', label: 'Vibrant', desc: 'Dynamic Gradient', style: { background: `linear-gradient(135deg, hsl(var(--card)) 0%, ${brandColor}20 100%)` } }
                      ].map((variant) => (
                        <div
                          key={variant.id}
                            className={`relative cursor-pointer rounded-xl border-2 p-1 transition-all group overflow-hidden ${themeVariant === variant.id ? 'border-primary neon-glow' : 'border-transparent hover:border-white/10'}`}
                            onClick={() => setThemeVariant(variant.id as 'professional' | 'tint' | 'vibrant')}
                          >
                            <div className="space-y-3 rounded-lg bg-background/40 p-4 h-full min-h-[120px] flex flex-col" style={variant.style}>
                              {themeVariant === variant.id && (
                                <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary neon-glow" />
                              )}
                              <div className="space-y-2 opacity-50 group-hover:opacity-80 transition-opacity">
                                <div className="h-2 w-[60%] rounded-lg bg-foreground/20" />
                                <div className="h-2 w-[40%] rounded-lg bg-foreground/10" />
                              </div>
                              <div className="mt-auto pt-4">
                                <div className="text-sm font-semibold">{variant.label}</div>
                                <div className="text-xs text-muted-foreground">{variant.desc}</div>
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                </motion.div>

                {/* Background Settings */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="glass p-6 rounded-2xl space-y-6"
                >
                  <div className="space-y-1">
                    <h3 className="text-lg font-semibold text-gradient">{t('settings.workspaceBackground') || 'Workspace Background'}</h3>
                    <p className="text-sm text-muted-foreground">{t('settings.workspaceBackgroundDesc') || 'Set a custom wallpaper or gradient'}</p>
                  </div>

                  <Tabs defaultValue={bgMode} onValueChange={(v) => setBgMode(v as 'default' | 'image' | 'gradient')} className="w-full">
                    <TabsList className="grid w-full grid-cols-3 mb-6 bg-background/20 p-1 rounded-xl">
                      <TabsTrigger value="default" className="rounded-lg data-[state=active]:bg-background/40 data-[state=active]:neon-glow">{t('settings.default') || 'Default'}</TabsTrigger>
                      <TabsTrigger value="image" className="rounded-lg data-[state=active]:bg-background/40 data-[state=active]:neon-glow">{t('settings.image') || 'Image'}</TabsTrigger>
                      <TabsTrigger value="gradient" className="rounded-lg data-[state=active]:bg-background/40 data-[state=active]:neon-glow">{t('settings.gradient') || 'Gradient'}</TabsTrigger>
                    </TabsList>

                    <TabsContent value="default" className="text-center py-8 text-muted-foreground bg-background/10 rounded-xl border border-dashed border-white/10">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-16 h-16 rounded-full bg-primary/5 flex items-center justify-center neon-glow">
                          <SettingsIcon className="w-6 h-6 text-primary" />
                        </div>
                        <p>{t('settings.usingDefaultTheme') || 'Using standard theme background'}</p>
                      </div>
                    </TabsContent>

                    <TabsContent value="image" className="space-y-4">
                      <div className="space-y-2">
                        <Label className="text-foreground/80">{t('settings.imageUrl') || 'Image URL'}</Label>
                        <div className="flex gap-2">
                          <Input
                            placeholder="https://example.com/wallpaper.jpg"
                            value={bgMode === 'image' ? bgValue : ''}
                            onChange={(e) => setBgValue(e.target.value)}
                            className="bg-background/20 border-white/10"
                          />
                          <Button variant="outline" className="bg-transparent border-white/10"><Upload className="w-4 h-4" /></Button>
                        </div>
                        <p className="text-xs text-muted-foreground">{t('settings.pasteLink') || 'Paste a direct link to an image (JPG, PNG, WebP)'}</p>
                      </div>
                    </TabsContent>

                    <TabsContent value="gradient" className="space-y-4">
                      <Label className="text-foreground/80">{t('settings.chooseGradient') || 'Choose Gradient'}</Label>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {[
                          'linear-gradient(to right, #4facfe 0%, #00f2fe 100%)',
                          'linear-gradient(to top, #a18cd1 0%, #fbc2eb 100%)',
                          'linear-gradient(120deg, #f6d365 0%, #fda085 100%)',
                          'linear-gradient(to right, #43e97b 0%, #38f9d7 100%)',
                          'linear-gradient(to top, #30cfd0 0%, #330867 100%)',
                          'linear-gradient(to top, #cfd9df 0%, #e2ebf0 100%)',
                          'linear-gradient(to right, #243949 0%, #517fa4 100%)',
                          'linear-gradient(to top, #09203f 0%, #537895 100%)'
                        ].map((grad, i) => (
                          <button
                            key={i}
                            onClick={() => setBgValue(grad)}
                                className={`h-16 rounded-lg transition-all border-2 ${bgValue === grad ? 'border-primary scale-105 neon-glow' : 'border-transparent hover:scale-105 hover:border-white/20'}`}
                                style={{ background: grad }}
                              />
                            ))}
                      </div>
                    </TabsContent>
                  </Tabs>

                  {bgMode !== 'default' && (
                    <div className="space-y-4 pt-4 border-t border-white/5">
                      <div className="flex items-center justify-between">
                        <Label className="text-foreground/80">{t('settings.backgroundOverlay') || 'Background Overlay Opacity'}</Label>
                        <span className="text-sm font-mono text-primary">{Math.round(bgOverlay * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={bgOverlay}
                        onChange={(e) => setBgOverlay(parseFloat(e.target.value))}
                        className="w-full h-2 bg-background/50 rounded-lg appearance-none cursor-pointer accent-primary"
                      />
                      <p className="text-xs text-muted-foreground">{t('settings.opacityDesc') || 'Adjust opacity to ensure text remains readable on top of your background.'}</p>
                    </div>
                  )}
                </motion.div>

                {/* Danger Zone */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="glass p-6 rounded-2xl border-destructive/20 bg-destructive/5 space-y-6"
                >
                  <div className="space-y-1">
                    <h3 className="text-lg font-semibold text-destructive">{t('settings.dangerZone') || 'Danger Zone'}</h3>
                    <p className="text-sm text-destructive/70">{t('settings.dangerZoneDesc') || 'Irreversible actions'}</p>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-xl bg-destructive/10 border border-destructive/20">
                    <div>
                      <h4 className="font-medium text-foreground">{t('settings.deleteWorkspace') || 'Delete Workspace'}</h4>
                      <p className="text-sm text-muted-foreground">
                        {t('settings.deleteWorkspaceDesc') || 'Permanently remove your workspace and all data'}
                      </p>
                    </div>
                    <Button variant="destructive" className="shimmer">{t('common.delete') || 'Delete'}</Button>
                  </div>
                </motion.div>
              </div>
            </TabsContent>

            {/* Members Tab */}
            <TabsContent value="members">
              <Squad />
            </TabsContent>

            {/* Integrations Tab */}
            <TabsContent value="integrations">
               <div className="-mx-4 md:-mx-0">
                  <Integrations />
               </div>
            </TabsContent>

            {/* Billing Tab (Placeholder) */}
            <TabsContent value="billing">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass p-6 rounded-2xl space-y-6">
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold text-gradient">{t('settings.planOverview') || 'Plan Overview'}</h3>
                  <p className="text-sm text-muted-foreground">{t('settings.planOverviewDesc') || 'Manage your billing and subscription'}</p>
                </div>

                <div className="space-y-6">
                  <div className="relative overflow-hidden rounded-xl border border-primary/20 p-8 group">
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10 opacity-50" />
                    <div className="relative flex items-center justify-between z-10">
                      <div>
                        <h3 className="text-2xl font-bold text-primary mb-1">PRO Plan</h3>
                        <p className="text-muted-foreground">$29 / month</p>
                      </div>
                      <Button className="neon-glow">{t('settings.manageSubscription') || 'Manage Subscription'}</Button>
                    </div>
                   </div>
                   
                  <div className="space-y-4">
                    <h4 className="font-medium text-foreground/80">{t('settings.paymentMethods') || 'Payment Methods'}</h4>
                    <div className="flex flex-col md:flex-row items-start md:items-center gap-4 p-4 border border-white/10 rounded-xl bg-background/20 hover:bg-background/30 transition-colors">
                      <div className="w-full md:w-auto flex justify-between items-center">
                        <div className="w-10 h-6 bg-white rounded flex items-center justify-center text-black text-xs font-bold shadow-sm">VISA</div>
                        <Button variant="ghost" size="sm" className="md:hidden text-primary hover:text-primary hover:bg-primary/10">{t('common.edit') || 'Edit'}</Button>
                      </div>
                         <div className="flex-1">
                            <p className="font-medium">•••• •••• •••• 4242</p>
                            <p className="text-xs text-muted-foreground">Expires 12/28</p>
                         </div>
                      <Button variant="ghost" size="sm" className="hidden md:inline-flex text-primary hover:text-primary hover:bg-primary/10">{t('common.edit') || 'Edit'}</Button>
                      </div>
                   </div>
                </div>
              </motion.div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </>
  );
}
