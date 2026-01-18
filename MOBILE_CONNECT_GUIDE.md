# 📱 Definitive Guide to Connecting Mobile

Since public tunneling services are blocked or unstable on your network, the **ONLY reliable way** to connect is using your **Local Wi-Fi Network**.

Please follow these 3 steps exactly. 99% of "Connection Failed" issues are due to Step 2.

### ✅ Step 1: Verify Connections
*   **Computer**: Must be connected to Wi-Fi (not Ethernet if phone is on Wi-Fi).
*   **Phone**: Must be on the **SAME Wi-Fi network**.
*   *Test*: Disable 4G/5G data on your phone temporarily to force it to use Wi-Fi.

### ✅ Step 2: The Firewall (Critical!)
Your Mac's firewall is likely blocking your phone. To fix this:

1.  Open **System Settings** on your Mac.
2.  Go to **Network** -> **Firewall**.
3.  **Turn Firewall OFF** temporarily.
    *   *Or go to Options -> Allow incoming connections for `node` and `npm`.*

### ✅ Step 3: Connect
On your phone's browser, type exactly:
**`http://10.97.36.126:5173`**

---

### 🟢 Test if it works
If the page loads, you are good!
If it *still* doesn't load:
*   Your router might have "Client Isolation" enabled (common in Cafes/Offices).
*   **Solution:** Create a **Personal Hotspot** on your phone -> Connect your Laptop to it -> Check new IP -> Connect.
