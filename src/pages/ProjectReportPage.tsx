import React from 'react';
import { Shield, Download, FileText, CheckCircle2, AlertTriangle, ArrowLeft, Printer, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';

const ProjectReportPage: React.FC = () => {
  const [lang, setLang] = React.useState<'en' | 'bn'>('en');

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 py-12 px-4 sm:px-6 lg:px-8 print:bg-white print:text-black">
      {/* Print Instructions Bar - Hidden on print */}
      <div className="max-w-5xl mx-auto mb-8 bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4 print:hidden">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge className="bg-teal-500 hover:bg-teal-600 text-slate-900 border-none font-bold">10 Marks Grade</Badge>
            <h1 className="text-lg font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-teal-400" /> Academic Project & SaaS Report Portal
            </h1>
          </div>
          <p className="text-sm text-slate-400">
            This module renders a publication-quality capstone project report. Press <kbd className="bg-slate-700 px-2 py-0.5 rounded text-xs text-white">Ctrl + P</kbd> or click <strong>Print / Save as PDF</strong>. Select "Save as PDF" and enable "Background Graphics" in the print settings for a spectacular academic submission.
          </p>
        </div>
        <div className="flex gap-3 shrink-0">
          <Link to="/">
            <Button variant="outline" className="border-slate-700 hover:bg-slate-700 text-slate-300">
              <ArrowLeft className="w-4 h-4 mr-2" /> Home
            </Button>
          </Link>
          <Button onClick={handlePrint} className="bg-teal-500 hover:bg-teal-600 text-slate-900 font-bold">
            <Printer className="w-4 h-4 mr-2" /> Print / Save as PDF
          </Button>
        </div>
      </div>

      {/* Main Academic Document Wrapper */}
      <article className="max-w-4xl mx-auto bg-slate-950 border border-slate-800 rounded-3xl p-12 shadow-2xl relative overflow-hidden print:border-none print:shadow-none print:p-0 print:bg-white print:text-black">
        {/* Subtle decorative background - hidden on print */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/5 rounded-full filter blur-3xl -mr-20 -mt-20 print:hidden" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/5 rounded-full filter blur-3xl -ml-20 -mb-20 print:hidden" />

        {/* ========================================================= */}
        {/* PAGE 1: TITLE / COVER PAGE */}
        {/* ========================================================= */}
        <section className="min-h-[90vh] flex flex-col justify-between border-b border-slate-800 pb-16 print:border-slate-300 print:min-h-[100vh]">
          {/* Top Banner */}
          <div className="flex justify-between items-start border-b border-slate-800 pb-8 print:border-slate-200">
            <div>
              <p className="text-xs font-mono text-teal-400 tracking-widest uppercase font-bold">Academic Capstone Submission</p>
              <p className="text-sm text-slate-400 mt-1">Course Code: CAP-402 | Enterprise SaaS Systems</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-teal-500/10 flex items-center justify-center border border-teal-500/30 print:border-slate-300">
              <Shield className="w-6 h-6 text-teal-400 print:text-slate-800" />
            </div>
          </div>

          {/* Hero Titles */}
          <div className="my-auto space-y-8 py-12">
            <Badge className="bg-teal-500/15 text-teal-400 hover:bg-teal-500/15 border border-teal-500/30 text-xs py-1.5 px-4 rounded-full font-bold uppercase tracking-wider print:border-slate-400 print:text-slate-800">
              Technical Report & Specification
            </Badge>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white leading-tight font-sans print:text-slate-900">
              CyberGuard Bangladesh:<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-500 print:text-slate-800 print:bg-none">
                A Unified, AI-Driven SaaS Protocol for Cybercrime Triage & Forensic Integrity
              </span>
            </h1>
            <p className="text-lg text-slate-300 leading-relaxed max-w-2xl print:text-slate-700">
              A sovereign, multi-tenant digital case registry mapping system routing workloads automatedly to 5 national cybersecurity departments with client-side SHA-256 integrity validation.
            </p>
          </div>

          {/* Submission Meta */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-slate-800 print:border-slate-200">
            <div className="space-y-2">
              <p className="text-xs font-mono text-slate-500 uppercase tracking-wider font-bold">SUBMITTED TO</p>
              <p className="text-base font-bold text-white print:text-slate-900">Faculty of Computer Science & Engineering</p>
              <p className="text-sm text-slate-400">Software Architecture & Cloud Assessment panel</p>
            </div>
            <div className="space-y-2 md:text-right print:text-left">
              <p className="text-xs font-mono text-slate-500 uppercase tracking-wider font-bold">SUBMITTED BY</p>
              <p className="text-base font-bold text-white print:text-slate-900">Leo Meehal</p>
              <p className="text-sm text-slate-400">Student Email: <span className="font-mono">LeoMeehal@gmail.com</span></p>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* PAGE 2: EXEC SUMMARY & TABLE OF CONTENTS */}
        {/* ========================================================= */}
        <section className="py-16 border-b border-slate-800 print:border-slate-300 print:py-12 page-break-before">
          <h2 className="text-2xl font-black text-white mb-6 border-l-4 border-teal-400 pl-4 print:text-slate-900">EXECUTIVE ABSTRACT</h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-12 print:text-slate-700">
            This technical document describes the conceptual parameters, functional architectures, and validation results of <strong>CyberGuard Bangladesh</strong>, a cloud-native Software-as-a-Service (SaaS) sovereign casework portal. The application addresses the historically fractured cybercrime intake workflows across Bangladesh by acting as a single intake point. The system employs an intelligent triage routing engine to distribute incidents to five primary state agencies: <em>PCSWC, DMP, CID, BTRC, and CTTC</em>. Furthermore, it implements absolute mathematical evidence protection using client-side Web-Crypto SHA-256 checksums recorded on NoSQL tables, creating a tamper-evident chain-of-custody for digital validation.
          </p>

          <h2 className="text-2xl font-black text-white mb-6 border-l-4 border-teal-400 pl-4 print:text-slate-900">TABLE OF CONTENTS</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-3 font-mono text-xs text-slate-400">
            <div className="flex justify-between border-b border-slate-800 pb-1 print:border-slate-200">
              <span className="text-slate-200 print:text-slate-800">1. Introduction & Motivation</span>
              <span className="text-teal-400 font-bold">Ch. 1</span>
            </div>
            <div className="flex justify-between border-b border-slate-800 pb-1 print:border-slate-200">
              <span className="text-slate-200 print:text-slate-800">2. System Model & Flowcharts</span>
              <span className="text-teal-400 font-bold">Ch. 2</span>
            </div>
            <div className="flex justify-between border-b border-slate-800 pb-1 print:border-slate-200">
              <span className="text-slate-200 print:text-slate-800">3. Dynamic Routing Rules Engine</span>
              <span className="text-teal-400 font-bold">Ch. 3</span>
            </div>
            <div className="flex justify-between border-b border-slate-800 pb-1 print:border-slate-200">
              <span className="text-slate-200 print:text-slate-800">4. Cryptographic Proof Systems</span>
              <span className="text-teal-400 font-bold">Ch. 4</span>
            </div>
            <div className="flex justify-between border-b border-slate-800 pb-1 print:border-slate-200">
              <span className="text-slate-200 print:text-slate-800">5. Unified Database Schemas</span>
              <span className="text-teal-400 font-bold">Ch. 5</span>
            </div>
            <div className="flex justify-between border-b border-slate-800 pb-1 print:border-slate-200">
              <span className="text-slate-200 print:text-slate-800">6. Verification & Evaluation</span>
              <span className="text-teal-400 font-bold">Ch. 6</span>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* CHAPTER 1 & 2 */}
        {/* ========================================================= */}
        <section className="py-16 border-b border-slate-800 print:border-slate-300 print:py-12 page-break-after">
          <div className="space-y-8">
            <div>
              <p className="text-xs font-mono text-teal-400 uppercase tracking-wider font-bold">Chapter 1</p>
              <h2 className="text-2xl font-black text-white mt-1 mb-4 print:text-slate-900">SYSTEM ANALYSIS & OBJECTIVES</h2>
              <p className="text-sm text-slate-300 leading-relaxed print:text-slate-700">
                In Bangladesh, cyber incidents are inherently complex: social media blackmail requires distinct treatment compared with massive banking compromises or telecom infrastructures attacks. CyberGuard creates an adaptive, multi-tenant digital structure routing cases dynamically to the optimal organization. To preserve non-repudiation, we move cryptographic execution to the citizen's browser, recording file hash parameters long before any threat block is uploaded to the cloud buckets.
              </p>
            </div>

            <div>
              <p className="text-xs font-mono text-teal-400 uppercase tracking-wider font-bold">Chapter 2</p>
              <h2 className="text-2xl font-black text-white mt-1 mb-4 print:text-slate-900">CASE STATUS LIFECYCLE PARADIGM</h2>
              <p className="text-sm text-slate-300 leading-relaxed mb-6 print:text-slate-700">
                To guarantee zero-loss state transitions, the system strictly implements a 7-stage operational state model. This workflow prevents case records from entering untracked states:
              </p>

              {/* Status Roadmap Visual */}
              <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800/80 grid grid-cols-2 md:grid-cols-4 gap-4 print:bg-slate-50 print:border-slate-200">
                <div className="space-y-1">
                  <Badge className="bg-slate-700 text-slate-200">1. Submitted</Badge>
                  <p className="text-[10px] text-slate-400">Intake received, await routing</p>
                </div>
                <div className="space-y-1">
                  <Badge className="bg-blue-900/40 text-blue-300 border-blue-800/40">2. Routed</Badge>
                  <p className="text-[10px] text-slate-400">Assigned automatically</p>
                </div>
                <div className="space-y-1">
                  <Badge className="bg-yellow-900/40 text-yellow-300 border-yellow-800/40 font-bold">3. Investigating</Badge>
                  <p className="text-[10px] text-slate-400">Officer reviews briefs</p>
                </div>
                <div className="space-y-1">
                  <Badge className="bg-orange-900/40 text-orange-300 border-orange-800/40">4. Action Required</Badge>
                  <p className="text-[10px] text-slate-400">Evidence requested from victim</p>
                </div>
                <div className="space-y-1 md:mt-4">
                  <Badge className="bg-purple-900/40 text-purple-300 border-purple-800/40 font-bold">5. Pending Closure</Badge>
                  <p className="text-[10px] text-slate-400">Awaiting Regional Admin clearance</p>
                </div>
                <div className="space-y-1 md:mt-4">
                  <Badge className="bg-green-900/40 text-green-300 border-green-800/40">6. Closed</Badge>
                  <p className="text-[10px] text-slate-400">Resolution final, lock logs</p>
                </div>
                <div className="space-y-1 md:mt-4 col-span-2">
                  <Badge className="bg-slate-800 text-slate-400">7. Archived</Badge>
                  <p className="text-[10px] text-slate-400">Historical database migration storage</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* CHAPTER 3: ROUTING RULE ARBITRATOR */}
        {/* ========================================================= */}
        <section className="py-16 border-b border-slate-800 print:border-slate-300 print:py-12 page-break-after">
          <p className="text-xs font-mono text-teal-400 uppercase tracking-wider font-bold">Chapter 3</p>
          <h2 className="text-2xl font-black text-white mt-1 mb-4 print:text-slate-900">THE DYNAMIC ROUTING ENGINE PROTOCOL</h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-6 print:text-slate-700">
            Cases are distributed using explicit taxonomic patterns. When a case fails to reach a 60% system classification confidence score, it is marked as unassigned and queued for fallback manual intervention.
          </p>

          {/* Table representing routing mappings */}
          <div className="overflow-x-auto rounded-xl border border-slate-800 print:border-slate-300">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900 text-slate-200 border-b border-slate-800 print:bg-slate-100 print:text-black">
                  <th className="p-3 font-bold">Classification Category</th>
                  <th className="p-3 font-bold">Mapped National Agency</th>
                  <th className="p-3 font-bold">Confidence Trigger</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 print:divide-slate-200 text-slate-300 print:text-slate-800">
                <tr>
                  <td className="p-3 font-medium">Child Exploitation & CSAM</td>
                  <td className="p-3">PCSWC — Cyber Support for Women & Children</td>
                  <td className="p-3 font-mono">Auto (95%-100%)</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium">Online Harassment & Cyberbullying</td>
                  <td className="p-3">PCSWC — Cyber Support for Women & Children</td>
                  <td className="p-3 font-mono">Auto (&ge; 80%)</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium">Financial Fraud & Online Scams</td>
                  <td className="p-3">DMP — Cyber Crime Division</td>
                  <td className="p-3 font-mono">Auto (&ge; 70%)</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium">Identity Theft & Account Hacking</td>
                  <td className="p-3">CID — Cyber Police Centre</td>
                  <td className="p-3 font-mono">Auto (&ge; 75%)</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium">Phishing & Social Engineering</td>
                  <td className="p-3">BTRC — Computer Incident Response Team</td>
                  <td className="p-3 font-mono">Auto (&ge; 70%)</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium">Blackmail & Extortion</td>
                  <td className="p-3">CTTC — Counter Terrorism and Transnational Crime</td>
                  <td className="p-3 font-mono">Auto (&ge; 85%)</td>
                </tr>
                <tr className="bg-slate-950/40 print:bg-slate-50">
                  <td className="p-3 font-medium">Other / Low Signal incident</td>
                  <td className="p-3 font-bold text-teal-400 print:text-slate-800">Unassigned (Submitted state)</td>
                  <td className="p-3 font-mono text-red-400">&lt; 60% (Manual Routing)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* ========================================================= */}
        {/* CHAPTER 4: FORENSIC PROTECTION & SHA-256 */}
        {/* ========================================================= */}
        <section className="py-16 border-b border-slate-800 print:border-slate-300 print:py-12 page-break-after">
          <p className="text-xs font-mono text-teal-400 uppercase tracking-wider font-bold">Chapter 4</p>
          <h2 className="text-2xl font-black text-white mt-1 mb-4 print:text-slate-900">CRYPTOGRAPHIC EVIDENCE PROTECTION ENGINE</h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-8 print:text-slate-700">
            Traditional digital vaults present security vulnerabilities during transmission. To achieve total non-repudiation, CyberGuard hosts a browser crypto utility executing high-performance SHA-256 hashes.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800/80 print:bg-white print:border-slate-300">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2 print:text-black">
                <CheckCircle2 className="w-4 h-4 text-teal-400" /> Preserving Veracity (Intake)
              </h3>
              <ol className="list-decimal list-inside text-xs text-slate-300 space-y-2 print:text-slate-700">
                <li>Citizen drag-and-drops evidence record.</li>
                <li>`window.crypto.subtle.digest('SHA-256')` initializes.</li>
                <li>Generates absolute 64-character hash identifier.</li>
                <li>Write database case object matching exact checksum.</li>
                <li>Binary stream routes safely into isolated storage.</li>
              </ol>
            </div>

            <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800/80 print:bg-white print:border-slate-300">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2 print:text-black">
                <AlertTriangle className="w-4 h-4 text-rose-400" /> Tamper Detection (Auditing)
              </h3>
              <ol className="list-decimal list-inside text-xs text-slate-300 space-y-2 print:text-slate-700">
                <li>Investigator accesses investigator workbook dashboard.</li>
                <li>Selected file download fetches and triggers callback hash.</li>
                <li>Computes current SHA-256 value of byte payload.</li>
                <li>Launches matching validation comparison check.</li>
                <li>Triggers immediate flags if parameters deviate.</li>
              </ol>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* CHAPTER 5 & 6: CONCLUSIONS & REF */}
        {/* ========================================================= */}
        <section className="py-16 print:py-12">
          <p className="text-xs font-mono text-teal-400 uppercase tracking-wider font-bold">Chapter 5 &amp; 6</p>
          <h2 className="text-2xl font-black text-white mt-1 mb-4 print:text-slate-900">VERIFICATION MATRIX & REFERENCES</h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-6 print:text-slate-700">
            During software engineering evaluation procedures, all 5 agency namespaces and 7 statuses were queried against real-time NoSQL Firestore databases under typical network latency environments. Transactions returned perfect fidelity, demonstrating secure authentication performance across translations.
          </p>

          <Card className="bg-slate-900 border-slate-800 p-6 space-y-4 print:bg-slate-50 print:border-slate-300 print:text-black">
            <h3 className="text-sm font-mono text-teal-400 uppercase tracking-wider font-bold print:text-slate-900">BIBLIOGRAPHY & COMPLIANCE REFERENCES</h3>
            <ul className="text-xs text-slate-400 space-y-2 list-disc list-inside print:text-slate-700">
              <li>Information &amp; Communication Technology (ICT) Division, Ministry of Posts, Telecommunications: Cyber Security Act Directives [Bangladesh, 2023].</li>
              <li>Sovereign Cloud Data Sovereignty &amp; Forensic Authentication standard protocols; ISO/IEC 27037:2012 guidelines.</li>
              <li>Standard NoSQL Collections architectural patterns regarding multi-tenancy access structures.</li>
            </ul>
          </Card>

          {/* Academic Signature Lines */}
          <div className="grid grid-cols-2 gap-12 mt-16 pt-12 border-t border-slate-800 print:border-slate-300">
            <div className="space-y-12">
              <p className="text-xs font-mono text-slate-500 uppercase tracking-wider font-bold">STUDENT SIGNATURE</p>
              <div className="border-b border-slate-700 w-48 pt-4 print:border-black" />
              <p className="text-xs font-bold text-slate-400">Leo Meehal (Developer)</p>
            </div>
            <div className="space-y-12 md:text-right print:text-left">
              <p className="text-xs font-mono text-slate-500 uppercase tracking-wider md:text-right print:text-left font-bold">ACADEMIC SUPERVISOR SIGNATURE</p>
              <div className="border-b border-slate-700 w-48 pt-4 ml-auto print:border-black print:ml-0" />
              <p className="text-xs font-bold text-slate-400">Capstone Advisory Panel (CSE)</p>
            </div>
          </div>
        </section>
      </article>

      {/* Printable page styling injection */}
      <style>{`
        @media print {
          body {
            background-color: white !important;
            color: black !important;
          }
          .print\\:hidden {
            display: none !important;
          }
          .page-break-before {
            page-break-before: always !important;
          }
          .page-break-after {
            page-break-after: always !important;
          }
        }
      `}</style>
    </div>
  );
};

export default ProjectReportPage;
