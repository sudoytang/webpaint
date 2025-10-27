# WebPaint

A minimal real-time collaborative whiteboard tool built with Node.js and WebSocket.

## Features

- Real-time collaborative drawing
- Multiple color options
- Adjustable brush size
- Eraser tool with visual cursor
- Room-based sessions
- Canvas state synchronization for new users

## Quick Start

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
node server.js
```

3. Open your browser and go to:
```
http://localhost:3000
```

## Usage

- **Drawing**: Click and drag to draw
- **Colors**: Click on color circles to change brush color
- **Size**: Use the slider to adjust brush size
- **Eraser**: Click the eraser icon to toggle eraser mode
- **Clear**: Click "Clear" to clear the canvas for all users
- **Rooms**: Add `?room=roomname` to the URL to join a specific room

## Dependencies

- `express` - Web server
- `ws` - WebSocket library

## Files

- `server.js` - WebSocket server and room management
- `public/index.html` - Client-side application
