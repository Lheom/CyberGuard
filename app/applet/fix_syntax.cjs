const fs = require('fs');
const path = 'src/components/CaseRoutingSystem.tsx';
let data = fs.readFileSync(path, 'utf8');
data = data.replace(/\\`/g, '`');
data = data.replace(/\\\$/g, '$');
fs.writeFileSync(path, data);
console.log('Fixed CaseRoutingSystem');
