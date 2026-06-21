# Employee Leave Management System

A full-stack TypeScript application for managing employee leave requests, built with React, Vite, Express, and Tailwind CSS.

## Features

- 👥 Employee management and profiles
- 📋 Leave request management
- 📊 Analytics and dashboard
- 🎨 Modern UI with Tailwind CSS
- 🚀 Built with React 19 & TypeScript
- 🔧 Express backend server

## Tech Stack

- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS
- **Backend**: Express.js, Node.js
- **Build Tool**: esbuild
- **AI Integration**: Google GenAI

## Prerequisites

- Node.js 18+
- npm or yarn

## Local Development

1. **Install dependencies**:
```bash
npm install
```

2. **Set up environment variables**:
```bash
cp .env.example .env.local
# Edit .env.local and add your configuration
```

3. **Run development server**:
```bash
npm run dev
```

The application will be available at `http://localhost:5000`

## Build & Production

1. **Build the application**:
```bash
npm run build
```

2. **Start production server**:
```bash
npm start
```

## Project Structure

```
.
├── src/                    # React components & frontend
│   ├── components/        # Reusable React components
│   ├── App.tsx           # Main app component
│   ├── main.tsx          # Entry point
│   ├── index.css         # Global styles
│   └── types.ts          # TypeScript types
├── data/                  # JSON data files
│   ├── employees.json    # Employee data
│   └── leaves.json       # Leave records
├── server.ts             # Express backend
├── vite.config.ts        # Vite configuration
├── tsconfig.json         # TypeScript config
└── package.json          # Dependencies
```

## Deployment

### Deploy to Render.com
1. Push to GitHub
2. Connect your GitHub repo in Render Dashboard
3. Set build command: `npm run build`
4. Set start command: `npm start`
5. Add environment variables

### Deploy to Railway
1. Connect GitHub repository
2. Railway auto-detects Node.js
3. Set build command: `npm run build`
4. Environment variables can be set in dashboard

### Deploy to Google Cloud Run
1. Create Dockerfile
2. Build and push to Container Registry
3. Deploy to Cloud Run

## Environment Variables

Required environment variables (see `.env.example`):
- `VITE_API_URL` - Backend API URL
- Any API keys for third-party services

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run clean` - Clean build artifacts
- `npm run lint` - Run TypeScript linter

## API Endpoints

Backend runs on port 5000 and serves the React frontend.

## Contributing

Feel free to submit issues and enhancement requests!

## License

MIT
