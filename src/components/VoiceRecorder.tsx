'use client';

import { useState, useRef, useEffect } from 'react';

const MAX_DURATION_MS = 120000; // 2 minutes max

interface VoiceRecorderProps {
  onTranscript: (text: string) => void;
  disabled?: boolean;
  t: (en: string, fr: string) => string;
}

export default function VoiceRecorder({ onTranscript, disabled, t }: VoiceRecorderProps) {
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [error, setError] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startRecording = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';
      const recorder = new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        if (chunksRef.current.length === 0) {
          setTranscribing(false);
          return;
        }
        const blob = new Blob(chunksRef.current, { type: mimeType });
        await sendForTranscription(blob);
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setRecording(true);
      setElapsed(0);
      timerRef.current = setInterval(() => {
        setElapsed((e) => {
          if (e >= MAX_DURATION_MS / 1000 - 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            stopRecording();
            return MAX_DURATION_MS / 1000;
          }
          return e + 1;
        });
      }, 1000);
    } catch (e) {
      setError(t('Microphone access denied. Please type instead.', 'Accès au micro refusé. Saisissez votre message.'));
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      setTranscribing(true);
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current = null;
      setRecording(false);
    }
  };

  const sendForTranscription = async (blob: Blob) => {
    try {
      const formData = new FormData();
      formData.append('audio', blob);

      const res = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Transcription failed');
      }

      if (data.transcript) {
        onTranscript(data.transcript);
      }
      if (data.error) {
        setError(data.error);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : t('Transcription failed. Please type instead.', 'Transcription échouée. Saisissez votre message.'));
    } finally {
      setTranscribing(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 flex-wrap">
        {!recording ? (
          <button
            type="button"
            onClick={startRecording}
            disabled={disabled}
            className="flex items-center gap-2 px-4 py-3 rounded-xl btn-primary disabled:opacity-50 disabled:transform-none"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
              <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
            </svg>
            {t('Speak instead of typing', 'Parler au lieu d\'écrire')}
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-600 text-white font-medium animate-pulse hover:bg-red-700 transition-colors"
          >
            <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
            {t('Stop recording', 'Arrêter l\'enregistrement')}
            {elapsed > 0 && (
              <span className="text-sm opacity-90">({Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')})</span>
            )}
          </button>
        )}
        {transcribing && (
          <span className="text-sm text-[var(--text-muted)]">{t('Transcribing...', 'Transcription...')}</span>
        )}
      </div>
      <p className="text-xs text-[var(--text-muted)]">
        {t(
          'Speak in any Cameroonian language – Ewondo, Bassa, Fulfulde, Lamnso, Kenyang, Ghomala, Gbaya, Baka, and 50+ more.',
          'Parlez dans n\'importe quelle langue camerounaise – ewondo, bassa, fulfulde, lamnso, kenyang, ghomala, gbaya, baka, et 50 autres.'
        )}
      </p>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
