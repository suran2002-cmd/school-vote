const fs = require('fs');

// how many IDs you want:
const totalIDs = 127; // change to number of voters you have

// prefix for IDs:
const prefix = 'STU';

// generate IDs like STU001, STU002...
let ids = '';
for (let i = 1; i <= totalIDs; i++) {
  ids += `${prefix}${String(i).padStart(3, '0')}\n`;
}

fs.writeFileSync('ids.txt', ids);
console.log(`Generated ${totalIDs} IDs in ids.txt`);
