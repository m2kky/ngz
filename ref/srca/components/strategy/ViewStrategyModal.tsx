import { useState } from 'react';
import { X, Target, TrendingUp, Users, Megaphone, Calendar } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Strategy, StrategySection } from '@/types/strategy';

interface ViewStrategyModalProps {
  strategy: Strategy | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ViewStrategyModal({ strategy, open, onOpenChange }: ViewStrategyModalProps) {
  if (!strategy) return null;

  // Helper to get section data safely
  const getSectionData = (type: string) => {
    const section = strategy.sections?.find(s => s.section_type === type);
    return section?.structured_data || {};
  };

  const situationData = getSectionData('situation');
  const objectivesData = getSectionData('objectives');
  const strategyData = getSectionData('strategy');
  const tacticsData = getSectionData('tactics');
  const actionData = getSectionData('actions');
  const controlData = getSectionData('control');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[85vh] flex flex-col p-0">
        <DialogHeader className="p-6 pb-2 shrink-0 border-b">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <DialogTitle className="flex items-center gap-2 text-2xl">
                <span className="text-3xl">{/* strategy.emoji || */ '🎯'}</span>
                {strategy.title}
              </DialogTitle>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                 <Badge variant={strategy.status === 'active' ? 'default' : 'secondary'} className="capitalize">
                    {strategy.status}
                 </Badge>
                 <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5"/> {strategy.period_start || 'No start date'} - {strategy.period_end || 'No end date'}</span>
              </div>
            </div>
          </div>
        </DialogHeader>

        <Tabs defaultValue="overview" className="flex-1 flex flex-col overflow-hidden">
          <div className="px-6 pt-4 shrink-0">
             <TabsList className="grid w-full grid-cols-6 h-auto">
              <TabsTrigger value="overview" className="flex flex-col py-2 gap-1 h-auto"><Target className="w-4 h-4"/> <span className="text-xs">Overview</span></TabsTrigger>
              <TabsTrigger value="situation" className="flex flex-col py-2 gap-1 h-auto"><TrendingUp className="w-4 h-4"/> <span className="text-xs">Situation</span></TabsTrigger>
              <TabsTrigger value="strategy" className="flex flex-col py-2 gap-1 h-auto"><Users className="w-4 h-4"/> <span className="text-xs">Strategy</span></TabsTrigger>
              <TabsTrigger value="tactics" className="flex flex-col py-2 gap-1 h-auto"><Megaphone className="w-4 h-4"/> <span className="text-xs">Tactics</span></TabsTrigger>
              <TabsTrigger value="action" className="flex flex-col py-2 gap-1 h-auto"><Calendar className="w-4 h-4"/> <span className="text-xs">Action</span></TabsTrigger>
              <TabsTrigger value="control" className="flex flex-col py-2 gap-1 h-auto"><Target className="w-4 h-4"/> <span className="text-xs">Control</span></TabsTrigger>
            </TabsList>
          </div>

          <ScrollArea className="flex-1 p-6">
            <TabsContent value="overview" className="mt-0 space-y-6">
               <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                     <h3 className="font-semibold text-lg border-b pb-2">Business Objectives</h3>
                     <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground">
                        {objectivesData.objectives?.map((obj: string, i: number) => <li key={i}>{obj}</li>)}
                        {!objectivesData.objectives?.length && <li>No objectives defined.</li>}
                     </ul>
                  </div>
                  <div className="space-y-4">
                     <h3 className="font-semibold text-lg border-b pb-2">Key Performance Indicators</h3>
                     <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground">
                        {objectivesData.kpis?.map((kpi: string, i: number) => <li key={i}>{kpi}</li>)}
                        {!objectivesData.kpis?.length && <li>No KPIs defined.</li>}
                     </ul>
                  </div>
               </div>
            </TabsContent>

            <TabsContent value="situation" className="mt-0 space-y-6">
               <div className="space-y-6">
                  <div>
                      <h3 className="font-semibold text-lg mb-4">SWOT Analysis</h3>
                      <div className="grid grid-cols-2 gap-4">
                          <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                             <h4 className="font-bold text-green-600 mb-2">Strengths</h4>
                             <ul className="list-disc list-inside text-sm space-y-1">
                                {situationData.swot?.strengths?.map((s: string, i: number) => <li key={i}>{s}</li>) || <li className="italic opacity-50">None</li>}
                             </ul>
                          </div>
                          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                             <h4 className="font-bold text-red-600 mb-2">Weaknesses</h4>
                             <ul className="list-disc list-inside text-sm space-y-1">
                                {situationData.swot?.weaknesses?.map((s: string, i: number) => <li key={i}>{s}</li>) || <li className="italic opacity-50">None</li>}
                             </ul>
                          </div>
                          <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                             <h4 className="font-bold text-blue-600 mb-2">Opportunities</h4>
                             <ul className="list-disc list-inside text-sm space-y-1">
                                {situationData.swot?.opportunities?.map((s: string, i: number) => <li key={i}>{s}</li>) || <li className="italic opacity-50">None</li>}
                             </ul>
                          </div>
                          <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                             <h4 className="font-bold text-orange-600 mb-2">Threats</h4>
                             <ul className="list-disc list-inside text-sm space-y-1">
                                {situationData.swot?.threats?.map((s: string, i: number) => <li key={i}>{s}</li>) || <li className="italic opacity-50">None</li>}
                             </ul>
                          </div>
                      </div>
                  </div>
                  <div>
                      <h3 className="font-semibold text-lg mb-4">Competitors</h3>
                      <div className="grid gap-4">
                         {situationData.competitors?.map((comp: any, i: number) => (
                            <div key={i} className="bg-muted/30 p-4 rounded-lg border">
                               <div className="font-bold flex items-center justify-between">
                                  {comp.name}
                                  {comp.url && <a href={comp.url} target="_blank" className="text-xs text-primary underline">Visit</a>}
                               </div>
                               <p className="text-sm mt-2">{comp.analysis}</p>
                            </div>
                         )) || <div className="text-sm text-muted-foreground">No competitors listed.</div>}
                      </div>
                  </div>
               </div>
            </TabsContent>

            <TabsContent value="strategy" className="mt-0 space-y-6">
                <div className="grid gap-6">
                   <div className="grid md:grid-cols-3 gap-4">
                      <div className="p-4 border rounded-lg">
                         <h4 className="font-bold mb-2 text-sm uppercase text-muted-foreground">Segmentation</h4>
                         <p className="text-sm">{strategyData.segmentation || 'N/A'}</p>
                      </div>
                      <div className="p-4 border rounded-lg">
                         <h4 className="font-bold mb-2 text-sm uppercase text-muted-foreground">Targeting</h4>
                         <p className="text-sm">{strategyData.targeting || 'N/A'}</p>
                      </div>
                      <div className="p-4 border rounded-lg">
                         <h4 className="font-bold mb-2 text-sm uppercase text-muted-foreground">Positioning</h4>
                         <p className="text-sm">{strategyData.positioning || 'N/A'}</p>
                      </div>
                   </div>
                   
                   <div>
                       <h3 className="font-semibold text-lg mb-4">Buyer Personas</h3>
                       <div className="grid md:grid-cols-2 gap-4">
                           {strategyData.personas?.map((persona: any, i: number) => (
                               <div key={i} className="border p-4 rounded-lg bg-card">
                                   <div className="flex items-center justify-between mb-2">
                                       <h4 className="font-bold">{persona.name}</h4>
                                       <Badge variant="outline">{persona.platform}</Badge>
                                   </div>
                                   <p className="text-sm text-muted-foreground">{persona.description}</p>
                               </div>
                           )) || <div className="text-sm text-muted-foreground">No personas defined.</div>}
                       </div>
                   </div>
                </div>
            </TabsContent>

            <TabsContent value="tactics" className="mt-0 space-y-6">
                <div>
                    <h3 className="font-semibold text-lg mb-4">Marketing Mix</h3>
                     <div className="grid gap-4 md:grid-cols-2">
                        {tacticsData.marketing_mix && Object.entries(tacticsData.marketing_mix).map(([key, value]) => {
                           if (!value) return null;
                           return (
                              <div key={key} className="p-4 border rounded-lg">
                                 <h4 className="font-bold mb-1 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</h4>
                                 <p className="text-sm text-foreground/80">{String(value)}</p>
                              </div>
                           );
                        })}
                     </div>
                     {!tacticsData.marketing_mix && <div className="text-sm text-muted-foreground">No marketing mix data.</div>}
                </div>
            </TabsContent>

            <TabsContent value="action" className="mt-0 space-y-6">
                 <div className="grid gap-4">
                     <div className="p-4 border rounded-lg">
                        <h4 className="font-bold mb-2">Roles & Responsibilities</h4>
                        <p className="text-sm whitespace-pre-line">{actionData.action_plan?.responsibilities || 'N/A'}</p>
                     </div>
                     <div className="p-4 border rounded-lg">
                        <h4 className="font-bold mb-2">Schedule</h4>
                        <p className="text-sm whitespace-pre-line">{actionData.action_plan?.schedule || 'N/A'}</p>
                     </div>
                     <div className="p-4 border rounded-lg">
                        <h4 className="font-bold mb-2">Budget</h4>
                        <p className="text-sm font-mono">{actionData.action_plan?.budget || 'N/A'}</p>
                     </div>
                 </div>
            </TabsContent>
            
            <TabsContent value="control" className="mt-0 space-y-6">
                 <div className="grid md:grid-cols-3 gap-4">
                     <div className="p-4 border rounded-lg">
                        <h4 className="font-bold mb-2">Tools</h4>
                        <p className="text-sm">{controlData.control?.tools || 'N/A'}</p>
                     </div>
                     <div className="p-4 border rounded-lg">
                        <h4 className="font-bold mb-2">Reporting</h4>
                        <p className="text-sm">{controlData.control?.reporting || 'N/A'}</p>
                     </div>
                     <div className="p-4 border rounded-lg">
                        <h4 className="font-bold mb-2">Contingency Plans</h4>
                        <p className="text-sm">{controlData.control?.contingency || 'N/A'}</p>
                     </div>
                 </div>
            </TabsContent>

          </ScrollArea>
        </Tabs>

        <div className="p-4 border-t bg-muted/10 shrink-0 flex justify-end">
           <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
