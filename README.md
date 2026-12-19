### 2. `harvestlink-backend`


# HarvestLink Board — Backend

## Project Overview
HarvestLink Board is a full-stack web application designed to reduce post-harvest spoilage by connecting local farmers, buyers, and agricultural educators. This repository contains the Node.js and Express REST API backed by a PostgreSQL database.

---

## Deployment Links
- **Backend API (Render):** `[https://harvestlink-backend-6zwk.onrender.com]`
- **Frontend (GitHub Pages):** `[https://github.com/Selorm-A232/harvestlink-frontend.git]`
- **Frontend (Render):** `[https://harvestlink-frontend-ej7v.onrender.com]`
- **Backend (Github):** `[https://github.com/Selorm-A232/harvestlink-backend.git]`

---

## Test Login Details

- **Farmer:** `Email: [Lebron@gmail.com]` | `Password: [Damian_thebest]`
- **Buyer:** `Email: [andrew@gmail.com]` | `Password: [Damian_handsome]`
- **Educator:** `Email: [jay@gmail.com]` | `Password: [Damian_awesome]`

---

## Feature Checklist
- [x] Express.js REST API server with CORS and JSON middleware
- [x] PostgreSQL connection using `pg` and environment variables (`.env`)
- [x] Authentication routes for registration, login, and profile lookup (`/api/auth`)
- [x] Produce listings routes for farmers (`/api/listings`)
- [x] Buyer inquiry creation and retrieval routes (`/api/inquiries/buyer/:buyerId`)
- [x] Storage guides routes for educators (`/api/guides`)
- [x] End-to-end persistence verified across all three user roles

---

## Installation Instructions (Run Locally)
1. Clone this repository:
   ```bash
   git clone [https://github.com/](https://github.com/)<Selorm-A232>/harvestlink-backend.git
   cd harvestlink-backend
   
2. Install dependencies : 
npm install express pg dotenv cors

3. Create a .env file in the root directory and add your PostgreSQL connection string and port:
  PORT=5000
DATABASE_URL= ["your_postgresql_connection_string"]

4. Ensure your PostgreSQL tables (users, listings, inquiries, guides) exist in your database.

5. Start the server:
node server.js (Or npm start if configured in package.json.)

6. Verify the API endpoints in Thunder Client or Postman (e.g., GET http://localhost:5000/api/inquiries/buyer/7).

## AI Accountability & Attribution Log
1st
AI tool: Gemini
Task Assisted: Debugging REST API route errors (e.g., Cannot GET /api/inquiries), field mismatches (seller_id vs farmer_id), and SQL query verification
What I modified/Verified myself: GET /api/inquiries/buyer/:buyerId responses in Thunder Client, and confirmed database persistence for all roles.

2nd
AI tool: Gemini
Task Assisted: Structuring the README.md template
What I modified/verified myself: Added my actual repository URLs, environment setup instructions, and personal reflection.

## Personal Reflection:

During backend verification, hitting GET /api/inquiries in Thunder Client returned a Cannot GET error because my router retrieved by buyer ID (/api/inquiries/buyer/:buyerId). I went to the webpage, inspected it and Used the SQL JOIN query to checking which buyer_id was actually stored in localStorage helped me verify that PostgreSQL was correctly persisting and filtering inquiries per user, even with non-sequential SERIAL IDs caused by earlier failed test inserts.
