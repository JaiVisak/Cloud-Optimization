# AI Cloud Optimization Management System

This repository implements a production-quality full-stack console called the **AI Cloud Optimization Management System** following a modern cloud console architecture (similar to AWS Console/Azure Portal).

## System Architecture

```mermaid
graph TD
    Client[React.js Frontend client/] -->|Axios REST| NodeServer[Express.js Server server/]
    Client -->|Socket.io WebSockets| NodeServer
    NodeServer -->|Telemetry Data| MongoDB[(MongoDB Database)]
    NodeServer -->|HTTP Request| PyAIService[FastAPI Service ai-service/]
    PyAIService -->|Forecasts & Recommendations| NodeServer
```

---

## Directory Modules

- **`client/`**: React.js (Vite) single-page console using Tailwind CSS v4, Framer Motion, and Recharts.
- **`server/`**: Express.js server providing role authorization, database collections, simulation engine tick loop, and Socket.io broadcasts.
- **`ai-service/`**: Python FastAPI app implementing statistical forecasting and right-sizing optimization recommendations.

---

## Setup & Startup Instructions

### 1. Requirements
Ensure you have the following installed:
- Node.js (v18+)
- Python (v3.9+)
- MongoDB running locally on port `27017`

### 2. Backend Setup
1. Move to the server folder:
   ```bash
   cd server
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   *The server seeds mock cloud resources and begins ticking telemetry metrics automatically every 5 seconds.*

### 3. AI Service Setup
1. Navigate to the AI service directory:
   ```bash
   cd ai-service
   ```
2. Create virtual environment and install packages:
   ```bash
   python -m venv venv
   source venv/bin/activate  # Or venv\Scripts\activate on Windows
   pip install -r requirements.txt
   ```
3. Run the FastAPI application:
   ```bash
   python api.py
   ```
   *The Python service starts listening on port `8000`.*

### 4. Frontend Setup
1. Navigate to the client directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Boot the Vite hot-reloading dev server:
   ```bash
   npm run dev
   ```
   *The frontend dashboard console opens on `http://localhost:5173`.*

---

## Default Administrator Logins
The database automatically seeds a set of cloud resource elements. 
To sign in, register a new user:
- **Registration Role selection**: Pick **Admin** (or default to Admin if it's the very first user created in the database).
- **Email OTP verification**: Enter the 6-digit verification code printed in the Express server terminal logs.
