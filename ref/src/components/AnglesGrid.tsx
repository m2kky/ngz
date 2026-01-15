import { AngleCard } from './AngleCard';
import { AngleType, Angles, ANGLE_CONFIG } from '@/types/angles';
import { useFavorites } from '@/hooks/useFavorites';
import { useToast } from '@/hooks/use-toast';

interface AnglesGridProps {
  angles: Angles;
  productName: string;
  targetAudience: string;
  generationId?: string;
  regeneratingAngle: AngleType | null;
  onRegenerate: (angleType: AngleType) => void;
}

export const AnglesGrid = ({
  angles,
  productName,
  targetAudience,
  generationId,
  regeneratingAngle,
  onRegenerate,
}: AnglesGridProps) => {
  const { toast } = useToast();
  const { addFavorite, removeFavorite, isFavorited, favorites } = useFavorites();

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: '📋 Copied!',
      description: 'Angle copied to clipboard',
    });
  };

  const handleToggleFavorite = (type: AngleType, text: string) => {
    const fav = favorites.find(f => f.angle_type === type && f.angle_text === text);
    if (fav) {
      removeFavorite(fav.id);
    } else {
      addFavorite(type, text, productName, targetAudience, generationId);
    }
  };

  const handleShareTwitter = (text: string) => {
    const tweetText = `${text}\n\n#MarketingTips #Copywriting`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}`;
    window.open(url, '_blank');
  };

  const handleShareLinkedIn = (text: string) => {
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}&summary=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const angleTypes = Object.keys(ANGLE_CONFIG) as AngleType[];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {angleTypes.map((type) => (
        <AngleCard
          key={type}
          type={type}
          text={angles[type]}
          productName={productName}
          targetAudience={targetAudience}
          isFavorited={isFavorited(type, angles[type])}
          isRegenerating={regeneratingAngle === type}
          onCopy={() => handleCopy(angles[type])}
          onRegenerate={() => onRegenerate(type)}
          onToggleFavorite={() => handleToggleFavorite(type, angles[type])}
          onShareTwitter={() => handleShareTwitter(angles[type])}
          onShareLinkedIn={() => handleShareLinkedIn(angles[type])}
        />
      ))}
    </div>
  );
};
