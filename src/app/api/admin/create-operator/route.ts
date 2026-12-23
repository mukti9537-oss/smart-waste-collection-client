import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { mongoDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  const role = (session?.user as { role?: string } | undefined)?.role;

  if (!session || role !== "ADMIN") {
    return NextResponse.json({ message: "Only Admin can create operators." }, { status: 403 });
  }

  const { name, email, phone, password } = await req.json();

  if (!name || !email || !phone || !password) {
    return NextResponse.json({ message: "All fields are required." }, { status: 400 });
  }

  try {
    const result = await auth.api.signUpEmail({
      body: { name, email, password },
    });

    await mongoDb.collection("user").updateOne(
      { email },
      { $set: { role: "OPERATOR", phone } },
    );

    return NextResponse.json({
      message: "Operator account created successfully.",
      data: result.user,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create operator.";
    return NextResponse.json({ message }, { status: 400 });
  }
}