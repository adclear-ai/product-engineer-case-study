# Adclear Case Study — Product Engineer

## Overview

This case study is designed for candidates applying to work as a Product Engineer at Adclear. It has two parts: a **written product-thinking exercise** and a **practical coding task**.

Adclear is an AI-powered compliance platform that helps financial services teams prepare promotional materials for regulatory review. Our product engineers own features end-to-end — from understanding what to build, to shipping it, to making sure it actually works for users.

This case study tests whether you can take a vague customer request, think critically about it, and turn it into something a team could actually build.

---

## Part A: Product Thinking (Written — No Code Required)

A customer has asked for the following feature:

> "Users should be prevented from submitting for compliance review until all AI findings have been actively reviewed and given a response."

### Product context

Adclear helps teams prepare promotions for review.

A typical workflow looks like this:

* A user creates or edits a promotion
* Adclear AI generates findings on that promotion before human review
* The user can review those findings
* The user then submits the promotion for compliance review

Today, users may be able to submit a promotion for compliance review without explicitly addressing those AI findings.

You've also heard a few bits of stakeholder context:

* One stakeholder says users are skipping obvious AI findings and creating unnecessary review rounds
* Another says they want a clearer audit trail showing that findings were considered
* Another is concerned that a blanket rule could create friction or slow people down

### Your task

Please produce three things in your `RESPONSE.md`:

1. **Questions you would ask**
   What questions would you ask the customer or internal stakeholders to better understand the problem and avoid building the wrong thing?

2. **How you'd gather more information if you couldn't ask directly**
   Assume the customer is unavailable for a week. What data, artifacts, people, or product behaviour would you inspect to reduce ambiguity?

3. **A fleshed-out, developer-ready ticket**
   Write the ticket you would hand to engineering. It should be specific enough that a team could estimate and begin implementation, while clearly calling out any remaining open questions, assumptions, and dependencies.

### Notes

* You do **not** need to design the UI in detail
* Make reasonable assumptions where needed, but label them clearly
* We care more about your thinking and scoping than about finding a single "correct" answer

---

## Part B: React Image Commenting (Coding Task)


# Part B: Image Commenting Canvas

A real-time collaborative image commenting application built with React, Next.js, TypeScript, and Liveblocks.

The application allows users to add comments directly to an image, discuss them through threaded replies, and collaborate with other users in real time. Users can also pan and zoom the canvas while keeping comments anchored to their original positions.

## Features

### 1. Image Comments
- Click anywhere on the image to place a comment.
- Comments are anchored to the selected image coordinates.
- Each comment supports threaded replies.
- Comment panels automatically switch between left and right alignment to remain within the visible image area.
- Existing comments can be edited.

### 2. Canvas Interactions
- Pan the canvas by dragging the image.
- Zoom in and out using the on-screen controls.
- Reset the canvas to its original position and zoom level.
- Comment positions remain aligned with the image during panning and zooming.
- Drag comment pins to reposition them on the image.
- Updated comment positions persist and synchronize across connected users.

### 3. Real-Time Collaboration
- Liveblocks provides real-time comment and thread synchronization.
- Multiple users can view and interact with the same image simultaneously.
- New comments, replies, and comment position changes synchronize across browser sessions.
- User identities are maintained using browser cookies.

### 4. Responsive Design
- The interface adapts to different screen sizes.
- Image controls and comment interactions remain accessible on smaller screens.
- The layout has been tested using mobile-sized browser emulation.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | React framework and application routing |
| React | Component-based user interface |
| TypeScript | Type safety and maintainability |
| Liveblocks | Real-time collaboration and comment storage |
| @liveblocks/react-ui | Comment threads, pins, and composers |
| @dnd-kit/core | Draggable comment pins |
| CSS | Layout, styling, and responsive design |

## Getting Started

### Prerequisites

- Node.js (LTS version recommended)
- npm
- A Liveblocks account and API secret key

### 1. Clone the repository

Clone your GitHub repository:

```bash
git clone <your-repository-url>
```

Navigate into the Part B project directory:

```bash
cd product-engineer-case-study/part-b
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file inside the `part-b` directory.

Add your Liveblocks secret key:

```env
LIVEBLOCKS_SECRET_KEY=your_liveblocks_secret_key
```

You can obtain your Liveblocks API secret key from your [Liveblocks Dashboard](https://liveblocks.io/dashboard). Select your project, open the **API keys** tab, and copy the **Secret key**.

For more information, see the [Liveblocks authentication documentation](https://liveblocks.io/docs/api-reference/authentication).


**Important:** Keep `.env.local` private. Never commit your actual secret key to GitHub.

The project also includes an `.env.example` file as a template:

```env
LIVEBLOCKS_SECRET_KEY=
```

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Create a production build

To verify the application and generate an optimized production build:

```bash
npm run build
```

## Project Structure

```text
part-b/
├── public/
│   └── example-1.png
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── liveblocks-auth/
│   │   └── page.tsx
│   ├── components/
│   │   ├── CommentsCanvas.tsx
│   │   ├── DraggableThread.tsx
│   │   ├── Loading.tsx
│   │   └── PlaceThreadButton.tsx
│   ├── styles/
│   │   └── globals.css
│   └── hooks.ts
├── .env.example
├── liveblocks.config.ts
├── package.json
└── README.md
```

## Implementation Notes

- **Comment positioning:** Comment locations are stored as normalized coordinates relative to the image dimensions. This allows pins to retain their positions when the image is resized or zoomed.
- **Canvas transformations:** The image and comment pins share the same transformed container, ensuring that they move and scale together.
- **Comment dragging:** Drag-and-drop interactions update the comment's stored coordinates and bring the repositioned pin to the foreground.
- **Thread alignment:** Available screen space determines whether a comment thread opens to the left or right of its pin.
- **Authentication:** A Liveblocks authentication endpoint creates user sessions. A browser cookie keeps the assigned user identity consistent across authentication requests.
- **State management:** React state manages canvas zoom, pan offsets, and interaction states, while Liveblocks manages shared comments and thread data.

## Verification

The following functionality has been implemented and manually tested:

- Adding comments to image positions.
- Replying to existing comment threads.
- Editing posted comments.
- Dragging and repositioning comment pins.
- Panning and zooming the image.
- Maintaining comment positions during canvas transformations.
- Synchronizing comments and position changes across two browser windows.
- Preserving comments after refreshing the page.
- Responsive layout using mobile-sized browser emulation.
- Successful production build and TypeScript checks.

## Original Starter Project

This project was developed using the official [Liveblocks Next.js Canvas Comments Example](https://github.com/liveblocks/liveblocks/tree/main/examples/nextjs-comments-canvas).

Liveblocks documentation: https://liveblocks.io/docs

The original starter project and its attribution are acknowledged. Additional functionality and custom canvas interactions were implemented as part of this case study.
