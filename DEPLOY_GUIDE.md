# Free Open-Source Deployment Guide (with MongoDB Data)

This project includes everything needed to deploy for **free** using open-source Docker or Render.com + MongoDB Atlas Free Tier (M0).

## 1. Free Database: MongoDB Atlas (512MB Free Forever)
1. Create a free account at https://www.mongodb.com/cloud/atlas
2. Create an **M0 Free** cluster and copy your connection string (`mongodb+srv://...`).
3. Import your exported local products & discounts into Atlas:
   ```bash
   MONGO_URI="mongodb+srv://YOUR_ATLAS_URI/srilaxmi" node server/import_db.js
   ```
   *(All products & discounts are saved in `server/seed_data.json`.)*

## 2. Option A: Free Hosting on Render.com (No Credit Card)
1. Push this repository to GitHub (make sure `server/.env` is NOT pushed — `.gitignore` excludes it).
2. Go to https://render.com → **New** → **Blueprint** (or **Web Service** using the `Dockerfile`).
3. Set Environment Variables:
   - `MONGO_URI`: your MongoDB Atlas connection string
   - `JWT_SECRET`: any long random string
   - `EMAIL_USER`: your Gmail address
   - `EMAIL_PASS`: your 16-character Gmail App Password
4. Deploy! Render builds both the React frontend and Express backend into one URL.

## 3. Option B: Self-Host Anywhere with Open-Source Docker
```bash
docker compose up -d --build
docker compose exec app node server/import_db.js
```
Open `http://localhost:5000`.
