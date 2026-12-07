import fs from 'node:fs';
import assert from 'node:assert/strict';

// Logical payload accounting only: no training, timing or NCCL packet measurement.
const rows = [];
for (const [version, inputLength, blockWidth, stages] of [
  ['tree-v3', 1, 8, 6], ['ring-v4', 8, 1, 14], ['double-tree-v2', 2, 4, 6],
]) {
  const t = JSON.parse(fs.readFileSync(`content/E02/${version}-timeline.json`));
  const sent = Array(8).fill(0);
  let messages = 0, additions = 0;
  for (const e of t.events) for (const from of e.sources) {
    messages++;
    sent[from] += blockWidth;
    if (e.phase === 'reduce') additions += blockWidth;
  }
  assert.equal(additions, 56);
  assert.equal(sent.reduce((a, b) => a + b, 0), 112);
  rows.push({version, originalInputLength: inputLength,
    originalScalarAdditions: additions / blockWidth,
    originalSentElements: messages,
    normalizedInputLength: 8, additions, logicalSends: messages,
    sentElements: sent.reduce((a,b)=>a+b,0), sentElementsPerRank: sent,
    idealLayeredStages: stages});
}
const result = {model: '8 ranks, SUM, 8 elements per rank; logical sends, not packets; tree branches and both trees may overlap', trainingExecuted: false, rows};
fs.writeFileSync('content/E02/algorithm-cost-counts.json', JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
