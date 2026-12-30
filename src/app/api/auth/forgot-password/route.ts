import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import User from "@/models/User";
import { createTwilioClient, formatPhoneNumber, getTwilioConfig, getTwilioErrorMessage } from "@/lib/twilio";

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
    let smsError = "";
    const { accountSid, authToken, phoneNumber } = getTwilioConfig();

    if (accountSid && authToken && phoneNumber) {
      try {
        const client = createTwilioClient();
        await client.messages.create({
          body: `Ind-X Password Recovery:\nHello ${userObj.name},\nUser ID: ${userObj.userId}\nPassword: ${userObj.password}\nPlease keep your credentials safe.`,
          from: phoneNumber,
          to: formatPhoneNumber(userObj.mobileNumber),
        });
        smsSent = true;
      } catch (err: any) {
        console.error("Twilio password recovery SMS error:", err);
        smsError = getTwilioErrorMessage(err);
      }
    } else {
      smsError = "Missing TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, or TWILIO_PHONE_NUMBER.";
    }

    return NextResponse.json(
      {
        success: true,
        smsSent,
        smsError: smsSent ? undefined : smsError,
        message: smsSent
          ? "Your credentials have been sent to your registered mobile number via SMS."
          : "Account found, but SMS delivery failed.",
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
