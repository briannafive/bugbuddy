# Bug Buddy - Insect Discovery for Kids

## Overview

Bug Buddy is an educational web application designed for children to identify insects using their camera and learn fascinating facts about them. The app provides a fun, interactive experience where kids can take photos of bugs and receive immediate identification results along with child-friendly information and facts. The application features a playful, colorful design with animations and text-to-speech capabilities to enhance the learning experience.

## User Preferences

Preferred communication style: Simple, everyday language.
UI Design: Mobile-first approach with camera controls integrated directly on screen rather than below the viewfinder.

## Recent Changes

**August 9, 2025**
- Implemented real AI insect identification using OpenAI GPT-4 Vision API
- Redesigned camera interface to be mobile-first with full-screen camera view
- Integrated camera controls as overlays on the camera screen (capture, upload, info buttons)
- Improved image compression and server handling for large photo uploads
- Enhanced error handling with kid-friendly messages from AI service
- Fixed bug image display issues by implementing reliable placeholder image URLs
- Clarified camera interface text to specify photo capture (not video recording)
- Resolved navigation flow from photo identification to results screen
- Enhanced image error handling with proper fallback mechanisms
- Implemented OpenAI Text-to-Speech API for high-quality, natural voice narration
- Added uploaded image display feature - shows actual captured/uploaded photos instead of placeholders
- Updated button styling with consistent color scheme (#f0f1f2 text, #66a3de background)

**August 10, 2025**
- Standardized all button styling across the application with consistent professional appearance
- Applied uniform styling pattern to all four main buttons: Share (#d7c5e8), Back (#c5c5f000), Speaker (#66a3de), Find (#66a3de)
- Maintained unique button color identities while ensuring consistent visual design language
- Confirmed comprehensive mobile optimization with touch-friendly interface design
- Enhanced mobile viewport handling with iOS safe area support and improved bottom spacing
- Improved AI identification system to be more helpful and less strict about image quality
- Updated AI prompts to encourage identification of blurry or imperfect images for better user experience
- Added dynamic safe area padding for iPhone browser compatibility

## System Architecture

### Frontend Architecture
The client-side is built as a React SPA using modern web technologies:
- **React 18** with TypeScript for type safety and maintainability
- **Vite** as the build tool for fast development and optimized production builds
- **TailwindCSS** for utility-first styling with custom kid-friendly color variables
- **Wouter** for lightweight client-side routing
- **Shadcn/ui** component library built on Radix UI primitives for accessible, customizable components
- **TanStack Query** for server state management and API calls

The frontend follows a single-page application pattern with screen-based navigation (camera → loading → results/error). Key architectural decisions include:
- Component-based architecture with reusable UI components
- Custom hooks for device capabilities (mobile detection)
- Screen state management for camera, loading, results, and error states
- Camera API integration for real-time photo capture
- Mobile-first, full-screen camera interface with integrated controls
- Touch-optimized button placement following modern camera app patterns

### Backend Architecture
The server is built using **Express.js** with TypeScript:
- RESTful API design with clear endpoints (`/api/identify`, `/api/insects`)
- Middleware for JSON parsing (50MB limit), URL encoding, and request logging
- **Real AI integration** using OpenAI GPT-4 Vision for accurate insect identification
- Automatic image compression and optimization for efficient processing
- In-memory storage system with pre-populated insect data for fallback scenarios
- Comprehensive error handling with kid-friendly messages

Key design patterns:
- **Repository pattern** with IStorage interface for data access abstraction
- **Mock service layer** simulating AI identification with controlled success rates
- **Validation layer** using Zod schemas for request/response type safety

### Data Storage Solutions
Currently uses **in-memory storage** (MemStorage class) with:
- Pre-populated insect database with kid-friendly facts and images
- Structured data models for insects with scientific names, facts, and emoji representations
- Random selection algorithm for mock identification results

The architecture is designed to easily transition to a real database (PostgreSQL with Drizzle ORM configuration is already prepared) when moving beyond the prototype phase.

### Authentication and Authorization
No authentication system is currently implemented, as the app is designed as a simple educational tool for children. All endpoints are publicly accessible.

### External Service Integrations
- **OpenAI GPT-4 Vision API** for real-time insect identification and fact generation
- **OpenAI Text-to-Speech API** for high-quality, natural voice narration with "alloy" voice for clear, natural speech
- **Unsplash API** for high-quality insect images (via direct URLs)
- **Web Speech API** for text-to-speech fallback functionality
- **Camera API** for device camera access and photo capture
- **Web Share API** for sharing discoveries (planned feature)

The application now uses OpenAI's advanced computer vision capabilities to accurately identify insects from photos and generate educational content tailored for children.

## External Dependencies

### Core Framework Dependencies
- **React ecosystem**: react, react-dom, @vitejs/plugin-react for the UI framework
- **TypeScript**: Full type safety across client and server
- **Express.js**: Web server framework with middleware support
- **Vite**: Development server and build tool with HMR support

### UI and Styling
- **TailwindCSS**: Utility-first CSS framework with PostCSS integration
- **Shadcn/ui**: Pre-built component library based on Radix UI primitives
- **Radix UI**: Unstyled, accessible component primitives
- **Lucide React**: Icon library for consistent iconography
- **Class Variance Authority**: Utility for managing component variants

### Data Management
- **TanStack Query**: Server state management and caching
- **Zod**: Runtime type validation and schema definition
- **Drizzle ORM**: Database ORM with PostgreSQL support (configured but not actively used)
- **@neondatabase/serverless**: PostgreSQL serverless connection (prepared for future use)

### Development and Build Tools
- **ESBuild**: Fast JavaScript bundler for server-side code
- **TSX**: TypeScript execution for development
- **Drizzle Kit**: Database migration and schema management tools

### Utility Libraries
- **date-fns**: Date manipulation and formatting
- **clsx**: Conditional className utility
- **nanoid**: Unique ID generation
- **cmdk**: Command palette component for future features

The dependency architecture follows a modular approach, allowing for easy replacement of mock services with real implementations as the application scales.