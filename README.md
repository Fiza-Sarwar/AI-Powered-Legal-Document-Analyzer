# ⚖️ LegalInspect – AI-Powered Contract & Legal Document Analyzer

LegalInspect is a full-stack LegalTech platform built to streamline contract analysis. Powered by **Django REST Framework**, **React.js**, and **Google Gemini 3.6 Flash API**, it automatically extracts key legal clauses, detects high-risk liabilities, scores legal exposure, and maps contract risks against historical case precedents.

---

## ✨ Key Features

* 📄 **Automated Document Processing:** Parse legal PDF contracts and extract raw text instantly.
* 🤖 **AI Risk Assessment:** Real-time contract summaries, clause-by-clause risk scoring, and actionable remediation suggestions powered by Gemini 3.6 Flash.
* 📊 **Compliance & Risk Dashboard:** Visual analytics, liability trend charts, and overall compliance heatmaps using Recharts.
* ⚖️ **Precedent Match Engine:** Cross-references contract clauses with stored court case precedents to evaluate legal enforcement risks.
* ✍️ **Smart AI Clause Redliner:** Interactive split-screen editor to rewrite, simplify, or re-negotiate high-risk contract clauses.
* 📋 **Automated Legal Forms Generator:** Generate pre-configured NDAs, MSAs, and employment contracts with real-time text previews.
* 🔍 **Semantic Legal Search:** Query contract database using concept-based natural language search filters.

---

## 🛠️ Tech Stack

### **Backend**
* **Framework:** Python, Django, Django REST Framework (DRF)
* **Database:** SQLite / PostgreSQL
* **AI Engine:** Google Gemini 3.6 Flash API
* **API Architecture:** RESTful Endpoints & CORS Headers Integration

### **Frontend**
* **Framework:** React.js (Vite)
* **Styling:** Tailwind CSS, Lucide Icons
* **Data Visualization:** Recharts
* **State & HTTP:** Axios, React Hooks

---

## 🚀 Quick Start Guide

### Prerequisites
* Python 3.10+
* Node.js 18+
* Git

---

### 1. Backend Setup (Django)

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables (.env file in root)
# GEMINI_API_KEY=your_gemini_api_key_here

# Run database migrations
python manage.py migrate

# (Optional) Seed initial case precedent data
python manage.py seed_cases

# Start backend server
python manage.py runserver
