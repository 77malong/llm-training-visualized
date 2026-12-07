import fs from 'node:fs';
let s=fs.readFileSync('scripts/render-cost-upgrade.mjs','utf8');
s=s.replace('cost-upgrade-timeline','two-value-cost-timeline');
s=s.replace("['tree-v3','tree-v4','Tree','E02-Tree-v4'],['ring-v4','ring-v5','Ring','E02-Ring-v5'],['double-tree-v2','double-tree-v3','DoubleTree','E02-DoubleTree-v3']","['tree-v5','tree-v5','Tree','E02-Tree-v5'],['ring-v6','ring-v6','Ring','E02-Ring-v6'],['double-tree-v2','double-tree-v4','DoubleTree','E02-DoubleTree-v4']");
s=s.replace("['counter-moving',t.events[0].arrive]","['intro',30],['counter-moving',Math.floor((t.events[0].start+t.events[0].arrive)/2)],['first-sum',t.events[0].end]");
// Slightly more parallel frames than the older renderer; no additional services.
s=s.replace('concurrency:4','concurrency:6');
fs.writeFileSync('scripts/render-two-values.mjs',s);
