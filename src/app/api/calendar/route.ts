import { NextResponse } from "next/server";

import { getSpaceBySlug, listPublicCalendarBookings } from "@/lib/repository";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("space")?.trim();
  if (!slug) {
    return NextResponse.json({ error: "Не указано помещение" }, { status: 400 });
  }

  const space = getSpaceBySlug(slug);
  if (!space || space.bookableMode === "none") {
    return NextResponse.json({ error: "Помещение не поддерживает календарь бронирования" }, { status: 404 });
  }

  const bookings = listPublicCalendarBookings(slug);

  return NextResponse.json({
    space: {
      slug: space.slug,
      title: space.title,
      price: space.price,
      priceNote: space.priceNote,
      totalUnits: space.totalUnits,
      bookableMode: space.bookableMode,
      available: space.available,
    },
    bookings,
  });
}
