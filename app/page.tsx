'use client';

import { useEffect, useState } from 'react';
import { Share2 } from 'lucide-react';
import { MissionCard } from '@/components/MissionCard';
import { OnboardingDialog } from '@/components/OnboardingDialog';
import { XPBadge } from '@/components/XPBadge';
import { Button } from '@/components/ui/button';
import { MISSIONS } from '@/lib/missions';
import { getProgress } from '@/lib/storage';
import type { UserProgress } from '@/types';

const TOTAL_XP = MISSIONS.reduce((sum, m) => sum + m.xp, 0);

export default function HomePage() {
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setProgress(getProgress());
  }, []);

  function handleOnboardingComplete(name: string) {
    setProgress((prev) => ({ ...(prev ?? { completedMissions: [], totalXp: 0 }), name }));
  }

  function getMissionStatus(
    missionId: string,
    order: number,
  ): 'locked' | 'available' | 'completed' {
    if (!progress) return 'locked';
    if (progress.completedMissions.includes(missionId)) return 'completed';
    if (order === 1) return 'available';
    const prev = MISSIONS.find((m) => m.order === order - 1);
    if (prev && progress.completedMissions.includes(prev.id)) return 'available';
    return 'locked';
  }

  async function handleShare() {
    const text =
      'I just graduated from the AI with YUKO Academy! 🎓 I completed all 5 Claude.ai missions and earned 600 XP. Try it yourself at yuko-academy.vercel.app';
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard not available
    }
  }

  const showOnboarding = progress !== null && !progress.name;
  const graduated = progress !== null && progress.totalXp >= TOTAL_XP;

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <OnboardingDialog open={showOnboarding} onComplete={handleOnboardingComplete} />

      <header className="mb-10 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI with YUKO Academy</h1>
          {progress?.name && (
            <p className="mt-1 text-muted-foreground">
              Welcome back,{' '}
              <span className="font-medium text-foreground">{progress.name}</span>!
            </p>
          )}
        </div>
        {progress && <XPBadge xp={progress.totalXp} />}
      </header>

      {graduated && (
        <div className="mb-10 rounded-xl border border-yellow-400 bg-yellow-50/40 p-6 text-center dark:bg-yellow-950/20">
          <p className="text-4xl">🎓</p>
          <h2 className="mt-2 text-2xl font-bold">You graduated!</h2>
          <p className="mt-1 text-muted-foreground">
            You completed all 5 missions and earned {TOTAL_XP} XP.
          </p>
          <Button onClick={handleShare} className="mt-4 gap-2">
            <Share2 className="h-4 w-4" />
            {copied ? 'Copied!' : 'Share your achievement'}
          </Button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MISSIONS.map((mission) => (
          <MissionCard
            key={mission.id}
            mission={mission}
            status={getMissionStatus(mission.id, mission.order)}
          />
        ))}
      </div>
    </main>
  );
}
