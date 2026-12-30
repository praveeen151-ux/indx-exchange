import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import User from "@/models/User";
import {
  createTwilioClient,
  formatPhoneNumber,
  getTwilioConfig,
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

    const { verifyServiceSid } = getTwilioConfig();
    const formattedPhone = formatPhoneNumber(user.mobileNumber);

    if (verifyServiceSid) {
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
          { success: false, message: err?.message || "Failed to send OTP SMS. Please try again later." },
          { status: 500 }
        );
      }
    } else {
      const accountSid = process.env.TWILIO_ACCOUNT_SID;
      const authToken = process.env.TWILIO_AUTH_TOKEN;
      const twilioPhone = process.env.TWILIO_PHONE_NUMBER;

      if (!accountSid || !authToken || !twilioPhone) {
        return NextResponse.json(
          {
            success: false,
            message: "Twilio configuration is incomplete. Set TWILIO_VERIFY_SERVICE_SID or TWILIO_PHONE_NUMBER.",
          },
          { status: 500 }
        );
      }

      try {
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        user.otpCode = otpCode;
        user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
        await user.save();

        const client = createTwilioClient();
        await client.messages.create({
          body: `Your Index Exchange verification code is: ${otpCode}. It expires in 10 minutes.`,
          from: twilioPhone,
          to: formattedPhone,
        });
      } catch (err: any) {
        console.error("Twilio SMS Error in Transfer OTP:", err);
        return NextResponse.json(
          { success: false, message: err?.message || "Failed to send OTP SMS. Please try again later." },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ success: true, message: "OTP sent successfully" });
  } catch (error: any) {
    console.error("Send OTP Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
