'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { setProgress, getProgress } from '@/lib/storage';

interface OnboardingDialogProps {
  open: boolean;
  onComplete: (name: string) => void;
}

export function OnboardingDialog({ open, onComplete }: OnboardingDialogProps) {
  const [name, setName] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const current = getProgress();
    setProgress({ ...current, name: trimmed });
    onComplete(trimmed);
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="text-2xl">Welcome to AI with YUKO Academy 🎓</DialogTitle>
          <DialogDescription>
            Complete missions to master Claude.ai&apos;s newest features. Earn XP, unlock levels,
            and level up your AI skills.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="mt-2 flex flex-col gap-4">
          <input
            type="text"
            placeholder="Your first name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            autoFocus
          />
          <Button type="submit" disabled={!name.trim()} className="w-full">
            Start the Academy →
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
