import { getAnthropicClient } from '@/lib/anthropic';
import { getMission } from '@/lib/missions';
import { buildValidationPrompt } from '@/lib/prompts';
import type { ValidationResult } from '@/types';

interface RequestPayload {
  missionId: string;
  proof: string;
}

function isValidPayload(body: unknown): body is RequestPayload {
  return (
    typeof body === 'object' &&
    body !== null &&
    typeof (body as Record<string, unknown>)['missionId'] === 'string' &&
    typeof (body as Record<string, unknown>)['proof'] === 'string'
  );
}

function isValidationResult(val: unknown): val is ValidationResult {
  return (
    typeof val === 'object' &&
    val !== null &&
    typeof (val as Record<string, unknown>)['passed'] === 'boolean' &&
    typeof (val as Record<string, unknown>)['feedback'] === 'string' &&
    typeof (val as Record<string, unknown>)['xp'] === 'number'
  );
}

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  if (!isValidPayload(body)) {
    return Response.json(
      { error: 'Request must include missionId (string) and proof (string).' },
      { status: 400 },
    );
  }

  const { missionId, proof } = body;

  const mission = getMission(missionId);
  if (!mission) {
    return Response.json({ error: `Mission "${missionId}" not found.` }, { status: 400 });
  }

  if (proof.trim().length < 20) {
    const result: ValidationResult = {
      passed: false,
      feedback: 'Your proof is too short to grade. Paste the full excerpt.',
      xp: 0,
    };
    return Response.json(result);
  }

  const { system, user } = buildValidationPrompt(mission, proof);

  const response = await getAnthropicClient().messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 400,
    temperature: 0,
    system,
    messages: [{ role: 'user', content: user }],
  });

  const firstBlock = response.content[0];
  if (!firstBlock || firstBlock.type !== 'text') {
    return Response.json({ error: 'Unexpected response from grader.' }, { status: 500 });
  }

  // Strip markdown code fences if the model wrapped the JSON
  const rawText = firstBlock.text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    console.error('Grader returned non-JSON:', firstBlock.text);
    return Response.json({ error: 'Grader returned an unreadable response.' }, { status: 500 });
  }

  if (!isValidationResult(parsed)) {
    console.error('Grader response missing required fields:', parsed);
    return Response.json({ error: 'Grader response was malformed.' }, { status: 500 });
  }

  return Response.json(parsed);
}
