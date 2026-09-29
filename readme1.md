You need two terminals running simultaneously.

Terminal 1 — Start MongoDB (if not running as a service)
bash
# Terminal 1 — Backend
cd "c:\Users\LENOVO\Documents\Secure Chat Application\backend"
npm run dev

Terminal 2 — Start the backend
bash
# Terminal 2 — Frontend
cd "c:\Users\LENOVO\Documents\Secure Chat Application\web"
npm run dev

To open in the other devices or share you can use ngrok

# Terminal 3 — ngrok (tunnel ONLY the frontend port)
ngrok http 5173
