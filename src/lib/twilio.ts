import twilio from "twilio";

export function formatPhoneNumber(phone: string): string {
  const cleaned = phone.trim().replace(/[^\d+]/g, "");
  if (cleaned.startsWith("+")) {
    return cleaned;
  }
  if (cleaned.length === 10) {
    return `+91${cleaned}`;
  }
  return `+${cleaned}`;
}

export function getTwilioConfig() {
  return {
    accountSid: process.env.TWILIO_ACCOUNT_SID?.trim(),
    authToken: process.env.TWILIO_AUTH_TOKEN?.trim(),
    verifyServiceSid: process.env.TWILIO_VERIFY_SERVICE_SID?.trim(),
    phoneNumber: process.env.TWILIO_PHONE_NUMBER?.trim(),
  };
}

export function getMissingTwilioConfig(): string[] {
  const config = getTwilioConfig();
  const missing: string[] = [];
  if (!config.accountSid) missing.push("TWILIO_ACCOUNT_SID");
  if (!config.authToken) missing.push("TWILIO_AUTH_TOKEN");
  if (!config.verifyServiceSid) missing.push("TWILIO_VERIFY_SERVICE_SID");
  return missing;
}

export function createTwilioClient() {
  const { accountSid, authToken } = getTwilioConfig();
  if (!accountSid || !authToken) {
    throw new Error("Twilio account credentials are not configured.");
  }
  return twilio(accountSid, authToken);
}

export function getTwilioErrorMessage(error: any): string {
  const code = Number(error?.code);
  const messages: Record<number, string> = {
    20003: "Twilio authentication failed. Check TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN.",
    20404: "Twilio Verify Service was not found. Check TWILIO_VERIFY_SERVICE_SID.",
    21211: "The recipient mobile number is invalid or missing its country code.",
    21608: "Twilio cannot send to this trial number. Verify the recipient in Twilio or upgrade the account.",
    21610: "This recipient opted out of Twilio messages.",
    21614: "The Twilio From number is invalid or cannot send SMS.",
    21408: "Twilio does not permit SMS to this country from the current account.",
  };
  if (code && messages[code]) return messages[code];
  return error?.message || "Twilio SMS delivery failed.";
}

