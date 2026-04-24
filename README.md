# CyberGuard | Report Cyber Crimes Near You

CyberGuard is a modern, secure platform designed to help citizens report and track cybercrimes seamlessly, while empowering investigators with AI-driven forensic analysis tools. 

## 🚀 Features

- **Anonymous & Secure Reporting**: Citizens can easily report cyber threats such as Mobile Banking Fraud, Phishing, Social Media Blackmail, and Identity Theft.
- **Role-Based Dashboards**: Distinct interfaces for Citizens and Investigators to track case states efficiently.
- **AI-Powered Forensic Analysis**: Investigators can analyze case reports and evidence using integrated AI (Gemini) features.
- **Real-Time Tracking**: Get live status updates on your reported cases (Pending, Investigating, Reviewing, Resolved).
- **Awareness Portal**: Stay updated on the latest trending threats like WhatsApp job scams and MFS OTP theft.

## 🛠 Tech Stack

- **Frontend**: React (Vite), TypeScript, Tailwind CSS, shadcn/ui, motion
- **Backend & Database**: Firebase (Authentication, Firestore, Storage)
- **AI Integration**: Google Gemini API

## 🚦 Getting Started

### Prerequisites

Ensure you have Node.js and npm installed.

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables locally (create a `.env` file referencing `.env.example`):
   ```bash
   VITE_FIREBASE_API_KEY=your_key
   ...
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## 🔒 Security & Privacy

CyberGuard takes data protection seriously. All cases are stored securely in Firestore, and role-based access mechanisms ensure that only authorized personnel can view sensitive information.

## 🤝 Contributing

Contributions are welcome! If you'd like to help improve the platform, feel free to open a pull request.
