import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { GEMINI_LANGUAGE_LIST } from '@/lib/cameroon-languages';

/**
 * Transcribe audio to text using Gemini
 * Supports all 50+ Cameroonian languages - Centre (Ewondo, Bulu), Littoral (Bassa, Duala),
 * West (Ghomala, Medumba, Fe'fe'), NW (Lamnso, Kom, Bafut), SW (Kenyang, Bakweri),
 * North/Far North (Fulfulde, Mafa, Giziga), Adamawa (Gbaya), East (Baka), South (Bulu)
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audio = formData.get('audio') as Blob | null;

    if (!audio || !(audio instanceof Blob)) {
      return NextResponse.json({ error: 'No audio provided' }, { status: 400 });
    }

    const arrayBuffer = await audio.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Gemini accepts webm, mp3, wav, etc.
    const mimeType = audio.type || 'audio/webm';

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Transcribe this audio exactly as spoken. The speaker may be using any Cameroonian language: ${GEMINI_LANGUAGE_LIST}.

Write word-for-word what they said. Do NOT translate. Keep the original language.
If you cannot hear clearly, write [inaudible] for that part.
If the audio is empty or too short, respond with: [No speech detected]`;

    const result = await model.generateContent([
      {
        inlineData: {
          mimeType,
          data: buffer.toString('base64'),
        },
      },
      { text: prompt },
    ]);

    const response = result.response;
    const text = response.text()?.trim() || '';

    if (text === '[No speech detected]' || text.length < 5) {
      return NextResponse.json({
        transcript: '',
        error: 'Could not hear any speech. Please try again or type your message.',
      });
    }

    return NextResponse.json({ transcript: text });
  } catch (err) {
    console.error('Transcribe error:', err);
    return NextResponse.json(
      { error: 'Voice transcription failed. Please type your message instead.' },
      { status: 500 }
    );
  }
}
