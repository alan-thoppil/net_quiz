import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionOrGuest } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getSessionOrGuest();

    const { testId, score } = await req.json();

    await prisma.mockTest.update({
      where: { id: testId },
      data: { score }
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
