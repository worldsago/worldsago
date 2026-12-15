// Writes public/models/sizes.json: how many bytes each model file has, in the folder of every
// level of detail ('' is the folder itself). The simulator reads it to know which models a level
// has and how much there is to load. Run it after packing a model: node tools/sizes.js
const fs = require('fs');
const path = require('path');

const models = path.join(__dirname, '..', 'public', 'models');
const sizes = {};
for (const level of ['', 'low', 'high', 'full']) {
  const folder = path.join(models, level);
  sizes[level] = {};
  if (!fs.existsSync(folder)) continue;
  for (const file of fs.readdirSync(folder).sort()) {
    if (!file.endsWith('.json') || file === 'sizes.json') continue;
    sizes[level][file] = fs.statSync(path.join(folder, file)).size;
  }
}
fs.writeFileSync(path.join(models, 'sizes.json'), `${JSON.stringify(sizes, null, 1)}\n`);
