'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { ProofForm } from '@/components/ProofForm';
import { ResultCard } from '@/components/ResultCard';
import { getMission } from '@/lib/missions';
import { markCompleted } from '@/lib/storage';
import type { ValidationResult } from '@/types';

interface MissionPageProps {
  params: Promise<{ id: string }>;
}

export default function MissionPage({ params }: MissionPageProps) {
  const { id } = use(params);
  const router = useRouter();
  const mission = getMission(id);
  const [result, setResult] = useState<ValidationResult | null>(null);

  if (!mission) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-10">
        <p className="text-muted-foreground">Mission not found.</p>
        <Link href="/" className="mt-4 inline-flex items-center gap-1 text-sm hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to Academy
        </Link>
      </main>
    );
  }

  function handleResult(r: ValidationResult) {
    if (r.passed) markCompleted(mission!.id, r.xp);
    setResult(r);
  }

  function handleContinue() {
    if (result?.passed) {
      router.push('/');
    } else {
      setResult(null);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/" className="mb-6 inline-flex items-center gap-1 text-sm hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to Academy
      </Link>

      <div className="mb-6">
        <p className="text-5xl">{mission.emoji}</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">{mission.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{mission.feature}</p>
        <p className="mt-4 text-muted-foreground">{mission.description}</p>
      </div>

      <section className="mb-8">
        <h2 className="mb-3 text-lg font-semibold">Instructions</h2>
        <ol className="flex flex-col gap-2">
          {mission.instructions.map((step, i) => (
            <li key={i} className="flex gap-3 text-sm">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {i + 1}
              </span>
              <span className="pt-0.5 text-muted-foreground">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      {result ? (
        <ResultCard result={result} onContinue={handleContinue} />
      ) : (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Submit your proof</h2>
          <ProofForm missionId={mission.id} onResult={handleResult} />
        </section>
      )}
    </main>
  );
}
