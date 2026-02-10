# Personal Dashboard

A clean, minimal dashboard for managing your day. No subscriptions, no dependencies, just works.

## What's Included

```
Dashboard/
├── index.html     # Main dashboard page
├── style.css      # Styling
├── script.js      # Data fetching & interactivity
└── README.md      # This file
```

## Features

- 📅 Today's calendar events (via icalBuddy)
- ✅ Tasks from Apple Reminders
- 💰 Gumroad sales overview
- 📝 Quick notes (saved locally)
- 🔗 Customizable quick links
- 💹 Income stream tracker
- 🎯 Daily focus area

## How to Use

### Option 1: Open Directly
1. Double-click `index.html` to open in your browser
2. Bookmark it for easy access

### Option 2: Set as Homepage
Set `index.html` as your browser's homepage for instant access each day.

### Option 3: Host on GitHub Pages (Free)
```bash
# Create a git repository and push to GitHub
git init
git add .
git commit -m "Initial dashboard"
gh repo create dashboard --public --source=.
git push origin main

# Enable GitHub Pages in repository settings
# Your dashboard will be live at: username.github.io/dashboard
```

## Editing the Dashboard

### Quick Edits (Within Dashboard)
Click the **Edit** button to customize:
- Today's focus area
- Quick links
- Income streams

### Deep Customization
Edit these files directly:

**`index.html`**
- Add/remove sections
- Change layout
- Modify widget positions

**`style.css`**
- Change colors
- Adjust spacing
- Modify fonts

**`script.js`**
- Connect new APIs
- Add data sources
- Modify data fetching

## Data Sources

### Apple Calendar
Uses `icalBuddy` (already installed):
```bash
/opt/homebrew/Cellar/ical-buddy/1.10.1_1/bin/icalBuddy eventsToday
```

### Apple Reminders
Uses `remindctl` (already installed):
```bash
remindctl today --json
```

### Gumroad
To enable sales tracking, add your API key to `script.js`:
```javascript
const CONFIG = {
    gumroadApiKey: 'YOUR_API_KEY_HERE'
};
```

## Browser Compatibility

Works best in:
- Chrome/Edge
- Safari
- Firefox

## Notes

- Notes are saved to your browser's local storage
- Dashboard data is stored locally on your machine
- No cloud sync (your data stays yours)
- Fully offline-capable once loaded

## Customization Requests

Want something changed? Just ask.
