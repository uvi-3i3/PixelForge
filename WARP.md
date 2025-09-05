# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

PixelForge is a React-based image editor with AI-powered editing capabilities. It features two main modes: Editor (for single image editing with filters, rotation, cropping, and AI prompts) and Merge (for combining two images using AI).

## Development Commands

### Essential Commands
- `npm run dev` - Start development server (Vite)
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint with React-specific rules

### Testing
No formal test suite is currently implemented. Manual testing via dev server is the current approach.

## Architecture Overview

### State Management
The application uses **Zustand** with custom undo/redo functionality as the primary state management solution:

- **`undoStore.js`**: Main store with comprehensive undo/redo system (50-action history limit)
- **`historyStore.js`**: Legacy store (appears to be replaced by undoStore)
- State is organized into `editor` and `merge` slices with snapshot-based history tracking

### Core Components Structure

```
App.jsx (root)
├── Header.jsx (mode switching, download)
├── Sidebar.jsx (editor tools - only visible in editor mode)
└── Content Area
    ├── Editor Mode:
    │   ├── Canvas.jsx (image display, cropping, masking)
    │   └── PromptInput.jsx (AI prompt interface with animated effects)
    └── Merge Mode:
        └── MergeCanvas.jsx (dual image upload and merging)
```

### Key Technical Details

**Canvas Component**: Handles multiple editing modes:
- Image upload (drag & drop or file picker)
- Crop mode using `react-image-crop`
- Mask drawing mode for AI object selection (canvas-based drawing)
- Filter application (brightness/contrast) with CSS filters
- Rotation transformations

**State Transitions**: 
- Undo/redo uses immutable snapshots with Immer
- Filter adjustments use a "batch" system - single snapshot per drag operation
- Mode switching between editor/merge clears certain state

**AI Integration**: 
- Mock API (`mockGeminiApi.js`) simulates AI calls with 2-second delays
- Returns placeholder images with prompt text overlay
- Handles both text prompts and mask-based object selection

### Styling Architecture
- **Tailwind CSS** for utility-first styling
- **Custom CSS modules** for component-specific styles
- **Animated effects** in PromptInput using complex Tailwind classes with conic gradients
- **CSS custom properties** (variables) for theming

### Key Dependencies
- **React 18** with modern patterns (hooks, functional components)
- **Zustand + Immer** for state management
- **react-image-crop** for cropping functionality
- **react-dropzone** for file uploads
- **lucide-react** for icons
- **Vite** as build tool with React plugin

## Common Development Patterns

### Adding New Editor Tools
1. Add state to `editor` slice in `undoStore.js`
2. Create action methods that call `_pushSnapshot()` before state changes
3. Add UI controls in `Sidebar.jsx`
4. Update `Canvas.jsx` for any visual rendering changes

### State History Management
- Use `_pushSnapshot()` before any undoable action
- For continuous actions (like filter sliders), use `isAdjustingFilter` flag to batch changes
- All snapshots are deep clones excluding the history arrays themselves

### File Organization
- Components have co-located `.css` files
- Store files are in `/src/store/`
- API mocks in `/src/api/`
- Custom hooks in `/src/hooks/`
- Alias `@` points to `/src` directory

## Important Notes

- No formal testing framework - manual testing via dev server
- AI functionality is currently mocked - real integration would require updating `mockGeminiApi.js`
- Undo/redo system is comprehensive but custom-built (not using redux-undo or similar)
- Image processing is done client-side using HTML5 Canvas API
- No backend - pure client-side application

<citations>
<document>
    <document_type>WARP_DOCUMENTATION</document_type>
    <document_id>SUMMARY</document_id>
</document>
<document>
    <document_type>WEB_PAGE</document_type>
    <document_id>https://warp.dev</document_id>
</document>
</citations>
