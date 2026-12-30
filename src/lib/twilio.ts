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

