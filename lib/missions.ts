import type { Mission } from '@/types';

export const MISSIONS: Mission[] = [
  {
    id: 'auto-memory',
    order: 1,
    title: 'Auto-Memory',
    feature: "Claude's cross-chat memory",
    emoji: '🧠',
    description:
      "Test Claude's ability to remember personal details across separate conversations.",
    instructions: [
      'Open a fresh Claude.ai chat and tell Claude one personal detail (a hobby, pet name, favourite food, etc.).',
      'Start a completely new chat.',
      'Ask Claude to tell you something it remembers about you.',
      'Paste both conversations as your proof.',
    ],
    rubric: [
      'Two distinct Claude.ai conversations are pasted.',
      'A personal detail was shared in the first conversation.',
      'In the second conversation, Claude recalled that detail.',
    ],
    xp: 100,
  },
  {
    id: 'design',
    order: 2,
    title: 'claude.ai/design',
    feature: 'Visual generation on claude.ai/design',
    emoji: '🎨',
    description: 'Generate an original visual using the claude.ai/design tool.',
    instructions: [
      'Go to claude.ai/design.',
      'Generate any visual — a poster, diagram, illustration, or anything you like.',
      'Paste the share link, OR write 2 sentences describing what you generated and how you prompted it.',
    ],
    rubric: [
      'User clearly used claude.ai/design (not regular chat artifacts).',
      'A specific visual output is described or linked.',
    ],
    xp: 100,
  },
  {
    id: 'btw-command',
    order: 3,
    title: '/btw Command',
    feature: 'The /btw shortcut for tangential questions',
    emoji: '💬',
    description: 'Use the /btw shortcut to ask an off-topic question mid-conversation.',
    instructions: [
      'Start a focused conversation with Claude about any topic.',
      'Mid-way through, use /btw to ask a completely unrelated quick question.',
      'Return to the main topic afterwards.',
      'Paste the relevant excerpt of the conversation.',
    ],
    rubric: [
      '/btw appears in the pasted transcript.',
      'The /btw question is clearly off-topic from the main thread.',
      'The main conversation resumes afterwards.',
    ],
    xp: 100,
  },
  {
    id: 'routines',
    order: 4,
    title: 'Routines',
    feature: 'Claude Routines (scheduled / automated tasks)',
    emoji: '⏰',
    description: 'Create a Claude Routine that automates something genuinely useful for you.',
    instructions: [
      'Open Claude.ai and navigate to Routines.',
      'Create one Routine that does something genuinely useful (morning briefing, weekly summary, reminder, etc.).',
      'Describe the Routine in 2–4 sentences: what it does, when it runs, and what output it produces.',
    ],
    rubric: [
      'A specific schedule or trigger is mentioned.',
      'A clear automated output is described.',
      'The routine solves a real user need, not a throwaway example.',
    ],
    xp: 150,
  },
  {
    id: 'artifacts',
    order: 5,
    title: 'Artifacts',
    feature: 'Interactive artifacts',
    emoji: '🛠️',
    description: 'Ask Claude to build you a small interactive tool as an artifact.',
    instructions: [
      'Ask Claude to build a small interactive tool as an artifact (calculator, quiz, timer, anything you will actually use).',
      'Interact with the artifact — don\'t just generate it.',
      'Describe what you built and paste one prompt you used.',
    ],
    rubric: [
      'The output was an interactive artifact (not just text).',
      'The user describes interacting with it, not just generating it.',
      'The prompt is included.',
    ],
    xp: 150,
  },
];

export function getMission(id: string): Mission | undefined {
  return MISSIONS.find((m) => m.id === id);
}
