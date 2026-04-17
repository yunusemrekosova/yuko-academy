'use client';

import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import type { ValidationResult } from '@/types';

interface ProofFormProps {
  missionId: string;
  onResult: (result: ValidationResult) => void;
}

export function ProofForm({ missionId, onResult }: ProofFormProps) {
  const [proof, setProof] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ missionId, proof }),
      });
      const data: unknown = await res.json();
      if (!res.ok) {
        const msg =
          typeof data === 'object' && data !== null && 'error' in data
            ? String((data as Record<string, unknown>)['error'])
            : 'Something went wrong. Please try again.';
        setError(msg);
        return;
      }
      onResult(data as ValidationResult);
    } catch {
      setError('Network error — please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Textarea
        placeholder="Paste your proof here…"
        value={proof}
        onChange={(e) => setProof(e.target.value)}
        rows={10}
        className="resize-y font-mono text-sm"
        disabled={loading}
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={loading || proof.trim().length === 0} className="self-end">
        {loading ? 'Grading…' : 'Submit Proof →'}
      </Button>
    </form>
  );
}
