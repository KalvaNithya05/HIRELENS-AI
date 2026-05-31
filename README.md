# HireLens AI

## Overview

HireLens AI is a full-stack AI-inspired video interview platform built using the MERN stack. The platform enables candidates to complete asynchronous video interviews while allowing recruiters to review candidate information, interview recordings, responses, and interview timeline events through a centralized dashboard.

The system focuses on improving the efficiency of first-round candidate screening by replacing repetitive manual interviews with a structured digital interview workflow.

---

# Problem Understanding

Recruiters often spend a significant amount of time conducting first-round screening interviews. As the number of applicants increases, manually scheduling and conducting interviews becomes difficult to scale.

HireLens AI addresses this challenge by providing:

* A guided interview experience for candidates
* Automated collection of interview responses
* Video recording and storage
* Recruiter dashboard for reviewing submissions
* Timeline-based interview activity tracking

This allows recruiters to evaluate candidates asynchronously while maintaining a complete record of interview activity.

---

# Key Features

## Candidate Features

* Candidate onboarding
* Hardware readiness check
* Camera and microphone verification
* Video interview recording
* Multi-question interview workflow
* Interview completion summary
* Session persistence using localStorage

## Recruiter Features

* Recruiter dashboard
* Candidate search and filtering
* Candidate detail page
* Interview response review
* Video playback
* Timeline event tracking
* Interview status monitoring

---

# System Architecture

## Frontend

Technology:

* React
* Vite
* React Router
* Axios
* Tailwind CSS

Frontend Responsibilities:

* Candidate onboarding
* Hardware validation
* Interview recording
* Dashboard rendering
* Candidate review pages
* API communication

---

## Backend

Technology:

* Node.js
* Express.js
* Multer

Backend Responsibilities:

* Candidate management
* Response management
* Event tracking
* Video uploads
* Static file serving
* Database operations

---

## Database

Technology:

* MongoDB Atlas
* Mongoose

Collections:

### Candidates

Stores:

* Candidate name
* Email
* Status
* Score
* Start time

### Responses

Stores:

* Candidate reference
* Question
* Answer number
* Video URL
* Transcript placeholder

### Events

Stores:

* Candidate reference
* Event type
* Timestamp
* Additional details

---

# High-Level Architecture

Candidate
↓
React Frontend
↓
Axios API Requests
↓
Express Backend
↓
MongoDB Atlas

Video Flow:

MediaRecorder API
↓
Recorded Video
↓
Multer Upload
↓
server/uploads
↓
Video URL Saved in MongoDB
↓
Recruiter Dashboard Playback

Event Flow:

Interview Started
↓
Recording Started
↓
Recording Stopped
↓
Answer Submitted
↓
Interview Completed
↓
Events Collection
↓
Recruiter Timeline View

---

# Media Flow

Current MVP Implementation:

Frontend (MediaRecorder API)
↓
Video Recording
↓
Backend Upload Endpoint
↓
Local File Storage (server/uploads)
↓
Video Path Saved in MongoDB
↓
Dashboard Video Playback

Future Production Enhancement:

Frontend
↓
Cloud Storage (S3 / R2)
↓
Speech-to-Text Service
↓
AI Evaluation Pipeline

---

# Event Tracking Flow

The platform tracks interview activity through event logging.

Supported Events:

* INTERVIEW_STARTED
* QUESTION_STARTED
* RECORDING_STARTED
* RECORDING_STOPPED
* ANSWER_SUBMITTED
* INTERVIEW_COMPLETED
* WINDOW_BLUR
* WINDOW_FOCUS

These events provide recruiters with additional context about candidate behavior during interviews.

---

# Technical Decisions & Tradeoffs

## Why MERN Stack?

The MERN stack enables rapid full-stack development using JavaScript across both frontend and backend.

Benefits:

* Faster development
* Unified language
* Strong community support
* Easy integration with MongoDB

---

## Why MongoDB?

Interview data contains flexible structures such as responses and timeline events.

MongoDB provides:

* Flexible schema design
* Easy scalability
* Fast development workflow

---

## Why Local Video Storage?

For the MVP, interview videos are stored locally on the server.

Advantages:

* Faster implementation
* Reduced complexity
* Easier debugging

Tradeoff:

* Not ideal for large-scale deployments

Future versions can migrate to cloud object storage.

---

## Why Event Tracking?

Traditional interview systems only store answers.

HireLens AI additionally stores behavioral events to provide recruiters with more interview context.

---

# Failure Scenarios & Edge Cases

The system considers several possible failure scenarios:

### Network Interruptions

Risk:

* Failed API requests
* Incomplete uploads

### Camera Disconnect

Risk:

* Missing video stream

### Microphone Disconnect

Risk:

* Missing audio recording

### Empty Media Recordings

Risk:

* Invalid submissions

### Invalid Candidate IDs

Risk:

* Data inconsistency

### Browser Refresh

Risk:

* Session interruption

### Duplicate Submissions

Risk:

* Duplicate database entries

---

# Recovery Mechanisms

## Session Persistence

Candidate information is stored using localStorage.

Benefits:

* Prevents accidental loss of candidate information
* Improves resilience against page refreshes

---

## Validation

Frontend and backend validation prevent invalid data from being stored.

---

## Upload Protection

Uploaded files are validated before persistence.

---

## Error Handling

The system provides:

* Frontend error messages
* Backend error responses
* Validation feedback

---

# Product Thinking

## Candidate Experience

The Hardware Check page ensures:

* Camera access
* Microphone access
* Device readiness

before the interview begins.

This reduces technical issues during the interview process.

---

## Recruiter Experience

Recruiters can:

* Search candidates
* Filter interview status
* Review responses
* Watch recordings
* View timeline events

without navigating multiple systems.

---

## Suspicious Activity Tracking

Window focus and blur events are recorded to provide additional interview context.

These events can help identify potential interview interruptions.

---

# Scalability Considerations

Current MVP works well for moderate usage.

Potential bottlenecks at scale:

* Local video storage
* Single backend instance
* Large video uploads

Future improvements:

* Cloud storage (AWS S3 / Cloudflare R2)
* Distributed processing
* Background job queues
* AI-powered transcription
* Auto-scaling infrastructure

---

# Observability & Debugging

Current debugging strategy:

* Backend console logging
* API error responses
* MongoDB inspection
* Browser developer tools

Future improvements:

* Centralized logging
* Error monitoring
* Analytics dashboards
* Performance tracking

---

# AI Usage Documentation

AI Tools Used:

* ChatGPT
* GitHub Copilot

AI Assisted With:

* UI scaffolding suggestions
* API boilerplate guidance
* Database schema discussions
* Architecture discussions
* Documentation drafting

Human Decisions:

* HireLens AI concept
* Interview workflow design
* Dashboard design
* Timeline event feature
* Database structure
* Feature prioritization
* Testing and debugging
* Final implementation decisions

All generated suggestions were reviewed, modified, tested, and integrated manually.

---

# Installation

## Backend

```bash
cd server
npm install
npm run dev
```

## Frontend

```bash
cd client
npm install
npm run dev
```

---

# Environment Variables

Backend (.env)

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
```

Frontend (.env)

```env
VITE_API_BASE_URL=http://localhost:5000
```

---

# Future Enhancements

* AI-generated interview questions
* Speech-to-text transcription
* Automated candidate scoring
* Resume parsing
* Recruiter authentication
* Role-based access control
* Cloud video storage
* Advanced analytics
* Real-time interview monitoring

---

# Conclusion

HireLens AI demonstrates a complete end-to-end interview workflow built using the MERN stack. The platform provides candidates with a structured interview experience while giving recruiters a centralized interface for reviewing interview recordings, responses, and timeline events.

---

## Live Demo

### Candidate Application

Access the candidate interview platform:

**URL:** https://hirelens-ai-xi.vercel.app/

### Recruiter Dashboard

Access the recruiter review dashboard:

**URL:** https://hirelens-ai-xi.vercel.app/dashboard

### Backend API

Backend service hosted on Render:

**URL:** https://hirelens-ai-bqqy.onrender.com

---

## Demo Walkthrough

### Candidate Flow

1. Open the application
2. Enter candidate details
3. Complete the hardware check
4. Record interview responses
5. Submit the interview
6. View completion summary

### Recruiter Flow

1. Open the Recruiter Dashboard
2. View candidate submissions
3. Search and filter candidates
4. Open candidate details
5. Review interview responses
6. Watch recorded interview videos
7. View interview timeline events

---

## Deployment Information

| Service  | Platform      | URL                                   |
| -------- | ------------- | ------------------------------------- |
| Frontend | Vercel        | https://hirelens-ai-xi.vercel.app/    |
| Backend  | Render        | https://hirelens-ai-bqqy.onrender.com |
| Database | MongoDB Atlas | Cloud Hosted                          |

