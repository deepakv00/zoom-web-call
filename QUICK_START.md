# Zoom Clone - Quick Start Guide

Get up and running in 5 minutes!

## Installation

```bash
# Clone repository (if using Git)
git clone <repository-url>
cd zoom-clone

# Install dependencies
pnpm install
# or: npm install / yarn install
```

## Running Locally

```bash
# Start development server
pnpm dev

# Open in browser
# http://localhost:3000
```

The app will automatically reload as you make changes.

## Exploring the App

### 1. Dashboard (`/`)
- **See:** Upcoming and recent meetings, quick action cards
- **Do:** Click on any meeting card or action card to navigate

### 2. Start Instant Meeting (`/instant-meeting`)
- **See:** Form to create a meeting
- **Do:** Enter title, click "Start Meeting"
- **Result:** Taken to meeting room with participants

### 3. Schedule Meeting (`/schedule`)
- **See:** Form to plan a meeting
- **Do:** Fill date, time, duration, click "Schedule"
- **Result:** Meeting added to upcoming list

### 4. Join Meeting (`/join`)
- **See:** Room ID input field
- **Do:** Enter any room ID from the examples
- **Result:** Joined meeting room

### 5. Meeting Room (`/meeting/[id]`)
- **See:** Participant video grid, meeting toolbar
- **Do:** Toggle video/audio, view participants, end call
- **Result:** Full meeting interface experience

### 6. Settings (`/settings`)
- **See:** Notification, privacy, audio/video settings
- **Do:** Change preferences (UI only for demo)

## Key Features to Try

### Meeting Management
```
✓ Start instant meeting
✓ Schedule for future
✓ Join with room code
✓ View all meetings
✓ Participant management
```

### UI/UX Features
```
✓ Responsive mobile design
✓ Smooth animations
✓ Dark theme ready
✓ Accessibility features
✓ Professional layout
```

### Navigation
```
✓ Sidebar navigation (click menu icon on mobile)
✓ Quick action cards
✓ Meeting cards with details
✓ Settings panel
✓ Navbar with profile
```

## Keyboard Shortcuts

While in the app:
- `Cmd/Ctrl + K` - Quick command palette (if added)
- `Tab` - Navigate elements
- `Enter` - Submit forms
- `Esc` - Close modals

## Mobile Testing

### Test on Mobile Device

1. **Using localhost:**
   ```bash
   # Find your IP address
   ifconfig | grep inet
   
   # Open on mobile
   # http://<your-ip>:3000
   ```

2. **Using ngrok (public tunnel):**
   ```bash
   ngrok http 3000
   # Use the URL provided on mobile
   ```

### Browser DevTools

1. Open DevTools: `F12` or `Cmd+Option+J`
2. Toggle mobile view: `Cmd+Shift+M`
3. Test different devices: iPhone, iPad, Android
4. Check responsive design at all breakpoints

## Development Commands

```bash
# Start dev server
pnpm dev

# Build for production
pnpm build

# Run production build locally
pnpm start

# Lint code
pnpm lint

# Type check
pnpm tsc

# Clean build
pnpm clean
```

## File Structure Quick Reference

```
src/
├── app/
│   ├── page.tsx              ← Dashboard (start here!)
│   ├── instant-meeting/      ← Create meeting
│   ├── schedule/             ← Schedule meeting
│   ├── join/                 ← Join meeting
│   ├── meeting/[id]/         ← Meeting room
│   ├── settings/             ← Settings page
│   └── layout.tsx            ← Root layout
├── components/
│   ├── navbar.tsx            ← Top nav
│   ├── sidebar.tsx           ← Side nav
│   ├── meeting-card.tsx      ← Meeting display
│   ├── action-card.tsx       ← Quick actions
│   ├── participant-card.tsx  ← Participant video
│   ├── meeting-toolbar.tsx   ← Meeting controls
│   └── ui/                   ← UI components
└── lib/
    ├── store.ts              ← State management
    ├── mock-data.ts          ← Demo data
    └── utils.ts              ← Helpers
```

## Common Tasks

### Change Colors/Theme

Edit `/app/globals.css` and modify the CSS variables:

```css
:root {
  /* Change primary color */
  --primary: oklch(0.47 0.18 264); /* Blue */
  /* Change secondary color */
  --secondary: oklch(0.48 0.16 259); /* Indigo */
}
```

### Add New Meeting

Edit `/lib/mock-data.ts` and add to `mockMeetings` array:

```typescript
{
  id: 'new-1',
  title: 'My Meeting',
  type: 'scheduled',
  startTime: Date.now() + 3600000,
  duration: 3600000,
  participants: [mockParticipants[0]],
  roomId: 'room-new'
}
```

### Add New Page

1. Create new folder: `app/new-page/`
2. Create file: `app/new-page/page.tsx`
3. Add component code with navbar/sidebar
4. Add link to sidebar navigation in `components/sidebar.tsx`

### Modify Navigation

Edit `components/sidebar.tsx` to add/remove navigation links:

```typescript
const links = [
  { href: '/', label: 'Dashboard', icon: Video },
  { href: '/instant-meeting', label: 'Instant Meeting', icon: Phone },
  // Add more links here...
]
```

## Debugging Tips

### View Console Errors
```
Open DevTools → Console tab
Look for red error messages
```

### Check Network Requests
```
DevTools → Network tab
Make requests (navigate, click buttons)
See what's being loaded
```

### Inspect Elements
```
DevTools → Elements tab
Right-click → Inspect
See HTML structure
```

### View Component State
```
DevTools → Sources tab
Add breakpoints in code
Step through execution
```

## Performance Tips

### Speed Up Dev Server
```bash
# Restart with turbopack
pnpm dev --turbopack
```

### Check Build Size
```bash
# Build and analyze
pnpm build
pnpm analyze  # If analyze script exists
```

### Optimize Images
Images used are from DiceBear API, no local images to optimize.

## Deployment Quick Reference

### Deploy Frontend to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Login and deploy
vercel login
vercel deploy --prod
```

### Deploy Backend

Follow instructions in `BACKEND_SETUP.md` and `DEPLOYMENT.md`

## Troubleshooting

### Port 3000 Already in Use
```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 <PID>

# Or use different port
PORT=3001 pnpm dev
```

### Build Fails
```bash
# Clear cache and rebuild
pnpm clean
pnpm install
pnpm build
```

### Styling Not Applied
```bash
# Ensure Tailwind is running
# Should auto-reload on CSS changes
# Try hard refresh: Cmd+Shift+R or Ctrl+Shift+R
```

### State Not Persisting
```bash
# Check browser localStorage
DevTools → Application → Local Storage
Look for 'zoom-meeting-store' key
```

## IDE Setup

### VS Code Extensions (Recommended)

```json
{
  "extensions": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "bradlc.vscode-tailwindcss",
    "ms-vscode.vscode-typescript-next",
    "unifiedjs.vscode-mdx"
  ]
}
```

### VS Code Settings

```json
{
  "editor.formatOnSave": true,
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "tailwindCSS.experimental.classRegex": [
    ["clsx\\(([^)]*)\\)", "(?:'|\"|`)([^']*)(?:'|\"|`)"]
  ]
}
```

## Next Steps

1. ✅ **Run locally** - `pnpm dev`
2. ✅ **Explore app** - Click through all pages
3. ✅ **Read docs** - Check README.md and other docs
4. ✅ **Customize** - Modify colors, add features
5. ✅ **Deploy** - Push to Vercel
6. ✅ **Add backend** - Follow BACKEND_SETUP.md

## Resources

- **Docs**: README.md, PROJECT_SUMMARY.md
- **Backend**: BACKEND_SETUP.md
- **Deployment**: DEPLOYMENT.md
- **React**: https://react.dev
- **Next.js**: https://nextjs.org
- **Tailwind**: https://tailwindcss.com

## Got Questions?

1. Check the documentation files
2. Review the code comments
3. Check component prop types
4. Look at similar implementations

---

**Ready to build? Run `pnpm dev` and start exploring! 🚀**
