/**
 * WhatsApp Bridge (Option B) - Masked number between victim and NGO
 * Uses Twilio Proxy or similar for number masking
 *
 * Setup required:
 * - TWILIO_ACCOUNT_SID
 * - TWILIO_AUTH_TOKEN
 * - Twilio Proxy Service SID
 *
 * Flow: Create a Proxy session with victim's number and NGO's number.
 * Neither sees the other's real number.
 * Session expires after 7 days.
 */

export async function createBridgeSession(
  victimPhone: string,
  ngoPhone: string,
  caseCode: string
): Promise<{ success: boolean; bridgeId?: string; error?: string }> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const serviceSid = process.env.TWILIO_PROXY_SERVICE_SID;

  if (!accountSid || !authToken || !serviceSid) {
    return { success: false, error: 'WhatsApp bridge not configured. Use anonymous inbox instead.' };
  }

  try {
    const res = await fetch(
      `https://proxy.twilio.com/v1/Services/${serviceSid}/Sessions`,
      {
        method: 'POST',
        headers: {
          Authorization: 'Basic ' + Buffer.from(`${accountSid}:${authToken}`).toString('base64'),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          uniqueName: `sv-${caseCode}`,
          ttl: '604800', // 7 days
        }),
      }
    );

    if (!res.ok) {
      const err = await res.text();
      return { success: false, error: err };
    }

    const session = await res.json();

    // Add participants - victim and NGO
    await fetch(
      `https://proxy.twilio.com/v1/Services/${serviceSid}/Sessions/${session.sid}/Participants`,
      {
        method: 'POST',
        headers: {
          Authorization: 'Basic ' + Buffer.from(`${accountSid}:${authToken}`).toString('base64'),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          identifier: victimPhone.replace(/\D/g, ''),
          friendlyName: 'Survivor',
        }),
      }
    );

    await fetch(
      `https://proxy.twilio.com/v1/Services/${serviceSid}/Sessions/${session.sid}/Participants`,
      {
        method: 'POST',
        headers: {
          Authorization: 'Basic ' + Buffer.from(`${accountSid}:${authToken}`).toString('base64'),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          identifier: ngoPhone.replace(/\D/g, ''),
          friendlyName: `Support - ${caseCode}`,
        }),
      }
    );

    return { success: true, bridgeId: session.sid };
  } catch (e) {
    console.error('Bridge creation failed:', e);
    return { success: false, error: String(e) };
  }
}
