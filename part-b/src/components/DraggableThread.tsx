import { useMemo, useState } from "react";
import { FloatingThread, CommentPin } from "@liveblocks/react-ui";
import { ThreadData } from "@liveblocks/client";
import { useDraggable } from "@dnd-kit/core";
import { useMaxZIndex } from "../hooks";

type Props = {
  thread: ThreadData;
  imageRef: React.RefObject<HTMLImageElement | null>;
};

export function DraggableThread({ thread, imageRef }: Props) {
  const defaultOpen = useMemo(() => {
    return Number(new Date()) - Number(new Date(thread.createdAt)) <= 100;
  }, [thread]);

  const [isOpen, setIsOpen] = useState(defaultOpen);

  const { isDragging, attributes, listeners, setNodeRef, transform } =
    useDraggable({
      id: thread.id,
      data: { thread },
    });

  const imageRect = imageRef.current?.getBoundingClientRect();

  const imageWidth = imageRect?.width ?? 0;
  const imageHeight = imageRect?.height ?? 0;

  const x = thread.metadata.x * 100;
  const y = thread.metadata.y * 100;

  const maxZIndex = useMaxZIndex();
  const currentZIndex =
    isOpen || isDragging ? maxZIndex + 1 : thread.metadata?.zIndex || 0;

  const screenX = (imageRect?.left ?? 0) + thread.metadata.x * imageWidth;

  const side =
    typeof window !== "undefined" && screenX > window.innerWidth * 0.65
      ? "left"
      : "right";

  return (
    <FloatingThread
      thread={thread}
      open={isOpen}
      onOpenChange={setIsOpen}
      defaultOpen={defaultOpen}
      side={side}
      style={{ pointerEvents: isDragging ? "none" : "auto" }}
    >
      <div
        ref={setNodeRef}
        data-comment-pin
        style={{
          position: "absolute",
          left: `${x}%`,
          top: `${y}%`,
          transform: `translate(${transform?.x ?? 0}px, ${transform?.y ?? 0}px)`,
          zIndex: currentZIndex,
        }}
        {...listeners}
        {...attributes}
      >
        <CommentPin
          userId={thread.comments[0]?.userId}
          corner="top-left"
        />
      </div>
    </FloatingThread>
  );
}
