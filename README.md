# HR Analytics Dashboard 

## Features

- **Dashboard** - View company information and today's attendance logs
- **Attendance Tracking** - Submit daily attendance with employee ID and present/absent toggle
- **LocalStorage Sync** - Data persists between page navigations
- **Responsive Design** - Works on desktop, tablet, and mobile devices
- **Navigation** - Easy routing between Dashboard and Attendance pages

## Installation

```bash
# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm build
```

## Project Structure

```
empMan-react/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Header.jsx      # Header with date display
│   │   ├── Footer.jsx      # Navigation footer
│   │   ├── Dashboard.jsx   # Main dashboard with logs
│   │   └── Attendance.jsx  # Attendance form page
│   ├── App.jsx             # Main app routing
│   ├── App.css             # Global styles
│   ├── attendance.css      # Attendance-specific styles
│   └── index.js            # React entry point
├── package.json
└── README.md
```

## Usage

1. **Dashboard Page**: View office images and today's attendance logs
2. **Attendance Page**: Enter employee ID and toggle Present/Absent status
3. **Data Storage**: All submissions are saved to browser's localStorage

## Technologies

- React 18+
- React Router DOM
- CSS3 with CSS Variables
- LocalStorage API

## Styling

The project uses a minimalist design with:
- Accent green: #2ec4b6
- Accent red: #e71d36
- Clean, professional typography
- Responsive grid layouts
"# employee-management" 
