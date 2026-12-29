import {
  ChevronDown,
  ChevronUp,
  Power,
  Radio,
  Tv2,
  Volume2,
  VolumeX,
} from 'lucide-react';

export type DecadeKey = '1980' | '1990' | '2000' | '2010' | '2020';
export type ChannelFilter =
  | 'ALL'
  | 'TV Show'
  | 'Movie Scene'
  | 'Trailer'
  | 'Commercial'
  | 'Stand-Up'
  | 'Comedy Skit'
  | 'News'
  | 'Music Video'
  | 'Gag Reel';

interface RemoteControlProps {
  decades: DecadeKey[];
  activeDecade: DecadeKey;
  isPoweredOn: boolean;
  isMuted: boolean;
  crtFilterEnabled: boolean;
  isLiveMode: boolean;
  isLiveConnected: boolean;
  onTogglePower: () => void;
  onToggleMute: () => void;
  onSelectDecade: (decade: DecadeKey) => void;
  onNextChannel: () => void;
  onPrevChannel: () => void;
  onVolumeUp: () => void;
  onVolumeDown: () => void;
  onToggleCrtFx: () => void;
  onOpenLiveTv: () => void;
}

export function RemoteControl({
  decades,
  activeDecade,
  isPoweredOn,
  isMuted,
  crtFilterEnabled,
  isLiveMode,
  isLiveConnected,
  onTogglePower,
  onToggleMute,
  onSelectDecade,
  onNextChannel,
  onPrevChannel,
  onVolumeUp,
  onVolumeDown,
  onToggleCrtFx,
  onOpenLiveTv,
}: RemoteControlProps) {
  return (
    <aside
      aria-label="TV Built-In Control Panel"
      className="tv-tuner-aside flex flex-col"
    >
      {/* Engraved designer credit sitting on the faceplate just above the control panel */}
      <p className="panel-credit-engraved mb-1.5 px-1 text-center font-mono text-[9.5px] tracking-[0.14em] whitespace-nowrap select-none">
        by Mahesh Ravi
      </p>

      {/* Recessed slim dark-bakelite analog tuner bay with 4 corner Phillips screws */}
      <div className="tuner-bay relative flex h-full w-full flex-1 flex-col justify-between rounded-[12px] border border-black/85 px-2.5 pt-4 pb-3 select-none sm:px-3 sm:pt-4 sm:pb-3.5">
        {/* Corner machined Phillips screwheads */}
        <span aria-hidden="true" className="screw-head absolute top-1.5 left-1.5" />
        <span aria-hidden="true" className="screw-head absolute top-1.5 right-1.5" />
        <span aria-hidden="true" className="screw-head absolute bottom-1.5 left-1.5" />
        <span aria-hidden="true" className="screw-head absolute bottom-1.5 right-1.5" />

        {/* Engraved Panel Header */}
        <div className="mb-2 flex items-center justify-between border-b border-black/70 px-0.5 pb-1 shadow-[0_1px_0_rgba(255,240,215,0.08)]">
          <span className="font-mono text-[8.5px] font-medium tracking-[0.18em] text-[#b9ad99]">
            TUNER
          </span>
          <span className="font-mono text-[8.5px] tracking-[0.12em] text-[#8f8574] tabular-nums">
            {!isPoweredOn ? 'OFF' : isLiveMode ? 'LIVE' : activeDecade}
          </span>
        </div>

        {/* Responsive Grid: compact horizontal deck on phones/iPads, slim vertical strip on desktop */}
        <div className="tv-tuner-grid">
          {/* Group 1: Power & Mute */}
          <div className="tv-power-row">
            <div className="flex flex-col items-center gap-1">
              <div className="mech-power-collar rounded-full p-0.5">
                <button
                  type="button"
                  onClick={onTogglePower}
                  aria-label={isPoweredOn ? 'Turn TV off' : 'Turn TV on'}
                  aria-pressed={isPoweredOn}
                  className="mech-power-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-red-200/25 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                >
                  <Power className="h-[14px] w-[14px]" strokeWidth={2.6} />
                </button>
              </div>
              <span className="font-mono text-[7.5px] tracking-[0.12em] text-[#b9ad99]">
                PWR
              </span>
            </div>

            <div className="flex flex-col items-center gap-1">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                aria-pressed={isMuted}
                className={`flex h-8 w-10 cursor-pointer items-center justify-center rounded-md border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                  isMuted && isPoweredOn
                    ? 'mech-btn-lit border-amber-200/70 text-[#2b1904]'
                    : 'mech-btn border-white/[0.1] text-[#e6dfd2]'
                }`}
              >
                {isMuted ? (
                  <VolumeX className="h-3.5 w-3.5" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
              </button>
              <span className="font-mono text-[7.5px] tracking-[0.12em] text-[#b9ad99]">
                MUTE
              </span>
            </div>
          </div>

          {/* Group 2: Single-Column Stacked Decade Presets (row on mobile/iPad bottom deck) */}
          <div className="tv-decade-band-wrap flex flex-col justify-center border-y border-black/70 py-2 sm:border-x sm:border-y-0 sm:px-2.5 sm:py-0">
            <div className="mb-1 flex items-center justify-between px-0.5">
              <span className="font-mono text-[8.5px] tracking-[0.16em] text-[#b9ad99]">
                DECADE
              </span>
            </div>

            <div className="tv-decade-grid">
              {decades.map((decade) => {
                const isActive = isPoweredOn && !isLiveMode && activeDecade === decade;
                return (
                  <button
                    key={decade}
                    type="button"
                    onClick={() => onSelectDecade(decade)}
                    aria-label={`Switch to ${decade}s channel`}
                    aria-pressed={isActive}
                    className={`relative flex h-8 cursor-pointer items-center justify-center gap-1 rounded-[5px] border px-2 font-mono text-[11px] font-semibold tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 sm:justify-between ${
                      isActive
                        ? 'mech-btn-lit border-[#ffe3a3]/80 text-[#261603]'
                        : 'mech-btn border-white/[0.1] text-[#dfd6c5] hover:text-white'
                    }`}
                  >
                    <span className="tracking-wider">{decade}</span>
                    <span
                      aria-hidden="true"
                      className={`hidden h-1.5 w-1.5 shrink-0 rounded-full border border-black/60 transition-all duration-150 sm:inline-block ${
                        isActive
                          ? 'bg-[#fff4c4] shadow-[0_0_8px_rgba(255,220,120,0.95)]'
                          : 'bg-[#151311] shadow-[inset_0_1px_2px_rgba(0,0,0,0.95)]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Group 3: VOL/CH Rockers + CRT FX */}
          <div className="tv-control-col">
            <div className="grid flex-1 grid-cols-2 gap-1.5 sm:w-full">
              {/* VOL Rocker */}
              <div className="chrome-rocker-well flex w-full flex-col overflow-hidden rounded-[6px] border border-white/[0.08] p-0.5">
                <button
                  type="button"
                  onClick={onVolumeUp}
                  aria-label="Volume up"
                  className="mech-btn flex h-7 w-full cursor-pointer items-center justify-center rounded-t-[4px] border-b border-black/70 text-[#e8e0d0] hover:text-white focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-amber-300"
                >
                  <span className="font-mono text-sm font-semibold leading-none">
                    +
                  </span>
                </button>
                <div className="flex h-3.5 items-center justify-center bg-[#12100e] font-mono text-[7.5px] tracking-[0.14em] text-[#a79c89]">
                  VOL
                </div>
                <button
                  type="button"
                  onClick={onVolumeDown}
                  aria-label="Volume down"
                  className="mech-btn flex h-7 w-full cursor-pointer items-center justify-center rounded-b-[4px] border-t border-black/70 text-[#e8e0d0] hover:text-white focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-amber-300"
                >
                  <span className="font-mono text-sm font-semibold leading-none">
                    −
                  </span>
                </button>
              </div>

              {/* CH Rocker */}
              <div className="chrome-rocker-well flex w-full flex-col overflow-hidden rounded-[6px] border border-white/[0.08] p-0.5">
                <button
                  type="button"
                  onClick={onNextChannel}
                  aria-label="Next video"
                  className="mech-btn flex h-7 w-full cursor-pointer items-center justify-center rounded-t-[4px] border-b border-black/70 text-[#e8e0d0] hover:text-white focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-amber-300"
                >
                  <ChevronUp className="h-3.5 w-3.5" strokeWidth={2.6} />
                </button>
                <div className="flex h-3.5 items-center justify-center bg-[#12100e] font-mono text-[7.5px] tracking-[0.14em] text-[#a79c89]">
                  CH
                </div>
                <button
                  type="button"
                  onClick={onPrevChannel}
                  aria-label="Previous video"
                  className="mech-btn flex h-7 w-full cursor-pointer items-center justify-center rounded-b-[4px] border-t border-black/70 text-[#e8e0d0] hover:text-white focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-amber-300"
                >
                  <ChevronDown className="h-3.5 w-3.5" strokeWidth={2.6} />
                </button>
              </div>
            </div>

            {/* CRT FX & Live TV Buttons */}
            <div className="tv-utility-pair">
              <button
                type="button"
                onClick={onToggleCrtFx}
                aria-label={crtFilterEnabled ? 'Disable CRT filter' : 'Enable CRT filter'}
                aria-pressed={crtFilterEnabled}
                className={`flex h-8 cursor-pointer items-center justify-center gap-1 rounded-[5px] border px-2 focus-visible:outline-2 focus-visible:outline-amber-300 sm:h-7 sm:w-full ${
                  crtFilterEnabled
                    ? 'mech-btn-green border-emerald-400/50 text-[#72ff8e]'
                    : 'mech-btn border-white/[0.1] text-[#cfc5b2]'
                }`}
              >
                <Tv2 className="h-3 w-3 shrink-0" />
                <span className="font-mono text-[7.5px] tracking-[0.06em] whitespace-nowrap">
                  CRT FX
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenLiveTv}
                aria-label={
                  isLiveMode
                    ? 'Open Live TV channel guide'
                    : isLiveConnected
                      ? 'Switch to Live TV'
                      : 'Set up Live TV'
                }
                aria-pressed={isLiveMode}
                className={`flex h-8 cursor-pointer items-center justify-center gap-1 rounded-[5px] border px-2 focus-visible:outline-2 focus-visible:outline-amber-300 sm:h-7 sm:w-full ${
                  isLiveMode && isPoweredOn
                    ? 'mech-btn-lit border-[#ffe3a3]/80 text-[#261603]'
                    : 'mech-btn border-white/[0.1] text-[#e6dfd2] hover:text-white'
                }`}
              >
                <Radio
                  className={`h-3 w-3 shrink-0 ${
                    isLiveConnected && !isLiveMode ? 'text-[#ff7866]' : ''
                  }`}
                />
                <span className="font-mono text-[7.5px] font-semibold tracking-[0.05em] whitespace-nowrap">
                  LIVE TV
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Lower Perforated Vintage Speaker Mesh inside Desktop Left Control Wing */}
        <div
          aria-hidden="true"
          className="tv-speaker-bottom mt-3 mb-1.5 flex-1 flex-col justify-end"
        >
          <div className="speaker-mesh min-h-[20px] w-full flex-1 rounded-[5px] border border-black/80" />
        </div>
      </div>
    </aside>
  );
}
