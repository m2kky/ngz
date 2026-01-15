import { useState } from 'react';
import { Star, Trash2, Copy, Twitter, Linkedin, Filter, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Navbar } from '@/components/Navbar';
import { useFavorites } from '@/hooks/useFavorites';
import { AngleType, ANGLE_CONFIG } from '@/types/angles';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export const FavoritesPage = () => {
  const { favorites, loading, removeFavorite } = useFavorites();
  const { toast } = useToast();
  const [filter, setFilter] = useState<AngleType | 'all'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredFavorites = filter === 'all'
    ? favorites
    : favorites.filter((f) => f.angle_type === filter);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    toast({
      title: 'Copied!',
      description: 'Angle copied to clipboard',
    });
  };

  const handleShareTwitter = (text: string) => {
    const tweetText = `${text}\n\n#MarketingTips #Copywriting`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}`, '_blank');
  };

  const handleShareLinkedIn = (text: string) => {
    window.open(`https://www.linkedin.com/sharing/share-offsite/?summary=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-20 pb-16 px-4 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-foreground mb-1">Favorites</h1>
            <p className="text-sm text-muted-foreground">Your starred angles</p>
          </div>
        </div>

        {/* Filter */}
        <div className="flex flex-wrap gap-1.5 mb-6">
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('all')}
            className="gap-1.5 h-8 text-xs"
          >
            <Filter className="h-3.5 w-3.5" />
            All
          </Button>
          {(Object.keys(ANGLE_CONFIG) as AngleType[]).map((type) => (
            <Button
              key={type}
              variant={filter === type ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter(type)}
              className="gap-1 h-8 text-xs"
            >
              <span>{ANGLE_CONFIG[type].emoji}</span>
              <span className="hidden sm:inline capitalize">{type}</span>
            </Button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading...</div>
        ) : filteredFavorites.length === 0 ? (
          <div className="text-center py-12 border border-border rounded-lg bg-card">
            <Star className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">
              {filter === 'all' ? 'No favorites yet' : `No ${filter} angles saved`}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Star angles from your generations to save them here
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredFavorites.map((fav) => {
              const config = ANGLE_CONFIG[fav.angle_type];
              return (
                <div
                  key={fav.id}
                  className={cn(
                    'border border-border rounded-lg p-5 transition-all hover:shadow-sm hover:border-foreground/20',
                    `bg-gradient-to-br ${config.color}`
                  )}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xl">{config.emoji}</span>
                        <h3 className="font-semibold text-foreground text-sm">{config.title}</h3>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {fav.product_name} → {fav.target_audience}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFavorite(fav.id)}
                      className="h-8 w-8 text-yellow-500 hover:text-muted-foreground"
                    >
                      <Star className="h-4 w-4 fill-current" />
                    </Button>
                  </div>

                  {/* Content */}
                  <p className="text-foreground text-sm leading-relaxed mb-4">{fav.angle_text}</p>

                  {/* Actions */}
                  <div className="flex items-center gap-1 pt-3 border-t border-border">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopy(fav.id, fav.angle_text)}
                      className="flex-1 gap-1.5 h-8 text-xs text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    >
                      {copiedId === fav.id ? (
                        <Check className="h-3.5 w-3.5 text-green-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedId === fav.id ? 'Copied!' : 'Copy'}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleShareTwitter(fav.angle_text)}
                      className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    >
                      <Twitter className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleShareLinkedIn(fav.angle_text)}
                      className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    >
                      <Linkedin className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFavorite(fav.id)}
                      className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-muted/50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default FavoritesPage;