
import { useCallback, useEffect, useState } from "react";
import { CommentPin, FloatingComposer } from "@liveblocks/react-ui";
import { useSelf } from "@liveblocks/react";
import { useMaxZIndex } from "../hooks";

type Props = {
  imageRef: React.RefObject<HTMLImageElement | null>;
};

export function PlaceThreadButton({ imageRef }: Props) {
  const [state, setState] = useState<"initial" | "placing" | "placed">(
    "initial"
  );
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [screenCoords, setScreenCoords] = useState({ x: 0, y: 0 });

  const reset = useCallback(() => {
    setState("initial");
    setCoords({ x: 0, y: 0 });
    setScreenCoords({ x: 0, y: 0 });
  }, []);

  const handlePlace = (e: React.MouseEvent<HTMLDivElement>) => {
    const image = imageRef.current;
    if (!image) return;

    const rect = image.getBoundingClientRect();

    // Only allow comments inside the image
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    ) {
      reset();
      return;
    }

    // Save normalized image coordinates (0 to 1)
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    setCoords({ x, y });
    setScreenCoords({ x: e.clientX, y: e.clientY });
    setState("placed");
  };

  return (
    <>
      <div style={{ position: "absolute", top: 12, right: 12, zIndex: 1001 }}>
        <button
          onClick={() => setState("placing")}
          style={{
            cursor: state === "placing" ? "none" : undefined,
            background: "#ffffff",
            border: "1px solid #00000030",
            borderRadius: 8,
            width: 36,
            height: 36,
            fontSize: 24,
          }}
        >
          +
        </button>
      </div>

      {state === "placing" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(0, 0, 0, 0.2)",
            cursor: "crosshair",
            zIndex: 1000,
          }}
          onClick={handlePlace}
          onContextMenu={(e) => {
            e.preventDefault();
            reset();
          }}
        >
          <NewThreadCursor />
        </div>
      )}

      {state === "placed" && (
        <ThreadComposer
          coords={coords}
          screenCoords={screenCoords}
          onSubmit={() => setState("initial")}
        />
      )}
    </>
  );
}

function ThreadComposer({
  coords,
  screenCoords,
  onSubmit,
}: {
  coords: { x: number; y: number };
  screenCoords: { x: number; y: number };
  onSubmit: () => void;
}) {
  const creatorId = useSelf((me) => me.id);
  const maxZIndex = useMaxZIndex();

  return (
    <FloatingComposer
      defaultOpen={true}
      metadata={{
        x: coords.x,
        y: coords.y,
        zIndex: maxZIndex + 1,
      }}
      onComposerSubmit={onSubmit}
    >
      <CommentPin
        userId={creatorId ?? undefined}
        corner="top-left"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          transform: `translate(${screenCoords.x}px, ${screenCoords.y}px)`,
        }}
      />
    </FloatingComposer>
  );
}

function NewThreadCursor() {
  const [coords, setCoords] = useState({
    x: -10000,
    y: -10000,
  });

  useEffect(() => {
    const updatePosition = (e: MouseEvent) => {
      setCoords({
        x: e.clientX,
        y: e.clientY,
      });
    };

    document.addEventListener("mousemove", updatePosition);
    document.addEventListener("mouseenter", updatePosition);

    return () => {
      document.removeEventListener("mousemove", updatePosition);
      document.removeEventListener("mouseenter", updatePosition);
    };
  }, []);

  return (
    <CommentPin
      corner="top-left"
      style={{
        cursor: "none",
        position: "fixed",
        top: 0,
        left: 0,
        transform: `translate(${coords.x}px, ${coords.y}px)`,
        zIndex: 99999999999,
      }}
    />
  );
}
