import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp, doc, setDoc } from 'firebase/firestore';
import { faker } from '@faker-js/faker';
import * as dotenv from 'dotenv';

dotenv.config();

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app, "ai-studio-2ba7f048-2226-4cee-81ce-a0b3531b0b3f");

const agencies = [
  "PCSWC — Cyber Support for Women & Children",
  "Dhaka Metropolitan Police — Cyber Crime Division",
  "CID — Cyber Police Centre",
  "BTRC CIRT",
  "Counter Terrorism and Transnational Crime Unit (CTTC)"
];

const crimeTypes = [
  'Financial Fraud', 
  'Harassment & Threats', 
  'Identity Theft', 
  'Hacking & Unauthorized Access', 
  'CSAM', 
  'SIM Swap', 
  'Mobile Banking Fraud'
];

async function seedInvestigators() {
  console.log('Seeding 15 investigators...');
  for (let i = 0; i < 15; i++) {
    const agency = agencies[i % agencies.length];
    const investigator = {
      displayName: faker.person.fullName(),
      email: faker.internet.email(),
      role: 'investigator',
      agency: agency,
      badgeNumber: `INV-${faker.string.numeric(4)}`,
      badgeId: `INV-${faker.string.numeric(4)}`,
      accessLevel: faker.number.int({ min: 1, max: 5 }),
      status: 'Active',
      activeCases: faker.number.int({ min: 0, max: 15 }),
      closedCases: faker.number.int({ min: 5, max: 50 }),
      specializations: faker.helpers.arrayElements(['Financial Fraud', 'Identity Theft', 'Cyber Harassment', 'Child Safety', 'Dark Web', 'Digital Forensics'], 2),
      lastActive: serverTimestamp(),
      createdAt: serverTimestamp(),
    };
    await addDoc(collection(db, 'users'), investigator);
  }
  console.log('Investigators seeded.');
}

async function seedCases() {
  console.log('Seeding 100 cases...');
  for (let i = 0; i < 100; i++) {
    const crimeType = faker.helpers.arrayElement(crimeTypes);
    const confidenceScore = faker.number.int({ min: 30, max: 100 });
    
    let decisionType = "AUTO_ROUTED";
    let status = "Routed";
    if (confidenceScore <= 60) {
      decisionType = "MANUAL_REVIEW";
      status = "Pending Manual Review";
    } else if (confidenceScore <= 80) {
      decisionType = "SEMI_AUTO";
      status = "Pending Admin Verification";
    }

    const caseData = {
      caseId: `CF-${new Date().getFullYear()}-${faker.string.alphanumeric(6).toUpperCase()}`,
      citizenUid: `dummy_uid_${faker.string.numeric(5)}`,
      citizenName: faker.person.fullName(),
      citizenPhone: faker.phone.number(),
      crimeType: crimeType,
      description: faker.lorem.paragraphs(2),
      severity: faker.helpers.arrayElement(['Low', 'Medium', 'High', 'Critical']),
      status: status,
      assignedAgency: decisionType === 'AUTO_ROUTED' ? agencies[i % agencies.length] : 'Unassigned',
      routingDecision: {
        confidenceScore,
        decisionType,
        ruleTriggered: 'Seed Rule',
        routedAt: serverTimestamp()
      },
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await addDoc(collection(db, 'cases'), caseData);
  }
  console.log('Cases seeded.');
}

async function main() {
  try {
    await seedInvestigators();
    await seedCases();
    console.log('Seeding complete!');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
}

main();
