"use client";

import { ThreadData } from "@liveblocks/client";
import { useThreads, useEditThreadMetadata } from "@liveblocks/react/suspense";
import {
  DataRef,
  DndContext,
  DragEndEvent,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  useCallback,
  useRef,
  useState,
  PointerEvent as ReactPointerEvent,
} from "react";
import { PlaceThreadButton } from "./PlaceThreadButton";
import { DraggableThread } from "./DraggableThread";
import { useMaxZIndex } from "../hooks";

export function CommentsCanvas() {
  const { threads } = useThreads();
  const editThreadMetadata = useEditThreadMetadata();
  const maxZIndex = useMaxZIndex();

  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const imageRef = useRef<HTMLImageElement>(null);

  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 3 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { distance: 3 },
    })
  );

  const handleDragEnd = useCallback(
    ({ active, delta }: DragEndEvent) => {
      const thread = (active.data as DataRef<{ thread: ThreadData }>).current
        ?.thread;

      const image = imageRef.current;

      if (!thread || !image) return;

      const rect = image.getBoundingClientRect();

      if (!rect.width || !rect.height) return;

      editThreadMetadata({
        threadId: thread.id,
        metadata: {
          x: thread.metadata.x + delta.x / rect.width,
          y: thread.metadata.y + delta.y / rect.height,
          zIndex: maxZIndex + 1,
        },
      });
    },
    [editThreadMetadata, maxZIndex]
  );

  const handlePanStart = (e: ReactPointerEvent<HTMLDivElement>) => {
    const target = e.target;

    if (
      target instanceof Element &&
      target.closest(
        "[data-comment-pin], .lb-portal, .lb-thread, .lb-dropdown, .lb-composer"
      )
    ) {
      return;
    }

    setIsPanning(true);
    setPanStart({
      x: e.clientX - offset.x,
      y: e.clientY - offset.y,
    });

    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePanMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isPanning) return;

    setOffset({
      x: e.clientX - panStart.x,
      y: e.clientY - panStart.y,
    });
  };

  const handlePanEnd = () => {
    setIsPanning(false);
  };

  const handleZoomIn = () => {
    setScale((current) => Math.min(current + 0.25, 3));
  };

  const handleZoomOut = () => {
    setScale((current) => Math.max(current - 0.25, 0.5));
  };

  const handleReset = () => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  return (
    <div
      style={{
        position: "relative",
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        background: "#f1f1f1",
      }}
    >
      {/* Zoom controls */}
      <div
        style={{
          position: "absolute",
          top: 16,
          left: 16,
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: 8,
          background: "#ffffff",
          borderRadius: 8,
          boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
        }}
      >
        <button onClick={handleZoomOut} style={buttonStyle}>
          −
        </button>

        <span style={{ minWidth: 48, textAlign: "center" }}>
          {Math.round(scale * 100)}%
        </span>

        <button onClick={handleZoomIn} style={buttonStyle}>
          +
        </button>

        <button onClick={handleReset} style={resetButtonStyle}>
          Reset
        </button>
      </div>

      {/* Shared image and comment container */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        <div
          onPointerDown={handlePanStart}
          onPointerMove={handlePanMove}
          onPointerUp={handlePanEnd}
          onPointerCancel={handlePanEnd}
          style={{
            position: "relative",
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
            transformOrigin: "center center",
            cursor: isPanning ? "grabbing" : "grab",
            touchAction: "none",
          }}
        >
          <img
            ref={imageRef}
            src="/example-1.png"
            alt="Image for commenting"
            draggable={false}
            style={{
              display: "block",
              maxWidth: "90vw",
              maxHeight: "85vh",
              width: "auto",
              height: "auto",
              userSelect: "none",
            }}
          />

          {/* Comment pins share the image transformation */}
          <DndContext onDragEnd={handleDragEnd} sensors={sensors}>
            {threads.map((thread) => (
              <DraggableThread
                key={thread.id}
                thread={thread}
                imageRef={imageRef}
              />
            ))}
          </DndContext>
        </div>
      </div>

      {/* Add comments */}
      <PlaceThreadButton imageRef={imageRef} />
    </div>
  );
}

const buttonStyle: React.CSSProperties = {
  width: 34,
  height: 34,
  border: "1px solid #ddd",
  borderRadius: 6,
  background: "#fff",
  cursor: "pointer",
  fontSize: 20,
};

const resetButtonStyle: React.CSSProperties = {
  border: "1px solid #ddd",
  borderRadius: 6,
  padding: "8px 12px",
  background: "#fff",
  cursor: "pointer",
};