/**
 * WhatsApp conversation flow - state machine for guiding users through the report flow
 * In-memory state (use Redis/DB for production)
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { sendWhatsAppMessage, AUTO_CLEAR_REMINDER } from './whatsapp';

export type ConversationStep = 'welcome' | 'incident_type' | 'location' | 'describe' | 'contact' | 'complete';

interface ConversationState {
  phone: string;
  step: ConversationStep;
  incidentType?: string;
  region?: string;
  townOrVillage?: string;
  quarter?: string;
  reportText?: string;
  contactPreference?: string;
  caseCode?: string;
  lastActivity: number;
}

const conversations = new Map<string, ConversationState>();

const INCIDENT_MAP: Record<string, string> = {
  '1': 'GBV_DOMESTIC_VIOLENCE',
  '2': 'SEXUAL_ASSAULT_RAPE',
  '3': 'CHILD_ABUSE',
  '4': 'HUMAN_TRAFFICKING',
  '5': 'HARASSMENT_STALKING',
  '6': 'OTHER',
};

export function getOrCreateConversation(phone: string): ConversationState {
  let conv = conversations.get(phone);
  if (!conv) {
    conv = {
      phone,
      step: 'welcome',
      lastActivity: Date.now(),
    };
    conversations.set(phone, conv);
  }
  conv.lastActivity = Date.now();
  return conv;
}

export function processWhatsAppInput(phone: string, text: string): string {
  const conv = getOrCreateConversation(phone);
  const lower = text.trim().toLowerCase();

  // Check for case code lookup (format SV-CM-XXXX-XX)
  if (/^SV-CM-[A-Z0-9]{4}-[A-Z0-9]{2}$/i.test(text.trim())) {
    return `To check your case status, please visit: ${process.env.NEXT_PUBLIC_APP_URL || 'https://safevoice.cm'}/case/${text.trim()}`;
  }

  switch (conv.step) {
    case 'welcome':
      conv.step = 'incident_type';
      return 'Welcome to SafeVoice Cameroon. You are safe here. No identity required.\n\nWhat best describes the incident? Reply with a number:\n1. GBV / Domestic Violence\n2. Sexual Assault / Rape\n3. Child Abuse\n4. Human Trafficking\n5. Harassment / Stalking\n6. Other';
    case 'incident_type': {
      const num = text.trim();
      conv.incidentType = INCIDENT_MAP[num] || 'OTHER';
      conv.step = 'location';
      return 'Thank you. Which region? (e.g. Centre, Littoral, North-West, South-West, West, East, North, Far North, Adamawa, South)';
    }
    case 'location': {
      conv.region = text.trim();
      conv.step = 'describe';
      return 'Please describe what happened in your own words. You can write or speak in any Cameroonian language – French, English, Pidgin, Ewondo, Bassa, Fulfulde, Lamnso, Kenyang, Ghomala, Gbaya, Baka, and 50+ more. No names needed.';
    }
    case 'describe': {
      if (text.length < 10) return 'Please write a bit more (at least 10 characters) so we can help you.';
      conv.reportText = text;
      conv.step = 'contact';
      return 'How can support reach you? Reply:\nA. Anonymous inbox (recommended)\nB. Temporary WhatsApp bridge\nC. I can share my number\nD. No contact - info only';
    }
    case 'contact': {
      const choice = lower[0];
      const pref = choice === 'a' ? 'ANONYMOUS_INBOX' : choice === 'b' ? 'WHATSAPP_BRIDGE' : choice === 'c' ? 'DIRECT' : 'NONE';
      conv.contactPreference = pref;
      return 'Processing your report... Please wait a moment.';
    }
    default:
      return 'Thank you. If you have a case code, send it to check your status. Or reply START to begin a new report.';
  }
}

export async function handleWhatsAppMessage(phone: string, text: string, isVoiceNote = false) {
  let processedText = text;

  if (isVoiceNote && process.env.GEMINI_API_KEY) {
    try {
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      // Note: Would need to download audio from WhatsApp Media API first, then pass to Gemini
      // For now we use the text fallback - WhatsApp provides caption for voice sometimes
      // processedText = await transcribeVoice(audioUrl);
    } catch {
      processedText = text || '[Voice note - please type your message for now]';
    }
  }

  if (!processedText?.trim()) {
    return sendWhatsAppMessage(
      phone,
      'Please type your message. Voice notes will be supported soon.'
    );
  }

  const conv = getOrCreateConversation(phone);

  if (processedText.trim().toLowerCase() === 'start' || processedText.trim().toLowerCase() === 'restart') {
    conversations.delete(phone);
    getOrCreateConversation(phone);
    return sendWhatsAppMessage(phone, processWhatsAppInput(phone, ''));
  }

  const response = processWhatsAppInput(phone, processedText);

  // If we said "Processing..." we need to actually submit the report via API
  if (response.includes('Processing your report') && conv.reportText && conv.incidentType) {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      const res = await fetch(`${baseUrl}/api/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportText: conv.reportText,
          incidentType: conv.incidentType,
          region: conv.region,
          townOrVillage: conv.townOrVillage,
          quarter: conv.quarter,
          contactPreference: conv.contactPreference || 'ANONYMOUS_INBOX',
        }),
      });
      const data = await res.json();
      if (data.caseCode) {
        conv.caseCode = data.caseCode;
        conv.step = 'complete';
        await sendWhatsAppMessage(
          phone,
          `Thank you. Your case code is: ${data.caseCode}\n\nSave it to check for messages from support.\n\n${data.aiResponse}\n\nResources: Visit ${baseUrl}/case/${data.caseCode} for details.` +
            AUTO_CLEAR_REMINDER
        );
        return;
      }
    } catch (e) {
      console.error('Report submit from WhatsApp failed:', e);
    }
    return sendWhatsAppMessage(
      phone,
      'Sorry, we could not process your report. Please try again or visit our website.'
    );
  }

  return sendWhatsAppMessage(phone, response);
}
