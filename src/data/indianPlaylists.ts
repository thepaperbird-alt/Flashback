import type { DecadeKey } from '../components/RemoteControl';

export type RegionKey = 'US' | 'IN';

export type VideoCategory =
  | 'TV Show'
  | 'Movie Scene'
  | 'Trailer'
  | 'Commercial'
  | 'Stand-Up'
  | 'Comedy Skit'
  | 'News'
  | 'Music Video'
  | 'Gag Reel'
  | 'Doordarshan'
  | 'Interview'
  | 'Talk Show'
  | 'Cooking'
  | 'Documentary'
  | 'Making & DIY'
  | 'Kids & Classic'
  | 'Shark Tank';

export interface PlaylistItem {
  id: string;
  title: string;
  category: VideoCategory;
  start: number;
}

/* ==========================================================================
   CURATED INDIAN DECADE PLAYLISTS (Hindi, Malayalam & a touch of Tamil)
   Every ID verified live via YouTube oEmbed.
   Categories include Movies, Comedy Skits, Interviews, Classic Ads,
   Doordarshan programs, News Bites, Stand-Up, and Music Videos.
   ========================================================================== */

export const INDIAN_DECADE_PLAYLISTS: Record<DecadeKey, PlaylistItem[]> = {
  '1970': [
    {
      id: 'whvATmS38Dc',
      title: 'Deewaar (1975) — "Mere Paas Maa Hai"',
      category: 'Movie Scene',
      start: 0,
    },
    {
      id: 'Ievcp-lvyEQ',
      title: 'Sholay (1975) — Official Trailer',
      category: 'Trailer',
      start: 0,
    },
    {
      id: 'wzQAUY7DjEw',
      title: 'Sholay (1975) — "Yeh Dosti Hum Nahin Todenge"',
      category: 'Music Video',
      start: 0,
    },
    {
      id: 'MpQ-2MU9xJw',
      title: 'Anand (1971) — "Zindagi Kaisi Hai Paheli"',
      category: 'Music Video',
      start: 0,
    },
    {
      id: 'MqlFaz4P9BE',
      title: 'Amar Akbar Anthony (1977) — "My Name Is Anthony Gonsalves"',
      category: 'Music Video',
      start: 0,
    },
  ],
  '1980': [
    {
      id: 'TLHE5KnVpPk',
      title: 'Malgudi Days — Doordarshan Title Theme',
      category: 'Doordarshan',
      start: 0,
    },
    {
      id: 'FnKMmmSvhjU',
      title: 'Mile Sur Mera Tumhara (1988) — Doordarshan Original',
      category: 'Doordarshan',
      start: 0,
    },
    {
      id: 'cCyNNJMymqE',
      title: 'Ramayan (1987) — Title Track "Mangal Bhavan"',
      category: 'Doordarshan',
      start: 0,
    },
    {
      id: 'cZ-XN64HaWM',
      title: 'Hamara Bajaj — Classic Scooter Ad (1989)',
      category: 'Commercial',
      start: 0,
    },
    {
      id: 'qBnr9_BLpIM',
      title: 'Bajaj Chetak — Vintage "Hamara Bajaj" Spot',
      category: 'Commercial',
      start: 0,
    },
    {
      id: 'PI9Sjdf5rM4',
      title: 'Washing Powder Nirma — Classic Doordarshan Ad',
      category: 'Commercial',
      start: 0,
    },
    {
      id: '2y5E-fouFzM',
      title: 'Nadodikkattu (1987) — Dasan & Vijayan Comedy (Malayalam)',
      category: 'Comedy Skit',
      start: 0,
    },
    {
      id: 'tvTIgYIxsdU',
      title: 'Kireedam (1989) — Jagathy & Cochin Haneefa (Malayalam)',
      category: 'Comedy Skit',
      start: 0,
    },
    {
      id: 'OGG2F9SBqkQ',
      title: 'Satyajit Ray — Introspections Filmmaker Interview',
      category: 'Interview',
      start: 0,
    },
    {
      id: 'RVRxPnMwZLM',
      title: 'Satyajit Ray (1983) — "Product of East and West"',
      category: 'Interview',
      start: 0,
    },
  ],
  '1990': [
    {
      id: 'Ya1lIMPmmzA',
      title: 'Dilwale Dulhania Le Jayenge (1995) — Official Trailer',
      category: 'Trailer',
      start: 0,
    },
    {
      id: 'FCSZ9YK6FzE',
      title: 'Rendezvous with Simi Garewal — Shah Rukh Khan & Gauri (1997)',
      category: 'Interview',
      start: 0,
    },
    {
      id: 'e7JATezA1nY',
      title: 'Cadbury Dairy Milk — Classic 1994 Cricket Ad',
      category: 'Commercial',
      start: 0,
    },
    {
      id: 'Q1l_jvuGZzE',
      title: 'Sandesham (1991) — Classic "Poland" Scene (Malayalam)',
      category: 'Comedy Skit',
      start: 0,
    },
    {
      id: 'XD_aCbmISPY',
      title: 'Kilukkam (1991) — Mohanlal & Jagathy Comedy (Malayalam)',
      category: 'Comedy Skit',
      start: 0,
    },
    {
      id: 'ZDrvYN2AeUY',
      title: 'Godfather (1991) — Innocent & Mukesh Comedy (Malayalam)',
      category: 'Comedy Skit',
      start: 0,
    },
    {
      id: 'AMYjhDmldUQ',
      title: 'Punjabi House (1998) — Dileep & Harisree Ashokan (Malayalam)',
      category: 'Comedy Skit',
      start: 0,
    },
    {
      id: 'qqqyLLg2dxc',
      title: 'Punjabi House (1998) — Ramanan Comedy Scene (Malayalam)',
      category: 'Comedy Skit',
      start: 0,
    },
    {
      id: 'qVvWikK7Zps',
      title: 'Punjabi House (1998) — "Nahee" Scene (Malayalam)',
      category: 'Comedy Skit',
      start: 0,
    },
    {
      id: 'cRNAbM0hGXE',
      title: 'Punjabi House (1998) — Vettur Comedy Scene (Malayalam)',
      category: 'Comedy Skit',
      start: 0,
    },
    {
      id: 'NMoRuZTmXMc',
      title: 'Baashha (1995) — Rajinikanth Reveal Scene (Tamil)',
      category: 'Movie Scene',
      start: 0,
    },
    {
      id: 'YTlXr4g9fgc',
      title: 'Roja (1992) — "Pudhu Vellai Mazhai" · A.R. Rahman (Tamil)',
      category: 'Music Video',
      start: 0,
    },
    {
      id: 'PssxBB4tNfw',
      title: 'The Jungle Book (Hindi) — "Jungle Jungle Baat Chali Hai"',
      category: 'Kids & Classic',
      start: 0,
    },
  ],
  '2000': [
    {
      id: 'Nhi4Azs2nEw',
      title: 'Lagaan (2001) — Official Trailer',
      category: 'Trailer',
      start: 0,
    },
    {
      id: 'iFkoP8y9648',
      title: "3 Idiots (2009) — Chatur's Speech Scene",
      category: 'Movie Scene',
      start: 0,
    },
    {
      id: 'SJkPjd8DBpE',
      title: 'Munna Bhai M.B.B.S. (2003) — Top Funny Scenes',
      category: 'Comedy Skit',
      start: 0,
    },
    {
      id: '8t592Z_BD2w',
      title: 'Munna Bhai M.B.B.S. — "Apun Ko Body Chahiye"',
      category: 'Movie Scene',
      start: 0,
    },
    {
      id: 'ZMrc17yO-Ac',
      title: 'Munna Bhai & Circuit — Best Moments',
      category: 'Comedy Skit',
      start: 0,
    },
    {
      id: 'QPb21-yxkDU',
      title: 'C.I.D. Moosa (2003) — Back-to-Back Comedy (Malayalam)',
      category: 'Comedy Skit',
      start: 0,
    },
    {
      id: 'vxt4mcOxvFU',
      title: 'C.I.D. Moosa (2003) — Gun Comedy Scene (Malayalam)',
      category: 'Comedy Skit',
      start: 0,
    },
    {
      id: 'aaQkWhG1OsU',
      title: 'C.I.D. Moosa (2003) — Dileep Comedy Scene (Malayalam)',
      category: 'Comedy Skit',
      start: 0,
    },
    {
      id: 'm1_X-ABofak',
      title: 'Vadivelu — Classic Tamil Comedy Highlights (Tamil)',
      category: 'Comedy Skit',
      start: 0,
    },
    {
      id: 'v6jJV-jMftM',
      title: 'Satyajit Ray — Cinema & Filmography Retrospective',
      category: 'Documentary',
      start: 0,
    },
  ],
  '2010': [
    {
      id: 'x_7YlGv9u1g',
      title: 'Dangal (2016) — Official Trailer',
      category: 'Trailer',
      start: 0,
    },
    {
      id: 'q2aENKR59w4',
      title: 'Baahubali: The Beginning — Official Trailer',
      category: 'Trailer',
      start: 0,
    },
    {
      id: 'sIl8vsWrD8o',
      title: 'Zakir Khan — "When I Met a Delhi Girl"',
      category: 'Stand-Up',
      start: 0,
    },
    {
      id: 'CVEGxYw31KM',
      title: 'Shah Rukh Khan & David Letterman — Secret to Success',
      category: 'Interview',
      start: 0,
    },
    {
      id: 'eMASubc1y_k',
      title: 'Drishyam (2013) — Official Trailer (Malayalam)',
      category: 'Trailer',
      start: 0,
    },
    {
      id: 'dANI2KWRC3c',
      title: 'Bangalore Days (2014) — Official Promo (Malayalam)',
      category: 'Trailer',
      start: 0,
    },
    {
      id: 'PrI9-ue-K5A',
      title: 'Premam (2015) — "Malare" Video Song (Malayalam)',
      category: 'Music Video',
      start: 0,
    },
    {
      id: 'zpRKm_Mq-n8',
      title: 'Kumbalangi Nights (2019) — Official Teaser (Malayalam)',
      category: 'Trailer',
      start: 0,
    },
    {
      id: 'lqzm_jNeJ-c',
      title: 'Sanjeev Kapoor — Khana Khazana & Culinary Journey',
      category: 'Cooking',
      start: 0,
    },
  ],
  '2020': [
    {
      id: 'vqu4z34wENw',
      title: 'Pathaan (2023) — Official Trailer',
      category: 'Trailer',
      start: 0,
    },
    {
      id: 'C_bCka4OBFI',
      title: 'Jawan (2023) — Hindi Official Trailer',
      category: 'Trailer',
      start: 0,
    },
    {
      id: 'f_vbAtFSEc0',
      title: 'RRR (2022) — Hindi Official Trailer',
      category: 'Trailer',
      start: 0,
    },
    {
      id: 'j8KpV-4_mRg',
      title: 'CRED — Rahul Dravid "Indiranagar ka Gunda" Ad',
      category: 'Commercial',
      start: 0,
    },
    {
      id: 'DLA_64yz8Ss',
      title: 'ISRO Chandrayaan-3 — Historic Moon Soft-Landing',
      category: 'News',
      start: 0,
    },
    {
      id: 'id848Ww1YLo',
      title: 'Manjummel Boys (2024) — Official Trailer (Malayalam)',
      category: 'Trailer',
      start: 0,
    },
    {
      id: 'yH7eDWTH5iM',
      title: 'Aavesham (2024) — "Illuminati" Music Video (Malayalam)',
      category: 'Music Video',
      start: 0,
    },
    {
      id: 'e78ThRDGUTs',
      title: 'Aavesham (2024) — Welcome Teaser (Malayalam)',
      category: 'Trailer',
      start: 0,
    },
    {
      id: 'o68VHSkgSDQ',
      title: 'Shark Tank India S2 — Unforgettable Pitch',
      category: 'Shark Tank',
      start: 0,
    },
    {
      id: '68rebB_ujBI',
      title: 'Shark Tank India S4 — Iconic Founders Pitch',
      category: 'Shark Tank',
      start: 0,
    },
    {
      id: 'wuCqLqZkphs',
      title: 'MasterChef India — Chef Ranveer Brar Nalli Nihari',
      category: 'Cooking',
      start: 0,
    },
    {
      id: 'IsSFyImPlxY',
      title: 'MasterChef India — Classic Phirni Swiss Roll',
      category: 'Cooking',
      start: 0,
    },
    {
      id: 'eOb8eb1OfvI',
      title: "MasterChef India S8 — Chef Ranveer's Recipes",
      category: 'Cooking',
      start: 0,
    },
    {
      id: 'poEp_Mi8L4M',
      title: 'MasterChef Judges on Kapil Sharma — Comedy Zayka',
      category: 'Talk Show',
      start: 0,
    },
  ],
};
