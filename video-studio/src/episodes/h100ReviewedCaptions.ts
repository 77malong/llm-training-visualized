export type H100Caption = {
  text: string;
  startMs: number;
  endMs: number;
  timestampMs: number | null;
  confidence: number | null;
};

// Merge only the standalone transitions identified in the CUDA connectivity review.
const transitions = {
  intro: '比如，',
  cluster: '这次，',
};

export function reviewH100Captions(sceneId: string, captions: readonly H100Caption[]): H100Caption[] {
  const transition = sceneId === 'intro' ? transitions.intro : sceneId === 'cluster' ? transitions.cluster : undefined;
  if (!transition) return [...captions];

  const index = captions.findIndex(caption => caption.text === transition);
  if (index < 0 || index === captions.length - 1 || captions.slice(index + 1).some(caption => caption.text === transition)) {
    throw new Error(`Expected one H100 caption transition with a following cue in ${sceneId}: ${transition}`);
  }
  const next = captions[index + 1];

  return [
    ...captions.slice(0, index),
    {...captions[index], endMs: next.endMs, text: captions[index].text + next.text},
    ...captions.slice(index + 2),
  ];
}
