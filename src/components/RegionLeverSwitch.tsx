import type { RegionKey } from '../data/indianPlaylists';

interface RegionLeverSwitchProps {
  region: RegionKey;
  onToggleRegion: () => void;
}

/**
 * Vintage brushed-steel rotary lever switch modeled after classic mechanical
 * selector plates: pivots between US (left) and IN (right) with a spring detent.
 */
export function RegionLeverSwitch({
  region,
  onToggleRegion,
}: RegionLeverSwitchProps) {
  const isIndia = region === 'IN';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isIndia}
      aria-label={`Broadcast region: ${isIndia ? 'India' : 'United States'}. Flip switch to change region.`}
      title={isIndia ? 'Switch to US feed' : 'Switch to India (Hindi / Malayalam / Tamil) feed'}
      onClick={onToggleRegion}
      className="lever-switch-btn group relative flex h-[40px] w-[90px] shrink-0 cursor-pointer items-end justify-center select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300 sm:h-[42px] sm:w-[98px]"
    >
      {/* Brushed weathered nickel/pewter rectangular faceplate with stamped inner border */}
      <div className="lever-plate relative h-[38px] w-full rounded-[3px] border border-[#2a231c] sm:h-[40px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2px] rounded-[1px] border border-[#3a332a]/65 shadow-[inset_0_1px_0_rgba(255,250,235,0.45)]"
        />

        {/* 4 Corner machined rivets / screws */}
        <span aria-hidden="true" className="lever-rivet top-[2.5px] left-[2.5px]" />
        <span aria-hidden="true" className="lever-rivet top-[2.5px] right-[2.5px]" />
        <span aria-hidden="true" className="lever-rivet bottom-[2.5px] left-[2.5px]" />
        <span aria-hidden="true" className="lever-rivet right-[2.5px] bottom-[2.5px]" />

        {/* Engraved directional arc arrow above central boss */}
        <svg
          aria-hidden="true"
          viewBox="0 0 48 16"
          className="pointer-events-none absolute top-[3px] left-1/2 h-[14px] w-[42px] -translate-x-1/2"
        >
          <path
            d="M 8 12 Q 24 1 40 12"
            fill="none"
            stroke="#2a241d"
            strokeWidth="1.25"
            strokeLinecap="round"
            opacity="0.82"
          />
          <path
            d="M 11 7.8 L 7.4 12.2 L 12.8 11.9"
            fill="#2a241d"
            opacity="0.82"
          />
          <path
            d="M 37 7.8 L 40.6 12.2 L 35.2 11.9"
            fill="#2a241d"
            opacity="0.82"
          />
        </svg>

        {/* Stamped left label: US */}
        <span
          className={`pointer-events-none absolute top-[11px] left-[8px] font-mono text-[9px] font-bold tracking-[0.06em] transition-all duration-200 sm:left-[9px] sm:text-[9.5px] ${
            !isIndia
              ? 'text-[#18120c] drop-shadow-[0_0_5px_rgba(245,190,82,0.55)]'
              : 'text-[#3c342b]/70'
          }`}
        >
          US
        </span>

        {/* Stamped right label: IN */}
        <span
          className={`pointer-events-none absolute top-[11px] right-[8px] font-mono text-[9px] font-bold tracking-[0.06em] transition-all duration-200 sm:right-[9px] sm:text-[9.5px] ${
            isIndia
              ? 'text-[#18120c] drop-shadow-[0_0_5px_rgba(245,190,82,0.55)]'
              : 'text-[#3c342b]/70'
          }`}
        >
          IN
        </span>

        {/* Tiny recessed amber pilot dot under selected side */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-[6px] left-[12px] h-[3.5px] w-[3.5px] rounded-full border border-black/50 transition-all duration-200 sm:left-[13px] ${
            !isIndia
              ? 'bg-[#ffcf66] shadow-[0_0_5px_rgba(255,196,76,0.95)]'
              : 'bg-[#2a241d]/55'
          }`}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute right-[12px] bottom-[6px] h-[3.5px] w-[3.5px] rounded-full border border-black/50 transition-all duration-200 sm:right-[13px] ${
            isIndia
              ? 'bg-[#ffcf66] shadow-[0_0_5px_rgba(255,196,76,0.95)]'
              : 'bg-[#2a241d]/55'
          }`}
        />

        {/* Pivoting heavy steel shaft + dark bakelite handle extending above plate */}
        <div
          aria-hidden="true"
          className={`lever-arm-pivot pointer-events-none absolute bottom-[12px] left-1/2 h-[38px] w-[14px] -translate-x-1/2 sm:bottom-[13px] sm:h-[40px] ${
            isIndia ? 'lever-pos-in' : 'lever-pos-us'
          }`}
        >
          {/* Cast shadow of lever on brushed plate */}
          <div className="lever-cast-shadow absolute bottom-0 left-1/2 h-[30px] w-[7px] -translate-x-1/2 rounded-full" />
          {/* Tapered dark oxidized steel shaft */}
          <div className="lever-shaft absolute bottom-[2px] left-1/2 h-[22px] w-[5.5px] -translate-x-1/2 rounded-t-[2px]" />
          {/* Chunky rounded dark bakelite / rubber grip knob */}
          <div className="lever-knob absolute top-[0px] left-1/2 h-[19px] w-[12.5px] -translate-x-1/2 rounded-t-[6px] rounded-b-[2px]" />
        </div>

        {/* Central conical machined steel pivot boss & recessed Allen bolt */}
        <div
          aria-hidden="true"
          className="lever-hub pointer-events-none absolute bottom-[2px] left-1/2 flex h-[22px] w-[22px] -translate-x-1/2 items-center justify-center rounded-full sm:h-[23px] sm:w-[23px]"
        >
          <span className="lever-hub-bolt h-[7.5px] w-[7.5px] rounded-full" />
        </div>
      </div>
    </button>
  );
}
