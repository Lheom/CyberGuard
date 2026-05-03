import fs from 'fs';
let file = fs.readFileSync('src/pages/InvestigatorDashboard.tsx', 'utf8');
file = file.replace(/<CaseWorkbenchView\s+cases=\{cases\}\s+selectedId=\{selectedCaseId\}/, '<CaseWorkbenchView cases={cases} setCases={setCases} selectedId={selectedCaseId}');
fs.writeFileSync('src/pages/InvestigatorDashboard.tsx', file);
