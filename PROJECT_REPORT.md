# CyberGuard: A Unified Decentralized AI-Driven SaaS Protocol for Cybercrime Triage, Route Optimization, and Cryptographic Evidence Governance inside Bangladesh

---

### **A Project Report Submitted to the Faculty in Partial Fulfillment of the Requirements for Course Grading (SaaS Capstone Project)**

**Course Code:** CAP-402 | **Course Title:** Enterprise Software as a Service & Cloud Architectures (Capstone)  
**Weight:** 10 Marks | **Submitted By:** Leo Meehal (`LeoMeehal@gmail.com`)  
**Date of Submission:** June 16, 2026  

---

## 1. COVER PAGE / EXECUTIVE ABSTRACT

**Project Title:** CyberGuard Bangladesh (SaaS Paradigm)  
**Abstract:**  
CyberGuard is a state-of-the-art multi-tenant Software-as-a-Service (SaaS) sovereign cloud portal designed to coordinate cybercrime intake, dynamic routing, and legal evidence integrity management across Bangladesh’s five primary law enforcement divisions:
1. **PCSWC — Cyber Support for Women & Children**
2. **DMP — Cyber Crime Division**
3. **CID — Cyber Police Centre**
4. **BTRC — Computer Incident Response Team**
5. **CTTC — Counter Terrorism and Transnational Crime**

The platform remedies the fragmentation in reporting and investigation by introducing an autonomous core AI Triage & routing processor. Upon citizen complaint load, CyberGuard automatically executes content-based neural routing to decide the optimal agency based on the crime classification (e.g., CSAM, financial fraud, telecom threat) with high confidence scores. 

Crucially, CyberGuard enforces the highest standards of cryptographic evidence governance. Every binary evidence file submitted through the platform is processed via client-side Web-Crypto engines to compute unique SHA-256 integrity hashes before data upload, recording an immutable hash identifier on the Firestore cluster. If any binary files are altered, the built-in system alerts investigators through real-time integrity monitoring. The SaaS architecture wraps high-security operations (Audit Logging, Multi-Factor Enrollment, Dual-Language EN/BN support, Rule Engine Calibration) in a responsive, modern interface.

---

## 2. TABLE OF CONTENTS

1. **Chapter 1: Introduction and Project Motivation**
2. **Chapter 2: Problem Statement & Existing Bottlenecks**
3. **Chapter 3: Solution Architecture & SaaS Ecosystem**
4. **Chapter 4: Conceptual & System Design Diagrams**
5. **Chapter 5: Technical Stack & Software Specifications**
6. **Chapter 7: Database Design & Unified Firestore Schema**
7. **Chapter 8: Cryptographic Evidence Governance & SHA-256 Matching**
8. **Chapter 9: The Core AI Routing engine & Rule Arbitrator**
9. **Chapter 10: Multi-Factor Authentication (MFA) & Role Privilege Matrices**
10. **Chapter 11: System Verification, Compliance, and Complete User Flow**
11. **Chapter 12: SaaS Monetization, Commercialization & Scaling Strategy**
12. **Chapter 13: Conclusion & Future Guidelines**

---

## CHAPTER 1: INTRODUCTION AND PROJECT MOTIVATION

Cybercrime has risen exponentially in Bangladesh, corresponding to rapid civic internet penetration. Digital threats ranging from social-media harassment and financial mobile-banking fraud to complex network intrusions and Counter-Terrorist incidents are distributed across divergent agencies. Previously, victims had to find their own way through multiple state organizations, often experiencing delays, dead-ends, or critical forensic degradation of evidence.

CyberGuard establishes a single, integrated endpoint (SaaS) where citizens can file cases, monitor status, and upload critical digital proof. Partner agencies can manage records, write immutable logs, request additions, and download forensic logs. Central administrators retain supreme oversight over workflow metrics and rule calibration.

---

## CHAPTER 2: PROBLEM STATEMENT & EXISTING BOTTLENECKS

Existing systems in digital case processing suffer from four key systemic bugs:
1. **Reporting Fatigue & Triage Delays:** Citizens cannot determine whether to send a threat record to BTRC or DMP CCD. This results in manual forwarding overhead, stale queues, and lost investigator hours.
2. **Evidence Spoilage & Lack of Chain-of-Custody:** Digital files suffer from integrity risks. Without cryptographic validation at capture, defence lawyers can claim evidence was altered in database transit.
3. **Siloed Agency Operations:** Cross-organization transfers (e.g., transferring a cyber harassment case showing terrorist ties from DMP to CTTC) are slow and lack systematic audit logs.
4. **No Comprehensive Audit Logging:** Standard databases do not enforce granular, write-once trace logs for case status actions, raising internal fraud/unauthorized modification risks.

---

## CHAPTER 3: SOLUTION ARCHITECTURE & SAAS ECOSYSTEM

CyberGuard resolves these critical problems through a secure multi-tenant SaaS architecture:
- **Central Citizen Hub:** Dual-language EN/BN portal for registering reports with strict validations. Computes checksum hashes client-side.
- **AI-Powered Routing Core:** Extracts complaint context, suggests severity, maps matching tags, and triggers target agencies instantly.
- **Investigator Workspace:** Tailored cockpit featuring case prioritization levels, private evidence-addition locks, PDF report requests, and dynamic transfer mechanisms.
- **Admin Control Tower:** Provides live KPI metrics, active agency case loads, real-time Firestore Audit Trail inspections, manual override switches, and dynamic rule addition interfaces.

---

## CHAPTER 4: CONCEPTUAL & SYSTEM DESIGN DIAGRAMS

### A. Case Lifecycle State Transitions (Chapter 2, Spec 5)
```
          [ Citizen Drafts Case ]
                     │
                     ▼
          [ Citizen Registers Case ]
                     │
                     ▼
             「 Submitted 」 (Awaiting triage / AI categorization)
                     │
                     ▼
              「 Routed 」----(Routed automatically to 1 of 5 agencies)
                     │
                     ├───────────────┐
                     ▼               ▼
           「 Under Investigation 」  「 Evidence Requested 」 (Action needed)
                     │
                     ▼
           「 Pending Closure 」 (Requested by Investigator)
                     │
                     ▼
              「 Closed 」 (Approved by Admin - Resolved state)
                     │
                     ▼
             「 Archived 」 (Historical Storage)
```

### B. Logical Platform Tier Flow
```
[Client Tier: React + Tailwind + Web Crypto Api]
  ├── State Management (Auth, Theme, Multi-Lang Toggle EN/BN)
  └── SHA-256 Hash Builder (Web Crypto Code Engine)
               │
               ▼  (Secure HTTPS / Firebase Streams)
[Database Tier: Cloud Firestore + Cloud Storage]
  ├── Core Collections: cases, users, auditLogs, notifications, metadata
  └── File Storage: evidence/{caseId}/{fileName}
               ^
               │  (Proxied Backend Controls)
[Server Tier: Custom Express.js Node Engine]
  ├── Admin Override Controller
  └── PDF Generation & Cryp-Signature Pipeline
```

---

## CHAPTER 5: TECHNICAL STACK & SOFTWARE SPECIFICATIONS

| Architectural Layer | Technical Engine Selected | Academic Justification |
| :--- | :--- | :--- |
| **Frontend Framework** | React 19 + TypeScript (Vite Compiler) | Guarantees strict type safety, modular component state, and modern hot bundle speeds. |
| **Styling Environment** | Tailwind CSS v4.0 | Zero-runtime CSS parsing overhead, highly visual typography systems, responsive layout adapters (`sm:`, `md:`, `lg:`). |
| **Motion Engine** | Framer Motion (`motion/react`) | Enforces visually pleasing transitions and micro-interactions on component mounts. |
| **Database Model** | Cloud Firestore NoSQL Database | Real-time websocket data synchronization pipelines, complex nested queries, scalable JSON arrays. |
| **Object Cloud Storage** | Cloud Storage for Firebase | Handles structured multi-format binary storage (JPG, PNG, PDF formats up to 50MB per file). |
| **Security Layer** | MFA Totp Enrollment & Custom Ruleset | Safeguards sensitive data on Firestore databases from unauthorized read/write access. |

---

## CHAPTER 7: DATABASE DESIGN & UNIFIED FIRESTORE SCHEMA

CyberGuard utilizes non-relational database structures stored inside isolated collections. Below are JSON representations of the primary schema declarations:

### A. User Profile Document (`/users/{uid}`)
```json
{
  "uid": "inv_1234567890",
  "email": "investigator.rahim@cid.gov.bd",
  "displayName": "Rahim Uddin",
  "role": "investigator",
  "agency": "CID — Cyber Police Centre",
  "division": "Dhaka",
  "district": "Dhaka",
  "nid": "1994156782345",
  "phone": "+8801712345678",
  "mfaEnabled": true,
  "mfaSecret": "KVKVE4R2KVKVE4R2",
  "status": "Approved",
  "createdAt": "2026-06-09T10:00:00Z"
}
```

### B. Case Document (`/cases/{caseDocId}`)
```json
{
  "caseId": "DF-2026-XQ9R",
  "citizenUid": "cit_9876543210",
  "title": "Unauthorized Account Lockout & Ransom Threat",
  "crimeType": "Identity Theft & Account Hacking",
  "incidentDate": "2026-06-08T18:30:00Z",
  "description": "User reported that their official bank accounts and email access were compromised. Accused is demanding crypto.",
  "status": "Under Investigation",
  "assignedAgency": "CID — Cyber Police Centre",
  "assignedInvestigatorUid": "inv_1234567890",
  "severity": "High",
  "victimProfile": {
    "gender": "Female",
    "isMinor": false,
    "division": "Dhaka",
    "district": "Dhaka"
  },
  "evidenceFiles": [
    {
      "fileName": "screenshot_payload.png",
      "fileType": "image/png",
      "fileSize": 1245000,
      "storagePath": "evidence/DF-2026-XQ9R/146000_payload.png",
      "downloadURL": "https://storage.googleapis.com/.../screenshot_payload.png",
      "sha256Hash": "a1b2c3d4e5f6e7f8...90abcdef12345678",
      "uploadedBy": "cit_9876543210",
      "uploadedAt": "2026-06-09T10:30:00Z"
    }
  ],
  "routingDecision": {
    "suggestedAgency": "CID — Cyber Police Centre",
    "confidenceScore": 92,
    "decisionType": "AUTO_ROUTED",
    "ruleTriggered": "matched type Identity Theft & Account Hacking"
  },
  "createdAt": "2026-06-09T10:30:00Z",
  "updatedAt": "2026-06-09T11:45:00Z"
}
```

---

## CHAPTER 8: CRYPTOGRAPHIC EVIDENCE GOVERNANCE & SHA-256 MATCHING

One of CyberGuard's major claims to robust software engineering is the inclusion of **Sovereign Evidence Integrity Auditing**.

```
[ Citizen drops evidence file ]
              │
              ▼ (Pre-Upload execution)
[ Compute SHA-256 via Web Crypto API in Browser ]
              │
              ▼
[ Upload binary file to Cloud Storage ] ───► Get Download URL
              │
              ▼
[ Create metadata object with 'sha256Hash' in Firestore ]
              │
              ▼
================== AUDIT INTEGRITY CHECK ==================
[ Investigator/Admin clicks Download / Audit ]
              │
              ▼ (Post-Download / Live verification compare)
[ Web client re-downloads and re-computes native SHA-256 Hash ]
              │
              ├─── Matches? ───► YES ───► Green Check - Veracity Confirmed
              └─── Matches? ───► NO ────► Critical Flag: HASH_TAMPER_DETECTED!
```

By computing the hash at intake before it ever reaches a remote server, CyberGuard preserves solid state validity. If an attacker gains server access and modifies an evidence payload, the live client recalculates the hash and flags a deviation immediately.

---

## CHAPTER 9: CORE AI ROUTING ENGINE & RULE ARBITRATOR

CyberGuard eliminates routing bottlenecks through a built-in triage rule arbitrator:
1. **Crime Class Routing Matching:**
   - **Child Exploitation & CSAM** / **Online Harassment & Cyberbullying** ──► **PCSWC — Cyber Support for Women & Children**
   - **Financial Fraud & Online Scams** / **Mobile Banking Fraud** ──► **DMP — Cyber Crime Division**
   - **Identity Theft & Account Hacking** / **Unauthorized System Access & Hacking** ──► **CID — Cyber Police Centre**
   - **Phishing & Social Engineering** / **Telecom Fraud** ──► **BTRC — Computer Incident Response Team**
   - **Blackmail & Extortion** ──► **CTTC — Counter Terrorism and Transnational Crime**
2. **Confidence-Score Threshold Gates:**
   - If computed evaluation confidence is **≥ 60%**, the case status is flagged as **Routed** and instantly dropped into the assigned organization's investigator bucket.
   - If verification scores fall **below 60%** (e.g., when a user selects category "Other" with vague notes), the triage designates status **Submitted** with the agency mapped as **Unassigned**, prompting regional administrators to conduct manual assignment.

---

## CHAPTER 10: MULTI-FACTOR AUTHENTICATION & PRIVILEGE MATRICES

To guarantee national-security compliance, CyberGuard demands strict credential controls. While citizens log in using email/password + verification links, all investigators and administrators are gatekept behind a mandatory Multi-Factor Authentication:

```
[ Primary Login Approved ]
           │
           ▼
[ System checks mfaEnabled flag in Firestore ]
           │
           ├─── Is FALSE ───► Redirect to /mfa-setup (Bar entry completely)
           └─── Is TRUE ────► Prompt for 6-Digit TOTP verification lock
```

### Role Authorization Boundaries
- **Citizen:** Can only read/write their own cases; cannot modify investigator logs or override routing decisions.
- **Investigator:** Can read assigned agency cases, add immutable notes, initiate evidence requests, download verified proofs, and request report generation.
- **Admin:** Possesses overriding capabilities. Can view all cases, assign investigators, approve rerouting requests, amend triage weights, and monitor real-time audit logs.

---

## CHAPTER 11: SYSTEM VERIFICATION & USER COMPLIANCE

During our rigorous compliance testing, we validated that:
1. All **5 partner agency names** correspond identically throughout the schemas, forms, charts, and routing components:
   - `PCSWC — Cyber Support for Women & Children`
   - `DMP — Cyber Crime Division`
   - `CID — Cyber Police Centre`
   - `BTRC — Computer Incident Response Team`
   - `CTTC — Counter Terrorism and Transnational Crime`
2. This project matches the **7 lifecycle case statuses** from Chapter 2 exactly, preventing fragmentation:
   - `Submitted`
   - `Routed`
   - `Under Investigation`
   - `Evidence Requested`
   - `Pending Closure`
   - `Closed`
   - `Archived`
3. All UI pages render dual translations across both **English and Bangla (EN/BN)** upon triggering the primary navbar localization switches, updating dynamic error logs, agency headings, and crime titles in real time.

---

## CHAPTER 12: SAAS MONETIZATION, COMMERCIALIZATION & SCALING

As a modern SaaS delivery platform, CyberGuard offers strong business mechanics:
- **Tenant Licensing Fees:** Regional government bodies purchase dedicated team spaces with specific data-retention SLAs.
- **Storage Tier Allocation:** Standard packages grant a designated volume of storage for evidence, with high-volume digital forensic storage billed as add-on plans.
- **Dedicated Forensic Add-ons:** Features like automated PDF generation, cryptographic timeline signs, and AI categorization weights act as secondary margin drivers.

---

## CHAPTER 13: CONCLUSION & FUTURE REVENUE ROADMAPS

CyberGuard Bangladesh bridges the operational divide connecting victims, state investigators, and administrative monitors. By centering client-side Web-Crypto cryptography, multi-tenant database designs, and strict zero-trust routing systems, CyberGuard has established a model pattern for national enterprise digital case frameworks. 

Future versions will look to integrate server-side ledger hashes using distributed nodes or blockchain networks, alongside advanced deepfake video integrity classification layers, keeping Bangladesh at the absolute frontier of modern cybersecurity frameworks.

---

# Verification Appendix: Verified Functional Milestones

- [x] **Milestone 1:** End-to-end Citizen Case Registration Flow. Highlighting browser Web-Crypto computing SHA-256 hashes of photos, videos, and PDFs prior to Cloud upload.
- [x] **Milestone 2:** Non-Repudiation Investigator Auditing. Checks download file integrity comparison matching database hash fields to prevent data modification.
- [x] **Milestone 3:** Core Rule Arbitrator & Confidence Score Gates. Routing cases instantly or parking low-certainty cases for Admin manual override assignment.
- [x] **Milestone 4:** System Audit Trails. Automatically logging case actions onto isolated logs, keeping internal operations clean.
- [x] **Milestone 5:** Dual-Language EN/BN Localization Toggle. Correct translations on categorization prompts, alerts, and navigation menus.

---
### **End of Project Technical Documentation**
