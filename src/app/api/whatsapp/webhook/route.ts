import { NextRequest, NextResponse } from 'next/server';
import { handleWhatsAppMessage } from '@/lib/whatsapp-conversation';

// WhatsApp Business API webhook
// Set WHATSAPP_VERIFY_TOKEN in Meta Developer Console
// Set WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID for sending

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN || 'safevoice-verify';

  if (mode === 'subscribe' && token === verifyToken) {
    return new NextResponse(challenge, { status: 200 });
  }

  return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (body.object !== 'whatsapp_business_account') {
      return NextResponse.json({ ok: true });
    }

    for (const entry of body.entry || []) {
      for (const change of entry.changes || []) {
        if (change.field === 'messages') {
          const value = change.value;
          for (const msg of value.messages || []) {
            const from = msg.from;
            const type = msg.type;
            let text = '';
            let isVoiceNote = false;

            if (type === 'text') {
              text = msg.text?.body || '';
            } else if (type === 'audio' || type === 'voice') {
              isVoiceNote = true;
              text = '[Voice note - transcription coming in Phase 3. Please type your message for now.]';
            }

            if (text) {
              handleWhatsAppMessage(from, text, isVoiceNote).catch(console.error);
            }
          }
        }
      }
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
