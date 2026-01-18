# EduCredNexus - Setup & User Guide

Welcome to **EduCredNexus**, a decentralized academic credential platform powered by Blockchain and Artificial Intelligence.
This guide will help you set up and run the project from scratch on your local machine.

## 📋 Prerequisites
Before you begin, ensure you have the following installed:

1.  **Node.js** (v18 or higher) - [Download Here](https://nodejs.org/)
2.  **MetaMask Wallet** (Browser Extension) - [Download Here](https://metamask.io/)
3.  **Ollama** (Local AI) - [Download Here](https://ollama.com/)
    *   *Required for AI Interviews & Job Feed.*
4.  **Git** - [Download Here](https://git-scm.com/)

---

## 🚀 Step 1: Install Dependencies

Open your terminal and navigate to the project folder.

### 1.1 Backend Setup
Navigate to the `backend` folder and install packages:
```bash
cd backend
npm install
```

### 1.2 Frontend Setup
Open a **new terminal tab**, navigate to the `frontend` folder and install packages:
```bash
cd frontend
npm install
```

---

## ⛓️ Step 2: Start the Local Blockchain

In the `backend` terminal (where you just ran `npm install`):

1.  **Start the Hardhat Node**:
    ```bash
    npx hardhat node
    ```
    *   **Keep this terminal running!** It acts as your local blockchain server.
    *   You will see a list of **Accounts** and **Private Keys**.
    *   **COPY the Private Key of "Account #0"** - you will need it later to import into MetaMask.

2.  **Deploy Contracts & Setup Demo Data**:
    Open a **new terminal tab** (inside `backend` folder) and run:
    ```bash
    # Deploy the Smart Contract
    npx hardhat run scripts/deploy.js --network localhost
    
    # Register Demo Institutions (Important for functionality!)
    npx hardhat run scripts/grant_demo_roles.js --network localhost
    ```

---

## 🤖 Step 3: Setup Local AI (Ollama)

1.  Make sure **Ollama** is installed and running (`ollama serve`).
2.  Pull the required AI model (`phi3:mini`) used by this project:
    ```bash
    ollama pull phi3:mini
    ```
    *(This might take a few minutes depending on your internet speed).*

---

## 🖥️ Step 4: Run the Frontend Application

In your **frontend terminal** (inside `frontend` folder):

```bash
npm run dev
```
*   The app will start at `http://localhost:5173`.
*   Open this link in your browser.

---

## 🦊 Step 5: Configure MetaMask

To interact with the App, your wallet must be connected to your Local Blockchain.

1.  **Open MetaMask** -> Click the Network Dropdown (top left).
2.  **Add Network** -> "Add a network manually":
    *   **Network Name**: Localhost 8545
    *   **RPC URL**: `http://127.0.0.1:8545`
    *   **Chain ID**: `31337`
    *   **Currency Symbol**: ETH
3.  **Import Test Account**:
    *   Click the "Account" circle (top right) -> "Import Account".
    *   Select "Private Key".
    *   **Paste the Private Key** you copied from Step 2 ("Account #0").
    *   Click **Import**.
    *   *You should see 10,000 ETH in this account.*

**Refresh the App Page** and click **"Connect Wallet"**.

---

## ✅ Step 6: How to Use the App

### 1. **Employer Portal (Verify Credentials)**
*   Go to **"Employer Portal"** tab.
*   This is where validation happens.

### 2. **Request / Upload Credential**
*   Go to **"Request / Upload"** tab.
*   Enter your Name and Institution Name (e.g., "University of Tech").
*   Upload a dummy PDF/Image certificate.
*   Click **Submit**.
*   Confirm the transaction in MetaMask.
*   *Result*: A new Credential is minted (Tokenized) on the blockchain.

### 3. **AI Career Assistant**
*   Go to **"AI Career Assistant"** tab.
*   **Upload the Resume** provided in the project files (or any dummy PDF resume).
*   Enter a **Desired Role** (e.g., "Full Stack Developer").
*   Click **"Analyze & Find Jobs"**.
*   *Result*: AI will scan your resume, highlight missing skills, and generate **3 Live Job Matches**.

### 4. **AI Interview Coach** (NEW!)
*   Go to **"Interview Prep"** tab.
*   Enter a Target Role (e.g., "React Developer").
*   Click **Start Mock Interview**.
*   The AI will ask you a technical question.
*   Type your answer -> Click **Submit**.
*   *Result*: AI gives you a Score (0-10) and detailed feedback on how to improve.

---

## 🆘 Troubleshooting

*   **"Metamask RPC Error"**: Ensure `npx hardhat node` is running in a terminal.
*   **"AI Error / Timeout"**: Ensure `ollama serve` is running and you have pulled `phi3:mini`.
*   **"Contract not found"**: Ensure you ran the deploy script *after* starting the node.

Enjoy building your career with **EduCredNexus**! 🚀
