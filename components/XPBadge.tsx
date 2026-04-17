import { Badge } from '@/components/ui/badge';
import { Star } from 'lucide-react';

interface XPBadgeProps {
  xp: number;
}

export function XPBadge({ xp }: XPBadgeProps) {
  return (
    <Badge className="flex items-center gap-1 px-2 py-1 text-sm font-semibold">
      <Star className="h-3.5 w-3.5 fill-current" />
      {xp} XP
    </Badge>
  );
}
