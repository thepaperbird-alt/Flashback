import { useEffect, useState, type ReactNode, type RefObject } from 'react';
import { StaticNoiseCanvas } from './StaticNoiseCanvas';

export interface OsdMessage {
  id: number;
  primary: string;
  secondary?: string;
  tone?: 'green' | 'amber';
}

interface CrtTelevisionProps {
  playerContainerRef: RefObject<HTMLDivElement | null>;
  livePlayerSlot?: ReactNode;
  controlPanel: ReactNode;
  isPoweredOn: boolean;
  powerTransition: 'idle' | 'turning-off' | 'turning-on';
  isStaticActive: boolean;
  crtFilterEnabled: boolean;
  osdMessage: OsdMessage | null;
  isMuted: boolean;
  isPlaying: boolean;
  noSignal: boolean;
  isLiveMode: boolean;
  videoTitle: string;
  videoCategory: string;
  decadeLabel: string;
  elapsedSeconds: number;
  maxSeconds: number;
  onQuickPowerOn: () => void;
  onScreenClick: () => void;
}

function formatClock(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function CrtTelevision({
  playerContainerRef,
  livePlayerSlot,
  controlPanel,
  isPoweredOn,
  powerTransition,
  isStaticActive,
  crtFilterEnabled,
  osdMessage,
  isMuted,
  isPlaying,
  noSignal,
  isLiveMode,
  videoTitle,
  videoCategory,
  decadeLabel,
  elapsedSeconds,
  maxSeconds,
  onQuickPowerOn,
  onScreenClick,
}: CrtTelevisionProps) {
  const progressPct = Math.min(100, (elapsedSeconds / maxSeconds) * 100);
  const [isTitleVisible, setIsTitleVisible] = useState(true);

  useEffect(() => {
    if (!isPoweredOn || isStaticActive || noSignal) {
      setIsTitleVisible(false);
      return;
    }

    setIsTitleVisible(true);
    const fadeTimer = window.setTimeout(() => {
      setIsTitleVisible(false);
    }, 3200);

    return () => window.clearTimeout(fadeTimer);
  }, [decadeLabel, isPoweredOn, isStaticActive, noSignal, videoTitle]);

  return (
    <div className="relative flex w-full flex-col items-center">
      {/* Warm ambient phosphor room glow cast behind the active woodgrain TV */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-x-10 -top-10 bottom-6 rounded-[64px] transition-opacity duration-700 ${
          isPoweredOn ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 54% 46%, rgba(168, 198, 224, 0.16) 0%, rgba(245, 196, 110, 0.08) 42%, transparent 74%)',
        }}
      />

      {/* Outer Heavy Walnut Woodgrain Television Console Cabinet */}
      <div className="wood-cabinet tv-wood-shell relative w-full rounded-[22px] border border-[#241309] p-2.5 sm:rounded-[28px] sm:p-4">
        {/* Subtle Inner Brushed Pewter/Champagne Molded Faceplate */}
        <div className="metal-faceplate tv-metal-shell relative rounded-[16px] p-3 sm:rounded-[20px] sm:p-4 lg:p-5">
          {/* Upper Console Row: Left Analog Tuner Bay (desktop) / Bottom Console Deck (iPad & iPhone) */}
          <div className="tv-console-body">
            {/* Control Panel Slot */}
            {controlPanel}

            {/* Deep Molded Recessed CRT Glass Tube Well */}
            <div className="crt-tube-well tv-screen-well relative min-w-0 flex-1 flex-col rounded-[18px] px-2.5 pt-2 pb-2.5 sm:rounded-[24px] sm:px-4 sm:pt-2.5 sm:pb-4">
              {/* Etched Metallic Top-Bezel Nameplate */}
              <div className="mb-1.5 flex items-center justify-center sm:mb-2">
                <div className="etched-bezel-title flex items-center justify-center gap-2 rounded-[2px] border border-black/75 px-4 py-0.5 sm:gap-2.5 sm:px-6 sm:py-[3px]">
                  <span
                    aria-hidden="true"
                    className="h-1 w-1 rounded-full bg-[#24201b] shadow-[0_1px_0_rgba(255,245,220,0.4)]"
                  />
                  <h1 className="etched-bezel-lettering font-display text-[11px] font-bold tracking-[0.28em] uppercase select-none sm:text-[13px]">
                    RetroTube
                  </h1>
                  <span
                    aria-hidden="true"
                    className="h-1 w-1 rounded-full bg-[#24201b] shadow-[0_1px_0_rgba(255,245,220,0.4)]"
                  />
                </div>
              </div>

              {/* Actual Bulbous Curved Glass Tube Aperture */}
              <div
                className={`crt-chrome-ring tv-screen-aperture relative overflow-hidden rounded-[22px] bg-[#060605] sm:rounded-[34px] ${
                  crtFilterEnabled && isPoweredOn ? 'crt-flicker' : ''
                }`}
              >
                {/* Overscanned YouTube IFrame Player Container
                    Overscan crops YouTube's top title bar, channel badge, Watch Later,
                    and bottom watermark behind the physical curved CRT bezel! */}
                <div
                  className={`absolute inset-0 h-full w-full overflow-hidden transition-opacity duration-200 ${
                    isPoweredOn && !noSignal && !isLiveMode
                      ? 'opacity-100'
                      : 'pointer-events-none opacity-0'
                  }`}
                >
                  <div className="pointer-events-none absolute -top-[16%] -left-[8%] h-[132%] w-[116%]">
                    <div
                      ref={playerContainerRef}
                      className="h-full w-full"
                      id="retrotube-yt-player"
                    />
                  </div>
                </div>

                {/* Live TV HLS Player Slot */}
                <div
                  className={`absolute inset-0 h-full w-full overflow-hidden bg-black transition-opacity duration-200 ${
                    isPoweredOn && !noSignal && isLiveMode
                      ? 'opacity-100'
                      : 'pointer-events-none opacity-0'
                  }`}
                >
                  {livePlayerSlot}
                </div>

                {/* Transparent Glass Click Shield:
                    1. Prevents hovering the iframe from popping up YouTube's title bar/UI
                    2. Lets users tap/click the glass tube directly to Play/Pause */}
                {isPoweredOn && !noSignal && (
                  <button
                    type="button"
                    onClick={onScreenClick}
                    aria-label={isPlaying ? 'Pause broadcast' : 'Play broadcast'}
                    className="absolute inset-0 z-10 cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-offset-[-8px] focus-visible:outline-emerald-400/70"
                  />
                )}

                {/* Soft CRT freeze scrim when paused so YouTube's paused UI stays masked */}
                {isPoweredOn && !isPlaying && !isStaticActive && !noSignal && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-10 bg-black/38"
                  />
                )}

                {/* Powered-off black glass tube with subtle wake prompt */}
                {!isPoweredOn && powerTransition === 'idle' && (
                  <button
                    type="button"
                    onClick={onQuickPowerOn}
                    aria-label="Power on television"
                    className="group absolute inset-0 z-20 flex cursor-pointer flex-col items-center justify-center bg-[#070606] focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-amber-300"
                  >
                    <div
                      aria-hidden="true"
                      className="h-24 w-44 rounded-full bg-amber-100/[0.03] blur-2xl transition-opacity duration-300 group-hover:opacity-100"
                    />
                    <span className="osd-text-amber absolute bottom-6 text-lg opacity-45 transition-opacity duration-200 group-hover:opacity-95 sm:text-xl">
                      PRESS POWER
                    </span>
                  </button>
                )}

                {/* No Signal Fallback Screen */}
                {isPoweredOn && noSignal && !isStaticActive && (
                  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0c1220] text-center">
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[radial-gradient(ellipse_at_center,rgba(36,68,140,0.45)_0%,rgba(8,12,22,0.98)_80%)] px-6">
                      <p className="osd-text text-3xl sm:text-4xl">NO SIGNAL</p>
                      <p className="osd-text-amber text-base sm:text-lg">
                        SELECT ANOTHER PRESET
                      </p>
                    </div>
                  </div>
                )}

                {/* 0.8s Analog White Noise Static Snow Canvas */}
                <StaticNoiseCanvas active={isPoweredOn && isStaticActive} />

                {/* CRT Power-Off Horizontal Beam Collapse + Fading Phosphor Dot */}
                {powerTransition === 'turning-off' && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-black"
                  >
                    <div className="crt-power-off-beam h-full w-full bg-gradient-to-b from-amber-50 via-white to-emerald-50 shadow-[0_0_28px_rgba(255,255,255,0.95)]" />
                    <div className="crt-phosphor-afterglow absolute h-3.5 w-3.5 rounded-full bg-white shadow-[0_0_24px_8px_rgba(255,244,214,0.85)]" />
                  </div>
                )}

                {/* CRT Power-On Warm-Up Expansion */}
                {powerTransition === 'turning-on' && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
                  >
                    <div className="crt-power-on-beam h-full w-full bg-white/80 shadow-[0_0_32px_rgba(255,242,210,0.8)]" />
                  </div>
                )}

                {/* Top-Right Pixelated Phosphor Green OSD (Channel / Volume / Mute) */}
                {isPoweredOn && (osdMessage || isMuted) && (
                  <div
                    aria-live="polite"
                    className="pointer-events-none absolute top-4 right-5 z-30 flex flex-col items-end gap-0.5 text-right select-none sm:top-6 sm:right-7"
                  >
                    {osdMessage && (
                      <>
                        <div
                          className={`text-[26px] leading-none sm:text-[34px] ${
                            osdMessage.tone === 'amber'
                              ? 'osd-text-amber'
                              : 'osd-text'
                          }`}
                        >
                          {osdMessage.primary}
                        </div>
                        {osdMessage.secondary && (
                          <div className="osd-text text-lg leading-tight opacity-90 sm:text-[21px]">
                            {osdMessage.secondary}
                          </div>
                        )}
                      </>
                    )}
                    {isMuted && !osdMessage && (
                      <div className="osd-text-amber text-xl leading-none sm:text-2xl">
                        MUTE
                      </div>
                    )}
                  </div>
                )}

                {/* Bottom-Left Vintage Broadcast Title "Super" (Chyron Overlay) */}
                {isPoweredOn && !isStaticActive && !noSignal && (
                  <div
                    aria-label="Now playing title"
                    aria-hidden={!isTitleVisible}
                    className={`pointer-events-none absolute bottom-4 left-4 z-30 max-w-[78%] transition-opacity duration-700 ease-out select-none sm:bottom-6 sm:left-6 sm:max-w-[74%] ${
                      isTitleVisible ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    <div className="broadcast-super overflow-hidden rounded-[2px] border border-white/10 pr-5 pl-3 py-1.5 sm:py-2">
                      <p className="font-osd text-[20px] leading-[1.08] tracking-wide text-[#f6f1e4] sm:text-[26px] truncate">
                        {videoTitle}
                      </p>
                      <div className="mt-0.5 flex items-center gap-2 font-mono text-[10px] tracking-[0.09em] text-[#f2c464] sm:text-[11px]">
                        <span>{videoCategory.toUpperCase()}</span>
                        <span aria-hidden="true" className="text-zinc-500">
                          ·
                        </span>
                        {isLiveMode ? (
                          <span className="inline-flex items-center gap-1.5 text-[#ff8678]">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#ff5a49]" />
                            LIVE
                          </span>
                        ) : (
                          <>
                            <span className="text-zinc-300">{decadeLabel}S</span>
                            <span aria-hidden="true" className="text-zinc-500">
                              ·
                            </span>
                            <span className="text-zinc-300 tabular-nums">
                              {formatClock(elapsedSeconds)} / 5:00
                            </span>
                          </>
                        )}
                      </div>
                      {/* Subtle broadcast segment progress hairline (RetroTube decades only) */}
                      {!isLiveMode && (
                        <div className="mt-1.5 h-[2px] w-full bg-white/15">
                          <div
                            className="h-full bg-[#f2c464]/90 transition-[width] duration-200 ease-linear"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* CRT Screen Effects Overlay (strictly pointer-events-none) */}
                {crtFilterEnabled && (
                  <div
                    aria-hidden="true"
                    className="crt-scanlines pointer-events-none absolute inset-0 z-40"
                  />
                )}
                {crtFilterEnabled && isPoweredOn && (
                  <div
                    aria-hidden="true"
                    className="crt-hum-bar pointer-events-none absolute inset-0 z-40"
                  />
                )}

                {/* Bulbous Curved Glass Reflection, Glare & Corner Vignette */}
                <div
                  aria-hidden="true"
                  className="crt-glass-glare pointer-events-none absolute inset-0 z-50 rounded-[22px] sm:rounded-[34px]"
                />
              </div>
            </div>

            {/* Right Flank Vintage Perforated Speaker Mesh (desktop only) */}
            <div
              aria-hidden="true"
              className="tv-speaker-right w-9 shrink-0 flex-col justify-between gap-2 py-1"
            >
              <div className="speaker-mesh h-full w-full rounded-[8px] border border-black/80" />
            </div>
          </div>

          {/* Lower Front Trim Bar: RCA Jacks, Riveted Brass Nameplate & Jewel Pilot Lamp */}
          <div className="tv-front-trim mt-3.5 flex items-center justify-between gap-4 border-t border-black/65 px-1 pt-3 shadow-[inset_0_1px_0_rgba(255,240,215,0.12)] sm:mt-4 sm:px-3 sm:pt-3.5">
            {/* Left: Recessed Analog RCA Jacks & Molded Vent Slots */}
            <div className="flex items-center gap-3" aria-hidden="true">
              <div className="hidden items-center gap-2 rounded-[5px] border border-black/80 bg-[#141210] px-2 py-1 shadow-[inset_0_2px_4px_rgba(0,0,0,0.95)] sm:flex">
                <span className="h-3 w-3 rounded-full border border-zinc-400/50 bg-[#c99e26] shadow-[inset_0_2px_3px_rgba(0,0,0,0.95)]" />
                <span className="h-3 w-3 rounded-full border border-zinc-400/50 bg-[#d5d0c6] shadow-[inset_0_2px_3px_rgba(0,0,0,0.95)]" />
                <span className="h-3 w-3 rounded-full border border-zinc-400/50 bg-[#ad2b26] shadow-[inset_0_2px_3px_rgba(0,0,0,0.95)]" />
              </div>
              <div className="chassis-vents h-2.5 w-14 rounded-xs border border-black/75 sm:w-20" />
            </div>

            {/* Center: Subtle Molded Hardware Trim Strip */}
            <div
              aria-hidden="true"
              className="flex items-center gap-2.5 opacity-80"
            >
              <span className="h-[2px] w-6 rounded-full bg-black/75 shadow-[0_1px_0_rgba(255,240,215,0.12)] sm:w-10" />
              <span className="font-mono text-[8.5px] tracking-[0.22em] text-[#a79c89] sm:text-[9px]">
                COLOR CRT · HI-FI
              </span>
              <span className="h-[2px] w-6 rounded-full bg-black/75 shadow-[0_1px_0_rgba(255,240,215,0.12)] sm:w-10" />
            </div>

            {/* Right: Smoked Acrylic IR Window & Physical Jewel Power Lamp */}
            <div className="flex items-center gap-3">
              <div
                aria-hidden="true"
                className="hidden h-3 w-7 rounded-[2px] border border-white/[0.08] bg-gradient-to-b from-[#1a0909] to-[#0a0404] shadow-[inset_0_1px_3px_rgba(0,0,0,0.95)] sm:block"
              />
              <div className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={`h-3 w-3 rounded-full border border-black/80 transition-all duration-300 ${
                    isPoweredOn
                      ? 'bg-[radial-gradient(circle_at_35%_30%,#b8ffca_0%,#2ee856_52%,#117a28_100%)] shadow-[0_0_10px_2px_rgba(60,255,102,0.75)]'
                      : 'bg-[radial-gradient(circle_at_35%_30%,#ffa8a8_0%,#d42c2c_55%,#5c0f0f_100%)] shadow-[0_0_8px_1px_rgba(220,50,50,0.6)]'
                  }`}
                />
                <span className="font-mono text-[9px] tracking-[0.14em] text-[#b9ad99]">
                  {isPoweredOn ? 'ON' : 'STBY'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Solid Dark Walnut / Rubber Cabinet Feet resting on the sideboard */}
      <div aria-hidden="true" className="tv-cabinet-feet flex w-[88%] justify-between px-4">
        <div className="h-3 w-16 rounded-b-md border-x border-b border-black/80 bg-gradient-to-b from-[#19120d] to-[#090604] shadow-[0_10px_22px_rgba(0,0,0,0.95)]" />
        <div className="h-3 w-16 rounded-b-md border-x border-b border-black/80 bg-gradient-to-b from-[#19120d] to-[#090604] shadow-[0_10px_22px_rgba(0,0,0,0.95)]" />
      </div>
    </div>
  );
}
