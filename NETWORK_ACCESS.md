# 🌐 How to Access EduCredNexus from Other Devices

To use this DApp from your Phone or another Laptop on the same Wi-Fi, follow these steps.

## 1. Find your Host IP Address
First, find the Local IP address of your main computer (where the code is running).

*   **Mac/Linux**: Open terminal and type `ifconfig | grep "inet " | grep -v 127.0.0.1`.
    *   Look for something like `192.168.1.x`.
*   **Windows**: Open command prompt and type `ipconfig`.
    *   Look for "IPv4 Address".

*Let's assume your IP is `192.168.1.15` for this guide.*

---

## 2. Start Services for Network Access

You need to restart your services with special flags to allow external connections.

### A. Start Hardhat Node (Backend)
Stop your current node (Ctrl+C) and run:
```bash
npx hardhat node --hostname 0.0.0.0
```

### B. Start Frontend
Stop your current frontend (Ctrl+C) and run:
```bash
npm run dev
```
(I have updated this script to automatically use `--host` now).
*   It should say: `Network: http://192.168.1.15:5173/`

### C. Start Ollama (AI)
Ollama blocks external connections by default. To allow your phone to use the AI:
1.  Stop Ollama.
2.  Run it with the host variable:
    ```bash
    OLLAMA_HOST=0.0.0.0 ollama serve
    ```

---

## 3. Connect from Mobile / Other PC

### Step 1: Open the App
On your phone's browser, type: `http://192.168.1.15:5173` (Replace with your actual IP).
*   You should see the EduCredNexus Dashboard!

### Step 2: Connect MetaMask on Mobile
1.  Install **MetaMask App** on your phone.
2.  Open the App browser (or configure the wallet network).
3.  **Add Network**:
    *   **Network Name**: My Local PC
    *   **RPC URL**: `http://192.168.1.15:8545`  <-- Important! Use PC's IP, not localhost.
    *   **Chain ID**: `31337`
    *   **Symbol**: ETH
4.  **Import Account**:
    *   Import the same **Private Key** (Account #0) from your PC's Hardhat terminal into your Mobile MetaMask.

### Step 3: Enjoy!
Now you can Request Credentials, Chat with the AI Interview Coach, and Verify certificates right from your phone!
