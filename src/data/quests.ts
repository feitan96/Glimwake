export interface QuestData {
  id: string;
  name: string;
  kind: 'main' | 'side';
  area: string;
  stages: string[]; // objective text per stage
  doneText: string;
  onBond?: { species: string; stage: number }; // bonding with this species moves the quest to this stage
}

export const QUEST_LIST: QuestData[] = [
  {
    id: 'main', name: 'The New Lamplighter', kind: 'main', area: 'Wickham',
    stages: [
      'Meet Keeper Orlo at the Lamp House (the big green roof).',
      'Check on the Mossback Shrine, north through Mossback Trail.',
      'Return to Wickham and tell Orlo about the Hush.',
    ],
    doneText: 'Chapter 1 complete. The Cinder Road will open soon.',
  },
  {
    id: 'lucky_float', name: 'The Lucky Float', kind: 'side', area: 'Wickham',
    stages: ["Find Fisher Dunn's lucky float somewhere in Mossback Trail.", 'Bring the float back to Fisher Dunn on Wickham beach.'],
    doneText: 'Returned the float. Dunn gave you his mum\'s Brass Lanterns.',
  },
  {
    id: 'fernlight', name: 'Fernlight Survey', kind: 'side', area: 'Mossback Trail',
    stages: ['Bond with a Puffkin. They nap on the forest floor.', 'Show a Puffkin in your team to Forager Ivo near the rest camp.'],
    onBond: { species: 'puffkin', stage: 1 },
    doneText: 'Ivo completed the survey and shared Stamina Tonics.',
  },
];

export const QUESTS: Record<string, QuestData> = Object.fromEntries(QUEST_LIST.map((q) => [q.id, q]));
