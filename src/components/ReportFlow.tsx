'use client';

import { useState } from 'react';
import VoiceRecorder from './VoiceRecorder';

const INCIDENT_TYPES = [
  { id: 'GBV_DOMESTIC_VIOLENCE', label: 'GBV / Domestic Violence', labelFr: 'VBG / Violence conjugale' },
  { id: 'SEXUAL_ASSAULT_RAPE', label: 'Sexual Assault / Rape', labelFr: 'Agression sexuelle / Viol' },
  { id: 'CHILD_ABUSE', label: 'Child Abuse', labelFr: 'Abus sur enfant' },
  { id: 'HUMAN_TRAFFICKING', label: 'Human Trafficking', labelFr: 'Traite des êtres humains' },
  { id: 'HARASSMENT_STALKING', label: 'Harassment / Stalking', labelFr: 'Harcèlement / Filature' },
  { id: 'OTHER', label: 'Other', labelFr: 'Autre' },
];

const REGIONS = [
  { id: 'Centre', label: 'Centre (Yaoundé)', labelFr: 'Centre (Yaoundé)' },
  { id: 'Littoral', label: 'Littoral (Douala)', labelFr: 'Littoral (Douala)' },
  { id: 'North-West', label: 'North-West (Bamenda)', labelFr: 'Nord-Ouest (Bamenda)' },
  { id: 'South-West', label: 'South-West (Buea)', labelFr: 'Sud-Ouest (Buea)' },
  { id: 'West', label: 'West (Bafoussam)', labelFr: 'Ouest (Bafoussam)' },
  { id: 'East', label: 'East', labelFr: 'Est' },
  { id: 'North', label: 'North (Garoua)', labelFr: 'Nord (Garoua)' },
  { id: 'Far North', label: 'Far North (Maroua)', labelFr: 'Extrême-Nord (Maroua)' },
  { id: 'Adamawa', label: 'Adamawa (Ngaoundéré)', labelFr: 'Adamaoua (Ngaoundéré)' },
  { id: 'South', label: 'South (Ebolowa)', labelFr: 'Sud (Ebolowa)' },
];

const TIMING_OPTIONS = [
  { id: 'TODAY', label: 'Today', labelFr: 'Aujourd\'hui' },
  { id: 'THIS_WEEK', label: 'This week', labelFr: 'Cette semaine' },
  { id: 'PAST', label: 'In the past', labelFr: 'Dans le passé' },
];

const CONTACT_OPTIONS = [
  { id: 'ANONYMOUS_INBOX', label: 'Anonymous inbox (recommended)', labelFr: 'Boîte anonyme (recommandé)' },
  { id: 'WHATSAPP_BRIDGE', label: 'Temporary WhatsApp bridge', labelFr: 'Pont WhatsApp temporaire' },
  { id: 'DIRECT', label: 'I\'m comfortable sharing my contact', labelFr: 'Je peux partager mon contact' },
  { id: 'NONE', label: 'No contact - information only', labelFr: 'Pas de contact - info seulement' },
];

interface Resource {
  id: string;
  name: string;
  nameFr?: string | null;
  type: string;
  description: string;
  descriptionFr?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  address?: string | null;
  region: string;
  city?: string | null;
  is24_7: boolean;
  languages: string;
}

interface ReportResult {
  caseCode: string;
  aiResponse: string;
  isImmediateDanger: boolean;
  resources: Resource[];
}

interface AnalysisResult {
  analysis: object;
  matchedResourceIds: string[];
  isImmediateDanger: boolean;
  aiResponse: string;
  resources: Resource[];
}

export default function ReportFlow() {
  const [lang, setLang] = useState<'en' | 'fr'>('en');
  const [step, setStep] = useState(1);
  const [incidentType, setIncidentType] = useState('');
  const [region, setRegion] = useState('');
  const [townOrVillage, setTownOrVillage] = useState('');
  const [quarter, setQuarter] = useState('');
  const [timing, setTiming] = useState('');
  const [reportText, setReportText] = useState('');
  const [contactPreference, setContactPreference] = useState('ANONYMOUS_INBOX');
  const [directContact, setDirectContact] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ReportResult | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en);

  const submitForAnalysis = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/report/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportText,
          incidentType: incidentType || undefined,
          region: region || undefined,
          townOrVillage: townOrVillage.trim() || undefined,
          quarter: quarter.trim() || undefined,
          timing: timing || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || data.error || 'Analysis failed');
      setAnalysisResult(data);

      if (data.isImmediateDanger) {
        await createReport(data, 'NONE');
      } else {
        setStep(5);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const createReport = async (analysis: AnalysisResult, contactPref: string, direct?: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportText,
          incidentType: incidentType || undefined,
          region: region || undefined,
          townOrVillage: townOrVillage.trim() || undefined,
          quarter: quarter.trim() || undefined,
          timing: timing || undefined,
          contactPreference: contactPref,
          directContact: contactPref === 'DIRECT' ? direct : undefined,
          analysis: analysis.analysis,
          matchedResourceIds: analysis.matchedResourceIds,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit');
      setResult(data);
      setAnalysisResult(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const submitReport = async () => {
    if (!analysisResult) return;
    await createReport(analysisResult, contactPreference, directContact);
  };

  const renderResult = () => (
    <div className="space-y-6">
      {result!.isImmediateDanger && (
        <div className="rounded-xl bg-amber-50 border-2 border-amber-300 p-5">
          <p className="font-semibold text-amber-900 leading-relaxed">
            {t('⚠️ If you are in immediate danger, call 112 now.', '⚠️ En danger immédiat ? Appelez le 112 maintenant.')}
          </p>
        </div>
      )}
      <div className="rounded-xl bg-[var(--accent-subtle)] p-5 border border-[var(--accent-soft)]">
        <p className="text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap">{result!.aiResponse}</p>
      </div>
      <div>
        <h3 className="font-semibold text-lg mb-3 text-[var(--text-primary)]" style={{ fontFamily: 'Instrument Serif, Georgia, serif' }}>
          {t('Organisations that can help', 'Organisations pouvant vous aider')}
        </h3>
        <div className="space-y-3">
          {result!.resources.map((r) => (
            <div key={r.id} className="rounded-xl border border-[var(--border)] bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
              <p className="font-semibold text-[var(--accent)]">
                {lang === 'fr' && r.nameFr ? r.nameFr : r.name}
              </p>
              <p className="text-sm text-[var(--text-secondary)] mt-1 leading-relaxed">
                {lang === 'fr' && r.descriptionFr ? r.descriptionFr : r.description}
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-2">
                <span className="font-medium text-[var(--accent)]">{r.region}</span>
                {r.city ? ` • ${r.city}` : ''} {r.is24_7 ? '• 24/7' : ''}
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                {r.phone && (
                  <a href={`tel:${r.phone}`} className="inline-flex items-center gap-1 text-[var(--accent)] font-medium hover:underline">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                    {r.phone}
                  </a>
                )}
                {r.whatsapp && (
                  <a href={`https://wa.me/${r.whatsapp.replace(/\D/g, '')}`} className="inline-flex items-center gap-1 text-[var(--accent)] font-medium hover:underline">
                    WhatsApp
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-5 sm:p-6">
        <p className="font-semibold text-amber-900">
          {t('Your case code', 'Votre code de dossier')}
        </p>
        <p className="font-mono text-xl sm:text-2xl mt-2 text-amber-900 tracking-wider break-all">{result!.caseCode}</p>
        <p className="text-sm text-amber-800 mt-3 leading-relaxed">
          {t(
            'Save this code. Use it to check for messages from support organisations.',
            'Conservez ce code. Utilisez-le pour consulter les messages des organismes.'
          )}
        </p>
        <a
          href={`/case/${result!.caseCode}`}
          className="inline-flex items-center gap-2 mt-4 text-[var(--accent)] font-semibold hover:underline"
        >
          {t('Check my case status', 'Consulter le statut de mon dossier')}
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
        </a>
      </div>
    </div>
  );

  if (result) return (
    <div className="card p-5 sm:p-6 md:p-8 space-y-5 sm:space-y-6">
      {renderResult()}
    </div>
  );

  const stepIndicator = [1, 2, 3, 4, 5].map((s) => (
    <span
      key={s}
      className={`h-2 rounded-full transition-all duration-300 ${
        s <= (step === 5 ? 4 : step) ? 'w-6 bg-[var(--accent)]' : 'w-2 bg-[var(--border)]'
      }`}
    />
  ));

  return (
    <div className="card p-5 sm:p-6 md:p-8 overflow-hidden">
      {/* Step progress */}
      <div className="flex items-center gap-2 mb-6 sm:mb-8">
        {stepIndicator}
      </div>

      <div className="flex gap-1 p-1 rounded-xl bg-[var(--bg-warm)] w-fit mb-6" role="group" aria-label={t('Language', 'Langue')}>
        <button
          onClick={() => setLang('en')}
          aria-pressed={lang === 'en'}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${lang === 'en' ? 'bg-[var(--accent)] text-white shadow-sm' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'}`}
        >
          English
        </button>
        <button
          onClick={() => setLang('fr')}
          aria-pressed={lang === 'fr'}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${lang === 'fr' ? 'bg-[var(--accent)] text-white shadow-sm' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'}`}
        >
          Français
        </button>
      </div>

      {step === 1 && (
        <div className="space-y-5" role="group" aria-label={t('What best describes the incident?', 'Quel type d\'incident?')}>
          <h2 id="step1-heading" className="text-xl font-semibold text-[var(--text-primary)]">
            {t('What best describes the incident?', 'Quel type d\'incident?')}
          </h2>
          <div className="grid gap-3">
            {INCIDENT_TYPES.map((opt) => (
              <button
                key={opt.id}
                onClick={() => { setIncidentType(opt.id); setStep(2); }}
                className="text-left p-4 rounded-xl border-2 border-[var(--border)] hover:border-[var(--accent)] hover:bg-[var(--accent-subtle)] transition-all duration-200 active:scale-[0.99] min-h-[48px]"
              >
                {lang === 'fr' ? opt.labelFr : opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">
            {t('Where did this happen?', 'Où cela s\'est-il passé?')}
          </h2>
          <p className="text-[var(--text-secondary)] text-sm leading-relaxed">
            {t('This helps us connect you with support near you. All fields are optional.',
              'Cela nous aide à vous mettre en contact avec des services proches. Tous les champs sont optionnels.')}
          </p>
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
              {t('Region', 'Région')}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {REGIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRegion(r.id)}
                  className={`text-left p-3 rounded-xl border-2 transition-all ${
                    region === r.id ? 'border-[var(--accent)] bg-[var(--accent-subtle)]' : 'border-[var(--border)] hover:border-[var(--accent)] hover:bg-[var(--accent-subtle)]'
                  }`}
                >
                  {lang === 'fr' ? r.labelFr : r.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
              {t('Town or village', 'Ville ou village')}
            </label>
            <input
              type="text"
              value={townOrVillage}
              onChange={(e) => setTownOrVillage(e.target.value)}
              placeholder={t('e.g. Yaoundé, Bamenda, Bafoussam', 'ex. Yaoundé, Bamenda, Bafoussam')}
              className="w-full p-3 rounded-xl border-2 border-[var(--border)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-subtle)]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
              {t('Quarter / neighbourhood', 'Quartier')}
            </label>
            <input
              type="text"
              value={quarter}
              onChange={(e) => setQuarter(e.target.value)}
              placeholder={t('e.g. Bastos, Akwa, Bonabéri', 'ex. Bastos, Akwa, Bonabéri')}
              className="w-full p-3 rounded-xl border-2 border-[var(--border)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-subtle)]"
            />
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <button onClick={() => setStep(3)} className="btn-primary">
              {t('Continue', 'Continuer')}
            </button>
            <button onClick={() => setStep(3)} className="text-sm text-[var(--text-muted)] hover:text-[var(--text-secondary)] underline">
              {t('Skip – prefer not to say', 'Passer – préfère ne pas dire')}
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-5">
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">
            {t('Describe what happened (in any language)', 'Décrivez ce qui s\'est passé (dans la langue de votre choix)')}
          </h2>
          <p className="text-[var(--text-secondary)] text-sm leading-relaxed">
            {t('Write or speak in any language – French, English, Pidgin, Ewondo, Bassa, Fulfulde, Ghomala, Lamnso, Kenyang, Gbaya, Baka, and 50+ more.',
              'Écrivez ou parlez dans n\'importe quelle langue – français, anglais, pidgin, ewondo, bassa, fulfulde, ghomala, lamnso, kenyang, gbaya, baka, et 50 autres.')}
          </p>
          <VoiceRecorder
            onTranscript={(text) => setReportText((prev) => (prev ? `${prev}\n\n${text}` : text))}
            t={t}
          />
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
              {t('When did this happen?', 'Quand cela s\'est-il passé?')}
            </label>
            <div className="flex gap-2 flex-wrap">
              {TIMING_OPTIONS.map((tOpt) => (
                <button
                  key={tOpt.id}
                  type="button"
                  onClick={() => setTiming(tOpt.id)}
                  className={`px-4 py-2 rounded-xl border-2 text-sm transition-all ${
                    timing === tOpt.id ? 'border-[var(--accent)] bg-[var(--accent-subtle)]' : 'border-[var(--border)]'
                  }`}
                >
                  {lang === 'fr' ? tOpt.labelFr : tOpt.label}
                </button>
              ))}
            </div>
          </div>
          {(region || townOrVillage || quarter) && (
            <p className="text-sm text-[var(--accent)] font-medium">
              {region && `${t('Region: ', 'Région : ')}${REGIONS.find((r) => r.id === region)?.[lang === 'fr' ? 'labelFr' : 'label']}`}
              {townOrVillage && ` • ${t('Town: ', 'Ville : ')}${townOrVillage}`}
              {quarter && ` • ${t('Quarter: ', 'Quartier : ')}${quarter}`}
            </p>
          )}
          <textarea
            value={reportText}
            onChange={(e) => setReportText(e.target.value)}
            placeholder={t(
              'Describe the situation. No names needed. You can include: when, where, what kind of help you need.',
              'Décrivez la situation. Pas de noms. Vous pouvez inclure : quand, où, quel type d\'aide.'
            )}
            className="w-full min-h-[160px] p-4 rounded-xl border-2 border-[var(--border)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-subtle)] resize-y"
            maxLength={5000}
          />
          <div className="flex flex-wrap gap-3">
            <button onClick={() => setStep(2)} className="px-4 py-2 rounded-xl border-2 border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-warm)] transition-all">
              {t('← Change location', '← Changer la localisation')}
            </button>
            <button
              onClick={submitForAnalysis}
              disabled={loading || reportText.length < 10}
              className="btn-primary disabled:opacity-50 disabled:transform-none disabled:hover:shadow-none"
            >
              {loading ? t('Analyzing...', 'Analyse en cours...') : t('Get help', 'Obtenir de l\'aide')}
            </button>
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
        </div>
      )}

      {/* Step 5: Contact preference - only shown when NOT urgent */}
      {step === 5 && analysisResult && (
        <div className="space-y-5">
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">
            {t('How can support reach you?', 'Comment le soutien peut-il vous joindre?')}
          </h2>
          <p className="text-[var(--text-secondary)] text-sm">
            {t('You control all contact. Choose what feels safe.', 'Vous contrôlez tout. Choisissez ce qui vous convient.')}
          </p>
          <div className="space-y-3">
            {CONTACT_OPTIONS.map((o) => (
              <label key={o.id} className="flex items-start gap-3 p-4 rounded-xl border-2 border-[var(--border)] hover:border-[var(--accent)] cursor-pointer transition-all has-[:checked]:border-[var(--accent)] has-[:checked]:bg-[var(--accent-subtle)]">
                <input
                  type="radio"
                  name="contact"
                  value={o.id}
                  checked={contactPreference === o.id}
                  onChange={() => setContactPreference(o.id)}
                  className="mt-1 accent-[var(--accent)]"
                />
                <span className="text-[var(--text-primary)]">{lang === 'fr' ? o.labelFr : o.label}</span>
              </label>
            ))}
          </div>
          {contactPreference === 'DIRECT' && (
            <input
              type="tel"
              value={directContact}
              onChange={(e) => setDirectContact(e.target.value)}
              placeholder={t('Phone or WhatsApp number', 'Téléphone ou WhatsApp')}
              className="w-full p-4 rounded-xl border-2 border-[var(--border)] focus:border-[var(--accent)] focus:outline-none"
            />
          )}
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button
            onClick={submitReport}
            disabled={loading || (contactPreference === 'DIRECT' && !directContact.trim())}
            className="w-full py-4 rounded-xl btn-primary disabled:opacity-50 disabled:transform-none"
          >
            {loading ? t('Submitting...', 'Envoi...') : t('Submit report', 'Soumettre le rapport')}
          </button>
          <button onClick={() => setStep(3)} className="text-[var(--text-muted)] text-sm hover:text-[var(--text-secondary)] underline">
            {t('← Back', '← Retour')}
          </button>
        </div>
      )}
    </div>
  );
}
