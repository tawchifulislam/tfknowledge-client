# Thirsty for Knowledge

A quiet, ad-free place for essays on history and literature, written with sources.

## What readers can do

- Read posts (Bengali or English), with text size and dark mode controls
- Like posts and join the discussion, with replies (sign-in required)
- Ask for the topics they want examined next, and vote on other requests

## What the owner can do

- Write, edit, draft and publish posts with a rich text editor (images included)
- Manage topic requests and moderate comments

## Design

- Layered 3D look made with plain CSS: a tilting hero book and mouse-tilt cards. No WebGL and no 3D library, so it stays light on cheap phones. Everything respects "reduce motion".
- Phone-first: bottom navigation, thumb-sized buttons, 16px inputs (no iOS zoom).
- Light and dark themes, set before first paint.

## Tech

Frontend: Next.js (App Router), Tailwind CSS 4, Tiptap
Backend: Express 5, MongoDB (Mongoose), Better Auth, zod
Hosting: Vercel (client) and Render (server), Cloudinary (images)

## Live

https://tfknowledge.vercel.app
