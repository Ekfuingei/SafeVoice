/**
 * WhatsApp Business API integration
 * Requires: WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID
 * Docs: https://developers.facebook.com/docs/whatsapp/cloud-api
 */

const GRAPH_URL = 'https://graph.facebook.com/v18.0';

async function sendRequest(path: string, method: string, body?: object) {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  if (!token) return null;

  const res = await fetch(`${GRAPH_URL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    console.error('WhatsApp API error:', await res.text());
    return null;
  }
  return res.json();
}

export async function sendWhatsAppMessage(to: string, text: string) {
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!phoneId) return false;

  const result = await sendRequest(`/${phoneId}/messages`, 'POST', {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: to.replace(/\D/g, ''),
    type: 'text',
    text: { body: text },
  });

  return !!result?.messages;
}

export async function sendTemplateMessage(to: string, templateName: string, languageCode = 'en') {
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!phoneId) return false;

  const result = await sendRequest(`/${phoneId}/messages`, 'POST', {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: to.replace(/\D/g, ''),
    type: 'template',
    template: {
      name: templateName,
      language: { code: languageCode },
    },
  });

  return !!result?.messages;
}

// Auto-clear reminder - append to end of support messages
export const AUTO_CLEAR_REMINDER =
  '\n\n---\n💡 For your safety: consider deleting this chat after you\'re done.';
