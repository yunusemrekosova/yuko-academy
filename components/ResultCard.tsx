'use client';

import { useEffect } from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { ValidationResult } from '@/types';

interface ResultCardProps {
  result: ValidationResult;
  onContinue: () => void;
}

export function ResultCard({ result, onContinue }: ResultCardProps) {
  useEffect(() => {
    if (!result.passed) return;
    import('canvas-confetti').then(({ default: confetti }) => {
      void confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });
    });
  }, [result.passed]);

  return (
    <Card
      className={
        result.passed
          ? 'border-green-500 bg-green-50/40 dark:bg-green-950/20'
          : 'border-amber-500 bg-amber-50/40 dark:bg-amber-950/20'
      }
    >
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          {result.passed ? (
            <CheckCircle className="h-6 w-6 text-green-500" />
          ) : (
            <XCircle className="h-6 w-6 text-amber-500" />
          )}
          {result.passed ? 'Mission passed! 🎉' : 'Not quite — try again'}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">{result.feedback}</p>
        {result.passed && (
          <p className="text-sm font-semibold text-green-600 dark:text-green-400">
            +{result.xp} XP earned
          </p>
        )}
        <Button
          onClick={onContinue}
          variant={result.passed ? 'default' : 'outline'}
          className="self-start"
        >
          {result.passed ? 'Continue →' : 'Try again'}
        </Button>
      </CardContent>
    </Card>
  );
}
