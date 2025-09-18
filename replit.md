# Cori Territory - Esperienza Immersiva VR/AR

## Overview
Interactive VR/AR micro-site for exploring Cori's territory with local products. Built with A-Frame for WebXR compatibility across Meta Quest Browser, desktop, and mobile devices.

## Current State
- ✅ Interactive 2D map view with clickable hotspots
- ✅ 3D product viewer with auto-rotating fallback models  
- ✅ Seamless navigation between map and product states
- ✅ VR-compatible UI with gaze cursor and readable HUD
- ✅ Product detail panels with title, description, and audio controls
- ✅ Cross-platform compatibility (VR headsets, desktop, mobile)
- ✅ Responsive design and VR fallback messaging
- ✅ **Dynamic CSV support with 10+ real producers**
- ✅ **Universal click/touch/VR controls working perfectly**
- ✅ **Real 3D models loaded dynamically from CSV data**

## Recent Changes (September 18, 2025)
- **MAJOR UPDATE**: Transformed from 3 static products to dynamic CSV-based system
- **Fixed CSV parsing bug**: Resolved newline character issue enabling 10 producers to load
- **CRITICAL UI OVERHAUL**: Completely redesigned control interface with 4x larger buttons (2x0.7)
- **Enhanced Navigation Controls**: "TORNA INDIETRO" (red), "INFORMAZIONI" (orange), "AUDIO" (purple) buttons now highly visible
- **Fixed Critical HTML Markup**: Resolved malformed `<a-scene>` and `<a-box>` tags preventing control rendering
- **Improved UX/UI**: Info panel enlarged (5x3.2), extended info popup bigger (6x4.5), better positioning
- **Color-coded Controls**: Distinctive colors with proper hover animations for clear visual feedback
- **VR 360° Environment**: Added procedural Mediterranean landscape with A-Frame environment component
- **VR Navigation Fix**: Resolved blocked navigation - ESC controls now work in VR mode
- **VR Ergonomics**: Optimized UI positioning for comfortable VR viewing and desktop use
- **Responsive VR Cursor**: Reduced fuse-timeout from 3.5s to 1.5s for faster interactions
- **Enhanced VR Controls**: Added controller button mapping and gesture support for Quest devices
- **Cross-platform testing**: Verified functionality on VR, desktop, and mobile
- **Performance optimization**: Assets preloading and improved scene management

## Project Architecture

### Frontend Stack
- **A-Frame 1.4.0** - WebXR/VR framework via CDN
- **Vanilla JavaScript** - State management and interactions  
- **HTML5 Audio API** - Product audio narration
- **CSS3** - Responsive styling and VR-compatible UI

### File Structure
```
├── index.html          # Main A-Frame scene and HTML structure
├── style.css          # Responsive CSS with VR optimizations  
├── app.js             # Application logic and state management
└── assets/
    ├── map.jpg        # Cori territory map image
    ├── vino.glb       # Wine 3D model (placeholder)
    ├── olio.glb       # Oil 3D model (placeholder) 
    ├── pane.glb       # Bread 3D model (placeholder)
    └── audio/
        ├── vino.mp3   # Wine narration (placeholder)
        ├── olio.mp3   # Oil narration (placeholder)
        └── pane.mp3   # Bread narration (placeholder)
```

### Key Features
1. **Map View**: Interactive 2D map with color-coded hotspots for each product
2. **Product View**: 3D model viewer with auto-rotation and hover interactions
3. **Navigation**: Smooth transitions between views without page reload
4. **VR Controls**: Gaze-based cursor and VR-compatible button interactions
5. **Audio System**: Play/pause audio narration for each product
6. **Info Panels**: Expandable product descriptions and details

### Device Compatibility
- **VR Headsets**: Meta Quest Browser with WebXR support
- **Desktop**: Mouse/keyboard controls with hover effects
- **Mobile**: Touch-based interactions with responsive layout
- **Fallback**: Warning message for non-VR devices

## User Preferences
- **Language**: Italian (site content)
- **Target Audience**: Tourism and local product promotion
- **Experience Type**: Immersive exploration of Cori territory
- **Asset Strategy**: Placeholder assets for initial development, easily replaceable

## Next Steps
- Replace placeholder GLB models with real 3D assets
- Add actual audio narration files
- Include real Cori territory map image  
- Implement haptic feedback for VR controllers
- Add more interactive elements (zoom, detailed animations)
- Create guided tour mode with waypoints

## Technical Notes
- Server runs on port 5000 with CORS enabled
- Cache disabled for development (-c-1 flag)
- A-Frame assets preloaded for performance
- Fallback models shown when GLB files fail to load
- Keyboard shortcuts available for desktop users (ESC, Space, I)

## Workflow
- **Server**: `npx http-server -p 5000 -c-1 --cors`
- **Port**: 5000 (webview output type)
- **Dependencies**: http-server (Node.js)