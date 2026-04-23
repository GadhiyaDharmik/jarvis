# JARVIS - Just A Rather Very Intelligent System

## Overview
JARVIS is a native desktop assistant built with Electron and Node.js. It features voice interaction, local memory, and system automation capabilities.

## Technical Stack
- **Desktop Framework:** Electron (Native Windows Application)
- **Intelligence Engine:** Python (Flask) + Ollama (`gemma:2b`)
- **UI:** CSS3 Holographic Design
- **Communication:** Axios / IPC Bridge
- **Automation:** Node.js `child_process`

## Project Structure
- `main.js`: Core system process and desktop integration.
- `index.html`: Holographic user interface.
- `renderer.js`: Voice processing and UI logic.
- `backend/app.py`: Python intelligence bridge for Ollama.
