# AIChatLang - Bilingual Thai-English Chat Application

A progressive web application for practicing Thai-English conversation with AI characters.

## Features

- **Bilingual Chat Interface**: Seamless Thai/English conversation practice
- **Multiple AI Characters**: Different personalities for varied conversation styles
- **Offline Support**: Full PWA capabilities for offline use
- **Responsive Design**: Works on desktop and mobile devices

## Getting Started

### Running Locally

To run the application locally, you need to serve it through a local HTTP server due to browser security restrictions with file:// protocol.

Using Python (built-in server):
```bash
python3 -m http.server 8080
```

Then open your browser and navigate to:
```
http://localhost:8080
```

### Alternative Local Servers

You can also use other local server options:

**Node.js http-server:**
```bash
npx http-server -p 8080
```

**Live Server (VS Code extension):**
Install the Live Server extension and right-click on index.html to "Open with Live Server"

## Project Structure

```
├── index.html          # Main HTML file
├── manifest.json       # PWA manifest configuration
├── sw.js              # Service worker for offline support
├── src/               # Source code directory
│   ├── main.js        # Main application entry point
│   ├── router.js      # Routing system
│   ├── styles/        # CSS styles
│   └── views/         # View components (home, chat, stats)
├── icons/             # Application icons
├── memory-bank/       # Documentation and project context
└── README.md          # This file
```

## Development

The application is built with vanilla JavaScript, CSS, and HTML with no external dependencies except for:

- **Lucide Icons**: For UI icons
- **Google Fonts**: Kanit (Thai) and Space Grotesk (English)

All data is stored locally using localStorage, making it completely client-side.

## PWA Capabilities

This application is a Progressive Web App that can be:

- Installed on desktop and mobile devices
- Used offline once loaded
- Accessed from the home screen like a native app

## Browser Support

The application works in modern browsers that support:

- ES6 JavaScript modules
- localStorage API
- Service Workers
- CSS Grid and Flexbox

## License

This project is open source and available under the MIT License.
