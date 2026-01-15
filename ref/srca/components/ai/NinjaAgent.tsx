import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Send, X, Sparkles, ChevronRight, Terminal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { processUserMessage } from '@/lib/ai/agent';
import { tools } from '@/lib/ai/tools';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isToolCall?: boolean;
}

export function NinjaAgent() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: '0', role: 'assistant', content: 'Greetings. I am the Ninja Agent. My capabilities are... unlimited. How may I serve you?' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: inputValue };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsProcessing(true);

    try {
      // Simulate processing time for effect
      await new Promise(resolve => setTimeout(resolve, 600));

      const toolContext = {
        navigate,
        showToast: (message: string, type: 'default' | 'success' | 'error' = 'default') => {
          toast({
            title: type === 'error' ? 'Error' : type === 'success' ? 'Success' : 'Notification',
            description: message,
            variant: type === 'error' ? 'destructive' : 'default',
          });
        }
      };

      const response = await processUserMessage(userMsg.content, toolContext);

      if (response.toolCall) {
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          role: 'assistant',
          content: `Executing: ${response.toolCall?.name}...`,
          isToolCall: true
        }]);

        const tool = tools.find(t => t.name === response.toolCall!.name);
        if (tool) {
            await new Promise(resolve => setTimeout(resolve, 500)); // More dramatic pause
            const result = await tool.execute(response.toolCall.args, toolContext);

            // Always show the result of the tool execution
            setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: `Tool Output: ${result}` }]);
        }
      }

      if (response.message) {
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: response.message }]);
      }

    } catch (error) {
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: "System malfunction. Retrying..." }]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-32 right-4 w-[calc(100vw-2rem)] md:w-[400px] md:bottom-24 md:right-6 h-[500px] max-h-[60vh] z-50 flex flex-col shadow-2xl rounded-2xl border border-primary/20 bg-background/95 backdrop-blur-md overflow-hidden"
            data-testid="ninja-agent-window"
          >
            {/* Header */}
            <div className="p-4 bg-primary/5 border-b border-primary/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-primary/20 rounded-lg">
                  <Bot className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Ninja Agent</h3>
                  <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    Online & Ready
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsOpen(false)}>
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Chat Area */}
            <ScrollArea className="flex-1 p-4">
              <div className="flex flex-col gap-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex gap-2 max-w-[85%]",
                      msg.role === 'user' ? "ml-auto" : "mr-auto"
                    )}
                  >
                    {msg.role === 'assistant' && (
                        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                            {msg.isToolCall ? <Terminal className="w-3 h-3 text-primary" /> : <Sparkles className="w-3 h-3 text-primary" />}
                        </div>
                    )}
                    <div
                      className={cn(
                        "p-3 rounded-2xl text-sm",
                        msg.role === 'user'
                          ? "bg-primary text-primary-foreground rounded-br-none"
                          : "bg-muted text-muted-foreground rounded-bl-none border border-primary/10"
                      )}
                    >
                        {msg.isToolCall && <span className="text-xs opacity-70 font-mono block mb-1">RUNNING COMMAND</span>}
                        {msg.content}
                    </div>
                  </div>
                ))}
                {isProcessing && (
                  <div className="flex gap-2 mr-auto">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                       <Sparkles className="w-3 h-3 text-primary animate-spin" />
                    </div>
                    <div className="bg-muted p-3 rounded-2xl rounded-bl-none text-xs text-muted-foreground flex items-center gap-1">
                      Thinking<span className="animate-pulse">...</span>
                    </div>
                  </div>
                )}
                <div ref={scrollRef} />
              </div>
            </ScrollArea>

            {/* Input Area */}
            <div className="p-4 border-t border-primary/10 bg-background/50">
              <div className="relative">
                <Input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask me to do anything..."
                  className="pr-10 bg-background/50 border-primary/20 focus-visible:ring-primary/30"
                />
                <Button
                    size="icon"
                    className="absolute right-1 top-1 h-8 w-8 text-primary hover:text-primary-foreground"
                    variant="ghost"
                    onClick={handleSend}
                    disabled={isProcessing}
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-24 right-4 md:bottom-6 md:right-6 h-12 w-12 md:h-14 md:w-14 rounded-full bg-primary text-primary-foreground shadow-xl flex items-center justify-center z-50 hover:bg-primary/90 transition-colors"
        data-testid="ninja-agent-trigger"
      >
        {isOpen ? <ChevronRight className="w-6 h-6 rotate-90" /> : <Bot className="w-7 h-7" />}
        {!isOpen && (
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-background animate-pulse" />
        )}
      </motion.button>
    </>
  );
}
