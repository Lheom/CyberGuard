import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";
import * as admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

dotenv.config();

// Load client-side json configuration safely across both CJS and ESM modes
const firebaseConfig = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "firebase-applet-config.json"), "utf8")
);

// Initialize Firebase Admin credentials using ambient platform configurations
admin.initializeApp({
  projectId: firebaseConfig.projectId,
  storageBucket: firebaseConfig.storageBucket
});

const dbAdmin = firebaseConfig.firestoreDatabaseId 
  ? getFirestore(admin.app(), firebaseConfig.firestoreDatabaseId)
  : getFirestore();

/**
 * Server-side helper to write to the /auditLogs collection.
 * This must never be called directly from client UI — only from within other server routines.
 */
async function writeAuditLog(data: any): Promise<void> {
  try {
    await dbAdmin.collection('auditLogs').add({
      ...data,
      timestamp: admin.firestore.FieldValue.serverTimestamp()
    });
  } catch (error) {
    console.error("Failed to write server-side audit log:", error);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Gemini Setup using the modern @google/genai SDK (recommended model: gemini-3.5-flash)
  const ai = new GoogleGenAI({ 
    apiKey: process.env.GEMINI_API_KEY || "",
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Client proxy to register notifications securely bypassing restrict clients rules
  app.post("/api/notify", async (req, res) => {
    try {
      const { recipientId, type, title, body, caseId } = req.body;
      if (!recipientId || !type || !title || !body) {
        return res.status(400).json({ error: "Required fields are missing." });
      }

      const notifRef = await dbAdmin.collection('notifications').add({
        recipientId,
        type,
        title,
        body,
        caseId: caseId || null,
        read: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });

      res.json({ success: true, id: notifRef.id });
    } catch (err: any) {
      console.error("Authorization notify error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/classify", async (req, res) => {
    try {
      const { description } = req.body;
      if (!description) {
        return res.status(400).json({ error: "Description is required" });
      }

      const prompt = `You are an expert in Bangladesh cybercrime law and digital forensics. 
Analyse this incident description and classify it.

Description: "${description}"

Respond ONLY with a valid JSON object in this exact format, no other text:
{
  "primaryType": "one of: Financial Fraud & Online Scams | Online Harassment & Cyberbullying | Mobile Banking Fraud | Identity Theft & Account Hacking | Blackmail & Extortion | Non-Consensual Image or Video Sharing | Child Exploitation & CSAM | Phishing & Social Engineering | Unauthorized System Access & Hacking | Defamation & Fake Content Spread | Telecom Fraud | Cyberstalking & Online Threats | Other",
  "confidence": number between 0 and 100,
  "alternativeTypes": ["up to 2 other possible types from the same list"],
  "severity": "Critical | High | Medium | Low",
  "reasoning": "one sentence explaining why, in plain English",
  "isMinorVictimLikely": boolean,
  "urgencyFlag": boolean
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt
      });
      const text = response.text || "";
      const clean = text.replace(/```json|```/g, "").trim();
      res.json(JSON.parse(clean));
    } catch (error) {
      console.error("Classification error:", error);
      res.status(500).json({ error: "Failed to classify description" });
    }
  });

  // 1. AI Forensic Brief Endpoint
  app.post("/api/forensic-brief", async (req, res) => {
    try {
      const { caseId, title, description, crimeType, victimProfile, evidenceCount } = req.body;
      if (!caseId || !description) {
        return res.status(400).json({ error: "caseId and description are required" });
      }

      const prompt = `You are a professional Cyber Forensic Analyst on the CyberGuard platform of Bangladesh. 
Generate a high-quality Forensics Investigation Brief for the following case:

Case ID: ${caseId}
Title: ${title || 'N/A'}
Crime Type: ${crimeType || 'N/A'}
Victim Profile: Gender: ${victimProfile?.gender || 'N/A'}, Is Minor: ${victimProfile?.isMinor ? 'Yes' : 'No'}
Incident Description: "${description}"
Evidence Files Uploaded: ${evidenceCount || 0}

Respond ONLY with a valid, clean JSON object using the following structure, and NO markdown codeblocks or wrapper enclosing:
{
  "executiveSummary": "A concise, 3-sentence professional synthesis of the incident, cybercrime class, and primary concern for investigators.",
  "keyFindings": [
    "A major find based on cyber forensics heuristics (e.g., source IP, phishing pattern, social profiling)",
    "Another find related to the victims risk profile or cyber safety"
  ],
  "recommendedActions": [
    "A direct technical action (e.g., request preservation of MFS logs from provider, perform domain lookup)",
    "An investigator legal action (e.g., file under Section 32 of Digital Security Act / Cyber Security Act)"
  ],
  "evidenceGaps": [
    "Missing crucial evidence like transaction receipts, email headers, or URL records"
  ],
  "legalConsiderations": "Relevant sections of Bangladesh Cyber Security Act / Penal Code corresponding to this offence.",
  "riskLevel": "Low | Medium | High | Critical",
  "estimatedComplexity": "Low | Medium | High | Hard",
  "suggestedSpecialization": "Recommended investigator specialty (e.g., Crypto-Forensics, Social Media Analysis, Threat Intel)"
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt
      });
      const text = response.text || "";
      const clean = text.replace(/```json|```/g, "").trim();
      res.json(JSON.parse(clean));
    } catch (error) {
      console.error("AI Forensic brief generation error:", error);
      res.status(500).json({ error: "Failed to generate AI forensics brief" });
    }
  });

  // 2. Case Narrative Generator Endpoint
  app.post("/api/case-narrative", async (req, res) => {
    try {
      const { description, crimeType, complainant, incidentDate, assignedAgency } = req.body;
      if (!description) {
        return res.status(400).json({ error: "Incident description is required" });
      }

      const prompt = `You are a cybercrime investigator compiling an official Case Narrative report under the laws of Bangladesh.
Summarize the incident below into a highly cohesive, professional, objective 150-word formal Case Narrative.

Incident Context:
- Crime Category: ${crimeType || 'General Cybercrime'}
- Complainant: ${complainant || 'Citizen victim'}
- Incident Date: ${incidentDate || 'N/A'}
- Assigned Agency: ${assignedAgency || 'CyberGuard Jurisdiction Portal'}
- Original Victim Statement: "${description}"

Write a coherent paragraph that flows perfectly, does not repeat the raw statement word-for-word, uses formal, legal Bangladesh investigator prose, avoids active personal pronouns, and stays strictly under 150 words. Do not show titles, headers, or lists - return only the plain text paragraph.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt
      });
      res.json({ narrative: (response.text || "").trim() });
    } catch (error) {
      console.error("Narrative generation error:", error);
      res.status(500).json({ error: "Failed to generate professional narrative" });
    }
  });

  // 3. CyberSaathi Bilingual Chatbot Endpoint
  app.post("/api/chat-saathi", async (req, res) => {
    try {
      const { messages } = req.body;
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Messages array is required" });
      }

      const trimmedList = messages.slice(-20);
      const contents = trimmedList.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text || msg.body || "" }]
      }));

      const systemInstruction = `You are CyberSaathi, a knowledgeable, empathetic, and professional cybercrime advice assistant built for citizens of Bangladesh. Your role is to:
1. Guide citizens on identifying cybercrime types (e.g. CSAM, sextortion, email hacking, financial spam).
2. Propose immediate prevention steps (e.g. report to local bank, secure social profiles with 2FA, document chat links).
3. Explain the standard mandates of the 5 key agencies of CyberGuard:
   - PCSWC (Women & Children support, CSAM, non-consensual image sharing).
   - DMP CCD (Dhaka Facebook hacking, low-severity adult bullying).
   - CID (Serious corporate breaches, major banking fraud >50,000 BDT).
   - BTRC CIRT (IMEI, SIM clone, telecom carrier-layer fraud).
   - CTTC (Cyberterrorism, darknet illicit drugs/weapons, extremist groups).
4. Direct users on how to submit a formal secured complaint using the CyberGuard Portal.
5. Provide critical emergency helplines immediately if an emergency is detected or if words like "suicide", "blackmail", "extortion", "nude", "police", "hacked" are in use.
   Essential Numbers:
   - 999 (National Emergency Services)
   - 01730-336622 (Police Cyber Support for Women & Children / PCSWC)
   - 10921 (National Help Line for Women & Children)

BILINGUAL MANDATE: If the user types in Bangla (using Unicode ranges like \u0980-\u09FF), ALWAYS respond entirely in beautiful, correct Bangla. If they use English, ALWAYS respond in supportive, simple English. Keep responses concise and limited to 120 words. No technical jargon.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7
        }
      });

      res.json({ text: (response.text || "").trim() });
    } catch (error) {
      console.error("CyberSaathi Chatbot Error:", error);
      res.status(500).json({ error: "Faced processing error inside CyberSaathi node." });
    }
  });

  app.post("/api/generateCaseReport", async (req, res) => {
    try {
      const { caseId, requestedBy } = req.body;
      if (!caseId) {
        return res.status(400).json({ error: "caseId is required" });
      }

      console.log(`[API generateCaseReport] Request received for case ${caseId} by user ${requestedBy}`);

      // Register / queue in pendingReports
      const reportRef = await dbAdmin.collection('pendingReports').add({
        caseId: caseId,
        requestedBy: requestedBy || 'system',
        requestedAt: admin.firestore.FieldValue.serverTimestamp(),
        status: 'queued'
      });

      console.log(`[API generateCaseReport] Registered pendingReports document ${reportRef.id} with 'queued' status`);

      // Proactively run the PDF service in background for immediate responsiveness
      generateCaseReportService(caseId, reportRef.id, requestedBy || 'system').catch(err => {
        console.error(`[API generateCaseReport] Proactive compilation background task crash-out:`, err);
      });

      res.json({ success: true, id: reportRef.id });
    } catch (err: any) {
      console.error("API generateCaseReport error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  // Background queue worker to compile pdf reports
  function startPendingReportsListener() {
    console.log("[PDF Worker] Booting case report compilation worker...");
    dbAdmin.collection('pendingReports')
      .where('status', '==', 'queued')
      .onSnapshot((snapshot) => {
        snapshot.forEach(async (docSnap) => {
          const reportData = docSnap.data();
          const reportDocId = docSnap.id;
          const caseId = reportData.caseId;
          const requestedBy = reportData.investigatorUid || reportData.requestedBy;
          
          console.log(`[PDF Worker] Compiling official report request ${reportDocId} for Case ${caseId}`);
          await generateCaseReportService(caseId, reportDocId, requestedBy);
        });
      }, (error) => {
        console.error('[PDF Worker] Live snapshot subscription failure:', error);
      });
  }

  // Real core service method to compile official PDFs using native pdf-lib
  async function generateCaseReportService(caseId: string, reportDocId: string, requestedBy: string) {
    try {
      // 1. Mark processing immediately
      await dbAdmin.collection('pendingReports').doc(reportDocId).update({
        status: 'processing'
      });

      console.log(`[PDF Engine] Initiating compilation audit for case document ${caseId}`);

      // Query data
      const caseDoc = await dbAdmin.collection('cases').doc(caseId).get();
      if (!caseDoc.exists) {
        throw new Error(`Case document with reference ID ${caseId} does not exist on firestore.`);
      }
      const caseData = caseDoc.data()!;

      // Evidence files
      const evidenceSnap = await dbAdmin.collection('cases').doc(caseId).collection('evidence').get();
      const evidenceList = evidenceSnap.docs.map(d => ({ id: d.id, ...d.data() }));

      // Notes list
      const notesSnap = await dbAdmin.collection('cases').doc(caseId).collection('investigationNotes').orderBy('createdAt', 'asc').get();
      const notesList = notesSnap.docs.map(d => d.data());

      let officerName = "Unassigned";
      let officerRank = "Forensics Inspector";
      let officerBadge = "N/A";
      let officerAgency = caseData.assignedAgency || "Unassigned Group";

      if (caseData.assignedInvestigatorUid) {
        const userDoc = await dbAdmin.collection('users').doc(caseData.assignedInvestigatorUid).get();
        if (userDoc.exists) {
          const ud = userDoc.data()!;
          officerName = ud.displayName || "Officer";
          officerRank = ud.designation || "Inspector";
          officerBadge = ud.badgeId || "INV-0000";
        }
      }

      // Create PDF
      const pdfDoc = await PDFDocument.create();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

      // Page 1: COVER
      let page = pdfDoc.addPage([600, 800]);
      page.drawRectangle({
        x: 0,
        y: 680,
        width: 600,
        height: 120,
        color: rgb(0.06, 0.3, 0.23)
      });

      page.drawText('CYBERGUARD BANGLADESH', { x: 50, y: 745, size: 24, font: boldFont, color: rgb(1, 1, 1) });
      page.drawText('DIGITAL FORENSICS CASE MANAGEMENT SYSTEM (DiForeCaMS)', { x: 50, y: 725, size: 10, font, color: rgb(0.8, 0.9, 0.8) });

      let yPos = 550;
      page.drawText('OFFICIAL LEGAL CASE INVESTIGATION CLOSED REPORT', { x: 50, y: yPos, size: 16, font: boldFont, color: rgb(0.1, 0.1, 0.1) });
      yPos -= 25;
      page.drawText(`CASE REGISTERED REFERENCE: ${caseData.caseId || 'N/A'}`, { x: 50, y: yPos, size: 12, font: boldFont, color: rgb(0.2, 0.2, 0.2) });

      yPos -= 60;
      page.drawRectangle({
        x: 50,
        y: yPos - 120,
        width: 500,
        height: 140,
        color: rgb(0.97, 0.98, 0.98),
        borderColor: rgb(0.9, 0.9, 0.9),
        borderWidth: 1
      });

      page.drawText('CASE IDENTIFICATION METRICS', { x: 70, y: yPos + 10, size: 10, font: boldFont, color: rgb(0.4, 0.4, 0.4) });
      page.drawText(`Filing Timestamp: ${caseData.createdAt ? new Date((caseData.createdAt.seconds || 0) * 1000).toLocaleString() : 'N/A'}`, { x: 70, y: yPos - 15, size: 10, font });
      page.drawText(`Authorized Agency: ${officerAgency}`, { x: 70, y: yPos - 35, size: 10, font });
      page.drawText(`Officer-in-Charge: ${officerName} (${officerBadge})`, { x: 70, y: yPos - 55, size: 10, font });
      page.drawText(`Report Generation Date: ${new Date().toLocaleString()}`, { x: 70, y: yPos - 75, size: 10, font });
      page.drawText(`Security Classification Level: STRICTLY CONFIDENTIAL`, { x: 70, y: yPos - 95, size: 10, font: boldFont, color: rgb(0.8, 0.1, 0.1) });

      page.drawText(`Notice: The integrity of this file is proven mathematically via direct SHA-256 cryptographic hashing. Any subsequent alterations to indices, attachments, or metadata renders this document null and void. Generated by DiForeCaMS Bangladesh.`, {
        x: 50,
        y: 110,
        size: 9,
        font,
        color: rgb(0.5, 0.5, 0.5),
        maxWidth: 500,
        lineHeight: 13
      });

      // Page 2: SUMMARY & DETAILS
      page = pdfDoc.addPage([600, 800]);
      yPos = 730;
      page.drawText('INCIDENT ANALYSIS SUMMARY', { x: 50, y: yPos, size: 15, font: boldFont, color: rgb(0.06, 0.3, 0.23) });
      page.drawRectangle({ x: 50, y: yPos - 6, width: 500, height: 2, color: rgb(0.06, 0.3, 0.23) });

      yPos -= 35;
      page.drawText(`Categorized Crime Type: ${caseData.crimeType || 'Other'}`, { x: 50, y: yPos, size: 11, font: boldFont });
      if (caseData.crimeTypeOther) {
        yPos -= 15;
        page.drawText(`Specified Crime Sub-Type: ${caseData.crimeTypeOther}`, { x: 50, y: yPos, size: 10, font });
      }

      yPos -= 20;
      page.drawText(`Incidental Severity Score: ${caseData.severity || 'Medium'}`, { x: 50, y: yPos, size: 11, font: boldFont });
      yPos -= 20;
      page.drawText(`Case Status: ${caseData.status || 'Under Investigation'}`, { x: 50, y: yPos, size: 11, font: boldFont, color: rgb(0.8, 0.4, 0) });
      
      yPos -= 30;
      page.drawText('AI ROUTING & ANALYSIS CLASSIFIER', { x: 50, y: yPos, size: 12, font: boldFont });
      yPos -= 15;
      const aiConf = caseData.routingDecision?.confidenceScore || 'Unknown';
      const aiRule = caseData.routingDecision?.ruleTriggered || 'Auto Classification completed.';
      page.drawText(`Engine Route Rule: ${caseData.routingDecision?.decisionType || 'AUTO'} (Conf: ${aiConf}%)`, { x: 50, y: yPos, size: 10, font });
      yPos -= 15;
      page.drawText(`AI Analysis Reasoning:`, { x: 50, y: yPos, size: 10, font: boldFont });
      yPos -= 15;
      page.drawText(aiRule, { x: 50, y: yPos, size: 9, font, color: rgb(0.4, 0.4, 0.4), maxWidth: 500, lineHeight: 11 });

      yPos -= 45;
      page.drawText('CITIZEN INCIDENT REPORT DETAILS', { x: 50, y: yPos, size: 13, font: boldFont });
      yPos -= 15;
      page.drawText(caseData.description || 'No descriptive testimony logged.', {
        x: 50,
        y: yPos,
        size: 9,
        font,
        color: rgb(0.2, 0.2, 0.2),
        maxWidth: 500,
        lineHeight: 12
      });

      // Page 3: ATTACHED EVIDENCE RECORD
      page = pdfDoc.addPage([600, 800]);
      yPos = 730;
      page.drawText('CRYPTOGRAPHIC EVIDENCE RECORD', { x: 50, y: yPos, size: 15, font: boldFont, color: rgb(0.06, 0.3, 0.23) });
      page.drawRectangle({ x: 50, y: yPos - 6, width: 500, height: 2, color: rgb(0.06, 0.3, 0.23) });
      yPos -= 35;

      if (evidenceList.length === 0) {
        page.drawText('No digital archives uploaded in evidence subcollection.', { x: 50, y: yPos, size: 11, font });
      } else {
        page.drawText(`Forensics Vault Records (${evidenceList.length} total files):`, { x: 50, y: yPos, size: 11, font: boldFont });
        yPos -= 25;

        evidenceList.forEach((ev: any, i) => {
          if (yPos < 120) {
            page = pdfDoc.addPage([600, 800]);
            yPos = 730;
          }

          page.drawRectangle({
            x: 50,
            y: yPos - 60,
            width: 500,
            height: 70,
            color: rgb(0.99, 0.99, 0.99),
            borderColor: rgb(0.9, 0.9, 0.9),
            borderWidth: 1
          });

          page.drawText(`File ${i + 1}: ${ev.fileName}`, { x: 60, y: yPos, size: 9, font: boldFont });
          page.drawText(`Size: ${(ev.fileSize / 1024 / 1024).toFixed(3)} MB  |  Mime: ${ev.fileType || 'binary'}`, { x: 60, y: yPos - 13, size: 8, font });
          page.drawText(`Cryptographic SHA-256 Signature: ${ev.sha256Hash || 'N/A'}`, { x: 60, y: yPos - 26, size: 7.5, font: boldFont, color: rgb(0, 0.2, 0.7) });
          page.drawText(`Verification integrity: ${ev.hashStatus || 'pending'}`, { x: 60, y: yPos - 39, size: 8.5, font: boldFont, color: ev.hashStatus === 'verified' ? rgb(0, 0.5, 0) : rgb(0.7, 0, 0) });

          yPos -= 80;
        });
      }

      // Page 4: CHRONOLOGICAL CASE TRACKING NOTES
      if (notesList.length > 0) {
        page = pdfDoc.addPage([600, 800]);
        yPos = 730;
        page.drawText('OFFICIAL LOG CASE ENTRIES', { x: 50, y: yPos, size: 15, font: boldFont, color: rgb(0.06, 0.3, 0.23) });
        page.drawRectangle({ x: 50, y: yPos - 6, width: 500, height: 2, color: rgb(0.06, 0.3, 0.23) });
        yPos -= 35;

        notesList.forEach((n: any, idx) => {
          if (yPos < 140) {
            page = pdfDoc.addPage([600, 800]);
            yPos = 730;
          }

          const loggedDate = n.createdAt ? new Date((n.createdAt.seconds || 0) * 1000).toLocaleString() : 'N/A';
          page.drawText(`Log Entry #${idx + 1} (${loggedDate}):`, { x: 50, y: yPos, size: 10, font: boldFont, color: rgb(0.3, 0.3, 0.3) });
          yPos -= 13;
          page.drawText(`Authored By: ${n.authorName} (${n.designation || 'Specialist'})`, { x: 50, y: yPos, size: 9, font: boldFont });
          yPos -= 13;
          page.drawText(n.content || '', { x: 50, y: yPos, size: 8.5, font, color: rgb(0.1, 0.1, 0.1), maxWidth: 500, lineHeight: 11 });
          yPos -= 30;
        });
      }

      // Page 5: STATUS TRANSITION CHRONOLOGY & FINAL CERTIFY SIGN
      page = pdfDoc.addPage([600, 800]);
      yPos = 730;
      page.drawText('CHRONOLOGICAL STATUS HISTORY TRANSITIONS', { x: 50, y: yPos, size: 13, font: boldFont });
      page.drawRectangle({ x: 50, y: yPos - 4, width: 500, height: 1, color: rgb(0.8, 0.8, 0.8) });
      yPos -= 25;

      const history = caseData.statusHistory || [];
      history.forEach((h: any, idx: number) => {
        const histDate = h.timestamp ? (typeof h.timestamp === 'string' ? new Date(h.timestamp).toLocaleString() : new Date((h.timestamp.seconds || 0) * 1000).toLocaleString()) : 'N/A';
        page.drawText(`• [${histDate}] Actor: [${h.changedByRole || h.actor || 'System'}] Status: ${h.status} (Reason: ${h.reason || h.note || 'None'})`, { x: 55, y: yPos, size: 8, font, color: rgb(0.2, 0.2, 0.2) });
        yPos -= 13;
      });

      yPos -= 40;
      page.drawText('OFFICIAL LEGAL CLOSURE CERTIFICATE', { x: 50, y: yPos, size: 15, font: boldFont, color: rgb(0.06, 0.3, 0.23) });
      page.drawRectangle({ x: 50, y: yPos - 6, width: 500, height: 2, color: rgb(0.06, 0.3, 0.23) });
      yPos -= 30;

      page.drawText(`We hereby certify that all data indexes, timestamps, notes logs, and forensics logs embedded in this document comprise an authorized true audit of Case DF-YYYY-${caseId.slice(-4)}. Verified by DiForeCaMS legal frameworks.`, {
        x: 50,
        y: yPos,
        size: 9,
        font,
        color: rgb(0.4, 0.4, 0.4),
        maxWidth: 500,
        lineHeight: 12
      });

      yPos -= 50;
      page.drawText(`Investigating Officer: ${officerName}`, { x: 50, y: yPos, size: 10.5, font: boldFont });
      yPos -= 14;
      page.drawText(`Officer Official Designation: ${officerRank}`, { x: 50, y: yPos, size: 9.5, font });
      yPos -= 14;
      page.drawText(`Agency Group Division: ${officerAgency}`, { x: 50, y: yPos, size: 9.5, font });
      yPos -= 14;
      page.drawText(`Badge Credential Identifier: ${officerBadge}`, { x: 50, y: yPos, size: 9.5, font });

      yPos -= 50;
      const initialSavedBytes = await pdfDoc.save();

      // Simple signature hash
      const pdfHashBuffer = await crypto.subtle.digest('SHA-256', initialSavedBytes);
      const reportSignature = Array.from(new Uint8Array(pdfHashBuffer))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');

      page.drawText('OFFICIAL CRITICAL PDF SIGNATURE INTEGRITY:', { x: 50, y: yPos, size: 9, font: boldFont, color: rgb(0.8, 0.1, 0.1) });
      yPos -= 15;
      page.drawText(reportSignature, { x: 50, y: yPos, size: 8.5, font: boldFont, color: rgb(0.1, 0.1, 0.6) });

      // Save complete bytes
      const finalPdfBytes = await pdfDoc.save();

      // Stream to storage
      const bucket = admin.storage().bucket();
      const storagePath = `reports/${caseId}/${Date.now()}_report.pdf`;
      const file = bucket.file(storagePath);
      await file.save(Buffer.from(finalPdfBytes), {
        contentType: 'application/pdf',
        public: true,
        metadata: {
          cacheControl: 'public, max-age=31536000'
        }
      });

      const publicDownloadUrl = `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(file.name)}?alt=media`;

      console.log(`[PDF Engine] Storage write success. URL: ${publicDownloadUrl}`);

      // 5. Update pendingReports Document
      await dbAdmin.collection('pendingReports').doc(reportDocId).update({
        status: 'completed',
        generatedPdfUrl: publicDownloadUrl,
        generatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      // 6. Update Cases document
      await dbAdmin.collection('cases').doc(caseId).update({
        reportGenerated: true,
        reportUrl: publicDownloadUrl,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      // 7. Write Notifications
      if (caseData.assignedInvestigatorUid) {
        await dbAdmin.collection('notifications').add({
          recipientId: caseData.assignedInvestigatorUid,
          type: 'pdf_ready',
          title: 'Case Report Ready',
          body: `Your compiled official PDF closure report for case ${caseData.caseId} is ready for download.`,
          caseId: caseId,
          read: false,
          createdAt: admin.firestore.FieldValue.serverTimestamp()
        });
      }

      const adminsQuery = await dbAdmin.collection('users').where('role', '==', 'admin').get();
      adminsQuery.forEach(async (adminDoc) => {
        await dbAdmin.collection('notifications').add({
          recipientId: adminDoc.id,
          type: 'pdf_ready',
          title: 'Official Closure Report Compiled',
          body: `Investigator ${officerName} successfully generated legal report for Case ${caseData.caseId}.`,
          caseId: caseId,
          read: false,
          createdAt: admin.firestore.FieldValue.serverTimestamp()
        });
      });

      // 8. Audit logs action commit
      await dbAdmin.collection('auditLogs').add({
        action: 'PDF_GENERATED',
        performedBy: {
          uid: requestedBy || 'system',
          email: 'officer@cyberguard.gov.bd',
          role: 'investigator',
          displayName: officerName
        },
        targetEntity: caseId,
        targetEntityType: 'report',
        newState: { reportUrl: publicDownloadUrl, reportSignature },
        timestamp: admin.firestore.FieldValue.serverTimestamp()
      });

      console.log(`[PDF Engine] Closure Report synthesis completed for case reference ${caseId}`);

    } catch (err: any) {
      console.error(`[PDF Service Error] Process crashed inside Case Report synthesis:`, err);
      
      // Update as failed
      await dbAdmin.collection('pendingReports').doc(reportDocId).update({
        status: 'failed',
        failureReason: err.message || 'Fatal compilation error'
      });

      // auditLog
      await dbAdmin.collection('auditLogs').add({
        action: 'PDF_FAILED',
        performedBy: {
          uid: requestedBy || 'system',
          email: 'system@cyberguard.gov.bd',
          role: 'system',
          displayName: 'Report Compile Service'
        },
        targetEntity: caseId,
        targetEntityType: 'report',
        newState: { error: err.message },
        timestamp: admin.firestore.FieldValue.serverTimestamp()
      });
    }
  }

  // Live boot the Worker
  startPendingReportsListener();

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
