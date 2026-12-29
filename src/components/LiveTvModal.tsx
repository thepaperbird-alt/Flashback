import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Cloud,
  ExternalLink,
  Loader2,
  LogOut,
  Radio,
  Search,
  Star,
  Tv,
  X,
} from 'lucide-react';
import type {
  XtreamCategory,
  XtreamChannel,
  XtreamCredentials,
} from '../utils/xtreamClient';

const MAX_VISIBLE_CHANNELS = 120;

export interface LiveTvAuthUser {
  uid: string;
  displayName: string | null;
  email: string | null;
}

interface LiveTvModalProps {
  isOpen: boolean;
  isConnected: boolean;
  isLiveMode: boolean;
  isConnecting: boolean;
  isRestoringSaved: boolean;
  errorMessage: string | null;
  connectedServerHost: string | null;
  categories: XtreamCategory[];
  channels: XtreamChannel[];
  activeChannelId: string | null;
  favoriteIds: string[];
  activeLineupSource: 'starred' | 'playlist' | 'all';
  activeLineupCount: number;
  authUser: LiveTvAuthUser | null;
  authReady: boolean;
  authBusy: boolean;
  authError: string | null;
  showPopupFallback?: boolean;
  isSyncing: boolean;
  savedConfigHint: { serverUrl: string; username: string } | null;
  onClose: () => void;
  onConnect: (creds: XtreamCredentials) => void;
  onSelectChannel: (channel: XtreamChannel) => void;
  onToggleFavorite: (channelId: string) => void;
  onExitToRetroTube: () => void;
  onDisconnect: () => void;
  onSignInGoogle: () => void;
  onSignInGoogleRedirect?: () => void;
  onSignOut: () => void;
}

export function LiveTvModal({
  isOpen,
  isConnected,
  isLiveMode,
  isConnecting,
  isRestoringSaved,
  errorMessage,
  connectedServerHost,
  categories,
  channels,
  activeChannelId,
  favoriteIds,
  activeLineupSource,
  activeLineupCount,
  authUser,
  authReady,
  authBusy,
  authError,
  showPopupFallback = false,
  isSyncing,
  savedConfigHint,
  onClose,
  onConnect,
  onSelectChannel,
  onToggleFavorite,
  onExitToRetroTube,
  onDisconnect,
  onSignInGoogle,
  onSignInGoogleRedirect,
  onSignOut,
}: LiveTvModalProps) {
  const [serverUrl, setServerUrl] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const favoriteIdSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  useEffect(() => {
    if (isConnected) {
      setPassword('');
    }
  }, [isConnected]);

  useEffect(() => {
    if (!isConnected && savedConfigHint) {
      setServerUrl((prev) => prev || savedConfigHint.serverUrl);
      setUsername((prev) => prev || savedConfigHint.username);
    } else if (!isConnected && !savedConfigHint) {
      setServerUrl('');
      setUsername('');
      setPassword('');
    }
  }, [isConnected, savedConfigHint]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (selectedCategory === 'FAVORITES' && favoriteIds.length === 0) {
      setSelectedCategory('ALL');
    }
  }, [favoriteIds.length, selectedCategory]);

  const filteredChannels = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return channels.filter((ch) => {
      if (selectedCategory === 'FAVORITES') {
        if (!favoriteIdSet.has(ch.id)) return false;
      } else if (
        selectedCategory !== 'ALL' &&
        ch.categoryId !== selectedCategory
      ) {
        return false;
      }
      if (!query) return true;
      return (
        ch.name.toLowerCase().includes(query) ||
        ch.categoryName.toLowerCase().includes(query) ||
        String(ch.num).includes(query)
      );
    });
  }, [channels, favoriteIdSet, searchQuery, selectedCategory]);

  const visibleChannels = filteredChannels.slice(0, MAX_VISIBLE_CHANNELS);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onConnect({
      serverUrl,
      username,
      password,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="live-tv-dialog-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/78 p-3 backdrop-blur-[2px] sm:p-6"
      onClick={onClose}
    >
      <div
        className="wood-cabinet relative flex max-h-[88vh] w-full max-w-lg flex-col rounded-[18px] border border-[#241309] p-2 sm:p-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tuner-bay relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[12px] border border-black/85 p-4 text-[#efe5cf] sm:p-5">
          {/* Header */}
          <div className="mb-3 flex items-center justify-between border-b border-black/75 pb-2.5 shadow-[0_1px_0_rgba(255,240,215,0.08)]">
            <div className="flex items-center gap-2">
              <Radio
                className={`h-4 w-4 ${
                  isConnected ? 'text-[#ff7866]' : 'text-[#f2c464]'
                }`}
              />
              <div>
                <h2
                  id="live-tv-dialog-title"
                  className="font-display text-sm font-bold tracking-[0.16em] text-[#efe5cf] uppercase sm:text-base"
                >
                  {isConnected ? 'Live TV Guide' : 'Live TV · Xtream Setup'}
                </h2>
                {isConnected && connectedServerHost && (
                  <p className="font-mono text-[10px] tracking-[0.06em] text-[#a79c89]">
                    {channels.length} channels · {connectedServerHost}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Live TV panel"
              className="mech-btn flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-white/[0.1] text-[#dfd6c5] hover:text-white focus-visible:outline-2 focus-visible:outline-amber-300"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Account Sync Bar */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-white/[0.08] bg-[#141210]/90 px-3 py-2">
            {!authReady ? (
              <span className="flex items-center gap-1.5 font-mono text-[10px] text-[#8f8574]">
                <Loader2 className="h-3 w-3 animate-spin" />
                Checking account…
              </span>
            ) : authUser ? (
              <>
                <div className="flex min-w-0 items-center gap-2">
                  <Cloud className="h-3.5 w-3.5 shrink-0 text-[#f2c464]" />
                  <div className="min-w-0">
                    <p className="truncate font-mono text-[10.5px] font-medium text-[#efe5cf]">
                      {authUser.displayName || authUser.email || 'Signed in'}
                    </p>
                    <p className="font-mono text-[9.5px] text-[#a79c89]">
                      {isSyncing
                        ? 'Syncing Live TV settings…'
                        : isConnected
                          ? 'Saved to your account'
                          : 'Ready to remember Live TV'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={onSignOut}
                  className="mech-btn cursor-pointer rounded-md border border-white/[0.1] px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] text-[#dfd6c5] uppercase hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {authBusy ? 'Signing out…' : 'Sign Out'}
                </button>
              </>
            ) : (
              <>
                <p className="min-w-0 flex-1 font-mono text-[10px] leading-snug text-[#bfb5a3]">
                  Sign in to remember your Live TV settings across devices.
                </p>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={onSignInGoogle}
                  className="mech-btn flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[#f2c464]/35 px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.05em] text-[#ffe8b5] hover:border-[#f2c464]/65 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {authBusy ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className="h-3.5 w-3.5 shrink-0"
                    >
                      <path
                        fill="#EA4335"
                        d="M12 10.2v3.9h5.5c-.24 1.25-.96 2.31-2.04 3.02l3.3 2.56c1.92-1.77 3.04-4.38 3.04-7.48 0-.72-.06-1.41-.18-2.08H12z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 22c2.76 0 5.08-.91 6.77-2.47l-3.3-2.56c-.91.61-2.08.98-3.47.98-2.67 0-4.94-1.8-5.75-4.23H2.84v2.65C4.52 19.7 7.98 22 12 22z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M6.25 13.72a5.98 5.98 0 0 1 0-3.84V7.23H2.84a9.98 9.98 0 0 0 0 9.14l3.41-2.65z"
                      />
                      <path
                        fill="#4285F4"
                        d="M12 6.05c1.5 0 2.85.52 3.91 1.53l2.93-2.93C17.07 2.99 14.76 2 12 2 7.98 2 4.52 4.3 2.84 7.23l3.41 2.65C7.06 7.85 9.33 6.05 12 6.05z"
                      />
                    </svg>
                  )}
                  Sign in with Google
                </button>
              </>
            )}
          </div>

          {authError && (
            <div
              role="alert"
              className="mb-3 rounded-md border border-red-400/40 bg-red-950/60 px-3 py-2 font-mono text-[10.5px] leading-snug text-red-200"
            >
              <p>{authError}</p>
              {showPopupFallback && (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {(() => {
                    let inIframe = false;
                    try {
                      inIframe = window.self !== window.top;
                    } catch {
                      inIframe = true;
                    }
                    return inIframe ? (
                      <a
                        href={window.location.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mech-btn inline-flex items-center gap-1.5 rounded-md border border-[#f2c464]/45 px-2.5 py-1 font-mono text-[10px] font-medium text-[#ffe8b5] hover:border-[#f2c464]/80 hover:text-white"
                      >
                        <ExternalLink className="h-3 w-3 shrink-0" />
                        Open in Full Tab
                      </a>
                    ) : null;
                  })()}
                  {onSignInGoogleRedirect && (
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={onSignInGoogleRedirect}
                      className="mech-btn cursor-pointer rounded-md border border-white/[0.18] px-2.5 py-1 font-mono text-[10px] font-medium text-[#efe5cf] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Try Redirect Sign-In
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {!isConnected && isRestoringSaved ? (
            <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#f2c464]" />
              <div>
                <p className="font-mono text-xs text-[#efe5cf]">
                  Reconnecting to your saved Live TV playlist…
                </p>
                <p className="mt-1 font-mono text-[10px] text-[#8f8574]">
                  Loading your channels and last watched station
                </p>
              </div>
            </div>
          ) : !isConnected ? (
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <p className="font-mono text-[11px] leading-relaxed text-[#bfb5a3]">
                {authUser
                  ? 'Enter your Xtream Codes IPTV credentials. They are saved privately to your Google account along with your last watched channel so they reconnect automatically.'
                  : 'Enter your Xtream Codes IPTV credentials to stream live channels right inside RetroTube. Sign in with Google above to remember them across devices, or continue for this browser session only.'}
              </p>

              <label className="flex flex-col gap-1">
                <span className="font-mono text-[10px] tracking-[0.12em] text-[#c7b38d] uppercase">
                  Server URL
                </span>
                <input
                  type="text"
                  inputMode="url"
                  required
                  value={serverUrl}
                  onChange={(e) => setServerUrl(e.target.value)}
                  placeholder="https://provider.example:8080"
                  autoComplete="off"
                  spellCheck={false}
                  className="rounded-md border border-white/[0.12] bg-[#110f0d] px-3 py-2 font-mono text-xs text-[#f6f1e4] placeholder:text-[#6d6558] focus:border-amber-400/70 focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1">
                  <span className="font-mono text-[10px] tracking-[0.12em] text-[#c7b38d] uppercase">
                    Username
                  </span>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="username"
                    autoComplete="off"
                    spellCheck={false}
                    className="rounded-md border border-white/[0.12] bg-[#110f0d] px-3 py-2 font-mono text-xs text-[#f6f1e4] placeholder:text-[#6d6558] focus:border-amber-400/70 focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-mono text-[10px] tracking-[0.12em] text-[#c7b38d] uppercase">
                    Password
                  </span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="off"
                    className="rounded-md border border-white/[0.12] bg-[#110f0d] px-3 py-2 font-mono text-xs text-[#f6f1e4] placeholder:text-[#6d6558] focus:border-amber-400/70 focus:outline-none"
                  />
                </label>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-md border border-red-400/40 bg-red-950/60 px-3 py-2 font-mono text-[11px] leading-snug text-red-200"
                >
                  {errorMessage}
                </div>
              )}

              <div className="mt-1 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="mech-btn cursor-pointer rounded-md border border-white/[0.1] px-3.5 py-2 font-mono text-[11px] tracking-[0.08em] text-[#dfd6c5] uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isConnecting}
                  className="mech-btn-lit flex cursor-pointer items-center gap-2 rounded-md border border-[#ffe3a3]/80 px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.08em] text-[#261603] uppercase disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isConnecting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Connecting…
                    </>
                  ) : (
                    'Connect & Tune In'
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col gap-2.5">
              {/* Filter bar */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_170px]">
                <label className="relative flex items-center">
                  <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#8f8574]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search channels…"
                    className="w-full rounded-md border border-white/[0.12] bg-[#110f0d] py-1.5 pr-3 pl-8 font-mono text-xs text-[#f6f1e4] placeholder:text-[#6d6558] focus:border-amber-400/70 focus:outline-none"
                  />
                </label>

                <select
                  aria-label="Filter live channels by category"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="rounded-md border border-white/[0.12] bg-[#110f0d] px-2.5 py-1.5 font-mono text-xs text-[#f6f1e4] focus:border-amber-400/70 focus:outline-none"
                >
                  <option value="ALL">All Categories</option>
                  {favoriteIds.length > 0 && (
                    <option value="FAVORITES">
                      Favorites ({favoriteIds.length})
                    </option>
                  )}
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <p className="font-mono text-[10px] leading-snug text-[#a79c89]">
                {activeLineupSource === 'starred'
                  ? `CH ▲/▼ cycles through your ${activeLineupCount} favorite ${activeLineupCount === 1 ? 'channel' : 'channels'}.`
                  : activeLineupSource === 'playlist'
                    ? `CH ▲/▼ cycles through your playlist Favorites (${activeLineupCount} ${activeLineupCount === 1 ? 'channel' : 'channels'}). Star channels below to customize.`
                    : 'Star channels below to make CH ▲/▼ cycle through your favorites.'}
              </p>

              {/* Channel List */}
              <div className="min-h-0 flex-1 overflow-y-auto rounded-md border border-black/80 bg-[#100e0c] p-1.5">
                {visibleChannels.length === 0 ? (
                  <p className="py-8 text-center font-mono text-xs text-[#8f8574]">
                    {selectedCategory === 'FAVORITES'
                      ? 'No starred favorite channels yet.'
                      : 'No channels match your filter.'}
                  </p>
                ) : (
                  <ul className="flex flex-col gap-1">
                    {visibleChannels.map((ch) => {
                      const isActive = isLiveMode && activeChannelId === ch.id;
                      const isFavorite = favoriteIdSet.has(ch.id);
                      return (
                        <li
                          key={ch.id}
                          className={`flex items-center gap-1 rounded-[5px] border transition-colors ${
                            isActive
                              ? 'border-amber-300/60 bg-amber-500/20 text-[#ffe3a3]'
                              : 'border-transparent bg-white/[0.02] text-[#e6dfd2] hover:border-white/[0.1] hover:bg-white/[0.06]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectChannel(ch)}
                            className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 px-2.5 py-2 text-left"
                          >
                            <span className="w-8 shrink-0 font-mono text-[10px] text-[#8f8574] tabular-nums">
                              {String(ch.num).padStart(3, '0')}
                            </span>
                            {ch.iconUrl ? (
                              <img
                                src={ch.iconUrl}
                                alt=""
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                }}
                                className="h-5 w-5 shrink-0 rounded-xs object-contain"
                              />
                            ) : (
                              <Tv className="h-3.5 w-3.5 shrink-0 text-[#7d7466]" />
                            )}
                            <span className="min-w-0 flex-1 truncate font-mono text-xs">
                              {ch.name}
                            </span>
                            <span className="hidden max-w-[100px] shrink-0 truncate font-mono text-[9.5px] text-[#8f8574] sm:inline">
                              {ch.categoryName}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onToggleFavorite(ch.id)}
                            aria-label={
                              isFavorite
                                ? `Remove ${ch.name} from favorites`
                                : `Add ${ch.name} to favorites`
                            }
                            aria-pressed={isFavorite}
                            className="mr-1 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#8f8574] hover:bg-white/[0.06] hover:text-[#f2c464] focus-visible:outline-2 focus-visible:outline-amber-300"
                          >
                            <Star
                              className={`h-3.5 w-3.5 ${
                                isFavorite
                                  ? 'fill-[#f2c464] text-[#f2c464]'
                                  : ''
                              }`}
                            />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}

                {filteredChannels.length > MAX_VISIBLE_CHANNELS && (
                  <p className="mt-2 px-2 pb-1 text-center font-mono text-[10px] text-[#8f8574]">
                    Showing first {MAX_VISIBLE_CHANNELS} of{' '}
                    {filteredChannels.length} channels — use search or category
                    filter to narrow down.
                  </p>
                )}
              </div>

              {/* Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/75 pt-2.5 shadow-[inset_0_1px_0_rgba(255,240,215,0.08)]">
                <button
                  type="button"
                  onClick={onDisconnect}
                  disabled={isSyncing}
                  className="mech-btn flex cursor-pointer items-center gap-1.5 rounded-md border border-red-300/20 px-3 py-1.5 font-mono text-[10px] tracking-[0.08em] text-red-200 uppercase hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <LogOut className="h-3 w-3" />
                  {authUser ? 'Disconnect & Forget' : 'Disconnect'}
                </button>

                {isLiveMode && (
                  <button
                    type="button"
                    onClick={onExitToRetroTube}
                    className="mech-btn cursor-pointer rounded-md border border-white/[0.1] px-3 py-1.5 font-mono text-[10px] tracking-[0.08em] text-[#dfd6c5] uppercase hover:text-white"
                  >
                    Back to RetroTube
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
