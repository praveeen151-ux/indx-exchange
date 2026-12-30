import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import User from "@/models/User";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { identifier } = body;

    if (!identifier || typeof identifier !== "string" || identifier.trim() === "") {
      return NextResponse.json(
        { success: false, message: "Please enter your Mobile Number or User ID." },
        { status: 400 }
      );
    }

    const cleanIdentifier = identifier.trim();

    await connectToDatabase();

    const user = await User.findOne({
      $or: [{ userId: cleanIdentifier }, { mobileNumber: cleanIdentifier }],
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "No registered account found with these details." },
        { status: 404 }
      );
    }

    const userObj = user.toObject();

    let smsSent = false;
    const smsError = "SMS delivery is disabled.";

    return NextResponse.json(
      {
        success: true,
        smsSent,
        smsError: smsSent ? undefined : smsError,
        message: smsSent
          ? "Your credentials have been sent to your registered mobile number via SMS."
          : "Account found! However, SMS delivery failed. Please check Twilio configuration.",
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Forgot Password Error:", error);
    return NextResponse.json(
      {
        success: false,
        message: error?.message || "Internal server error during password recovery.",
      },
      { status: 500 }
    );
  }
}
