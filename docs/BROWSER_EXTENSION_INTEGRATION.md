# Browser Extension Integration Guide

This guide documents the process for integrating browser extensions into our Electron application. Follow this template when adding new extension support.

## Overview

Our Electron app can replicate browser extension functionality by implementing their core features natively. This allows users to access extension capabilities without browser dependencies.

## Integration Process

### Phase 1: Setup & Configuration

#### 1.1 Extension Research
- [ ] **Find Extension ID**: Get the extension ID from Chrome Web Store URL
- [ ] **Research Functionality**: Understand what the extension does
- [ ] **Analyze Visual Design**: Study the original UI/UX patterns
- [ ] **Document Key Features**: List core features to replicate

**Example: Measure Everything Extension**
```
Extension ID: accaohnljoiaebphephigghihhpeknff
Core Function: Measure distances between DOM elements
Visual Design: Blue outlines, simple tooltip with pixel measurements
Key Features: Click-to-select, hover-to-measure, keyboard shortcuts
```

#### 1.2 IPC Channel Setup
**File: `src/main/preload.ts`**

Add the extension ID to the allowed channels:
```typescript
export type Channels = 'ipc-example' | 'your-extension-id-here';
```

**Template:**
```typescript
export type Channels = 'ipc-example' | '{EXTENSION_ID}';
```

### Phase 2: Component Architecture

#### 2.1 Create Component Files
Create these files for each extension:
- `src/renderer/{ExtensionName}Tool.tsx` - Main component logic
- `src/renderer/{ExtensionName}Tool.css` - Component styling

#### 2.2 Component Structure Template
**File: `src/renderer/{ExtensionName}Tool.tsx`**

```typescript
import React, { useState, useEffect, useCallback } from 'react';
import './{ExtensionName}Tool.css';

// Define TypeScript interfaces
interface YourDataStructure {
  // Define your data types here
}

function {ExtensionName}Tool() {
  // State management
  const [isActive, setIsActive] = useState(false);
  const [/* other state */] = useState(/* initial value */);

  // Core logic functions
  const yourCoreFunction = useCallback(() => {
    // Implement core functionality
  }, [/* dependencies */]);

  // Event handlers
  const handleSomeEvent = useCallback((event: Event) => {
    // Handle user interactions
  }, [/* dependencies */]);

  // IPC communication setup
  useEffect(() => {
    const handleExtensionToggle = () => {
      setIsActive(!isActive);
    };

    if (window.electron?.ipcRenderer) {
      const cleanup = window.electron.ipcRenderer.on(
        '{EXTENSION_ID}',
        handleExtensionToggle,
      );
      return cleanup;
    }
    return undefined;
  }, [isActive]);

  // Event listener management
  useEffect(() => {
    if (isActive) {
      // Add event listeners
      document.addEventListener('event', handleSomeEvent, true);
    } else {
      // Remove event listeners and cleanup
      document.removeEventListener('event', handleSomeEvent, true);
      // Reset state
    }

    return () => {
      // Cleanup on unmount
      document.removeEventListener('event', handleSomeEvent, true);
    };
  }, [isActive, /* other dependencies */]);

  if (!isActive) return null;

  return (
    <>
      {/* Your component JSX */}
    </>
  );
}

export default {ExtensionName}Tool;
```

#### 2.3 Add Component to App
**File: `src/renderer/App.tsx`**

```typescript
// Add import
import {ExtensionName}Tool from './{ExtensionName}Tool';

// Add to JSX
export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Hello />} />
      </Routes>
      <{ExtensionName}Tool />
    </Router>
  );
}
```

### Phase 3: Implementation Guidelines

#### 3.1 State Management
- Use `useState` for component state
- Use `useCallback` for event handlers to prevent unnecessary re-renders
- Use `useEffect` for side effects and cleanup

#### 3.2 Event Handling
- Use capture phase for DOM events: `addEventListener(event, handler, true)`
- Always clean up event listeners in useEffect cleanup
- Filter out invalid elements (body, html, etc.)

#### 3.3 Visual Implementation
- Use `position: fixed` for overlays
- Implement proper z-index layering (9998-10000 range)
- Use `pointer-events: none` for non-interactive overlays
- Match original extension's color scheme and styling

#### 3.4 Keyboard Shortcuts
Common patterns:
- `Alt+Shift+{Letter}` for activation toggle
- `Escape` for clearing/canceling current operation

### Phase 4: Testing & Validation

#### 4.1 Functionality Testing
- [ ] Extension activation/deactivation works
- [ ] Core functionality matches original extension
- [ ] Keyboard shortcuts work correctly
- [ ] Edge cases are handled (invalid elements, cleanup)

#### 4.2 Visual Testing
- [ ] UI matches original extension design
- [ ] Overlays don't interfere with page content
- [ ] Responsive to different screen sizes
- [ ] Proper z-index layering

## Example Implementation: Measure Everything

### Files Modified
```
src/main/preload.ts          - Added extension ID to Channels
src/renderer/App.tsx         - Imported MeasurementTool component
src/renderer/MeasurementTool.tsx - Main component implementation
src/renderer/MeasurementTool.css - Component styling
```

### Key Features Implemented
- **Distance Calculation**: Real-time pixel measurements between elements
- **Visual Feedback**: Blue outlines on selected/hovered elements
- **Measurement Display**: Simple tooltip showing distance in pixels
- **Keyboard Shortcuts**: Alt+Shift+M (toggle), Escape (clear)
- **IPC Communication**: Responds to extension activation messages

### Code Highlights
```typescript
// Distance calculation
const calculateDistance = useCallback((point1: Point, point2: Point) => {
  const dx = point2.x - point1.x;
  const dy = point2.y - point1.y;
  return {
    distance: Math.sqrt(dx * dx + dy * dy),
    horizontal: Math.abs(dx),
    vertical: Math.abs(dy),
  };
}, []);

// Element center calculation
const getElementInfo = useCallback((element: HTMLElement): ElementInfo => {
  const rect = element.getBoundingClientRect();
  return {
    element,
    rect,
    center: {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    },
  };
}, []);
```

## Best Practices

### Do's ✅
- Research the original extension thoroughly before implementation
- Use TypeScript interfaces for type safety
- Implement proper cleanup in useEffect
- Match the original extension's visual design exactly
- Use semantic naming for components and functions
- Add keyboard shortcuts for accessibility

### Don'ts ❌
- Don't use inline styles excessively (move to CSS files)
- Don't forget to clean up event listeners
- Don't interfere with page content (use pointer-events: none)
- Don't implement features that weren't in the original extension
- Don't use complex state management for simple extensions

## Troubleshooting

### Common Issues
1. **TypeScript Error**: Extension ID not in Channels type
   - **Solution**: Add extension ID to `Channels` type in preload.ts

2. **Component Not Found**: Missing import in App.tsx
   - **Solution**: Add import statement and component to JSX

3. **Event Listeners Not Working**: Incorrect event phase
   - **Solution**: Use capture phase with `addEventListener(event, handler, true)`

4. **Visual Overlaps**: Z-index conflicts
   - **Solution**: Use z-index range 9998-10000 for extension overlays

## Future Extensions

When adding new extensions, follow this checklist:

- [ ] Research extension functionality and design
- [ ] Add extension ID to preload.ts Channels type
- [ ] Create component files ({ExtensionName}Tool.tsx/.css)
- [ ] Import component in App.tsx
- [ ] Implement core functionality with proper TypeScript types
- [ ] Add event handlers and state management
- [ ] Style to match original extension exactly
- [ ] Test functionality and edge cases
- [ ] Document implementation in this README

## Extension Source Code Analysis

### Method 1: Command Line Extraction (Recommended)
```bash
# Replace with your extension ID
EXTENSION_ID="accaohnljoiaebphephigghihhpeknff"

# Download the extension
curl -L -o "${EXTENSION_ID}.zip" \
  "https://clients2.google.com/service/update2/crx?response=redirect&os=mac&arch=x86-64&nacl_arch=x86-64&prod=chromecrx&prodchannel=stable&prodversion=44.0.2403.130&x=id%3D${EXTENSION_ID}%26uc"

# Extract and examine
unzip -d "${EXTENSION_ID}-source" "${EXTENSION_ID}.zip"
cd "${EXTENSION_ID}-source"
ls -la  # See all files
cat manifest.json  # Check extension configuration
```

### Method 2: Local Chrome Installation
```bash
# Navigate to Chrome extensions directory
# Mac:
cd ~/Library/Application\ Support/Google/Chrome/Default/Extensions/

# Windows:
# cd %LOCALAPPDATA%\Google\Chrome\User Data\Default\Extensions

# Find your extension folder
ls | grep {EXTENSION_ID}

# Examine the source
cd {EXTENSION_ID}/*/
ls -la
```

### Method 3: CRX Viewer Website
1. Go to https://robwu.nl/crxviewer/
2. Enter the Chrome Web Store URL or extension ID
3. Browse the source files in the web interface

### Important Note
For the Measure Everything extension implementation, we **did not** use the actual source code. Instead, we:
- Analyzed the extension's functional description
- Used standard web development patterns
- Made educated guesses about UX based on common measurement tool designs
- Iteratively refined based on expected behavior

This approach worked because browser extension functionality often uses standard web APIs and predictable UX patterns.

## Resources

- [Chrome Extension IDs](https://chrome.google.com/webstore/category/extensions)
- [CRX Viewer](https://robwu.nl/crxviewer/) - View extension source code
- [Electron IPC Documentation](https://www.electronjs.org/docs/latest/tutorial/ipc)
- [React Hooks Documentation](https://reactjs.org/docs/hooks-intro.html)
