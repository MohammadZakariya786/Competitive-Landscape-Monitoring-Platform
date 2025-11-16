## Video Link

YouTube(Unlisted):https://www.youtube.com/watch?v=fPL2p9JyUAc

---

# Competitor Monitoring Platform

A full-stack web application to monitor competitor websites and RSS feeds, detect changes, classify updates, and identify trends. This platform automatically scrapes content, processes updates, and provides meaningful insights to the user.

---

## Table of Contents

- [Project Overview](#project-overview)  
- [Tech Stack](#tech-stack)  
- [Architecture](#architecture)  
- [Features](#features)  
- [Setup Instructions](#setup-instructions)  
- [Approach & Key Decisions](#approach--key-decisions)  
- [Usage](#usage)  
- [Future Improvements](#future-improvements)

---

## Project Overview

The platform helps businesses track competitor updates in near real-time. It supports:

- Scraping competitor websites (HTML)  
- Fetching RSS feed updates  
- Detecting content changes  
- Classifying updates by type and impact  
- Detecting trends based on recent updates  
- Secure user registration and login  
- Multi-user isolation of updates

---

## Tech Stack

**Backend:**

- Node.js + Express  
- MongoDB + Mongoose  
- Axios + Cheerio for scraping  
- XML2JS for RSS parsing  
- JSON Web Token (JWT) for authentication  
- Node-Cron for scheduled scraping  
- Express-rate-limit for request throttling  

**Frontend:**

- React + Vite  
- TailwindCSS  
- Recharts + Chart.js for visualization  
- React Toastify for notifications  
- SweetAlert2 for alerts

---

## Architecture

```text
Frontend (React)
  |
  | HTTP Requests
  v
Backend (Express)
  |
  |-- Auth: register, login (JWT)
  |-- Competitors: CRUD operations
  |-- Updates: fetch recent / impact / all
  |
  |-- Services:
  |     - scraper.js (HTML)
  |     - socialScraper.js (RSS & images)
  |     - changeDetector.js
  |     - classifier.js
  |     - trendDetector.js
  |
  |-- CronJobs:
  |     - runScan(): HTML / RSS scan every 10 mins
  |
MongoDB (Data Storage)
  |
  |-- Users
  |-- Competitors
  |-- Updates


##Features

- User Management: Register/login with secure password hashing.

- Competitor Management: Add, list, delete competitor websites or RSS feeds.

- Automated Scanning: HTML and RSS feed scraping.

- Change Detection: Detect content changes and classify severity.

- Trend Detection: Identify trends based on multiple updates in 24 hours.

- Manual Scan: Trigger scan on-demand from API endpoint.

- Secure API: JWT authentication, rate limiting, and proper error handling.


## Setup Instructions

1. Clone Repository
    git clone <repository-url>
    cd competitor-monitor

2. Backend Setup
    cd backend
    npm install


Environment Variables (.env):

PORT=5000
MONGO_URI=<your_mongodb_connection_string>
JWT_SECRET=<your_jwt_secret>
CRON_SCHEDULE=*/10 * * * *
SCRAPER_USER_AGENT=Mozilla/5.0 (Windows NT 10.0; Win64; x64)


Run Backend:

npm run dev

3. Frontend Setup
    cd frontend
    npm install
    npm run dev


## Approach & Key Decisions

- Automated Scraping: Used Axios + Cheerio to extract meaningful content while removing scripts, ads, and unwanted elements.

- RSS Support: Supports both RSS and Atom formats for broader coverage.

- Change Detection: SHA1 hashing + word-level comparison for efficient diff detection.

- Classification: Regex-based classifier for pricing, release, campaign, feature, other.

- Trend Detection: Checks last 24h updates to identify frequent update types.

- Cron Job: Node-Cron runs every 10 minutes for automatic monitoring; manual trigger supported.

- Security:

    JWT authentication for users

    Rate limiting to prevent abuse

    Password hashing with bcrypt

- Scalability: Modular services (scraper, classifier, detector) make adding new sources easy.

- Error Handling: Centralized middleware for consistent API responses.


## Usage

- Register a new user via /api/auth/register.

- Login via /api/auth/login to get JWT token.

- Use token to create competitors via /api/competitors.

- Fetch updates via /api/updates/recent or /api/updates/impact.

- Manually trigger a scan via /api/competitors/scan/manual.



## Future Improvements

- Add notification system for critical updates.

- Implement user-specific dashboards with charts and trends.

- Enhance classifier using ML/NLP for higher accuracy.

- Support multi-language scraping.

- Store historical snapshots for analytics.