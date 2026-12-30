import { NextResponse } from "next/server";
import { getTwilioConfig } from "@/lib/twilio";

export async function GET() {
  const { accountSid, authToken, verifyServiceSid, phoneNumber } = getTwilioConfig();

  return NextResponse.json({
    configured: Boolean(accountSid && authToken),
    verifyConfigured: Boolean(verifyServiceSid),
    directSmsConfigured: Boolean(phoneNumber),
    accountSid: Boolean(accountSid),
    accountSidFormatValid: Boolean(accountSid?.startsWith("AC")),
    authToken: Boolean(authToken),
    verifyServiceSid: Boolean(verifyServiceSid),
    verifyServiceSidFormatValid: Boolean(verifyServiceSid?.startsWith("VA")),
  });
}
