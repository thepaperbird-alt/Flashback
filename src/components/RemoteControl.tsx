import {
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  Power,
  Shuffle,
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

const CHANNEL_BUTTONS: { key: ChannelFilter; label: string }[] = [
  { key: 'ALL', label: 'ALL' },
  { key: 'TV Show', label: 'TV' },
  { key: 'Movie Scene', label: 'SCENE' },
  { key: 'Trailer', label: 'TRLR' },
  { key: 'Commercial', label: 'ADS' },
  { key: 'Stand-Up', label: 'STND' },
  { key: 'Comedy Skit', label: 'SKIT' },
  { key: 'News', label: 'NEWS' },
  { key: 'Music Video', label: 'MUSIC' },
  { key: 'Gag Reel', label: 'GAGS' },
];

interface RemoteControlProps {
  decades: DecadeKey[];
  activeDecade: DecadeKey;
  activeChannel: ChannelFilter;
  isPoweredOn: boolean;
  isMuted: boolean;
  isPlaying: boolean;
  crtFilterEnabled: boolean;
  shuffleEnabled: boolean;
  onTogglePower: () => void;
  onToggleMute: () => void;
  onSelectDecade: (decade: DecadeKey) => void;
  onSelectChannel: (channel: ChannelFilter) => void;
  onNextChannel: () => void;
  onPrevChannel: () => void;
  onVolumeUp: () => void;
  onVolumeDown: () => void;
  onTogglePlayPause: () => void;
  onToggleCrtFx: () => void;
  onToggleShuffle: () => void;
}

export function RemoteControl({
  decades,
  activeDecade,
  activeChannel,
  isPoweredOn,
  isMuted,
  isPlaying,
  crtFilterEnabled,
  shuffleEnabled,
  onTogglePower,
  onToggleMute,
  onSelectDecade,
  onSelectChannel,
  onNextChannel,
  onPrevChannel,
  onVolumeUp,
  onVolumeDown,
  onTogglePlayPause,
  onToggleCrtFx,
  onToggleShuffle,
}: RemoteControlProps) {
  return (
    <aside
      aria-label="TV Built-In Control Panel"
      className="tv-tuner-aside flex flex-col"
    >
      {/* Recessed dark-bakelite analog tuner bay with 4 corner Phillips screws */}
      <div className="tuner-bay relative flex h-full w-full flex-col justify-between rounded-[14px] border border-black/85 px-3.5 pt-4 pb-3.5 select-none sm:px-4 sm:pt-5 sm:pb-4">
        {/* Corner machined Phillips screwheads */}
        <span aria-hidden="true" className="screw-head absolute top-2 left-2" />
        <span aria-hidden="true" className="screw-head absolute top-2 right-2" />
        <span aria-hidden="true" className="screw-head absolute bottom-2 left-2" />
        <span aria-hidden="true" className="screw-head absolute bottom-2 right-2" />

        {/* Engraved Panel Header */}
        <div className="mb-2.5 flex items-center justify-between border-b border-black/70 px-0.5 pb-1.5 shadow-[0_1px_0_rgba(255,240,215,0.08)]">
          <span className="font-mono text-[9px] font-medium tracking-[0.2em] text-[#b9ad99]">
            TUNER
          </span>
          <span className="font-mono text-[9px] tracking-[0.14em] text-[#8f8574] tabular-nums">
            {isPoweredOn ? `CH ${activeDecade}` : 'STBY'}
          </span>
        </div>

        {/* Responsive Grid: Horizontal deck on iPhone/iPad bottom panel, vertical on desktop left panel */}
        <div className="tv-tuner-grid">
          {/* Group 1: Power & Mute */}
          <div className="tv-power-row">
            <div className="flex flex-col items-center gap-1">
              <div className="mech-power-collar rounded-full p-1">
                <button
                  type="button"
                  onClick={onTogglePower}
                  aria-label={isPoweredOn ? 'Turn TV off' : 'Turn TV on'}
                  aria-pressed={isPoweredOn}
                  className="mech-power-btn flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-red-200/25 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                >
                  <Power className="h-[17px] w-[17px]" strokeWidth={2.6} />
                </button>
              </div>
              <span className="font-mono text-[8.5px] tracking-[0.14em] text-[#b9ad99]">
                POWER
              </span>
            </div>

            <div className="flex flex-col items-center gap-1">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                aria-pressed={isMuted}
                className={`flex h-9 w-[68px] cursor-pointer items-center justify-center rounded-md border text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                  isMuted && isPoweredOn
                    ? 'mech-btn-lit border-amber-200/70 text-[#2b1904]'
                    : 'mech-btn border-white/[0.1] text-[#e6dfd2]'
                }`}
              >
                {isMuted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <span className="font-mono text-[8.5px] tracking-[0.14em] text-[#b9ad99]">
                MUTE
              </span>
            </div>
          </div>

          {/* Group 2: Decade Presets + Channel Band Filter */}
          <div className="tv-decade-band-wrap flex flex-col gap-2.5 border-y border-black/70 py-2.5 sm:border-x sm:border-y-0 sm:px-3 sm:py-0">
            <div>
              <div className="mb-1.5 flex items-center justify-between px-0.5">
                <span className="font-mono text-[9px] tracking-[0.16em] text-[#b9ad99]">
                  DECADE
                </span>
                <span className="font-mono text-[8px] tracking-[0.12em] text-[#7c7365]">
                  VHF · UHF
                </span>
              </div>

              <div className="tv-decade-grid">
                {decades.map((decade, index) => {
                  const isActive = isPoweredOn && activeDecade === decade;
                  const isLast = index === decades.length - 1;
                  return (
                    <button
                      key={decade}
                      type="button"
                      onClick={() => onSelectDecade(decade)}
                      aria-label={`Switch to ${decade}s channel`}
                      aria-pressed={isActive}
                      className={`relative flex h-9 cursor-pointer items-center justify-center gap-1 rounded-[6px] border px-1.5 font-mono text-[11px] font-semibold tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 sm:justify-between sm:px-2.5 sm:text-[12px] ${
                        isLast ? 'tv-decade-last' : ''
                      } ${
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

            <div>
              <div className="mb-1.5 flex items-center justify-between px-0.5">
                <span className="font-mono text-[9px] tracking-[0.16em] text-[#b9ad99]">
                  CHANNEL
                </span>
                <span className="font-mono text-[8px] tracking-[0.1em] text-[#7c7365]">
                  BAND
                </span>
              </div>

              <div className="tv-channel-grid">
                {CHANNEL_BUTTONS.map(({ key, label }) => {
                  const isSelected = activeChannel === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onSelectChannel(key)}
                      aria-label={`Filter channel to ${key === 'ALL' ? 'all categories' : key}`}
                      aria-pressed={isSelected}
                      className={`flex h-7 cursor-pointer items-center justify-center rounded-[4px] border px-0.5 font-mono text-[9px] font-medium tracking-[0.02em] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-300 ${
                        isSelected
                          ? 'mech-btn-green border-emerald-400/55 text-[#7dff97]'
                          : 'mech-btn border-white/[0.08] text-[#cfc5b2] hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Group 3: VOL/CH Rockers + Play/Pause, CRT FX, Shuffle */}
          <div className="flex flex-col justify-between gap-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              {/* VOL Rocker */}
              <div className="chrome-rocker-well flex w-full flex-col overflow-hidden rounded-[8px] border border-white/[0.08] p-1">
                <button
                  type="button"
                  onClick={onVolumeUp}
                  aria-label="Volume up"
                  className="mech-btn flex h-8 w-full cursor-pointer items-center justify-center rounded-t-[5px] border-b border-black/70 text-[#e8e0d0] hover:text-white focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-amber-300"
                >
                  <span className="font-mono text-base font-semibold leading-none">
                    +
                  </span>
                </button>
                <div className="flex h-4 items-center justify-center bg-[#12100e] font-mono text-[8.5px] tracking-[0.16em] text-[#a79c89]">
                  VOL
                </div>
                <button
                  type="button"
                  onClick={onVolumeDown}
                  aria-label="Volume down"
                  className="mech-btn flex h-8 w-full cursor-pointer items-center justify-center rounded-b-[5px] border-t border-black/70 text-[#e8e0d0] hover:text-white focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-amber-300"
                >
                  <span className="font-mono text-base font-semibold leading-none">
                    −
                  </span>
                </button>
              </div>

              {/* CH Rocker */}
              <div className="chrome-rocker-well flex w-full flex-col overflow-hidden rounded-[8px] border border-white/[0.08] p-1">
                <button
                  type="button"
                  onClick={onNextChannel}
                  aria-label="Next video"
                  className="mech-btn flex h-8 w-full cursor-pointer items-center justify-center rounded-t-[5px] border-b border-black/70 text-[#e8e0d0] hover:text-white focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-amber-300"
                >
                  <ChevronUp className="h-4 w-4" strokeWidth={2.6} />
                </button>
                <div className="flex h-4 items-center justify-center bg-[#12100e] font-mono text-[8.5px] tracking-[0.16em] text-[#a79c89]">
                  CH
                </div>
                <button
                  type="button"
                  onClick={onPrevChannel}
                  aria-label="Previous video"
                  className="mech-btn flex h-8 w-full cursor-pointer items-center justify-center rounded-b-[5px] border-t border-black/70 text-[#e8e0d0] hover:text-white focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-amber-300"
                >
                  <ChevronDown className="h-4 w-4" strokeWidth={2.6} />
                </button>
              </div>
            </div>

            {/* Utility Mechanical Keys: Play/Pause, CRT FX, Shuffle */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={onTogglePlayPause}
                aria-label={isPlaying ? 'Pause video' : 'Play video'}
                aria-pressed={isPlaying}
                className="mech-btn flex h-9 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[5px] border border-white/[0.1] text-[#e6dfd2] hover:text-white focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                {isPlaying && isPoweredOn ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                <span className="font-mono text-[8px] tracking-[0.06em] text-[#bfb5a3]">
                  {isPlaying && isPoweredOn ? 'PAUSE' : 'PLAY'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleCrtFx}
                aria-label={crtFilterEnabled ? 'Disable CRT filter' : 'Enable CRT filter'}
                aria-pressed={crtFilterEnabled}
                className={`flex h-9 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[5px] border focus-visible:outline-2 focus-visible:outline-amber-300 ${
                  crtFilterEnabled
                    ? 'mech-btn-green border-emerald-400/50 text-[#72ff8e]'
                    : 'mech-btn border-white/[0.1] text-[#cfc5b2]'
                }`}
              >
                <Tv2 className="h-3.5 w-3.5" />
                <span className="font-mono text-[8px] tracking-[0.04em]">
                  CRT FX
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleShuffle}
                aria-label={shuffleEnabled ? 'Disable shuffle' : 'Enable shuffle'}
                aria-pressed={shuffleEnabled}
                className={`flex h-9 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[5px] border focus-visible:outline-2 focus-visible:outline-amber-300 ${
                  shuffleEnabled
                    ? 'mech-btn-lit border-amber-200/70 text-[#261603]'
                    : 'mech-btn border-white/[0.1] text-[#cfc5b2]'
                }`}
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span className="font-mono text-[8px] tracking-[0.06em]">
                  SHUF
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Lower Perforated Vintage Speaker Mesh inside Desktop Left Control Wing */}
        <div
          aria-hidden="true"
          className="tv-speaker-bottom mt-3 mb-2 flex-1 flex-col justify-end"
        >
          <div className="speaker-mesh min-h-[20px] w-full flex-1 rounded-[6px] border border-black/80" />
        </div>
      </div>
    </aside>
  );
}
