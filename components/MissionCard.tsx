import Link from 'next/link';
import { CheckCircle, Lock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { XPBadge } from '@/components/XPBadge';
import type { Mission } from '@/types';

interface MissionCardProps {
  mission: Mission;
  status: 'locked' | 'available' | 'completed';
}

export function MissionCard({ mission, status }: MissionCardProps) {
  const isLocked = status === 'locked';
  const isCompleted = status === 'completed';

  const cardContent = (
    <Card
      className={[
        'h-full transition-all duration-200',
        isLocked ? 'cursor-not-allowed opacity-50' : 'hover:shadow-md',
        isCompleted ? 'border-green-500/50 bg-green-50/30 dark:bg-green-950/20' : '',
      ].join(' ')}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <span className="text-3xl">{mission.emoji}</span>
          {isCompleted && <CheckCircle className="mt-1 h-5 w-5 shrink-0 text-green-500" />}
          {isLocked && <Lock className="mt-1 h-5 w-5 shrink-0 text-muted-foreground" />}
        </div>
        <CardTitle className="mt-2 text-base leading-snug">{mission.title}</CardTitle>
        <p className="text-xs text-muted-foreground">{mission.feature}</p>
      </CardHeader>
      <CardContent className="flex items-end justify-between pt-0">
        <p className="line-clamp-2 text-sm text-muted-foreground">{mission.description}</p>
        <div className="ml-3 shrink-0">
          <XPBadge xp={mission.xp} />
        </div>
      </CardContent>
    </Card>
  );

  if (isLocked) return cardContent;

  return <Link href={`/mission/${mission.id}`}>{cardContent}</Link>;
}
