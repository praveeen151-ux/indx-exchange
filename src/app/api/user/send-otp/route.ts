import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import User from "@/models/User";
import {
  createTwilioClient,
  formatPhoneNumber,
  getTwilioConfig,
  getTwilioErrorMessage,
} from "@/lib/twilio";

export async function POST(req: NextRequest) {
  try {
    const { userId } = await req.json();

    if (!userId) {
      return NextResponse.json({ success: false, message: "User ID is required" }, { status: 400 });
    }

    await connectToDatabase();
    const user = await User.findOne({ userId });

    if (!user) {
      return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }

    const { accountSid, authToken, verifyServiceSid } = getTwilioConfig();
    const formattedPhone = formatPhoneNumber(user.mobileNumber);

    if (!accountSid || !authToken) {
      return NextResponse.json(
        { success: false, message: "Twilio account credentials are missing. Set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN." },
        { status: 500 }
      );
    }
    if (!accountSid.startsWith("AC")) {
      return NextResponse.json(
        { success: false, message: "TWILIO_ACCOUNT_SID is invalid. It must start with AC." },
        { status: 500 }
      );
    }
    if (verifyServiceSid && !verifyServiceSid.startsWith("VA")) {
      return NextResponse.json(
        { success: false, message: "TWILIO_VERIFY_SERVICE_SID is invalid. It must start with VA." },
        { status: 500 }
      );
    }
    if (!formattedPhone.startsWith("+") || formattedPhone.length < 8) {
      return NextResponse.json(
        { success: false, message: "The registered mobile number is invalid. Add a valid country-code number." },
        { status: 400 }
      );
    }

    if (!verifyServiceSid) {
      return NextResponse.json(
        { success: false, message: "Twilio Verify is not configured. Set TWILIO_VERIFY_SERVICE_SID." },
        { status: 500 }
      );
    }

    try {
      const client = createTwilioClient();
      await client.verify.v2.services(verifyServiceSid).verifications.create({
        to: formattedPhone,
        channel: "sms",
      });
      user.otpCode = "";
      user.otpExpiry = undefined;
      await user.save();
    } catch (err: any) {
      console.error("Twilio Verify Error in Transfer OTP:", err);
      return NextResponse.json(
        { success: false, message: getTwilioErrorMessage(err) },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, message: "OTP sent successfully" });
  } catch (error: any) {
    console.error("Send OTP Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
