/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import livingRoomBg from './assets/images/retro_living_room_wall_1798283089556.jpg';
import {
  CrtTelevision,
  type OsdMessage,
} from './components/CrtTelevision';
import {
  RemoteControl,
  type ChannelFilter,
  type DecadeKey,
} from './components/RemoteControl';
import {
  playChannelStatic,
  playPowerClick,
  playRemoteClick,
  unlockRetroAudio,
} from './utils/retroAudio';

/* ==========================================================================
   CURATED DECADE PLAYLISTS — EDIT OR SWAP IN YOUR OWN YOUTUBE IDS HERE
   Each entry:
     id       — YouTube video ID (the part after ?v= in the URL)
     title    — Display name shown in the bottom-left broadcast super
     category — "TV Show" | "Movie" | "News" | "Product" | "Music Video"
     start    — Start timestamp in seconds (e.g. 120 starts at 2:00)
   ========================================================================== */

export type VideoCategory =
  | 'TV Show'
  | 'Movie'
  | 'News'
  | 'Product'
  | 'Music Video';

export interface PlaylistItem {
  id: string;
  title: string;
  category: VideoCategory;
  start: number;
}

export const DECADE_PLAYLISTS: Record<DecadeKey, PlaylistItem[]> = {
  '1980': [
    // Products & Commercials
    {
      id: 'ErwS24cBZPc',
      title: 'Apple Macintosh "1984" Commercial',
      category: 'Product',
      start: 0,
    },
    {
      id: 'CSkyp2UwTOE',
      title: 'Coca-Cola Classic Commercial (1985)',
      category: 'Product',
      start: 0,
    },
    // Movie Clips
    {
      id: 'FWG3Dfss3Jc',
      title: 'Back to the Future — "88 MPH" DeLorean Scene',
      category: 'Movie',
      start: 0,
    },
    {
      id: '9Yz89ILeWjY',
      title: 'E.T. the Extra-Terrestrial — Flying Bikes',
      category: 'Movie',
      start: 0,
    },
    {
      id: 'U71BvFM7Wpw',
      title: 'Back to the Future (1985) Trailer',
      category: 'Movie',
      start: 0,
    },
    // News Broadcasts
    {
      id: 'PJtiPRDIqtI',
      title: 'MTV Original Launch Broadcast (1981)',
      category: 'News',
      start: 0,
    },
    {
      id: '2xjqlwHvrYs',
      title: 'Fall of the Berlin Wall — ITN News (1989)',
      category: 'News',
      start: 0,
    },
    {
      id: 'DsBF5Uf_T3g',
      title: 'Challenger Coverage — CBS 60 Minutes (1986)',
      category: 'News',
      start: 0,
    },
    // TV Show Clips
    {
      id: '7KtAgAMzaeg',
      title: 'Cheers — Opening Credits',
      category: 'TV Show',
      start: 0,
    },
    {
      id: 'UAO2JBjRRBk',
      title: 'The A-Team — Opening Theme',
      category: 'TV Show',
      start: 0,
    },
    // Music Videos
    {
      id: 'djV11Xbc914',
      title: 'a-ha — Take On Me',
      category: 'Music Video',
      start: 0,
    },
    {
      id: 'sOnqjkJTMaA',
      title: 'Michael Jackson — Thriller',
      category: 'Music Video',
      start: 0,
    },
    {
      id: 'aGCdLKXNF3w',
      title: 'Tears for Fears — Everybody Wants to Rule the World',
      category: 'Music Video',
      start: 0,
    },
  ],
  '1990': [
    // Products & Commercials
    {
      id: 'P0AJM6HMYjM',
      title: 'Microsoft Windows 95 Launch — "Start Me Up"',
      category: 'Product',
      start: 0,
    },
    {
      id: 'CVd_NyQ7-Aw',
      title: 'Windows 95 Launch TV Commercial',
      category: 'Product',
      start: 0,
    },
    {
      id: '5sMBhDv4sik',
      title: 'Apple "Think Different" Commercial (1997)',
      category: 'Product',
      start: 0,
    },
    // TV Show Clips
    {
      id: '1WpQN6W0Opc',
      title: 'The Fresh Prince of Bel-Air — Intro',
      category: 'TV Show',
      start: 0,
    },
    {
      id: '_V24wVwcdZE',
      title: 'Seinfeld — Opening Theme',
      category: 'TV Show',
      start: 0,
    },
    // Movie Clips & Trailers
    {
      id: 'vKQi3bBA1y8',
      title: 'The Matrix (1999) Theatrical Trailer',
      category: 'Movie',
      start: 0,
    },
    {
      id: 's7EdQ4FqbhY',
      title: 'Pulp Fiction (1994) Theatrical Trailer',
      category: 'Movie',
      start: 0,
    },
    {
      id: 'bx46tthKXmc',
      title: 'Jurassic Park (1993) Theatrical Trailer',
      category: 'Movie',
      start: 0,
    },
    // News Broadcasts
    {
      id: 'HPYH4dcLOA4',
      title: 'Nelson Mandela Walks Free — AP News (1990)',
      category: 'News',
      start: 0,
    },
    {
      id: 'MtikpuGLgVE',
      title: 'NASA Mars Pathfinder Landing — CBS News (1997)',
      category: 'News',
      start: 0,
    },
    // Music Videos
    {
      id: 'hTWKbfoikeg',
      title: 'Nirvana — Smells Like Teen Spirit',
      category: 'Music Video',
      start: 0,
    },
  ],
  '2000': [
    // Products & Launches
    {
      id: 'Mc_FiHTITHE',
      title: 'Steve Jobs Unveils the Original iPod (2001)',
      category: 'Product',
      start: 0,
    },
    {
      id: 'MnrJzXM7a6o',
      title: 'Steve Jobs Unveils the Original iPhone (2007)',
      category: 'Product',
      start: 0,
    },
    {
      id: '2UXS6DBD6g0',
      title: 'Sony Bravia "Bouncy Balls" Commercial (2005)',
      category: 'Product',
      start: 0,
    },
    {
      id: '_ve4M4UsJQo',
      title: 'Honda "Cog" Commercial (2003)',
      category: 'Product',
      start: 0,
    },
    {
      id: 'JJmqCKtJnxM',
      title: 'Budweiser "Wassup?" Super Bowl Ad (2000)',
      category: 'Product',
      start: 0,
    },
    // TV Show Clips
    {
      id: '9Ht_GI2zOxo',
      title: 'The Office — "Fire Drill" Cold Open',
      category: 'TV Show',
      start: 0,
    },
    {
      id: 'W_X07aC9hHU',
      title: 'Lost (2004) — Pilot Opening Scene',
      category: 'TV Show',
      start: 0,
    },
    {
      id: 'mJpNmYeooQE',
      title: 'The Sopranos — Opening Credits',
      category: 'TV Show',
      start: 0,
    },
    // Movie Clips & Trailers
    {
      id: 'V75dMMIW2B4',
      title: 'The Lord of the Rings: Fellowship of the Ring',
      category: 'Movie',
      start: 0,
    },
    // News Broadcasts
    {
      id: '8sHRwBKBiMY',
      title: 'NASA Spirit Rover Lands on Mars (2004)',
      category: 'News',
      start: 0,
    },
    {
      id: 'MWk-umZm86U',
      title: 'Mars Rover Landing Day Coverage (2004)',
      category: 'News',
      start: 0,
    },
    // Music Videos
    {
      id: 'FGBhQbmPwH8',
      title: 'Daft Punk — One More Time',
      category: 'Music Video',
      start: 0,
    },
  ],
  '2010': [
    // Products & Launches
    {
      id: 'zZtWlSDvb_k',
      title: 'Steve Jobs Unveils the Original iPad (2010)',
      category: 'Product',
      start: 0,
    },
    {
      id: 'iS-1tDfLxRQ',
      title: 'Nintendo Switch Reveal Trailer (2016)',
      category: 'Product',
      start: 0,
    },
    {
      id: 'idezBPUPi74',
      title: 'Old Spice — The Man Your Man Could Smell Like',
      category: 'Product',
      start: 0,
    },
    // TV Show Clips
    {
      id: 'fYrCQRFcGIk',
      title: 'Breaking Bad — "I Am the One Who Knocks"',
      category: 'TV Show',
      start: 0,
    },
    {
      id: 'wI7f4CgATiE',
      title: 'Parks and Recreation — Opening Theme',
      category: 'TV Show',
      start: 0,
    },
    {
      id: '9EicqQIsasA',
      title: 'Stranger Things Official Trailer',
      category: 'TV Show',
      start: 0,
    },
    // Movie Clips & Trailers
    {
      id: 'YoHD9XEInc0',
      title: 'Inception (2010) Official Trailer',
      category: 'Movie',
      start: 0,
    },
    {
      id: 'g4Hbz2jLxvQ',
      title: 'Spider-Man: Into the Spider-Verse Trailer',
      category: 'Movie',
      start: 0,
    },
    // News Broadcasts
    {
      id: 'wbSwFU6tY1c',
      title: 'SpaceX Falcon Heavy Landing (2018)',
      category: 'News',
      start: 0,
    },
    {
      id: 'raiFrxbHxV0',
      title: 'Red Bull Stratos Jump — Live Coverage (2012)',
      category: 'News',
      start: 0,
    },
    // Music Videos
    {
      id: '8UVNT4wvIGY',
      title: 'Gotye — Somebody That I Used To Know',
      category: 'Music Video',
      start: 0,
    },
  ],
  '2020': [
    // Products & Launches
    {
      id: 'VylbCYwXfB4',
      title: 'Introducing Apple Vision Pro (2023)',
      category: 'Product',
      start: 0,
    },
    {
      id: 'RkC0l4iekYo',
      title: 'PlayStation 5 Hardware Reveal (2020)',
      category: 'Product',
      start: 0,
    },
    // TV Show Clips
    {
      id: '8iTeG7JdS9E',
      title: 'Succession — Opening Credits Theme',
      category: 'TV Show',
      start: 0,
    },
    {
      id: '3u7EIiohs6U',
      title: 'Ted Lasso Official Trailer',
      category: 'TV Show',
      start: 0,
    },
    {
      id: 'xEQP4VVuyrY',
      title: 'Severance Official Trailer',
      category: 'TV Show',
      start: 0,
    },
    {
      id: 'uLtkt8BonwM',
      title: 'The Last of Us Official Trailer',
      category: 'TV Show',
      start: 0,
    },
    // Movie Clips & Trailers
    {
      id: '8g18jFHCLXk',
      title: 'Dune (2021) Official Trailer',
      category: 'Movie',
      start: 0,
    },
    {
      id: 'uYPbbksJxIg',
      title: 'Oppenheimer Official Trailer',
      category: 'Movie',
      start: 0,
    },
    {
      id: 'cqGjhVJWtEg',
      title: 'Spider-Man: Across the Spider-Verse Trailer',
      category: 'Movie',
      start: 0,
    },
    // News Broadcasts
    {
      id: '4czjS9h4Fpg',
      title: 'NASA Perseverance Lands on Mars (2021)',
      category: 'News',
      start: 0,
    },
    {
      id: '1C_zuHf6lP4',
      title: 'James Webb Telescope First Images (2022)',
      category: 'News',
      start: 0,
    },
    {
      id: 'CMLD0Lp0JBg',
      title: 'Artemis I Launch to the Moon — NASA (2022)',
      category: 'News',
      start: 0,
    },
    // Music Videos
    {
      id: '4NRXx6U8ABQ',
      title: 'The Weeknd — Blinding Lights',
      category: 'Music Video',
      start: 0,
    },
  ],
};

/* ==========================================================================
   CONSTANTS & YOUTUBE IFRAME API TYPES
   ========================================================================== */

const DECADE_KEYS: DecadeKey[] = ['1980', '1990', '2000', '2010', '2020'];
const MAX_PLAYBACK_SECONDS = 300; // 5-minute cap per video
const STATIC_DURATION_MS = 800; // 0.8s static transition
const RECOVERABLE_YT_ERROR_CODES = new Set([2, 5, 100, 101, 150]);

interface YTPlayerInstance {
  loadVideoById: (options: { videoId: string; startSeconds?: number }) => void;
  cueVideoById: (options: { videoId: string; startSeconds?: number }) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  setVolume: (volume: number) => void;
  getVolume: () => number;
  getPlayerState: () => number;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    config: {
      width?: string | number;
      height?: string | number;
      videoId?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
        onError?: (event: { data: number; target: YTPlayerInstance }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState: {
    UNSTARTED: number;
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeIframeApi(): Promise<YTNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window is not available'));
  }
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<YTNamespace>((resolve) => {
    const previousReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (previousReady) previousReady();
      if (window.YT) resolve(window.YT);
    };

    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existingScript) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

function getFilteredIndices(
  decade: DecadeKey,
  channel: ChannelFilter,
  shuffle: boolean
): number[] {
  const list = DECADE_PLAYLISTS[decade];
  const matched = list
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => channel === 'ALL' || item.category === channel)
    .map(({ idx }) => idx);

  // Fallback to all items in the decade if a category happens to be empty
  const indices =
    matched.length > 0 ? matched : Array.from({ length: list.length }, (_, i) => i);

  if (!shuffle) return indices;
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices;
}

function formatVolumeBar(volume: number): string {
  const totalBars = 10;
  const filled = Math.round((volume / 100) * totalBars);
  return `${'|'.repeat(filled)}${'-'.repeat(totalBars - filled)}`;
}

function channelShortLabel(channel: ChannelFilter): string {
  switch (channel) {
    case 'TV Show':
      return 'TV';
    case 'Movie':
      return 'FILM';
    case 'News':
      return 'NEWS';
    case 'Product':
      return 'PROD';
    case 'Music Video':
      return 'MUSIC';
    default:
      return 'ALL';
  }
}

export default function App() {
  // Start randomized on load across a random decade? Keep 1990 iconic default with shuffled queue!
  const [isPoweredOn, setIsPoweredOn] = useState(true);
  const [powerTransition, setPowerTransition] = useState<
    'idle' | 'turning-off' | 'turning-on'
  >('idle');
  const [activeDecade, setActiveDecade] = useState<DecadeKey>(() => {
    const pick = Math.floor(Math.random() * DECADE_KEYS.length);
    return DECADE_KEYS[pick];
  });
  const [activeChannel, setActiveChannel] = useState<ChannelFilter>('ALL');
  const [shuffleEnabled, setShuffleEnabled] = useState(true);
  const [queuePosition, setQueuePosition] = useState(0);
  const [queuesByDecade, setQueuesByDecade] = useState<
    Record<DecadeKey, number[]>
  >(() => ({
    '1980': getFilteredIndices('1980', 'ALL', true),
    '1990': getFilteredIndices('1990', 'ALL', true),
    '2000': getFilteredIndices('2000', 'ALL', true),
    '2010': getFilteredIndices('2010', 'ALL', true),
    '2020': getFilteredIndices('2020', 'ALL', true),
  }));

  const [volume, setVolume] = useState(60);
  const [isMuted, setIsMuted] = useState(false);
  const [crtFilterEnabled, setCrtFilterEnabled] = useState(true);
  const [isStaticActive, setIsStaticActive] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [osdMessage, setOsdMessage] = useState<OsdMessage | null>(null);
  const [noSignal, setNoSignal] = useState(false);
  const [playerReady, setPlayerReady] = useState(false);

  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const osdTimerRef = useRef<number | null>(null);
  const staticTimerRef = useRef<number | null>(null);
  const powerTimerRef = useRef<number | null>(null);
  const osdSeqRef = useRef(0);
  const consecutiveErrorsRef = useRef(0);
  const lastTickRef = useRef<number | null>(null);
  const isAdvancingRef = useRef(false);

  const stateRef = useRef({
    isPoweredOn,
    activeDecade,
    activeChannel,
    queuePosition,
    queuesByDecade,
    volume,
    isMuted,
    isPlaying,
    isStaticActive,
    noSignal,
  });

  stateRef.current = {
    isPoweredOn,
    activeDecade,
    activeChannel,
    queuePosition,
    queuesByDecade,
    volume,
    isMuted,
    isPlaying,
    isStaticActive,
    noSignal,
  };

  const currentQueue = queuesByDecade[activeDecade];
  const currentVideoIndex = currentQueue[queuePosition % currentQueue.length] ?? 0;
  const currentVideo = useMemo(
    () => DECADE_PLAYLISTS[activeDecade][currentVideoIndex],
    [activeDecade, currentVideoIndex]
  );

  // Freeze initial randomly picked video for the mount effect
  const initialSelectionRef = useRef({
    decade: activeDecade,
    video: currentVideo,
    total: currentQueue.length,
  });

  const showOsd = useCallback(
    (
      primary: string,
      secondary?: string,
      tone: 'green' | 'amber' = 'green',
      durationMs = 2600
    ) => {
      osdSeqRef.current += 1;
      setOsdMessage({
        id: osdSeqRef.current,
        primary,
        secondary,
        tone,
      });
      if (osdTimerRef.current) {
        window.clearTimeout(osdTimerRef.current);
      }
      osdTimerRef.current = window.setTimeout(() => {
        setOsdMessage(null);
      }, durationMs);
    },
    []
  );

  const tuneToQueuePosition = useCallback(
    (
      decade: DecadeKey,
      queue: number[],
      nextPos: number,
      osdPrimary: string,
      osdTone: 'green' | 'amber' = 'green',
      staticMs = STATIC_DURATION_MS,
      shouldAutoPlaySound = true
    ) => {
      const playlist = DECADE_PLAYLISTS[decade];
      const safePos = ((nextPos % queue.length) + queue.length) % queue.length;
      const itemIndex = queue[safePos];
      const item = playlist[itemIndex];

      isAdvancingRef.current = true;
      setNoSignal(false);
      setActiveDecade(decade);
      setQueuePosition(safePos);
      setElapsedSeconds(0);
      lastTickRef.current = null;
      setIsStaticActive(true);

      const paddedIndex = `${String(safePos + 1).padStart(2, '0')}/${String(
        queue.length
      ).padStart(2, '0')}`;
      showOsd(
        osdPrimary,
        `${paddedIndex} · ${item.category.toUpperCase()}`,
        osdTone,
        2800
      );

      if (shouldAutoPlaySound) {
        playChannelStatic(
          staticMs,
          stateRef.current.volume,
          stateRef.current.isMuted
        );
      }

      if (staticTimerRef.current) {
        window.clearTimeout(staticTimerRef.current);
      }

      const player = playerRef.current;
      if (player) {
        try {
          player.loadVideoById({
            videoId: item.id,
            startSeconds: item.start || 0,
          });
        } catch {
          // Player may still be initializing
        }
      }

      staticTimerRef.current = window.setTimeout(() => {
        setIsStaticActive(false);
        isAdvancingRef.current = false;
      }, staticMs);
    },
    [showOsd]
  );

  const handleAdvanceVideo = useCallback(
    (
      direction: 1 | -1 = 1,
      reason: 'manual' | 'ended' | 'cap' | 'error' = 'manual'
    ) => {
      const {
        activeDecade: decade,
        queuePosition: pos,
        queuesByDecade: queues,
      } = stateRef.current;
      if (!stateRef.current.isPoweredOn) return;

      const label =
        reason === 'error'
          ? 'NO SIGNAL'
          : reason === 'cap'
            ? 'NEXT CH'
            : direction === 1
              ? 'NEXT'
              : 'PREV';
      const tone = reason === 'error' ? 'amber' : 'green';
      const duration = reason === 'error' ? 520 : STATIC_DURATION_MS;

      if (reason === 'manual') {
        consecutiveErrorsRef.current = 0;
      }

      tuneToQueuePosition(decade, queues[decade], pos + direction, label, tone, duration, true);
    },
    [tuneToQueuePosition]
  );

  const handleAdvanceRef = useRef(handleAdvanceVideo);
  handleAdvanceRef.current = handleAdvanceVideo;
  const showOsdRef = useRef(showOsd);
  showOsdRef.current = showOsd;

  // Initialize YouTube IFrame API player once
  useEffect(() => {
    let isMounted = true;
    const { decade: startDecade, video: startVideo, total: startTotal } =
      initialSelectionRef.current;

    loadYouTubeIframeApi()
      .then((YT) => {
        if (!isMounted || !playerContainerRef.current) return;
        if (playerRef.current) return;

        playerRef.current = new YT.Player(playerContainerRef.current, {
          width: '100%',
          height: '100%',
          videoId: startVideo.id,
          playerVars: {
            autoplay: 1,
            controls: 0,
            modestbranding: 1,
            rel: 0,
            iv_load_policy: 3,
            disablekb: 1,
            fs: 0,
            playsinline: 1,
            start: startVideo.start || 0,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (!isMounted) return;
              setPlayerReady(true);
              const player = event.target;
              player.setVolume(stateRef.current.volume);
              if (stateRef.current.isMuted) {
                player.mute();
              } else {
                player.playVideo();
              }
              showOsdRef.current(
                `CH ${startDecade}`,
                `01/${String(startTotal).padStart(2, '0')} · ${startVideo.category.toUpperCase()}`,
                'green',
                2800
              );

              window.setTimeout(() => {
                if (!isMounted || !stateRef.current.isPoweredOn) return;
                try {
                  const st = player.getPlayerState();
                  if (st === YT.PlayerState.UNSTARTED || st === YT.PlayerState.CUED) {
                    player.mute();
                    setIsMuted(true);
                    player.playVideo();
                    showOsdRef.current(
                      `CH ${startDecade}`,
                      'MUTED · TAP SCREEN',
                      'amber',
                      3400
                    );
                  }
                } catch {
                  // Ignore read failures during rapid teardown
                }
              }, 1600);
            },
            onStateChange: (event) => {
              if (!isMounted) return;
              const { PlayerState } = YT;
              if (event.data === PlayerState.PLAYING) {
                consecutiveErrorsRef.current = 0;
                setIsPlaying(true);
                setNoSignal(false);
                lastTickRef.current = performance.now();
              } else if (event.data === PlayerState.PAUSED) {
                setIsPlaying(false);
                lastTickRef.current = null;
              } else if (event.data === PlayerState.ENDED) {
                setIsPlaying(false);
                lastTickRef.current = null;
                if (!isAdvancingRef.current && stateRef.current.isPoweredOn) {
                  handleAdvanceRef.current(1, 'ended');
                }
              } else if (event.data === PlayerState.BUFFERING) {
                lastTickRef.current = null;
              }
            },
            onError: (event) => {
              if (!isMounted) return;
              const code = event.data;
              if (
                RECOVERABLE_YT_ERROR_CODES.has(code) ||
                typeof code === 'number'
              ) {
                const { activeDecade: decade, queuesByDecade: queues } =
                  stateRef.current;
                const total = queues[decade].length;
                consecutiveErrorsRef.current += 1;
                console.warn(
                  `[Flashback Shop] Skipping unplayable video (error ${code})`
                );

                if (consecutiveErrorsRef.current >= total) {
                  setNoSignal(true);
                  setIsStaticActive(false);
                  setIsPlaying(false);
                  showOsdRef.current(
                    'NO SIGNAL',
                    'SELECT ANOTHER CHANNEL',
                    'amber',
                    4000
                  );
                  return;
                }
                handleAdvanceRef.current(1, 'error');
              }
            },
          },
        });
      })
      .catch(() => {
        if (isMounted) {
          setNoSignal(true);
        }
      });

    return () => {
      isMounted = false;
      if (osdTimerRef.current) window.clearTimeout(osdTimerRef.current);
      if (staticTimerRef.current) window.clearTimeout(staticTimerRef.current);
      if (powerTimerRef.current) window.clearTimeout(powerTimerRef.current);
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignore teardown errors
        }
        playerRef.current = null;
      }
    };
  }, []);

  // Reliable 5-minute (300s) active playback timer
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      const {
        isPoweredOn: on,
        isPlaying: playing,
        isStaticActive: staticOn,
        noSignal: signalLost,
      } = stateRef.current;

      if (!on || !playing || staticOn || signalLost) {
        lastTickRef.current = null;
        return;
      }

      const now = performance.now();
      if (lastTickRef.current === null) {
        lastTickRef.current = now;
        return;
      }

      const deltaSec = (now - lastTickRef.current) / 1000;
      lastTickRef.current = now;

      setElapsedSeconds((prev) => {
        const next = prev + deltaSec;
        if (next >= MAX_PLAYBACK_SECONDS) {
          window.setTimeout(() => {
            if (!isAdvancingRef.current && stateRef.current.isPoweredOn) {
              handleAdvanceRef.current(1, 'cap');
            }
          }, 0);
          return MAX_PLAYBACK_SECONDS;
        }
        return next;
      });
    }, 250);

    return () => window.clearInterval(intervalId);
  }, []);

  // Keep player volume/mute synced when changed via controls
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !playerReady) return;
    try {
      player.setVolume(volume);
      if (isMuted) {
        player.mute();
      } else {
        player.unMute();
      }
    } catch {
      // Ignore if iframe isn't ready
    }
  }, [volume, isMuted, playerReady]);

  const handleTogglePower = useCallback(() => {
    unlockRetroAudio();
    if (powerTimerRef.current) window.clearTimeout(powerTimerRef.current);

    if (isPoweredOn) {
      playPowerClick(false, volume, isMuted);
      setPowerTransition('turning-off');
      setIsPoweredOn(false);
      setIsPlaying(false);
      setIsStaticActive(false);
      setOsdMessage(null);
      lastTickRef.current = null;

      try {
        playerRef.current?.pauseVideo();
      } catch {
        // Ignore
      }

      powerTimerRef.current = window.setTimeout(() => {
        setPowerTransition('idle');
      }, 1500);
    } else {
      playPowerClick(true, volume, isMuted);
      setPowerTransition('turning-on');
      setIsPoweredOn(true);
      setNoSignal(false);
      setIsStaticActive(true);
      showOsd(`CH ${activeDecade}`, channelShortLabel(activeChannel), 'green', 2800);

      powerTimerRef.current = window.setTimeout(() => {
        setPowerTransition('idle');
      }, 480);

      if (staticTimerRef.current) window.clearTimeout(staticTimerRef.current);
      playChannelStatic(550, volume, isMuted);
      staticTimerRef.current = window.setTimeout(() => {
        setIsStaticActive(false);
      }, 550);

      try {
        playerRef.current?.playVideo();
      } catch {
        // Ignore
      }
    }
  }, [activeChannel, activeDecade, isMuted, isPoweredOn, showOsd, volume]);

  const handleSelectDecade = useCallback(
    (decade: DecadeKey) => {
      unlockRetroAudio();
      consecutiveErrorsRef.current = 0;

      if (!isPoweredOn) {
        setIsPoweredOn(true);
        setPowerTransition('turning-on');
        if (powerTimerRef.current) window.clearTimeout(powerTimerRef.current);
        powerTimerRef.current = window.setTimeout(() => {
          setPowerTransition('idle');
        }, 480);
      }

      const freshQueue = getFilteredIndices(decade, activeChannel, shuffleEnabled);
      setQueuesByDecade((prev) => ({
        ...prev,
        [decade]: freshQueue,
      }));
      tuneToQueuePosition(
        decade,
        freshQueue,
        0,
        `CH ${decade}`,
        'green',
        STATIC_DURATION_MS,
        true
      );
    },
    [activeChannel, isPoweredOn, shuffleEnabled, tuneToQueuePosition]
  );

  const handleSelectChannel = useCallback(
    (channel: ChannelFilter) => {
      unlockRetroAudio();
      consecutiveErrorsRef.current = 0;
      setActiveChannel(channel);

      const rebuilt = {} as Record<DecadeKey, number[]>;
      for (const decade of DECADE_KEYS) {
        rebuilt[decade] = getFilteredIndices(decade, channel, shuffleEnabled);
      }
      setQueuesByDecade(rebuilt);

      if (!isPoweredOn) {
        setIsPoweredOn(true);
        setPowerTransition('turning-on');
        if (powerTimerRef.current) window.clearTimeout(powerTimerRef.current);
        powerTimerRef.current = window.setTimeout(() => {
          setPowerTransition('idle');
        }, 480);
      }

      tuneToQueuePosition(
        activeDecade,
        rebuilt[activeDecade],
        0,
        channelShortLabel(channel),
        'green',
        STATIC_DURATION_MS,
        true
      );
    },
    [activeDecade, isPoweredOn, shuffleEnabled, tuneToQueuePosition]
  );

  const handleNextChannel = useCallback(() => {
    unlockRetroAudio();
    if (!isPoweredOn) return;
    handleAdvanceVideo(1, 'manual');
  }, [handleAdvanceVideo, isPoweredOn]);

  const handlePrevChannel = useCallback(() => {
    unlockRetroAudio();
    if (!isPoweredOn) return;
    handleAdvanceVideo(-1, 'manual');
  }, [handleAdvanceVideo, isPoweredOn]);

  const handleVolumeUp = useCallback(() => {
    unlockRetroAudio();
    playRemoteClick();
    if (!isPoweredOn) return;
    const nextVol = Math.min(100, volume + 10);
    setVolume(nextVol);
    if (isMuted && nextVol > 0) setIsMuted(false);
    showOsd(`VOL ${formatVolumeBar(nextVol)}`, `${nextVol}`, 'green', 2200);
  }, [isMuted, isPoweredOn, showOsd, volume]);

  const handleVolumeDown = useCallback(() => {
    unlockRetroAudio();
    playRemoteClick();
    if (!isPoweredOn) return;
    const nextVol = Math.max(0, volume - 10);
    setVolume(nextVol);
    showOsd(`VOL ${formatVolumeBar(nextVol)}`, `${nextVol}`, 'green', 2200);
  }, [isPoweredOn, showOsd, volume]);

  const handleToggleMute = useCallback(() => {
    unlockRetroAudio();
    playRemoteClick();
    if (!isPoweredOn) return;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    showOsd(
      nextMuted ? 'MUTE ON' : `VOL ${formatVolumeBar(volume)}`,
      nextMuted ? undefined : `${volume}`,
      nextMuted ? 'amber' : 'green',
      2200
    );
  }, [isMuted, isPoweredOn, showOsd, volume]);

  const handleTogglePlayPause = useCallback(() => {
    unlockRetroAudio();
    playRemoteClick();
    if (!isPoweredOn) return;
    const player = playerRef.current;
    if (!player) return;
    try {
      if (isPlaying) {
        player.pauseVideo();
        showOsd('PAUSE', undefined, 'green', 1800);
      } else {
        if (isMuted) {
          setIsMuted(false);
          player.unMute();
        }
        player.playVideo();
        showOsd('PLAY', undefined, 'green', 1800);
      }
    } catch {
      // Ignore
    }
  }, [isMuted, isPlaying, isPoweredOn, showOsd]);

  const handleScreenClick = useCallback(() => {
    unlockRetroAudio();
    if (!isPoweredOn) return;
    const player = playerRef.current;
    if (!player) return;
    if (isMuted && isPlaying) {
      playRemoteClick();
      setIsMuted(false);
      try {
        player.unMute();
      } catch {
        // Ignore
      }
      showOsd(`VOL ${formatVolumeBar(volume)}`, `${volume}`, 'green', 2200);
      return;
    }
    handleTogglePlayPause();
  }, [handleTogglePlayPause, isMuted, isPlaying, isPoweredOn, showOsd, volume]);

  const handleToggleCrtFx = useCallback(() => {
    unlockRetroAudio();
    playRemoteClick();
    const nextFx = !crtFilterEnabled;
    setCrtFilterEnabled(nextFx);
    if (isPoweredOn) {
      showOsd(
        nextFx ? 'CRT FX ON' : 'CRT FX OFF',
        nextFx ? 'SCANLINES ACTIVE' : 'CLEAN FEED',
        'green',
        2000
      );
    }
  }, [crtFilterEnabled, isPoweredOn, showOsd]);

  const handleToggleShuffle = useCallback(() => {
    unlockRetroAudio();
    playRemoteClick();
    const nextShuffle = !shuffleEnabled;
    setShuffleEnabled(nextShuffle);

    setQueuesByDecade((prev) => {
      const updated = {} as Record<DecadeKey, number[]>;
      for (const decade of DECADE_KEYS) {
        if (decade === activeDecade && prev[decade].length > 0) {
          const currentIdx = prev[decade][queuePosition % prev[decade].length];
          const rebuilt = getFilteredIndices(decade, activeChannel, nextShuffle).filter(
            (idx) => idx !== currentIdx
          );
          updated[decade] = [currentIdx, ...rebuilt];
        } else {
          updated[decade] = getFilteredIndices(decade, activeChannel, nextShuffle);
        }
      }
      return updated;
    });
    setQueuePosition(0);

    if (isPoweredOn) {
      showOsd(
        nextShuffle ? 'SHUFFLE ON' : 'SHUFFLE OFF',
        nextShuffle ? 'RANDOM ORDER' : 'SEQUENTIAL',
        nextShuffle ? 'amber' : 'green',
        2000
      );
    }
  }, [activeChannel, activeDecade, isPoweredOn, queuePosition, showOsd, shuffleEnabled]);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#0b0a09] text-zinc-100">
      {/* Ambient Late-1990s Living Room Wall & Walnut Console Background */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        <img
          src={livingRoomBg}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-bottom opacity-95"
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_80%_at_50%_40%,rgba(12,10,8,0.16)_0%,rgba(8,6,5,0.68)_72%,rgba(4,3,2,0.92)_100%)]" />
      </div>

      {/* Main Living-Room Stage — Pure Physical Woodgrain TV Console */}
      <main className="tv-stage-main relative z-10 mx-auto flex min-h-screen w-full flex-col items-center justify-center px-3 py-5 sm:px-6 sm:py-6">
        <header className="tv-page-header mb-4 flex flex-col items-center text-center sm:mb-5">
          <h1 className="font-display text-2xl font-bold tracking-[0.12em] text-[#efe5cf] drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:text-3xl">
            Flashback Shop
          </h1>
          <p className="mt-0.5 font-mono text-[11px] tracking-[0.16em] text-[#c7b38d] drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)] sm:text-xs">
            by Mahesh Ravi
          </p>
        </header>

        <section
          aria-label="Television console"
          className="flex w-full flex-col items-center"
        >
          <CrtTelevision
            playerContainerRef={playerContainerRef}
            controlPanel={
              <RemoteControl
                decades={DECADE_KEYS}
                activeDecade={activeDecade}
                activeChannel={activeChannel}
                isPoweredOn={isPoweredOn}
                isMuted={isMuted}
                isPlaying={isPlaying}
                crtFilterEnabled={crtFilterEnabled}
                shuffleEnabled={shuffleEnabled}
                onTogglePower={handleTogglePower}
                onToggleMute={handleToggleMute}
                onSelectDecade={handleSelectDecade}
                onSelectChannel={handleSelectChannel}
                onNextChannel={handleNextChannel}
                onPrevChannel={handlePrevChannel}
                onVolumeUp={handleVolumeUp}
                onVolumeDown={handleVolumeDown}
                onTogglePlayPause={handleTogglePlayPause}
                onToggleCrtFx={handleToggleCrtFx}
                onToggleShuffle={handleToggleShuffle}
              />
            }
            isPoweredOn={isPoweredOn}
            powerTransition={powerTransition}
            isStaticActive={isStaticActive}
            crtFilterEnabled={crtFilterEnabled}
            osdMessage={osdMessage}
            isMuted={isMuted}
            isPlaying={isPlaying}
            noSignal={noSignal}
            videoTitle={currentVideo.title}
            videoCategory={currentVideo.category}
            decadeLabel={activeDecade}
            elapsedSeconds={elapsedSeconds}
            maxSeconds={MAX_PLAYBACK_SECONDS}
            onQuickPowerOn={handleTogglePower}
            onScreenClick={handleScreenClick}
          />
        </section>
      </main>
    </div>
  );
}
