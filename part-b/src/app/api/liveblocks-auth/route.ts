import { Liveblocks } from "@liveblocks/node";
import { NAMES } from "../../../database";
import { NextRequest, NextResponse } from "next/server";

/**
 * Authenticating your Liveblocks application
 * https://liveblocks.io/docs/api-reference/authentication
 */

const liveblocks = new Liveblocks({
  secret: process.env.LIVEBLOCKS_SECRET_KEY!,
});

export async function POST(request: NextRequest) {
  if (!process.env.LIVEBLOCKS_SECRET_KEY) {
    return new NextResponse("Missing LIVEBLOCKS_SECRET_KEY", {
      status: 403,
    });
  }

  // Reuse this browser's user identity if it already exists
  const savedIndex = request.cookies.get("liveblocks-user-index")?.value;

  let userIndex = Number(savedIndex);

  // Choose an identity only when no valid one is saved
  if (
    !savedIndex ||
    !Number.isInteger(userIndex) ||
    userIndex < 0 ||
    userIndex >= NAMES.length
  ) {
    userIndex = Math.floor(Math.random() * NAMES.length);
  }

  // Create a session for the current user
  const session = liveblocks.prepareSession(`user-${userIndex}`, {
    userInfo: {
      name: NAMES[userIndex],
      avatar: `https://liveblocks.io/avatars/avatar-${userIndex}.png`,
    },
  });

  // Allow access to example rooms
  session.allow(`liveblocks:examples:*`, ["*:write"]);

  // Authorize the user
  const { status, body } = await session.authorize();

  const response = new NextResponse(body, { status });

  // Save this browser's identity for future authentication requests
  response.cookies.set("liveblocks-user-index", String(userIndex), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return response;
}