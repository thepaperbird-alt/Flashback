/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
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
import { PWAInstallButton } from './components/PWAInstallButton';
import type { LiveTvAuthUser } from './components/LiveTvModal';
import { LiveStreamPlayer } from './components/LiveStreamPlayer';
import type { SavedLiveTvConfig } from './utils/liveTvSync';
import {
  buildXtreamStreamUrl,
  connectXtreamLiveTv,
  createProxiedStreamUrl,
  getPlaylistFavoriteChannels,
  needsMixedContentProxy,
  type XtreamCategory,
  type XtreamChannel,
  type XtreamCredentials,
} from './utils/xtreamClient';
import {
  playChannelStatic,
  playPowerClick,
  playRemoteClick,
  unlockRetroAudio,
} from './utils/retroAudio';

const LiveTvModal = lazy(() =>
  import('./components/LiveTvModal').then((m) => ({ default: m.LiveTvModal }))
);

type FirebaseDepsBundle = {
  authMod: typeof import('firebase/auth');
  fb: typeof import('./firebase');
  sync: typeof import('./utils/liveTvSync');
};

let firebaseDepsPromise: Promise<FirebaseDepsBundle> | null = null;
let cachedFirebaseDeps: FirebaseDepsBundle | null = null;

function loadFirebaseDeps(): Promise<FirebaseDepsBundle> {
  if (!firebaseDepsPromise) {
    firebaseDepsPromise = Promise.all([
      import('firebase/auth'),
      import('./firebase'),
      import('./utils/liveTvSync'),
    ]).then(([authMod, fb, sync]) => {
      cachedFirebaseDeps = { authMod, fb, sync };
      return cachedFirebaseDeps;
    });
  }
  return firebaseDepsPromise;
}

/* ==========================================================================
   CURATED DECADE PLAYLISTS — EDIT OR SWAP IN YOUR OWN YOUTUBE IDS HERE
   Each entry:
     id       — YouTube video ID (the part after ?v= in the URL)
     title    — Display name shown in the bottom-left broadcast super
     category — "TV Show" | "Movie Scene" | "Trailer" | "Commercial" |
                "Stand-Up" | "Comedy Skit" | "News" | "Music Video" | "Gag Reel"
     start    — Start timestamp in seconds (e.g. 120 starts at 2:00)
   ========================================================================== */

export type VideoCategory =
  | 'TV Show'
  | 'Movie Scene'
  | 'Trailer'
  | 'Commercial'
  | 'Stand-Up'
  | 'Comedy Skit'
  | 'News'
  | 'Music Video'
  | 'Gag Reel';

export interface PlaylistItem {
  id: string;
  title: string;
  category: VideoCategory;
  start: number;
}

export const DECADE_PLAYLISTS: Record<DecadeKey, PlaylistItem[]> = {
  '1980': [
    // TV Shows & Sitcoms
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
    // Movie Scenes
    {
      id: 'FWG3Dfss3Jc',
      title: 'Back to the Future — "88 MPH" DeLorean Scene',
      category: 'Movie Scene',
      start: 0,
    },
    {
      id: '9Yz89ILeWjY',
      title: 'E.T. the Extra-Terrestrial — Flying Bikes',
      category: 'Movie Scene',
      start: 0,
    },
    {
      id: 'UpEbGV-mjq0',
      title: 'Back to the Future — First Time Travel Scene',
      category: 'Movie Scene',
      start: 0,
    },
    {
      id: 'JqfGB0ofyN8',
      title: 'E.T. the Extra-Terrestrial — Flying Bikes (4K)',
      category: 'Movie Scene',
      start: 0,
    },
    {
      id: 'wryzpBI7yLs',
      title: 'The Breakfast Club (1985) — Detention Scene',
      category: 'Movie Scene',
      start: 0,
    },
    // Movie Trailers
    {
      id: 'U71BvFM7Wpw',
      title: 'Back to the Future (1985) Trailer',
      category: 'Trailer',
      start: 0,
    },
    {
      id: 'wQAljlSmjC8',
      title: 'Ghostbusters (1984) Official Trailer',
      category: 'Trailer',
      start: 0,
    },
    {
      id: 'Rh_BJXG1-44',
      title: 'Raiders of the Lost Ark (1981) Trailer',
      category: 'Trailer',
      start: 0,
    },
    // Ads & Commercials
    {
      id: 'ErwS24cBZPc',
      title: 'Apple Macintosh "1984" Commercial',
      category: 'Commercial',
      start: 0,
    },
    {
      id: 'CSkyp2UwTOE',
      title: 'Coca-Cola Classic Commercial (1985)',
      category: 'Commercial',
      start: 0,
    },
    // Stand-Up Comedy
    {
      id: 'Ft4kEk5CHrE',
      title: 'Eddie Murphy — Delirious "Ice Cream Truck" (1983)',
      category: 'Stand-Up',
      start: 0,
    },
    {
      id: 'FtTHfOBbYuk',
      title: 'Robin Williams — A Night at the Met (1986)',
      category: 'Stand-Up',
      start: 0,
    },
    {
      id: 'X9Ap6LCMBu0',
      title: 'An Evening with Robin Williams (1983)',
      category: 'Stand-Up',
      start: 0,
    },
    // SNL & Comedy Skits
    {
      id: 'xeSwrFKFNFw',
      title: "SNL — James Brown's Celebrity Hot Tub Party (1983)",
      category: 'Comedy Skit',
      start: 0,
    },
    {
      id: 'YGZYGbBIGvI',
      title: 'SNL — The Church Lady (1986)',
      category: 'Comedy Skit',
      start: 0,
    },
    // News Bites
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
    // Funny & Gag Reels
    {
      id: 'MKqoGuQmOoM',
      title: 'The Carol Burnett Show — Classic Bloopers',
      category: 'Gag Reel',
      start: 0,
    },
    {
      id: 'mLwMdBEmjcY',
      title: 'The Golden Girls — Bloopers & Outtakes',
      category: 'Gag Reel',
      start: 0,
    },
  ],
  '1990': [
    // TV Shows & Sitcoms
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
    {
      id: 's2TyVQGoCYo',
      title: 'Friends — Opening Theme Intro',
      category: 'TV Show',
      start: 0,
    },
    // Movie Scenes
    {
      id: 'Rc_i5TKdmhs',
      title: 'Jurassic Park (1993) — T-Rex Escapes the Paddock',
      category: 'Movie Scene',
      start: 0,
    },
    {
      id: 'o5qXCzknxn8',
      title: "Pulp Fiction (1994) — Jack Rabbit Slim's Dance",
      category: 'Movie Scene',
      start: 0,
    },
    {
      id: 'SdCFfRw27Jg',
      title: 'The Shawshank Redemption (1994) — Rain Scene',
      category: 'Movie Scene',
      start: 0,
    },
    // Movie Trailers
    {
      id: 'vKQi3bBA1y8',
      title: 'The Matrix (1999) Theatrical Trailer',
      category: 'Trailer',
      start: 0,
    },
    {
      id: 's7EdQ4FqbhY',
      title: 'Pulp Fiction (1994) Theatrical Trailer',
      category: 'Trailer',
      start: 0,
    },
    {
      id: 'bx46tthKXmc',
      title: 'Jurassic Park (1993) Theatrical Trailer',
      category: 'Trailer',
      start: 0,
    },
    // Ads & Commercials
    {
      id: 'P0AJM6HMYjM',
      title: 'Microsoft Windows 95 Launch — "Start Me Up"',
      category: 'Commercial',
      start: 0,
    },
    {
      id: 'CVd_NyQ7-Aw',
      title: 'Windows 95 Launch TV Commercial',
      category: 'Commercial',
      start: 0,
    },
    {
      id: '5sMBhDv4sik',
      title: 'Apple "Think Different" Commercial (1997)',
      category: 'Commercial',
      start: 0,
    },
    // Stand-Up Comedy
    {
      id: '9NrnJGFlJBE',
      title: "George Carlin — Jammin' in New York (1992)",
      category: 'Stand-Up',
      start: 0,
    },
    {
      id: 'eootxTTyr10',
      title: 'Dave Chappelle — Live at Just For Laughs (1993)',
      category: 'Stand-Up',
      start: 0,
    },
    // SNL & Comedy Skits
    {
      id: 'Xv2VIEY9-A8',
      title: 'SNL — Matt Foley: Van Down By The River (1993)',
      category: 'Comedy Skit',
      start: 0,
    },
    {
      id: 'Byg3GBbd8Rs',
      title: 'SNL — Matt Foley: Scaring Kids Straight',
      category: 'Comedy Skit',
      start: 0,
    },
    // News Bites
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
    {
      id: '6hzrDeceEKc',
      title: 'Oasis — Wonderwall',
      category: 'Music Video',
      start: 0,
    },
    // Funny & Gag Reels
    {
      id: 'V6OmVK3ucI4',
      title: 'Seinfeld — Bloopers Where Nobody Could Stop Laughing',
      category: 'Gag Reel',
      start: 0,
    },
    {
      id: 'VlQW5vk2B-s',
      title: 'Seinfeld — Bloopers That Ruined Every Scene',
      category: 'Gag Reel',
      start: 0,
    },
  ],
  '2000': [
    // TV Shows & Sitcoms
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
    // Movie Scenes
    {
      id: 'votcOf5cYCM',
      title: "The Dark Knight (2008) — Joker's Pencil Trick",
      category: 'Movie Scene',
      start: 0,
    },
    {
      id: 'vqQmTyOHTsw',
      title: 'Superbad (2007) — McLovin Fake ID Scene',
      category: 'Movie Scene',
      start: 0,
    },
    // Movie Trailers
    {
      id: 'V75dMMIW2B4',
      title: 'The Lord of the Rings: Fellowship of the Ring',
      category: 'Trailer',
      start: 0,
    },
    {
      id: 'EXeTwQWrcwY',
      title: 'The Dark Knight (2008) — Official Trailer',
      category: 'Trailer',
      start: 0,
    },
    // Ads & Commercials
    {
      id: 'Mc_FiHTITHE',
      title: 'Steve Jobs Unveils the Original iPod (2001)',
      category: 'Commercial',
      start: 0,
    },
    {
      id: 'MnrJzXM7a6o',
      title: 'Steve Jobs Unveils the Original iPhone (2007)',
      category: 'Commercial',
      start: 0,
    },
    {
      id: '2UXS6DBD6g0',
      title: 'Sony Bravia "Bouncy Balls" Commercial (2005)',
      category: 'Commercial',
      start: 0,
    },
    {
      id: '_ve4M4UsJQo',
      title: 'Honda "Cog" Commercial (2003)',
      category: 'Commercial',
      start: 0,
    },
    {
      id: 'JJmqCKtJnxM',
      title: 'Budweiser "Wassup?" Super Bowl Ad (2000)',
      category: 'Commercial',
      start: 0,
    },
    // Stand-Up Comedy
    {
      id: '14NQIq4SrmY',
      title: 'Robin Williams — Live on Broadway "Golf" (2002)',
      category: 'Stand-Up',
      start: 0,
    },
    {
      id: 'bSRT1a_lGJ0',
      title: 'Mitch Hedberg — Classic Stand-Up',
      category: 'Stand-Up',
      start: 0,
    },
    // SNL & Comedy Skits
    {
      id: 'cVsQLlk-T0s',
      title: 'SNL — More Cowbell (2000)',
      category: 'Comedy Skit',
      start: 0,
    },
    {
      id: '4trBQseIkkc',
      title: "Chappelle's Show — Rick James Sketch",
      category: 'Comedy Skit',
      start: 0,
    },
    // News Bites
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
    {
      id: 'PWgvGjAhvIw',
      title: 'OutKast — Hey Ya!',
      category: 'Music Video',
      start: 0,
    },
    // Funny & Gag Reels
    {
      id: '_OBlgSz8sSM',
      title: 'Charlie Bit My Finger (2007)',
      category: 'Gag Reel',
      start: 0,
    },
    {
      id: 'dMH0bHeiRNg',
      title: 'Evolution of Dance (2006)',
      category: 'Gag Reel',
      start: 0,
    },
  ],
  '2010': [
    // TV Shows & Sitcoms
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
    // Movie Scenes
    {
      id: 'v2H1s9gj5DA',
      title: 'Interstellar (2014) — Docking Scene',
      category: 'Movie Scene',
      start: 0,
    },
    {
      id: '87zCgfIccXM',
      title: 'Interstellar (2014) — Spinning Station Docking',
      category: 'Movie Scene',
      start: 0,
    },
    // Movie Trailers
    {
      id: 'YoHD9XEInc0',
      title: 'Inception (2010) Official Trailer',
      category: 'Trailer',
      start: 0,
    },
    {
      id: 'g4Hbz2jLxvQ',
      title: 'Spider-Man: Into the Spider-Verse Trailer',
      category: 'Trailer',
      start: 0,
    },
    // Ads & Commercials
    {
      id: 'zZtWlSDvb_k',
      title: 'Steve Jobs Unveils the Original iPad (2010)',
      category: 'Commercial',
      start: 0,
    },
    {
      id: 'iS-1tDfLxRQ',
      title: 'Nintendo Switch Reveal Trailer (2016)',
      category: 'Commercial',
      start: 0,
    },
    {
      id: 'idezBPUPi74',
      title: 'Old Spice — The Man Your Man Could Smell Like',
      category: 'Commercial',
      start: 0,
    },
    // Stand-Up Comedy
    {
      id: 'eWrKf5ik1i4',
      title: 'John Mulaney — Stand-Up Clip',
      category: 'Stand-Up',
      start: 0,
    },
    {
      id: '_I9eTiqPxoU',
      title: 'Kevin Hart — Stand-Up Clip',
      category: 'Stand-Up',
      start: 0,
    },
    // SNL & Comedy Skits
    {
      id: 'Dd7FixvoKBw',
      title: 'Key & Peele — Substitute Teacher',
      category: 'Comedy Skit',
      start: 0,
    },
    {
      id: 'crkB3yYXPU0',
      title: 'SNL — Haunted Elevator ft. David S. Pumpkins (2016)',
      category: 'Comedy Skit',
      start: 0,
    },
    // News Bites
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
    {
      id: 'ZbZSe6N_BXs',
      title: 'Pharrell Williams — Happy',
      category: 'Music Video',
      start: 0,
    },
    // Funny & Gag Reels
    {
      id: 'cbfxi4_NQGM',
      title: "Parks and Recreation — Chris Pratt's Best Bloopers",
      category: 'Gag Reel',
      start: 0,
    },
    {
      id: 'xT50yB4RO0E',
      title: 'Parks and Recreation — Best of the Bloopers',
      category: 'Gag Reel',
      start: 0,
    },
    {
      id: 'dxeaCPHOImw',
      title: 'Brooklyn Nine-Nine — Season 1 Bloopers',
      category: 'Gag Reel',
      start: 0,
    },
  ],
  '2020': [
    // TV Shows & Sitcoms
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
    // Movie Scenes
    {
      id: 'IXbnzEHZDPg',
      title: 'Top Gun: Maverick — Low-Altitude Test Run',
      category: 'Movie Scene',
      start: 0,
    },
    {
      id: 'RT3zGuKkf7M',
      title: 'Dune: Part Two — Raid on the Spice Harvester',
      category: 'Movie Scene',
      start: 0,
    },
    {
      id: '2HSKZhb3J_M',
      title: "Dune: Part Two — Sandworms vs. Emperor's Army",
      category: 'Movie Scene',
      start: 0,
    },
    {
      id: '5-E3nq8NaXQ',
      title: 'Everything Everywhere All at Once — Fanny Pack Fight',
      category: 'Movie Scene',
      start: 0,
    },
    {
      id: 'iH6i8_eteuw',
      title: 'Barbie (2023) — Featured Scene',
      category: 'Movie Scene',
      start: 0,
    },
    // Movie Trailers
    {
      id: '8g18jFHCLXk',
      title: 'Dune (2021) Official Trailer',
      category: 'Trailer',
      start: 0,
    },
    {
      id: 'uYPbbksJxIg',
      title: 'Oppenheimer Official Trailer',
      category: 'Trailer',
      start: 0,
    },
    {
      id: 'cqGjhVJWtEg',
      title: 'Spider-Man: Across the Spider-Verse Trailer',
      category: 'Trailer',
      start: 0,
    },
    // Ads & Commercials
    {
      id: 'VylbCYwXfB4',
      title: 'Introducing Apple Vision Pro (2023)',
      category: 'Commercial',
      start: 0,
    },
    {
      id: 'RkC0l4iekYo',
      title: 'PlayStation 5 Hardware Reveal (2020)',
      category: 'Commercial',
      start: 0,
    },
    {
      id: 'q5D55G7Ejs8',
      title: 'Apple M2 MacBook Air Reveal (WWDC 2022)',
      category: 'Commercial',
      start: 0,
    },
    // Stand-Up Comedy
    {
      id: 'pGUhBzSgOxw',
      title: 'Nate Bargatze — Stand-Up Highlights',
      category: 'Stand-Up',
      start: 0,
    },
    {
      id: 'oagNYHB3Kzk',
      title: 'Taylor Tomlinson — Stand-Up Compilation',
      category: 'Stand-Up',
      start: 0,
    },
    // SNL & Comedy Skits
    {
      id: 'JYqfVE-fykk',
      title: "SNL — Washington's Dream ft. Nate Bargatze",
      category: 'Comedy Skit',
      start: 0,
    },
    {
      id: 'VJ62EfUKI3w',
      title: "SNL — Washington's Dream 2",
      category: 'Comedy Skit',
      start: 0,
    },
    {
      id: 'vsUmiB30Q8A',
      title: 'SNL — David Pumpkins Returns',
      category: 'Comedy Skit',
      start: 0,
    },
    // News Bites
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
    {
      id: 'TUVcZfQe-Kw',
      title: 'Dua Lipa — Levitating',
      category: 'Music Video',
      start: 0,
    },
    // Funny & Gag Reels
    {
      id: 'goRMpE8w3XI',
      title: 'Ted Lasso — Bloopers & Gag Reel',
      category: 'Gag Reel',
      start: 0,
    },
    {
      id: 'UqQcPlB6V30',
      title: 'Succession — Bloopers & Outtakes',
      category: 'Gag Reel',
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
const REFRESH_INTERVAL_MS = 24 * 60 * 60 * 1000; // Rotate lineup every day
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

function getRotationCycle(timestampMs = Date.now()): number {
  return Math.floor(timestampMs / REFRESH_INTERVAL_MS);
}

/**
 * Selects the active daily broadcast lineup for a decade.
 * Each category uses a sliding window so new clips rotate in while older ones
 * rotate out automatically every day.
 */
function getActiveRotationIndices(decade: DecadeKey, cycle: number): number[] {
  const list = DECADE_PLAYLISTS[decade];
  const byCategory = new Map<VideoCategory, number[]>();

  list.forEach((item, idx) => {
    const group = byCategory.get(item.category);
    if (group) {
      group.push(idx);
    } else {
      byCategory.set(item.category, [idx]);
    }
  });

  const activeSet = new Set<number>();
  for (const group of byCategory.values()) {
    const count = group.length;
    if (count <= 1) {
      group.forEach((idx) => activeSet.add(idx));
      continue;
    }

    const activeCount =
      count === 2 ? 1 : Math.max(1, Math.ceil(count * 0.65));
    const offset = ((cycle % count) + count) % count;

    for (let i = 0; i < activeCount; i++) {
      activeSet.add(group[(offset + i) % count]);
    }
  }

  return Array.from(activeSet).sort((a, b) => a - b);
}

function getFilteredIndices(
  decade: DecadeKey,
  channel: ChannelFilter,
  shuffle: boolean,
  cycle = getRotationCycle()
): number[] {
  const list = DECADE_PLAYLISTS[decade];
  const rotatingIndices = getActiveRotationIndices(decade, cycle);

  const matched = rotatingIndices.filter(
    (idx) => channel === 'ALL' || list[idx].category === channel
  );

  // Fallback to all rotating items, then full decade list if empty
  const indices =
    matched.length > 0
      ? [...matched]
      : rotatingIndices.length > 0
        ? [...rotatingIndices]
        : Array.from({ length: list.length }, (_, i) => i);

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
    case 'Movie Scene':
      return 'SCENE';
    case 'Trailer':
      return 'TRLR';
    case 'Commercial':
      return 'ADS';
    case 'Stand-Up':
      return 'STND';
    case 'Comedy Skit':
      return 'SKIT';
    case 'News':
      return 'NEWS';
    case 'Music Video':
      return 'MUSIC';
    case 'Gag Reel':
      return 'GAGS';
    default:
      return 'ALL';
  }
}

function resolveLivePlaybackLineup(
  channels: XtreamChannel[],
  favoriteIds: string[]
): { channels: XtreamChannel[]; source: 'starred' | 'playlist' | 'all' } {
  if (channels.length === 0) {
    return { channels: [], source: 'all' };
  }
  if (favoriteIds.length > 0) {
    const byId = new Map(channels.map((ch) => [ch.id, ch]));
    const starred = favoriteIds
      .map((id) => byId.get(id))
      .filter((ch): ch is XtreamChannel => Boolean(ch));
    if (starred.length > 0) {
      return { channels: starred, source: 'starred' };
    }
  }
  const playlistFavs = getPlaylistFavoriteChannels(channels);
  if (playlistFavs.length > 0) {
    return { channels: playlistFavs, source: 'playlist' };
  }
  return { channels, source: 'all' };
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
  const [activeChannel] = useState<ChannelFilter>('ALL');
  const [shuffleEnabled] = useState(true);
  const [rotationCycle, setRotationCycle] = useState<number>(() =>
    getRotationCycle()
  );
  const [queuePosition, setQueuePosition] = useState(0);
  const [queuesByDecade, setQueuesByDecade] = useState<
    Record<DecadeKey, number[]>
  >(() => {
    const cycle = getRotationCycle();
    return {
      '1980': getFilteredIndices('1980', 'ALL', true, cycle),
      '1990': getFilteredIndices('1990', 'ALL', true, cycle),
      '2000': getFilteredIndices('2000', 'ALL', true, cycle),
      '2010': getFilteredIndices('2010', 'ALL', true, cycle),
      '2020': getFilteredIndices('2020', 'ALL', true, cycle),
    };
  });

  const [volume, setVolume] = useState(60);
  const [isMuted, setIsMuted] = useState(false);
  const [crtFilterEnabled, setCrtFilterEnabled] = useState(true);
  const [isStaticActive, setIsStaticActive] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [osdMessage, setOsdMessage] = useState<OsdMessage | null>(null);
  const [noSignal, setNoSignal] = useState(false);
  const [playerReady, setPlayerReady] = useState(false);

  // Live TV (Xtream Codes IPTV) — optionally synced privately when signed in with Google
  const [isLiveModalOpen, setIsLiveModalOpen] = useState(false);
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [isLiveConnecting, setIsLiveConnecting] = useState(false);
  const [isRestoringSaved, setIsRestoringSaved] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [liveCreds, setLiveCreds] = useState<XtreamCredentials | null>(null);
  const [liveCategories, setLiveCategories] = useState<XtreamCategory[]>([]);
  const [liveChannels, setLiveChannels] = useState<XtreamChannel[]>([]);
  const [activeLiveChannelId, setActiveLiveChannelId] = useState<string | null>(
    null
  );
  const [favoriteChannelIds, setFavoriteChannelIds] = useState<string[]>([]);
  const [isLivePlaying, setIsLivePlaying] = useState(false);
  const [hasSavedConfig, setHasSavedConfig] = useState(false);
  const [savedConfigHint, setSavedConfigHint] = useState<{
    serverUrl: string;
    username: string;
  } | null>(null);

  // Firebase Auth state for saving/remembering Live TV settings across devices
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<LiveTvAuthUser | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showPopupFallback, setShowPopupFallback] = useState(false);
  const [isLiveSyncing, setIsLiveSyncing] = useState(false);

  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const liveVideoRef = useRef<HTMLVideoElement | null>(null);
  const osdTimerRef = useRef<number | null>(null);
  const staticTimerRef = useRef<number | null>(null);
  const powerTimerRef = useRef<number | null>(null);
  const lastChannelPersistTimerRef = useRef<number | null>(null);
  const favoritesPersistTimerRef = useRef<number | null>(null);
  const osdSeqRef = useRef(0);
  const consecutiveErrorsRef = useRef(0);
  const lastTickRef = useRef<number | null>(null);
  const isAdvancingRef = useRef(false);
  const authUserRef = useRef<LiveTvAuthUser | null>(null);
  const loadedFromAccountRef = useRef(false);
  const savedConfigRef = useRef<SavedLiveTvConfig | null>(null);
  const restoredUidRef = useRef<string | null>(null);
  const lastPersistedChannelIdRef = useRef<string | null>(null);
  const lastPersistedFavoritesKeyRef = useRef<string>('');
  const liveCredsRef = useRef<XtreamCredentials | null>(null);
  const liveChannelsRef = useRef<XtreamChannel[]>([]);
  const activeLiveChannelIdRef = useRef<string | null>(null);
  const favoriteChannelIdsRef = useRef<string[]>([]);

  authUserRef.current = authUser;
  liveCredsRef.current = liveCreds;
  liveChannelsRef.current = liveChannels;
  activeLiveChannelIdRef.current = activeLiveChannelId;
  favoriteChannelIdsRef.current = favoriteChannelIds;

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
    isLiveMode,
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
    isLiveMode,
  };

  const livePlaybackInfo = useMemo(
    () => resolveLivePlaybackLineup(liveChannels, favoriteChannelIds),
    [favoriteChannelIds, liveChannels]
  );
  const livePlaybackChannels = livePlaybackInfo.channels;

  const activeLiveChannel = useMemo(() => {
    if (liveChannels.length === 0) return null;
    if (activeLiveChannelId) {
      const found = liveChannels.find((c) => c.id === activeLiveChannelId);
      if (found) return found;
    }
    return livePlaybackChannels[0] ?? liveChannels[0] ?? null;
  }, [activeLiveChannelId, liveChannels, livePlaybackChannels]);

  const [liveStreamUrl, setLiveStreamUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!isLiveMode || !isPoweredOn || !liveCreds || !activeLiveChannel) {
      setLiveStreamUrl(null);
      return;
    }

    if (!needsMixedContentProxy(liveCreds.serverUrl)) {
      try {
        setLiveStreamUrl(
          buildXtreamStreamUrl(liveCreds, activeLiveChannel.id, 'm3u8')
        );
      } catch {
        setLiveStreamUrl(null);
      }
      return;
    }

    const controller = new AbortController();
    let active = true;
    setLiveStreamUrl(null);

    void createProxiedStreamUrl(
      liveCreds,
      activeLiveChannel.id,
      'm3u8',
      controller.signal
    )
      .then((proxiedPath) => {
        if (active) setLiveStreamUrl(proxiedPath);
      })
      .catch(() => {
        if (active && !controller.signal.aborted) {
          setLiveStreamUrl(null);
          setLiveError(
            'Could not start the Live TV proxy for this channel. Try another channel.'
          );
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [activeLiveChannel, isLiveMode, isPoweredOn, liveCreds]);

  const connectedServerHost = useMemo(() => {
    if (!liveCreds) return null;
    try {
      return new URL(liveCreds.serverUrl).host;
    } catch {
      return null;
    }
  }, [liveCreds]);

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

  // Automatically refresh queues whenever a new daily rotation cycle begins
  useEffect(() => {
    const checkRotationRollover = () => {
      const latestCycle = getRotationCycle();
      if (latestCycle === rotationCycle) return;
      setRotationCycle(latestCycle);
      setQueuesByDecade(() => {
        const refreshed = {} as Record<DecadeKey, number[]>;
        for (const decade of DECADE_KEYS) {
          refreshed[decade] = getFilteredIndices(
            decade,
            activeChannel,
            shuffleEnabled,
            latestCycle
          );
        }
        return refreshed;
      });
      setQueuePosition(0);
    };

    const intervalId = window.setInterval(checkRotationRollover, 60 * 60 * 1000);
    window.addEventListener('visibilitychange', checkRotationRollover);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('visibilitychange', checkRotationRollover);
    };
  }, [activeChannel, rotationCycle, shuffleEnabled]);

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
              if (!isMounted || stateRef.current.isLiveMode) return;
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
              if (!isMounted || stateRef.current.isLiveMode) return;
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
                  `[RetroTube] Skipping unplayable video (error ${code})`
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
        isLiveMode: liveOn,
      } = stateRef.current;

      if (!on || !playing || staticOn || signalLost || liveOn) {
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
      liveVideoRef.current?.pause();

      powerTimerRef.current = window.setTimeout(() => {
        setPowerTransition('idle');
      }, 1500);
    } else {
      playPowerClick(true, volume, isMuted);
      setPowerTransition('turning-on');
      setIsPoweredOn(true);
      setNoSignal(false);
      setIsStaticActive(true);
      if (isLiveMode && activeLiveChannel) {
        showOsd(
          `LIVE ${String(activeLiveChannel.num).padStart(3, '0')}`,
          activeLiveChannel.categoryName.toUpperCase(),
          'green',
          2800
        );
      } else {
        showOsd(`CH ${activeDecade}`, channelShortLabel(activeChannel), 'green', 2800);
      }

      powerTimerRef.current = window.setTimeout(() => {
        setPowerTransition('idle');
      }, 480);

      if (staticTimerRef.current) window.clearTimeout(staticTimerRef.current);
      playChannelStatic(550, volume, isMuted);
      staticTimerRef.current = window.setTimeout(() => {
        setIsStaticActive(false);
      }, 550);

      if (!isLiveMode) {
        try {
          playerRef.current?.playVideo();
        } catch {
          // Ignore
        }
      }
    }
  }, [activeChannel, activeDecade, activeLiveChannel, isLiveMode, isMuted, isPoweredOn, showOsd, volume]);

  const triggerStaticFlash = useCallback(
    (primary: string, secondary?: string, tone: 'green' | 'amber' = 'green', durationMs = STATIC_DURATION_MS) => {
      setIsStaticActive(true);
      showOsd(primary, secondary, tone, 2800);
      playChannelStatic(durationMs, stateRef.current.volume, stateRef.current.isMuted);
      if (staticTimerRef.current) window.clearTimeout(staticTimerRef.current);
      staticTimerRef.current = window.setTimeout(() => {
        setIsStaticActive(false);
      }, durationMs);
    },
    [showOsd]
  );

  const handleSelectDecade = useCallback(
    (decade: DecadeKey) => {
      unlockRetroAudio();
      consecutiveErrorsRef.current = 0;

      if (isLiveMode) {
        setIsLiveMode(false);
        liveVideoRef.current?.pause();
      }

      if (!isPoweredOn) {
        setIsPoweredOn(true);
        setPowerTransition('turning-on');
        if (powerTimerRef.current) window.clearTimeout(powerTimerRef.current);
        powerTimerRef.current = window.setTimeout(() => {
          setPowerTransition('idle');
        }, 480);
      }

      const latestCycle = getRotationCycle();
      if (latestCycle !== rotationCycle) {
        setRotationCycle(latestCycle);
      }
      const freshQueue = getFilteredIndices(
        decade,
        activeChannel,
        shuffleEnabled,
        latestCycle
      );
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
    [activeChannel, isLiveMode, isPoweredOn, rotationCycle, shuffleEnabled, tuneToQueuePosition]
  );

  const cancelPendingLastChannelSave = useCallback(() => {
    if (lastChannelPersistTimerRef.current) {
      window.clearTimeout(lastChannelPersistTimerRef.current);
      lastChannelPersistTimerRef.current = null;
    }
  }, []);

  const cancelPendingFavoritesSave = useCallback(() => {
    if (favoritesPersistTimerRef.current) {
      window.clearTimeout(favoritesPersistTimerRef.current);
      favoritesPersistTimerRef.current = null;
    }
  }, []);

  const scheduleLastChannelSave = useCallback(
    (uid: string, channel: XtreamChannel) => {
      if (!loadedFromAccountRef.current) return;
      if (channel.id === lastPersistedChannelIdRef.current) return;

      cancelPendingLastChannelSave();
      lastChannelPersistTimerRef.current = window.setTimeout(() => {
        lastChannelPersistTimerRef.current = null;
        if (authUserRef.current?.uid !== uid || !loadedFromAccountRef.current) {
          return;
        }
        setIsLiveSyncing(true);
        void loadFirebaseDeps()
          .then(({ sync }) =>
            sync.updateSavedLastChannel(uid, {
              id: channel.id,
              name: channel.name,
            })
          )
          .then(() => {
            lastPersistedChannelIdRef.current = channel.id;
          })
          .catch(() => {
            setAuthError(
              'Could not sync your last watched channel right now.'
            );
          })
          .finally(() => {
            setIsLiveSyncing(false);
          });
      }, 1500);
    },
    [cancelPendingLastChannelSave]
  );

  const scheduleFavoritesSave = useCallback(
    (uid: string, nextIds: string[]) => {
      if (!loadedFromAccountRef.current) return;
      const nextKey = nextIds.join(',');
      if (nextKey === lastPersistedFavoritesKeyRef.current) return;

      cancelPendingFavoritesSave();
      favoritesPersistTimerRef.current = window.setTimeout(() => {
        favoritesPersistTimerRef.current = null;
        if (authUserRef.current?.uid !== uid || !loadedFromAccountRef.current) {
          return;
        }
        setIsLiveSyncing(true);
        void loadFirebaseDeps()
          .then(({ sync }) => sync.updateSavedFavorites(uid, nextIds))
          .then(() => {
            lastPersistedFavoritesKeyRef.current = nextKey;
          })
          .catch(() => {
            setAuthError('Could not sync your favorite channels right now.');
          })
          .finally(() => {
            setIsLiveSyncing(false);
          });
      }, 1200);
    },
    [cancelPendingFavoritesSave]
  );

  const applySignedInUserRef = useRef<
    | ((
        firebaseUser: import('firebase/auth').User,
        sync: typeof import('./utils/liveTvSync')
      ) => void)
    | null
  >(null);

  // Lazy-load Firebase Auth after first paint (or immediately when returning
  // from a Google redirect sign-in); fetch only tiny saved config (<1 KB)
  // without downloading the full IPTV playlist until user clicks LIVE TV.
  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | null = null;
    const REDIRECT_PENDING_KEY = 'rt_google_redirect_pending';
    let wasRedirectPending = false;
    try {
      wasRedirectPending =
        window.sessionStorage.getItem(REDIRECT_PENDING_KEY) === '1';
    } catch {
      wasRedirectPending = false;
    }

    const clearRedirectPending = () => {
      try {
        window.sessionStorage.removeItem(REDIRECT_PENDING_KEY);
      } catch {
        // Ignore storage errors
      }
    };

    const applySignedInUser = (
      firebaseUser: import('firebase/auth').User,
      sync: typeof import('./utils/liveTvSync')
    ) => {
      if (!active) return;
      clearRedirectPending();

      if (!firebaseUser.emailVerified) {
        setAuthUser(null);
        authUserRef.current = null;
        setAuthReady(true);
        setAuthError(
          'Please sign in with a verified Google account to sync Live TV settings.'
        );
        return;
      }

      const nextUser: LiveTvAuthUser = {
        uid: firebaseUser.uid,
        displayName: firebaseUser.displayName,
        email: firebaseUser.email,
      };
      setAuthUser(nextUser);
      authUserRef.current = nextUser;
      setAuthReady(true);
      setAuthError(null);
      setShowPopupFallback(false);

      if (restoredUidRef.current === firebaseUser.uid) {
        return;
      }
      restoredUidRef.current = firebaseUser.uid;

      void (async () => {
        try {
          const saved = await sync.loadSavedLiveTvConfig(firebaseUser.uid);
          if (!active || authUserRef.current?.uid !== firebaseUser.uid) {
            return;
          }

          if (!saved) {
            // If user connected a session-only playlist before signing in, save it now
            const sessionCreds = liveCredsRef.current;
            const sessionChannels = liveChannelsRef.current;
            const sessionFavorites = favoriteChannelIdsRef.current;
            if (sessionCreds && sessionChannels.length > 0) {
              const lineup = resolveLivePlaybackLineup(
                sessionChannels,
                sessionFavorites
              ).channels;
              const activeCh =
                sessionChannels.find(
                  (c) => c.id === activeLiveChannelIdRef.current
                ) ??
                lineup[0] ??
                sessionChannels[0];
              setIsLiveSyncing(true);
              try {
                await sync.saveLiveTvConfig(
                  firebaseUser.uid,
                  sessionCreds,
                  {
                    id: activeCh.id,
                    name: activeCh.name,
                  },
                  sessionFavorites
                );
                loadedFromAccountRef.current = true;
                savedConfigRef.current = {
                  ...sessionCreds,
                  lastChannelId: activeCh.id,
                  lastChannelName: activeCh.name,
                  favoriteChannelIds: sessionFavorites,
                };
                setHasSavedConfig(true);
                lastPersistedChannelIdRef.current = activeCh.id;
                lastPersistedFavoritesKeyRef.current =
                  sessionFavorites.join(',');
                setSavedConfigHint({
                  serverUrl: sessionCreds.serverUrl,
                  username: sessionCreds.username,
                });
              } catch {
                setAuthError(
                  'Signed in, but could not save your current Live TV settings yet.'
                );
              } finally {
                setIsLiveSyncing(false);
              }
            }
            return;
          }

          loadedFromAccountRef.current = true;
          savedConfigRef.current = saved;
          setHasSavedConfig(true);
          setSavedConfigHint({
            serverUrl: saved.serverUrl,
            username: saved.username,
          });
          setFavoriteChannelIds(saved.favoriteChannelIds);
          lastPersistedChannelIdRef.current = saved.lastChannelId || null;
          lastPersistedFavoritesKeyRef.current =
            saved.favoriteChannelIds.join(',');
        } catch {
          if (!active || authUserRef.current?.uid !== firebaseUser.uid) {
            return;
          }
          setAuthError(
            'Could not load your saved Live TV settings right now.'
          );
        }
      })();
    };

    applySignedInUserRef.current = applySignedInUser;

    if (wasRedirectPending) {
      setIsLiveModalOpen(true);
      setAuthBusy(true);
    }

    const startAuth = () => {
      void loadFirebaseDeps()
        .then(async ({ authMod, fb, sync }) => {
          if (!active) return;

          if (wasRedirectPending) {
            try {
              const cred = await fb.completeGoogleRedirectSignIn();
              if (!active) return;
              if (cred?.user) {
                applySignedInUser(cred.user, sync);
              } else if (fb.auth.currentUser) {
                applySignedInUser(fb.auth.currentUser, sync);
              } else {
                clearRedirectPending();
                setShowPopupFallback(true);
                setAuthError(
                  'Your browser did not preserve the Google redirect sign-in on return (common with third-party cookie/privacy blocking). Try Sign in with Google (popup) in a full browser tab instead.'
                );
              }
            } catch (err: unknown) {
              if (!active) return;
              clearRedirectPending();
              const code =
                err && typeof err === 'object' && 'code' in err
                  ? String((err as { code: unknown }).code)
                  : '';
              if (code === 'auth/unauthorized-domain') {
                const host = window.location.hostname;
                setAuthError(
                  `The domain "${host}" is not authorized for Google Sign-In yet. Add it in Firebase Console → Authentication → Settings → Authorized domains.`
                );
              } else if (code && code !== 'auth/popup-closed-by-user') {
                setAuthError(
                  'Could not complete Google redirect sign-in. Please try Sign in with Google (popup) in a full browser tab.'
                );
              }
            } finally {
              if (active) setAuthBusy(false);
            }
          } else {
            void fb
              .completeGoogleRedirectSignIn()
              .then((cred) => {
                if (!active) return;
                if (cred?.user) applySignedInUser(cred.user, sync);
              })
              .catch((err: unknown) => {
                if (!active) return;
                const code =
                  err && typeof err === 'object' && 'code' in err
                    ? String((err as { code: unknown }).code)
                    : '';
                if (code === 'auth/unauthorized-domain') {
                  const host = window.location.hostname;
                  setAuthError(
                    `The domain "${host}" is not authorized for Google Sign-In yet. Add it in Firebase Console → Authentication → Settings → Authorized domains.`
                  );
                } else if (code && code !== 'auth/popup-closed-by-user') {
                  setAuthError(
                    'Could not complete Google redirect sign-in. Please try again.'
                  );
                }
              });
          }

          unsubscribe = authMod.onAuthStateChanged(fb.auth, (firebaseUser) => {
            if (!active) return;
            if (!firebaseUser) {
              cancelPendingLastChannelSave();
              cancelPendingFavoritesSave();
              setAuthUser(null);
              authUserRef.current = null;
              setAuthReady(true);
              setIsRestoringSaved(false);
              restoredUidRef.current = null;
              savedConfigRef.current = null;
              setHasSavedConfig(false);
              lastPersistedChannelIdRef.current = null;
              lastPersistedFavoritesKeyRef.current = '';

              if (loadedFromAccountRef.current) {
                loadedFromAccountRef.current = false;
                setSavedConfigHint(null);
                setLiveCreds(null);
                setLiveCategories([]);
                setLiveChannels([]);
                setFavoriteChannelIds([]);
                setActiveLiveChannelId(null);
                setIsLivePlaying(false);
                setLiveError(null);
                if (stateRef.current.isLiveMode) {
                  setIsLiveMode(false);
                  liveVideoRef.current?.pause();
                  try {
                    playerRef.current?.playVideo();
                  } catch {
                    // Ignore
                  }
                }
              }
              return;
            }

            applySignedInUser(firebaseUser, sync);
          });
        })
        .catch(() => {
          if (active) {
            setAuthReady(true);
            setAuthBusy(false);
          }
        });
    };

    const initTimer = window.setTimeout(startAuth, wasRedirectPending ? 0 : 350);

    return () => {
      active = false;
      applySignedInUserRef.current = null;
      window.clearTimeout(initTimer);
      if (unsubscribe) unsubscribe();
      cancelPendingLastChannelSave();
      cancelPendingFavoritesSave();
    };
  }, [cancelPendingFavoritesSave, cancelPendingLastChannelSave]);

  const handleSignInGoogle = useCallback(() => {
    setAuthError(null);
    setShowPopupFallback(false);
    const deps = cachedFirebaseDeps;
    if (!deps) {
      setAuthBusy(true);
      void loadFirebaseDeps()
        .then(() => {
          setAuthError('Sign-in is ready now. Please tap Sign in with Google again.');
        })
        .catch(() => {
          setAuthError('Could not load Google Sign-In. Please try again.');
        })
        .finally(() => {
          setAuthBusy(false);
        });
      return;
    }

    // Call signInWithPopup synchronously in the click event stack (no await before it)
    // so browsers preserve user activation and do not block the popup.
    setAuthBusy(true);
    void deps.fb
      .signInWithGoogle()
      .then((cred) => {
        if (cred?.user) {
          applySignedInUserRef.current?.(cred.user, deps.sync);
        }
      })
      .catch((err: unknown) => {
        const code =
          err && typeof err === 'object' && 'code' in err
            ? String((err as { code: unknown }).code)
            : '';
        if (
          code === 'auth/popup-closed-by-user' ||
          code === 'auth/cancelled-popup-request'
        ) {
          return;
        }
        if (code === 'auth/popup-blocked') {
          let inIframe = false;
          try {
            inIframe = window.self !== window.top;
          } catch {
            inIframe = true;
          }
          setShowPopupFallback(true);
          setAuthError(
            inIframe
              ? 'Browsers block Google sign-in popups inside this preview frame. Open RetroTube in a full browser tab and sign in there (stay in the new tab — this preview keeps a separate session).'
              : 'Your browser blocked the Google sign-in popup. Allow popups for this site or try redirect sign-in below.'
          );
        } else if (code === 'auth/unauthorized-domain') {
          const host = window.location.hostname;
          setAuthError(
            `The domain "${host}" is not authorized for Google Sign-In yet. Add it in Firebase Console → Authentication → Settings → Authorized domains.`
          );
        } else {
          setAuthError('Could not complete Google Sign-In. Please try again.');
        }
      })
      .finally(() => {
        setAuthBusy(false);
      });
  }, []);

  const handleSignInGoogleRedirect = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    setShowPopupFallback(false);
    try {
      const { fb } = await loadFirebaseDeps();
      await fb.signInWithGoogleRedirect();
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';
      if (code === 'auth/unauthorized-domain') {
        const host = window.location.hostname;
        setAuthError(
          `The domain "${host}" is not authorized for Google Sign-In yet. Add it in Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else {
        setAuthError(
          'Could not start redirect sign-in. Please open RetroTube in a full browser tab and try again.'
        );
      }
      setAuthBusy(false);
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    cancelPendingLastChannelSave();
    cancelPendingFavoritesSave();
    const wasInLiveMode = stateRef.current.isLiveMode;
    try {
      const { fb } = await loadFirebaseDeps();
      await fb.signOutAccount();
      if (wasInLiveMode) {
        setIsLiveModalOpen(false);
        tuneToQueuePosition(
          activeDecade,
          queuesByDecade[activeDecade],
          queuePosition,
          `CH ${activeDecade}`,
          'green',
          STATIC_DURATION_MS,
          true
        );
      }
    } catch {
      setAuthError('Could not sign out cleanly. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  }, [
    activeDecade,
    cancelPendingFavoritesSave,
    cancelPendingLastChannelSave,
    queuePosition,
    queuesByDecade,
    tuneToQueuePosition,
  ]);

  const tuneLiveChannel = useCallback(
    (target: XtreamChannel) => {
      try {
        playerRef.current?.pauseVideo();
      } catch {
        // Ignore
      }

      if (!isPoweredOn) {
        setIsPoweredOn(true);
        setPowerTransition('turning-on');
        if (powerTimerRef.current) window.clearTimeout(powerTimerRef.current);
        powerTimerRef.current = window.setTimeout(() => {
          setPowerTransition('idle');
        }, 480);
      }

      setNoSignal(false);
      setIsLiveMode(true);
      setActiveLiveChannelId(target.id);
      triggerStaticFlash(
        `LIVE ${String(target.num).padStart(3, '0')}`,
        target.categoryName.toUpperCase(),
        'green'
      );

      if (authUserRef.current) {
        scheduleLastChannelSave(authUserRef.current.uid, target);
      }
    },
    [isPoweredOn, scheduleLastChannelSave, triggerStaticFlash]
  );

  const handleToggleFavoriteChannel = useCallback(
    (channelId: string) => {
      setFavoriteChannelIds((prev) => {
        const exists = prev.includes(channelId);
        let next: string[];
        if (exists) {
          next = prev.filter((id) => id !== channelId);
        } else {
          if (prev.length >= 100) return prev;
          next = [...prev, channelId];
        }
        if (authUserRef.current) {
          scheduleFavoritesSave(authUserRef.current.uid, next);
        }
        return next;
      });
    },
    [scheduleFavoritesSave]
  );

  const connectSavedPlaylistOnDemand = useCallback(async () => {
    const saved = savedConfigRef.current;
    if (!saved) {
      setIsLiveModalOpen(true);
      return;
    }

    setIsRestoringSaved(true);
    setLiveError(null);
    if (isPoweredOn) {
      setIsStaticActive(true);
      showOsd('LIVE TV', 'TUNING IN...', 'green', 15000);
    }

    try {
      const result = await connectXtreamLiveTv({
        serverUrl: saved.serverUrl,
        username: saved.username,
        password: saved.password,
      });

      const currentFavorites =
        favoriteChannelIdsRef.current.length > 0
          ? favoriteChannelIdsRef.current
          : saved.favoriteChannelIds;
      const lineup = resolveLivePlaybackLineup(
        result.channels,
        currentFavorites
      ).channels;
      const targetChannel =
        (saved.lastChannelId
          ? lineup.find((c) => c.id === saved.lastChannelId)
          : undefined) ??
        lineup[0] ??
        result.channels[0];

      setLiveCreds({
        serverUrl: result.normalizedServerUrl,
        username: saved.username.trim(),
        password: saved.password,
      });
      setLiveCategories(result.categories);
      setLiveChannels(result.channels);
      setLiveError(null);

      if (targetChannel) {
        tuneLiveChannel(targetChannel);
      } else {
        setIsStaticActive(false);
      }
    } catch (err) {
      setIsStaticActive(false);
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not reconnect to your saved Live TV playlist.';
      setLiveError(`Saved playlist could not reconnect: ${msg}`);
      setIsLiveModalOpen(true);
    } finally {
      setIsRestoringSaved(false);
    }
  }, [isPoweredOn, showOsd, tuneLiveChannel]);

  const handleOpenLiveTv = useCallback(() => {
    unlockRetroAudio();
    playRemoteClick();
    setLiveError(null);
    void loadFirebaseDeps();

    if (!liveCreds || liveChannels.length === 0) {
      if (savedConfigRef.current) {
        void connectSavedPlaylistOnDemand();
        return;
      }
      setIsLiveModalOpen(true);
      return;
    }

    if (!isLiveMode) {
      const target =
        (activeLiveChannelId
          ? livePlaybackChannels.find((c) => c.id === activeLiveChannelId)
          : undefined) ??
        livePlaybackChannels[0] ??
        liveChannels[0];
      if (target) {
        tuneLiveChannel(target);
      }
      return;
    }

    setIsLiveModalOpen(true);
  }, [
    activeLiveChannelId,
    connectSavedPlaylistOnDemand,
    isLiveMode,
    liveChannels,
    liveCreds,
    livePlaybackChannels,
    tuneLiveChannel,
  ]);

  const handleConnectXtream = useCallback(
    async (creds: XtreamCredentials) => {
      unlockRetroAudio();
      setIsLiveConnecting(true);
      setLiveError(null);
      setAuthError(null);

      try {
        const result = await connectXtreamLiveTv(creds);
        const normalizedCreds: XtreamCredentials = {
          serverUrl: result.normalizedServerUrl,
          username: creds.username.trim(),
          password: creds.password,
        };
        const currentFavorites = favoriteChannelIdsRef.current;
        const lineup = resolveLivePlaybackLineup(
          result.channels,
          currentFavorites
        ).channels;
        const firstChannel = lineup[0] ?? result.channels[0];

        setLiveCreds(normalizedCreds);
        setLiveCategories(result.categories);
        setLiveChannels(result.channels);
        setSavedConfigHint({
          serverUrl: normalizedCreds.serverUrl,
          username: normalizedCreds.username,
        });
        setIsLiveModalOpen(false);
        if (firstChannel) {
          tuneLiveChannel(firstChannel);
        }

        const signedInUser = authUserRef.current;
        if (signedInUser && firstChannel) {
          cancelPendingLastChannelSave();
          cancelPendingFavoritesSave();
          setIsLiveSyncing(true);
          try {
            const { sync } = await loadFirebaseDeps();
            await sync.saveLiveTvConfig(
              signedInUser.uid,
              normalizedCreds,
              {
                id: firstChannel.id,
                name: firstChannel.name,
              },
              currentFavorites
            );
            loadedFromAccountRef.current = true;
            savedConfigRef.current = {
              ...normalizedCreds,
              lastChannelId: firstChannel.id,
              lastChannelName: firstChannel.name,
              favoriteChannelIds: currentFavorites,
            };
            setHasSavedConfig(true);
            lastPersistedChannelIdRef.current = firstChannel.id;
            lastPersistedFavoritesKeyRef.current = currentFavorites.join(',');
          } catch {
            setAuthError(
              'Connected to Live TV, but could not save settings to your account right now.'
            );
          } finally {
            setIsLiveSyncing(false);
          }
        }
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Could not connect to the Xtream IPTV server.';
        setLiveError(msg);
      } finally {
        setIsLiveConnecting(false);
      }
    },
    [cancelPendingFavoritesSave, cancelPendingLastChannelSave, tuneLiveChannel]
  );

  const handleSelectLiveChannel = useCallback(
    (channel: XtreamChannel) => {
      unlockRetroAudio();
      setIsLiveModalOpen(false);
      tuneLiveChannel(channel);
    },
    [tuneLiveChannel]
  );

  const handleExitLiveTvToRetroTube = useCallback(() => {
    unlockRetroAudio();
    setIsLiveModalOpen(false);
    setIsLiveMode(false);
    setNoSignal(false);
    liveVideoRef.current?.pause();
    tuneToQueuePosition(
      activeDecade,
      queuesByDecade[activeDecade],
      queuePosition,
      `CH ${activeDecade}`,
      'green',
      STATIC_DURATION_MS,
      true
    );
  }, [activeDecade, queuePosition, queuesByDecade, tuneToQueuePosition]);

  const handleDisconnectLiveTv = useCallback(async () => {
    unlockRetroAudio();
    cancelPendingLastChannelSave();
    cancelPendingFavoritesSave();
    const signedInUser = authUserRef.current;
    const shouldForgetSaved = Boolean(
      signedInUser && loadedFromAccountRef.current
    );

    if (shouldForgetSaved && signedInUser) {
      setIsLiveSyncing(true);
      try {
        const { sync } = await loadFirebaseDeps();
        await sync.deleteSavedLiveTvConfig(signedInUser.uid);
      } catch {
        setAuthError(
          'Disconnected locally, but could not remove saved settings from your account.'
        );
      } finally {
        setIsLiveSyncing(false);
      }
    }

    loadedFromAccountRef.current = false;
    savedConfigRef.current = null;
    setHasSavedConfig(false);
    lastPersistedChannelIdRef.current = null;
    lastPersistedFavoritesKeyRef.current = '';
    setSavedConfigHint(null);
    setIsLiveModalOpen(false);
    setIsLiveMode(false);
    setIsLivePlaying(false);
    setLiveCreds(null);
    setLiveCategories([]);
    setLiveChannels([]);
    setFavoriteChannelIds([]);
    setActiveLiveChannelId(null);
    setLiveError(null);
    setNoSignal(false);
    liveVideoRef.current?.pause();
    tuneToQueuePosition(
      activeDecade,
      queuesByDecade[activeDecade],
      queuePosition,
      `CH ${activeDecade}`,
      'green',
      STATIC_DURATION_MS,
      true
    );
  }, [
    activeDecade,
    cancelPendingFavoritesSave,
    cancelPendingLastChannelSave,
    queuePosition,
    queuesByDecade,
    tuneToQueuePosition,
  ]);

  const handleLiveStreamError = useCallback(() => {
    if (!stateRef.current.isLiveMode) return;
    setNoSignal(true);
    setIsStaticActive(false);
    setIsLivePlaying(false);
    showOsdRef.current('NO SIGNAL', 'TRY ANOTHER LIVE CH', 'amber', 4000);
  }, []);

  const cycleLiveFavorite = useCallback(
    (direction: 1 | -1) => {
      if (livePlaybackChannels.length === 0) return;
      const currentIdx = activeLiveChannelId
        ? livePlaybackChannels.findIndex((c) => c.id === activeLiveChannelId)
        : -1;
      const nextIdx =
        currentIdx >= 0
          ? (currentIdx + direction + livePlaybackChannels.length) %
            livePlaybackChannels.length
          : direction === 1
            ? 0
            : livePlaybackChannels.length - 1;
      tuneLiveChannel(livePlaybackChannels[nextIdx]);
    },
    [activeLiveChannelId, livePlaybackChannels, tuneLiveChannel]
  );

  const handleNextChannel = useCallback(() => {
    unlockRetroAudio();
    if (!isPoweredOn) return;
    if (isLiveMode && livePlaybackChannels.length > 0) {
      cycleLiveFavorite(1);
      return;
    }
    handleAdvanceVideo(1, 'manual');
  }, [cycleLiveFavorite, handleAdvanceVideo, isLiveMode, isPoweredOn, livePlaybackChannels.length]);

  const handlePrevChannel = useCallback(() => {
    unlockRetroAudio();
    if (!isPoweredOn) return;
    if (isLiveMode && livePlaybackChannels.length > 0) {
      cycleLiveFavorite(-1);
      return;
    }
    handleAdvanceVideo(-1, 'manual');
  }, [cycleLiveFavorite, handleAdvanceVideo, isLiveMode, isPoweredOn, livePlaybackChannels.length]);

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

    if (isLiveMode) {
      const video = liveVideoRef.current;
      if (!video) return;
      if (isLivePlaying) {
        video.pause();
        showOsd('PAUSE', undefined, 'green', 1800);
      } else {
        if (isMuted) {
          setIsMuted(false);
          video.muted = false;
        }
        video.play().catch(() => undefined);
        showOsd('LIVE', undefined, 'green', 1800);
      }
      return;
    }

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
  }, [isLiveMode, isLivePlaying, isMuted, isPlaying, isPoweredOn, showOsd]);

  const handleScreenClick = useCallback(() => {
    unlockRetroAudio();
    if (!isPoweredOn) return;

    if (isLiveMode) {
      if (isMuted && isLivePlaying) {
        playRemoteClick();
        setIsMuted(false);
        if (liveVideoRef.current) {
          liveVideoRef.current.muted = false;
        }
        showOsd(`VOL ${formatVolumeBar(volume)}`, `${volume}`, 'green', 2200);
        return;
      }
      handleTogglePlayPause();
      return;
    }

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
  }, [handleTogglePlayPause, isLiveMode, isLivePlaying, isMuted, isPlaying, isPoweredOn, showOsd, volume]);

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

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#0b0a09] text-zinc-100">
      {/* Ambient Late-1990s Living Room Wall & Walnut Console Background */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        <img
          src={livingRoomBg}
          alt=""
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-bottom opacity-95"
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_80%_at_50%_40%,rgba(12,10,8,0.16)_0%,rgba(8,6,5,0.68)_72%,rgba(4,3,2,0.92)_100%)]" />
      </div>

      {/* Main Living-Room Stage — Pure Physical Woodgrain TV Console */}
      <main className="tv-stage-main relative z-10 mx-auto flex min-h-screen w-full flex-col items-center justify-center px-3 py-4 sm:px-6 sm:py-6">
        <section
          aria-label="Television console"
          className="flex w-full flex-col items-center"
        >
          <CrtTelevision
            playerContainerRef={playerContainerRef}
            livePlayerSlot={
              <LiveStreamPlayer
                videoRef={liveVideoRef}
                streamUrl={liveStreamUrl}
                isActive={isLiveMode && isPoweredOn}
                volume={volume}
                isMuted={isMuted}
                onPlayingChange={setIsLivePlaying}
                onStreamError={handleLiveStreamError}
              />
            }
            controlPanel={
              <RemoteControl
                decades={DECADE_KEYS}
                activeDecade={activeDecade}
                isPoweredOn={isPoweredOn}
                isMuted={isMuted}
                crtFilterEnabled={crtFilterEnabled}
                isLiveMode={isLiveMode}
                isLiveConnected={Boolean(liveCreds || hasSavedConfig)}
                onTogglePower={handleTogglePower}
                onToggleMute={handleToggleMute}
                onSelectDecade={handleSelectDecade}
                onNextChannel={handleNextChannel}
                onPrevChannel={handlePrevChannel}
                onVolumeUp={handleVolumeUp}
                onVolumeDown={handleVolumeDown}
                onToggleCrtFx={handleToggleCrtFx}
                onOpenLiveTv={handleOpenLiveTv}
              />
            }
            isPoweredOn={isPoweredOn}
            powerTransition={powerTransition}
            isStaticActive={isStaticActive}
            crtFilterEnabled={crtFilterEnabled}
            osdMessage={osdMessage}
            isMuted={isMuted}
            isPlaying={isLiveMode ? isLivePlaying : isPlaying}
            noSignal={noSignal}
            isLiveMode={isLiveMode}
            videoTitle={
              isLiveMode && activeLiveChannel
                ? activeLiveChannel.name
                : currentVideo.title
            }
            videoCategory={
              isLiveMode && activeLiveChannel
                ? activeLiveChannel.categoryName
                : currentVideo.category
            }
            decadeLabel={activeDecade}
            elapsedSeconds={elapsedSeconds}
            maxSeconds={MAX_PLAYBACK_SECONDS}
            onQuickPowerOn={handleTogglePower}
            onScreenClick={handleScreenClick}
          />
        </section>

        <div className="tv-page-header mt-2 flex justify-center">
          <PWAInstallButton />
        </div>
      </main>

      {isLiveModalOpen && (
        <Suspense fallback={null}>
          <LiveTvModal
            isOpen={isLiveModalOpen}
            isConnected={Boolean(liveCreds)}
            isLiveMode={isLiveMode}
            isConnecting={isLiveConnecting}
            isRestoringSaved={isRestoringSaved}
            errorMessage={liveError}
            connectedServerHost={connectedServerHost}
            categories={liveCategories}
            channels={liveChannels}
            activeChannelId={activeLiveChannel?.id ?? null}
            favoriteIds={favoriteChannelIds}
            activeLineupSource={livePlaybackInfo.source}
            activeLineupCount={livePlaybackChannels.length}
            authUser={authUser}
            authReady={authReady}
            authBusy={authBusy}
            authError={authError}
            showPopupFallback={showPopupFallback}
            isSyncing={isLiveSyncing}
            savedConfigHint={savedConfigHint}
            onClose={() => setIsLiveModalOpen(false)}
            onConnect={handleConnectXtream}
            onSelectChannel={handleSelectLiveChannel}
            onToggleFavorite={handleToggleFavoriteChannel}
            onExitToRetroTube={handleExitLiveTvToRetroTube}
            onDisconnect={handleDisconnectLiveTv}
            onSignInGoogle={handleSignInGoogle}
            onSignInGoogleRedirect={handleSignInGoogleRedirect}
            onSignOut={handleSignOut}
          />
        </Suspense>
      )}
    </div>
  );
}
