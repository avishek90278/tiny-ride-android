import JSZip from 'jszip';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckSquare,
  Coins,
  Copy,
  Download,
  FileCode2,
  Globe2,
  Square,
} from 'lucide-react';
import { useState } from 'react';
import { ANDROID_PROJECT_FILES } from '../android/androidProjectFiles';
import {
  BANGLADESH_ADMOB_CHECKLIST,
  BANGLADESH_PUBLISH_TRACKS,
  BEGINNER_ROADMAP_STEPS,
  FRAME_BUDGETS,
  STACK_COMPARISON,
} from '../android/guideData';
import { PWAInstallButton } from './PWAInstallButton';

type StudioTab = 'publish' | 'roadmap' | 'architecture' | 'code';

interface AndroidStudioModalProps {
  completedStepIds: string[];
  onToggleStep: (stepId: string) => void;
  onClose: () => void;
}

export function AndroidStudioModal({
  completedStepIds,
  onToggleStep,
  onClose,
}: AndroidStudioModalProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('publish');
  const [selectedHz, setSelectedHz] = useState<60 | 120>(120);
  const [selectedFileId, setSelectedFileId] = useState<string>(ANDROID_PROJECT_FILES[0].id);
  const [copiedFileId, setCopiedFileId] = useState<string | null>(null);
  const [zipStatus, setZipStatus] = useState<'idle' | 'building' | 'done'>('idle');

  const selectedFile =
    ANDROID_PROJECT_FILES.find((f) => f.id === selectedFileId) ?? ANDROID_PROJECT_FILES[0];
  const budget = FRAME_BUDGETS[selectedHz];
  const completedCount = completedStepIds.filter((id) =>
    BEGINNER_ROADMAP_STEPS.some((s) => s.id === id)
  ).length;
  const totalSteps = BEGINNER_ROADMAP_STEPS.length;
  const progressPct = Math.round((completedCount / totalSteps) * 100);

  const handleJumpToFile = (fileId: string) => {
    setSelectedFileId(fileId);
    setActiveTab('code');
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopiedFileId(selectedFile.id);
      window.setTimeout(() => {
        setCopiedFileId((prev) => (prev === selectedFile.id ? null : prev));
      }, 1800);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = selectedFile.content;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedFileId(selectedFile.id);
      window.setTimeout(() => setCopiedFileId(null), 1800);
    }
  };

  const handleDownloadSingleFile = () => {
    const blob = new Blob([selectedFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = selectedFile.path.split('/').pop() || 'file.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadProjectZip = async () => {
    setZipStatus('building');
    try {
      const zip = new JSZip();
      for (const file of ANDROID_PROJECT_FILES) {
        zip.file(file.path, file.content);
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'tiny-ride-android13-admob-kit.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setZipStatus('done');
      window.setTimeout(() => setZipStatus('idle'), 2600);
    } catch {
      setZipStatus('idle');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Android 13+ APK & Monetization Studio"
      className="fixed inset-0 z-40 flex flex-col bg-[#090D19] text-[#F5F8FF]"
    >
      {/* Top Bar: Back/Title — Segmented Tabs — Download ZIP CTA */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0F1629] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-[#151F38] px-3.5 py-2 text-sm font-semibold text-[#F5F8FF] transition-colors hover:bg-[#1E2B4D] whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Game</span>
          </button>
          <h1 className="font-display text-lg font-bold tracking-wide text-[#F5F8FF] sm:text-xl whitespace-nowrap">
            Android APK &amp; Revenue Studio
          </h1>
        </div>

        {/* Segmented Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Studio sections"
          className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#090D19] p-1"
        >
          {(
            [
              { id: 'publish', label: 'Publish & Earn (BD)' },
              { id: 'roadmap', label: 'Step-by-Step Guide' },
              { id: 'code', label: 'Android Code & AdMob' },
              { id: 'architecture', label: '120fps Vulkan' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:px-3.5 sm:text-sm whitespace-nowrap ${
                  active
                    ? 'bg-[#F5B82E] text-[#090D19]'
                    : 'text-[#9FB0CE] hover:bg-white/5 hover:text-[#F5F8FF]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <PWAInstallButton />
          <button
            type="button"
            onClick={handleDownloadProjectZip}
            disabled={zipStatus === 'building'}
            className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#F5B82E] px-4 py-2 text-sm font-bold text-[#090D19] transition-colors hover:bg-[#FFC745] disabled:opacity-60 whitespace-nowrap"
          >
            {zipStatus === 'done' ? <Check className="h-4 w-4" /> : <Download className="h-4 w-4" />}
            <span>
              {zipStatus === 'building'
                ? 'Packaging ZIP...'
                : zipStatus === 'done'
                  ? 'ZIP Downloaded'
                  : 'Download APK + AdMob Kit'}
            </span>
          </button>
        </div>
      </header>

      {/* Scrollable Studio Workspace */}
      <main className="studio-scroll flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-5xl">
          {/* TAB 1: PUBLISH & EARN FROM BANGLADESH */}
          {activeTab === 'publish' && (
            <div className="space-y-8">
              <section className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
                <div className="max-w-3xl">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#38E8FF]">
                    Bangladesh Developer Playbook · Zero-Fee Stores + Google AdMob USD Payouts
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-[#F5F8FF] text-balance sm:text-3xl">
                    Install Today, Publish Without Play Console &amp; Earn Ad Revenue
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#9FB0CE] sm:text-base">
                    Google requires every developer to upload apps from their own verified store account, so no AI tool can upload directly for you. Instead, your downloadable kit is already pre-wired with <strong className="text-[#F5F8FF]">.apk + .aab cloud builds</strong>, <strong className="text-[#F5F8FF]">Google AdMob</strong>, <strong className="text-[#F5F8FF]">app-ads.txt</strong>, and a <strong className="text-[#F5F8FF]">Privacy Policy</strong>. Pick your path below:
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleJumpToFile('admob-manager')}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#38E8FF]/45 bg-[#38E8FF]/10 px-3.5 py-2 text-xs font-semibold text-[#38E8FF] transition-colors hover:bg-[#38E8FF]/20 whitespace-nowrap"
                  >
                    <FileCode2 className="h-4 w-4" />
                    <span>Inspect AdMobManager.kt</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleJumpToFile('app-ads-txt')}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#F5B82E]/45 bg-[#F5B82E]/10 px-3.5 py-2 text-xs font-semibold text-[#F5B82E] transition-colors hover:bg-[#F5B82E]/20 whitespace-nowrap"
                  >
                    <FileCode2 className="h-4 w-4" />
                    <span>Open app-ads.txt</span>
                  </button>
                </div>
              </section>

              {/* 3 Publishing Tracks */}
              <section aria-labelledby="publish-tracks-heading" className="space-y-4">
                <div className="flex items-center gap-2">
                  <Globe2 className="h-5 w-5 text-[#F5B82E]" />
                  <h3
                    id="publish-tracks-heading"
                    className="font-display text-xl font-bold text-[#F5F8FF]"
                  >
                    3 Ways to Install &amp; Publish From Bangladesh
                  </h3>
                </div>

                <div className="grid gap-4 lg:grid-cols-3">
                  {BANGLADESH_PUBLISH_TRACKS.map((track) => (
                    <article
                      key={track.id}
                      className="flex flex-col rounded-2xl border border-white/10 bg-[#0F1629] p-5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#38E8FF]">
                          {track.badge}
                        </span>
                        <span className="font-mono text-xs font-bold text-[#F5B82E]">
                          {track.cost}
                        </span>
                      </div>

                      <h4 className="mt-2 font-display text-lg font-bold text-[#F5F8FF]">
                        {track.title}
                      </h4>

                      <div className="mt-3 space-y-1.5 rounded-xl border border-white/10 bg-[#090D19] p-3 text-xs">
                        <div className="flex justify-between gap-2">
                          <span className="text-[#8899B8]">Build File:</span>
                          <span className="font-mono font-semibold text-[#F5F8FF] text-right">
                            {track.format}
                          </span>
                        </div>
                        <div className="border-t border-white/10 pt-1.5 text-[#C6D4EC]">
                          <strong className="text-[#F5B82E]">AdMob:</strong> {track.admobSupported}
                        </div>
                      </div>

                      <ul className="mt-4 flex-1 space-y-2 text-xs leading-relaxed text-[#C6D4EC]">
                        {track.steps.map((step, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#38E8FF]" />
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>

                      {track.warning && (
                        <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#F5B82E]/35 bg-[#F5B82E]/10 p-3 text-xs leading-relaxed text-[#FFE8AD]">
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B82E]" />
                          <span>{track.warning}</span>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </section>

              {/* AdMob Revenue & Bangladesh Bank Payout Checklist */}
              <section
                aria-labelledby="admob-bd-heading"
                className="rounded-2xl border border-white/10 bg-[#0F1629] p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    <Coins className="h-5 w-5 text-[#F5B82E]" />
                    <div>
                      <h3
                        id="admob-bd-heading"
                        className="font-display text-xl font-bold text-[#F5F8FF]"
                      >
                        Google AdMob Monetization &amp; Bangladesh Bank Payout Guide
                      </h3>
                      <p className="text-xs text-[#9FB0CE]">
                        AdMob works in Bangladesh and sends USD directly to EBL, City Bank, Brac Bank, or DBBL via SWIFT Wire Transfer.
                      </p>
                    </div>
                  </div>
                </div>

                <ol className="mt-5 space-y-3">
                  {BANGLADESH_ADMOB_CHECKLIST.map((item) => (
                    <li
                      key={item.step}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-[#090D19] p-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-3.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F5B82E]/15 font-mono text-xs font-bold text-[#F5B82E]">
                          {item.step}
                        </span>
                        <div>
                          <h4 className="font-display text-sm font-bold text-[#F5F8FF] sm:text-base">
                            {item.title}
                          </h4>
                          <p className="mt-1 text-xs leading-relaxed text-[#B6C5DF] sm:text-sm">
                            {item.detail}
                          </p>
                        </div>
                      </div>

                      {item.linkedFileId && (
                        <button
                          type="button"
                          onClick={() => handleJumpToFile(item.linkedFileId!)}
                          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 self-start rounded-lg border border-[#38E8FF]/40 px-3 py-1.5 text-xs font-semibold text-[#38E8FF] transition-colors hover:bg-[#38E8FF]/10 sm:self-center whitespace-nowrap"
                        >
                          <FileCode2 className="h-3.5 w-3.5" />
                          <span>View File</span>
                        </button>
                      )}
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          )}

          {/* TAB 2: STEP-BY-STEP BEGINNER ROADMAP */}
          {activeTab === 'roadmap' && (
            <div className="space-y-8">
              <section className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#F5B82E]">
                    Beginner Phone-Only Workflow · Offline Progress Saved
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-[#F5F8FF] text-balance sm:text-3xl">
                    Build, Monetize &amp; Publish Your Tiny Ride App Without a PC
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#9FB0CE] sm:text-base">
                    Follow these nine steps in order. GitHub Actions compiles your Kotlin, Jetpack Compose, Filament Vulkan, and Google AdMob project into both an installable APK and a Google Play AAB directly in the cloud.
                  </p>
                </div>

                <div className="min-w-[200px] rounded-xl border border-white/10 bg-[#0F1629] p-4">
                  <div className="flex items-baseline justify-between text-xs text-[#9FB0CE]">
                    <span>Checklist Progress</span>
                    <span className="font-display text-base font-bold text-[#F5B82E] tabular-nums">
                      {completedCount}/{totalSteps}
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full bg-[#F5B82E] transition-[width] duration-200"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              </section>

              <ol className="space-y-4">
                {BEGINNER_ROADMAP_STEPS.map((step) => {
                  const done = completedStepIds.includes(step.id);
                  return (
                    <li
                      key={step.id}
                      className={`rounded-2xl border p-5 transition-colors ${
                        done
                          ? 'border-[#F5B82E]/45 bg-[#141D35]'
                          : 'border-white/10 bg-[#0F1629]'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <button
                          type="button"
                          onClick={() => onToggleStep(step.id)}
                          aria-label={`Mark step ${step.number} ${step.title} as ${done ? 'incomplete' : 'complete'}`}
                          aria-pressed={done}
                          className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#090D19] text-[#F5B82E] transition-colors hover:border-[#F5B82E]"
                        >
                          {done ? (
                            <CheckSquare className="h-5 w-5" />
                          ) : (
                            <Square className="h-5 w-5 text-[#6D7FA0]" />
                          )}
                        </button>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-display text-lg font-bold text-[#F5F8FF]">
                              {step.number}. {step.title}
                            </h3>
                            <span className="text-xs font-medium text-[#8899B8] tabular-nums">
                              Est. {step.duration} {done ? '· Done' : ''}
                            </span>
                          </div>

                          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#C6D4EC]">
                            {step.summary}
                          </p>

                          <ul className="mt-3 space-y-1.5 text-sm text-[#A5B6D4]">
                            {step.whatYouDo.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#38E8FF]" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                            <p className="max-w-2xl text-xs leading-relaxed text-[#8899B8]">
                              <strong className="font-semibold text-[#E2ECFF]">Why this matters: </strong>
                              {step.beginnerTip}
                            </p>
                            {step.linkedFileId && (
                              <button
                                type="button"
                                onClick={() => handleJumpToFile(step.linkedFileId!)}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#F5B82E]/40 px-3 py-1.5 text-xs font-semibold text-[#F5B82E] transition-colors hover:bg-[#F5B82E]/10 whitespace-nowrap"
                              >
                                <FileCode2 className="h-3.5 w-3.5" />
                                <span>Inspect Code File</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}

          {/* TAB 3: 120FPS VULKAN & MVVM ARCHITECTURE */}
          {activeTab === 'architecture' && (
            <div className="space-y-8">
              <section className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#F5B82E]">
                    Android 13+ (API 33-35) · Google Filament 1.81.0 Vulkan · Jetpack Compose MVVM
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-[#F5F8FF] sm:text-3xl">
                    How Your Game Hits a Locked 120 FPS Offline
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#9FB0CE] sm:text-base">
                    Toggle between 60 Hz and 120 Hz below to see how your frame time budget tightens and how Vulkan, ADPF thermal hints, and MVVM decoupling keep every frame smooth.
                  </p>
                </div>

                {/* Interactive 60Hz vs 120Hz Frame Budget Switcher */}
                <div
                  role="radiogroup"
                  aria-label="Target refresh rate"
                  className="flex items-center gap-1 rounded-xl border border-white/15 bg-[#0F1629] p-1"
                >
                  {([60, 120] as const).map((hz) => (
                    <button
                      key={hz}
                      type="button"
                      role="radio"
                      aria-checked={selectedHz === hz}
                      onClick={() => setSelectedHz(hz)}
                      className={`min-h-[42px] rounded-lg px-4 py-2 font-display text-sm font-bold transition-colors whitespace-nowrap ${
                        selectedHz === hz
                          ? 'bg-[#F5B82E] text-[#090D19]'
                          : 'text-[#9FB0CE] hover:text-[#F5F8FF]'
                      }`}
                    >
                      {hz} FPS Target
                    </button>
                  ))}
                </div>
              </section>

              {/* Frame Budget Breakdown Card */}
              <section className="rounded-2xl border border-white/10 bg-[#0F1629] p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-xl font-bold text-[#F5F8FF]">
                    Per-Frame Time Budget ({budget.hz} Hz)
                  </h3>
                  <span className="font-mono text-lg font-semibold text-[#F5B82E] tabular-nums">
                    {budget.budgetMs.toFixed(2)} ms total
                  </span>
                </div>
                <p className="mt-2 max-w-3xl text-sm text-[#9FB0CE]">{budget.summary}</p>

                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  {[
                    { label: 'Physics & Collisions', value: budget.physicsMs, color: '#38E8FF' },
                    { label: 'Vulkan Command Submit', value: budget.vulkanSubmitMs, color: '#43B581' },
                    { label: 'Filament PBR Shaders', value: budget.pbrShaderMs, color: '#F5B82E' },
                    { label: 'Compose HUD Overlay', value: budget.composeHudMs, color: '#FF784F' },
                    { label: 'Thermal Headroom', value: budget.headroomMs, color: '#8899B8' },
                  ].map((slice) => {
                    const pct = Math.round((slice.value / budget.budgetMs) * 100);
                    return (
                      <div key={slice.label} className="rounded-xl border border-white/10 bg-[#090D19] p-4">
                        <div className="text-xs font-medium text-[#8899B8]">{slice.label}</div>
                        <div className="mt-1 font-mono text-xl font-bold text-[#F5F8FF] tabular-nums">
                          {slice.value.toFixed(2)} ms
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full"
                            style={{ width: `${pct}%`, backgroundColor: slice.color }}
                          />
                        </div>
                        <div className="mt-1 text-[11px] text-[#8899B8] tabular-nums">
                          {pct}% of frame
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* MVVM + Vulkan Layer Diagram */}
              <section className="rounded-2xl border border-white/10 bg-[#0F1629] p-6">
                <h3 className="font-display text-xl font-bold text-[#F5F8FF]">
                  Clean MVVM + Filament Vulkan + AdMob Layer Separation
                </h3>
                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  <div className="rounded-xl border border-white/10 bg-[#090D19] p-4">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#F5B82E]">
                      1. View Layer (Jetpack Compose)
                    </div>
                    <h4 className="mt-1 font-display text-base font-bold text-[#F5F8FF]">
                      TinyRideScreen.kt + AdMobManager.kt
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#9FB0CE]">
                      Renders HUD counters, thumb steering pads, and the Game Over "+1 Extra Life (Watch Ad)" prompt. Observes throttled StateFlow so Compose never blocks the 120Hz GPU thread.
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#090D19] p-4">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#38E8FF]">
                      2. ViewModel &amp; Offline Store
                    </div>
                    <h4 className="mt-1 font-display text-base font-bold text-[#F5F8FF]">
                      GameViewModel.kt
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#9FB0CE]">
                      Exposes immutable GameUiState via StateFlow, shares lock-free volatile steering floats with the engine, handles 3-life revives, and persists records offline via Jetpack DataStore.
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#090D19] p-4">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#43B581]">
                      3. Native 3D Vulkan Engine
                    </div>
                    <h4 className="mt-1 font-display text-base font-bold text-[#F5F8FF]">
                      FilamentVulkanRenderer.kt
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#9FB0CE]">
                      Boots Engine.Backend.VULKAN on a SurfaceView locked via Surface.setFrameRate(120f), paced by Choreographer + Android 13+ ADPF PerformanceHintManager.
                    </p>
                  </div>
                </div>
              </section>

              {/* Stack Trade-Off Comparison Table */}
              <section className="rounded-2xl border border-white/10 bg-[#0F1629] p-6">
                <h3 className="font-display text-xl font-bold text-[#F5F8FF]">
                  Why Filament Vulkan + Compose MVVM Beats UE5 Nanite/Lumen &amp; Flutter Here
                </h3>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/15 text-xs uppercase tracking-wider text-[#8899B8]">
                        <th className="py-3 pr-4 font-semibold">Requirement</th>
                        <th className="py-3 px-4 font-semibold text-[#F5B82E]">
                          Kotlin Compose + Filament Vulkan
                        </th>
                        <th className="py-3 px-4 font-semibold">UE5 Nanite &amp; Lumen</th>
                        <th className="py-3 pl-4 font-semibold">Flutter Hybrid</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10 text-[#C6D4EC]">
                      {STACK_COMPARISON.map((row) => (
                        <tr key={row.criterion}>
                          <td className="py-3.5 pr-4 font-semibold text-[#F5F8FF]">{row.criterion}</td>
                          <td className="py-3.5 px-4 font-medium text-[#FFE8AD]">
                            {row.filamentCompose}
                          </td>
                          <td className="py-3.5 px-4 text-[#8899B8]">{row.ue5NaniteLumen}</td>
                          <td className="py-3.5 pl-4 text-[#8899B8]">{row.flutterHybrid}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {/* TAB 4: READY-TO-BUILD ANDROID CODE, ADMOB & GITHUB ACTIONS WORKFLOW */}
          {activeTab === 'code' && (
            <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
              {/* Left File Selector */}
              <aside className="rounded-2xl border border-white/10 bg-[#0F1629] p-3">
                <div className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-[#8899B8]">
                  Project Files ({ANDROID_PROJECT_FILES.length})
                </div>
                <div className="flex flex-col gap-1">
                  {ANDROID_PROJECT_FILES.map((file) => {
                    const active = file.id === selectedFile.id;
                    return (
                      <button
                        key={file.id}
                        type="button"
                        onClick={() => setSelectedFileId(file.id)}
                        className={`min-h-[46px] rounded-xl px-3 py-2.5 text-left transition-colors ${
                          active
                            ? 'bg-[#F5B82E] text-[#090D19]'
                            : 'text-[#C6D4EC] hover:bg-white/5 hover:text-[#F5F8FF]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-bold">{file.label}</span>
                          {file.category === 'monetization' && !active && (
                            <span className="shrink-0 font-mono text-[10px] font-bold uppercase text-[#38E8FF]">
                              Ads
                            </span>
                          )}
                        </div>
                        <div
                          className={`mt-0.5 truncate font-mono text-[11px] ${
                            active ? 'text-[#1E273E]' : 'text-[#7F91B2]'
                          }`}
                        >
                          {file.path}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </aside>

              {/* Right Code Preview + Actions */}
              <section className="flex min-w-0 flex-col rounded-2xl border border-white/10 bg-[#0F1629]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-semibold text-[#38E8FF]">
                      {selectedFile.path}
                    </div>
                    <p className="mt-1 text-sm text-[#B6C5DF]">{selectedFile.summary}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#151F38] px-3.5 py-2 text-xs font-semibold text-[#F5F8FF] transition-colors hover:bg-[#1E2B4D] whitespace-nowrap"
                    >
                      {copiedFileId === selectedFile.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#43B581]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy File</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadSingleFile}
                      className="flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#F5B82E]/45 bg-transparent px-3.5 py-2 text-xs font-semibold text-[#F5B82E] transition-colors hover:bg-[#F5B82E]/10 whitespace-nowrap"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Save File</span>
                    </button>
                  </div>
                </div>

                <pre className="studio-scroll max-h-[60vh] overflow-auto bg-[#060A13] p-5 font-mono text-xs leading-relaxed text-[#DFE8FA]">
                  <code>{selectedFile.content}</code>
                </pre>
              </section>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
