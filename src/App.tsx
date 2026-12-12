import { FormEvent, KeyboardEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Globe,
  Info,
  LogOut,
  Menu,
  Moon,
  Send,
  Snowflake,
  Sun,
} from 'lucide-react';
import { FREE_WORKERS_AI_MODELS, UNIVERSITY_BRANDING } from './config/branding';
import { DICTIONARY, Lang, ThemeMode } from './i18n/dictionary';
import { UsageQuota } from './utils/quota';
import { LoadingSplash } from './components/LoadingSplash';
import { SnowOverlay } from './components/SnowOverlay';
import { AuthUser, UniversityLogin } from './components/UniversityLogin';
import { ActivePanel, ChatSummary, Sidebar } from './components/Sidebar';
import { MathMarkdown } from './components/MathMarkdown';
import { UsagePanel } from './components/UsagePanel';
import { TicketItem, TicketsPanel } from './components/TicketsPanel';
import { DemoGamePanel } from './components/DemoGamePanel';
import { AnnouncementItem, AnnouncementsDrawer } from './components/AnnouncementsDrawer';
import { AboutPanel } from './components/AboutPanel';
import { SystemStatusModal } from './components/SystemStatusModal';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  contentText: string;
  modelId?: string;
  createdAt?: string;
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem('eulerlab_lang');
    return saved === 'en' ? 'en' : 'fa';
  });
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('eulerlab_theme');
    if (saved === 'dark' || saved === 'christmas') return saved;
    return 'light';
  });
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [booting, setBooting] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') !== '1';
  });

  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [isSidebarDesktopOpen, setIsSidebarDesktopOpen] = useState(true);
  const [isSidebarMobileOpen, setIsSidebarMobileOpen] = useState(false);
  const [activePanel, setActivePanel] = useState<ActivePanel>('chat');
  const [announcementsOpen, setAnnouncementsOpen] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);

  const [selectedModelId, setSelectedModelId] = useState(FREE_WORKERS_AI_MODELS[0].id);
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [promptInput, setPromptInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const [quota, setQuota] = useState<UsageQuota | null>(null);
  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const dict = DICTIONARY[lang];

  // Apply RTL/LTR & Language attributes
  useEffect(() => {
    document.documentElement.dir = dict.dir;
    document.documentElement.lang = lang;
    localStorage.setItem('eulerlab_lang', lang);
  }, [dict.dir, lang]);

  // Apply Light / Dark / Christmas themes cleanly without !important overrides
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'christmas');
    if (theme === 'dark') root.classList.add('dark');
    if (theme === 'christmas') root.classList.add('christmas');
    localStorage.setItem('eulerlab_theme', theme);
  }, [theme]);

  // Initial Splash Timer
  useEffect(() => {
    if (!booting) return;
    const timer = window.setTimeout(() => setBooting(false), 600);
    return () => window.clearTimeout(timer);
  }, [booting]);

  const loadWorkspaceData = useCallback(async () => {
    try {
      const [chatsRes, usageRes, ticketsRes, annRes] = await Promise.all([
        fetch('/api/chats', { credentials: 'include' }),
        fetch('/api/usage', { credentials: 'include' }),
        fetch('/api/tickets', { credentials: 'include' }),
        fetch('/api/announcements', { credentials: 'include' }),
      ]);
      if (chatsRes.ok) {
        const cData = await chatsRes.json();
        setChats(cData.chats || []);
      }
      if (usageRes.ok) {
        const uData = await usageRes.json();
        setQuota(uData.quota || null);
      }
      if (ticketsRes.ok) {
        const tData = await ticketsRes.json();
        setTickets(tData.tickets || []);
      }
      if (annRes.ok) {
        const aData = await annRes.json();
        setAnnouncements(aData.announcements || []);
      }
    } catch {
      // ignore transient network errors on initial hydration
    }
  }, []);

  // Hydrate authenticated session
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch('/api/auth/me', { credentials: 'include' });
        if (mounted && res.ok) {
          const data = await res.json();
          if (data.authenticated && data.user) {
            setUser(data.user);
            await loadWorkspaceData();
          }
        }
      } finally {
        if (mounted) setAuthChecked(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [loadWorkspaceData]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  const handleToggleLang = () => {
    const nextLang: Lang = lang === 'en' ? 'fa' : 'en';
    setLang(nextLang);
    if (user) {
      void fetch('/api/preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        credentials: 'include',
        body: JSON.stringify({ preferredLang: nextLang }),
      });
    }
  };

  const handleChangeTheme = (nextTheme: ThemeMode) => {
    setTheme(nextTheme);
    if (user) {
      void fetch('/api/preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        credentials: 'include',
        body: JSON.stringify({ preferredTheme: nextTheme }),
      });
    }
  };

  const handleAuthenticated = async (authedUser: AuthUser) => {
    setUser(authedUser);
    setActivePanel('chat');
    await loadWorkspaceData();
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
        credentials: 'include',
      });
    } finally {
      setUser(null);
      setChats([]);
      setMessages([]);
      setQuota(null);
      setTickets([]);
      setActiveChatId(null);
      setActivePanel('chat');
      setChatError(null);
      setIsSidebarMobileOpen(false);
    }
  };

  const handleSelectChat = async (chatId: string) => {
    setActivePanel('chat');
    setActiveChatId(chatId);
    setChatError(null);
    const res = await fetch(`/api/chats/${chatId}/messages`, { credentials: 'include' });
    if (res.ok) {
      const data = await res.json();
      setMessages(data.messages || []);
      const chatObj = chats.find((c) => c.id === chatId);
      if (chatObj?.modelId) setSelectedModelId(chatObj.modelId);
    }
  };

  const handleDeleteChat = async (chatId: string) => {
    const res = await fetch(`/api/chats/${chatId}`, {
      method: 'DELETE',
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
      credentials: 'include',
    });
    if (res.ok) {
      setChats((prev) => prev.filter((c) => c.id !== chatId));
      if (activeChatId === chatId) {
        setActiveChatId(null);
        setMessages([]);
      }
    }
  };

  const handleNewChat = () => {
    setActivePanel('chat');
    setActiveChatId(null);
    setMessages([]);
    setChatError(null);
  };

  const sendPrompt = async (promptOverride?: string) => {
    const text = (promptOverride ?? promptInput).trim();
    if (!text || isStreaming) return;

    setChatError(null);
    setPromptInput('');
    setActivePanel('chat');
    setIsStreaming(true);

    const tempUserId = `temp-u-${Date.now()}`;
    const tempAiId = `temp-a-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      { id: tempUserId, role: 'user', contentText: text, modelId: selectedModelId },
      { id: tempAiId, role: 'assistant', contentText: '', modelId: selectedModelId },
    ]);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        credentials: 'include',
        body: JSON.stringify({
          chatId: activeChatId,
          modelId: selectedModelId,
          prompt: text,
        }),
      });

      if (!res.ok || !res.body) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Request failed (${res.status})`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let createdChatId = activeChatId;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.startsWith('data:')) continue;
          const payloadStr = line.slice(5).trim();
          if (!payloadStr) continue;
          const evt = JSON.parse(payloadStr) as {
            type: 'meta' | 'delta' | 'done' | 'error';
            chatId?: string;
            chatTitle?: string;
            text?: string;
            quota?: UsageQuota;
            error?: string;
          };

          if (evt.type === 'meta' && evt.chatId) {
            createdChatId = evt.chatId;
            setActiveChatId(evt.chatId);
          } else if (evt.type === 'delta' && evt.text) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === tempAiId ? { ...m, contentText: m.contentText + evt.text } : m
              )
            );
          } else if (evt.type === 'done') {
            if (evt.quota) setQuota(evt.quota);
            if (createdChatId) {
              const chatsRes = await fetch('/api/chats', { credentials: 'include' });
              if (chatsRes.ok) {
                const cData = await chatsRes.json();
                setChats(cData.chats || []);
              }
            }
          } else if (evt.type === 'error') {
            throw new Error(evt.error || 'Streaming inference error.');
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to generate response.';
      setChatError(msg);
      setMessages((prev) => prev.filter((m) => m.id !== tempAiId || m.contentText.length > 0));
    } finally {
      setIsStreaming(false);
    }
  };

  const handleComposerSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendPrompt();
  };

  const handleComposerKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendPrompt();
    }
  };

  const handleCreateTicket = async (payload: {
    subject: string;
    category: TicketItem['category'];
    description: string;
  }) => {
    const res = await fetch('/api/tickets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
      credentials: 'include',
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to submit ticket.');
    setTickets((prev) => [data.ticket, ...prev]);
  };

  if (booting || !authChecked) {
    return (
      <>
        <SnowOverlay active={theme === 'christmas' && snowEnabled} />
        <LoadingSplash dict={dict} lang={lang} />
      </>
    );
  }

  if (!user) {
    return (
      <>
        <SnowOverlay active={theme === 'christmas' && snowEnabled} />
        <UniversityLogin
          dict={dict}
          lang={lang}
          theme={theme}
          onToggleLang={handleToggleLang}
          onChangeTheme={handleChangeTheme}
          onAuthenticated={handleAuthenticated}
        />
      </>
    );
  }

  return (
    <div
      dir={dict.dir}
      className="h-screen w-full flex overflow-hidden"
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
    >
      <SnowOverlay active={theme === 'christmas' && snowEnabled} />

      <Sidebar
        dict={dict}
        lang={lang}
        isOpenDesktop={isSidebarDesktopOpen}
        isOpenMobile={isSidebarMobileOpen}
        chats={chats}
        activeChatId={activeChatId}
        activePanel={activePanel}
        userEmail={user.email}
        announcementCount={announcements.length}
        onCloseMobile={() => setIsSidebarMobileOpen(false)}
        onToggleDesktop={() => setIsSidebarDesktopOpen((v) => !v)}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onDeleteChat={handleDeleteChat}
        onSelectPanel={setActivePanel}
        onOpenAnnouncements={() => setAnnouncementsOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full">
        {/* Top Workspace Header */}
        <header
          className="h-14 px-3 sm:px-4 lg:px-6 border-b flex items-center justify-between gap-2 sm:gap-4 shrink-0"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {/* Zone 1: Sidebar Trigger & Model Dropdown */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => {
                if (window.innerWidth >= 1024) {
                  setIsSidebarDesktopOpen((v) => !v);
                } else {
                  setIsSidebarMobileOpen(true);
                }
              }}
              aria-label={dict.nav.openSidebar}
              className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 shrink-0"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="relative flex items-center min-w-0 flex-1 max-w-[160px] sm:max-w-xs">
              <label htmlFor="model-selector" className="sr-only">
                {dict.chat.modelLabel}
              </label>
              <select
                id="model-selector"
                value={selectedModelId}
                onChange={(e) => setSelectedModelId(e.target.value)}
                className="w-full appearance-none pe-7 ps-2.5 sm:ps-3 py-1.5 rounded-xl border text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 truncate"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                {FREE_WORKERS_AI_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} · {lang === 'fa' ? m.badgeFa : m.badgeEn}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="w-3.5 h-3.5 pointer-events-none absolute end-2.5"
                style={{ color: 'var(--text-muted)' }}
              />
            </div>
          </div>

          {/* Zone 2: System Status, Theme Switcher, Language Switcher, Announcements */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {theme === 'christmas' && (
              <button
                type="button"
                onClick={() => setSnowEnabled((s) => !s)}
                className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs whitespace-nowrap"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: snowEnabled ? 'var(--text-primary)' : 'var(--text-muted)',
                  backgroundColor: 'var(--bg-surface)',
                }}
              >
                <Snowflake className="w-3.5 h-3.5" />
                <span>{snowEnabled ? dict.themes.snowOn : dict.themes.snowOff}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setStatusModalOpen(true)}
              aria-label={dict.systemStatus.buttonLabel}
              title={dict.systemStatus.buttonLabel}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-medium whitespace-nowrap"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <Info className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
              <span className="hidden md:inline">{dict.systemStatus.buttonLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const order: ThemeMode[] = ['light', 'dark', 'christmas'];
                const next = order[(order.indexOf(theme) + 1) % order.length];
                handleChangeTheme(next);
              }}
              aria-label={`Switch theme (${theme})`}
              className="sm:hidden p-2 rounded-xl border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              {theme === 'light' ? (
                <Sun className="w-4 h-4" />
              ) : theme === 'dark' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Snowflake className="w-4 h-4" />
              )}
            </button>

            <div
              className="hidden sm:flex items-center p-1 rounded-xl border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <button
                type="button"
                onClick={() => handleChangeTheme('light')}
                aria-label={dict.themes.light}
                title={dict.themes.light}
                className="p-1.5 rounded-lg transition-colors"
                style={{
                  backgroundColor: theme === 'light' ? 'var(--accent-soft)' : 'transparent',
                  color: theme === 'light' ? 'var(--accent)' : 'var(--text-muted)',
                }}
              >
                <Sun className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleChangeTheme('dark')}
                aria-label={dict.themes.dark}
                title={dict.themes.dark}
                className="p-1.5 rounded-lg transition-colors"
                style={{
                  backgroundColor: theme === 'dark' ? 'var(--accent-soft)' : 'transparent',
                  color: theme === 'dark' ? 'var(--accent)' : 'var(--text-muted)',
                }}
              >
                <Moon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleChangeTheme('christmas')}
                aria-label={dict.themes.christmas}
                title={dict.themes.christmas}
                className="p-1.5 rounded-lg transition-colors"
                style={{
                  backgroundColor: theme === 'christmas' ? 'var(--accent-soft)' : 'transparent',
                  color: theme === 'christmas' ? 'var(--accent)' : 'var(--text-muted)',
                }}
              >
                <Snowflake className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleToggleLang}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-medium whitespace-nowrap"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{dict.common.langToggle}</span>
            </button>

            <button
              type="button"
              onClick={() => setAnnouncementsOpen(true)}
              aria-label={dict.nav.announcements}
              className="p-2 rounded-xl border relative shrink-0"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <Bell className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => void handleLogout()}
              aria-label={dict.nav.signOut}
              title={dict.nav.signOut}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-medium whitespace-nowrap transition-colors hover:bg-red-500/10 hover:text-red-600 hover:border-red-500/30 shrink-0"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{dict.nav.signOut}</span>
            </button>
          </div>
        </header>

        {/* Active Viewport */}
        <main className="flex-1 overflow-y-auto min-h-0">
          {activePanel === 'usage' && <UsagePanel dict={dict} quota={quota} />}
          {activePanel === 'tickets' && (
            <TicketsPanel dict={dict} tickets={tickets} onCreateTicket={handleCreateTicket} />
          )}
          {activePanel === 'demo' && <DemoGamePanel dict={dict} />}
          {activePanel === 'about' && <AboutPanel dict={dict} lang={lang} />}

          {activePanel === 'chat' && (
            <div className="h-full flex flex-col">
              <div className="flex-1 overflow-y-auto px-4 lg:px-8 py-6">
                {messages.length === 0 ? (
                  <div className="max-w-3xl mx-auto pt-8 lg:pt-14 space-y-8">
                    <div className="space-y-2.5">
                      <p className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
                        {lang === 'fa' ? UNIVERSITY_BRANDING.departmentFa : UNIVERSITY_BRANDING.departmentEn}
                      </p>
                      <h1 className="text-3xl lg:text-4xl font-semibold tracking-tight leading-tight">
                        {dict.chat.greetingTitle}
                      </h1>
                      <p className="text-sm lg:text-base max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
                        {dict.chat.greetingSubtitle}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {dict.chat.prompts.map((item) => (
                        <button
                          key={item.title}
                          type="button"
                          onClick={() => void sendPrompt(item.prompt)}
                          className="text-start p-4 rounded-2xl border transition-colors hover:border-blue-500/50 space-y-1.5"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            borderColor: 'var(--border-subtle)',
                          }}
                        >
                          <span className="block text-xs" style={{ color: 'var(--text-muted)' }}>
                            {item.category}
                          </span>
                          <span className="block text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                            {item.title}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="max-w-3xl mx-auto space-y-6 pb-6">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        {msg.role === 'user' ? (
                          <div
                            className="max-w-[85%] px-4 py-3 rounded-2xl border text-sm leading-relaxed"
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              borderColor: 'var(--border-subtle)',
                              color: 'var(--text-primary)',
                            }}
                          >
                            <MathMarkdown
                              content={msg.contentText}
                              copyLabel={dict.chat.copyMessage}
                              copiedLabel={dict.chat.copied}
                              showCopy={false}
                            />
                          </div>
                        ) : (
                          <div className="w-full space-y-2 py-1">
                            <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                              <span className="font-semibold" style={{ color: 'var(--accent)' }}>
                                {UNIVERSITY_BRANDING.appName}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono">
                                {FREE_WORKERS_AI_MODELS.find((m) => m.id === msg.modelId)?.name || 'Workers AI'}
                              </span>
                            </div>

                            {msg.contentText ? (
                              <MathMarkdown
                                content={msg.contentText}
                                copyLabel={dict.chat.copyMessage}
                                copiedLabel={dict.chat.copied}
                              />
                            ) : (
                              <p className="text-sm animate-pulse" style={{ color: 'var(--text-muted)' }}>
                                {dict.chat.streamingLabel}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                )}
              </div>

              {chatError && (
                <div className="max-w-3xl w-full mx-auto px-4 lg:px-8 pb-2">
                  <div
                    role="alert"
                    className="px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/35 text-red-500 text-xs"
                  >
                    {dict.common.errorPrefix}: {chatError}
                  </div>
                </div>
              )}

              <div className="px-4 lg:px-8 pb-4 pt-2 shrink-0">
                <form
                  onSubmit={handleComposerSubmit}
                  className="max-w-3xl mx-auto rounded-2xl border p-2.5 flex items-end gap-2 shadow-sm"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <label htmlFor="chat-prompt-input" className="sr-only">
                    {dict.chat.inputPlaceholder}
                  </label>
                  <textarea
                    id="chat-prompt-input"
                    rows={2}
                    value={promptInput}
                    onChange={(e) => setPromptInput(e.target.value)}
                    onKeyDown={handleComposerKeyDown}
                    placeholder={dict.chat.inputPlaceholder}
                    className="flex-1 bg-transparent px-2.5 py-2 text-sm leading-snug resize-none min-h-[44px] max-h-40 focus:outline-none"
                    style={{ color: 'var(--text-primary)' }}
                  />
                  <button
                    type="submit"
                    disabled={isStreaming || !promptInput.trim()}
                    aria-label={dict.chat.sendLabel}
                    className="p-2.5 rounded-xl transition-opacity disabled:opacity-40 shrink-0"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-fg)',
                    }}
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
                <p className="text-center text-[11px] mt-2" style={{ color: 'var(--text-muted)' }}>
                  {dict.chat.privacyFooter}
                </p>
              </div>
            </div>
          )}
        </main>
      </div>

      <AnnouncementsDrawer
        open={announcementsOpen}
        dict={dict}
        lang={lang}
        announcements={announcements}
        onClose={() => setAnnouncementsOpen(false)}
      />

      <SystemStatusModal
        open={statusModalOpen}
        dict={dict}
        lang={lang}
        onClose={() => setStatusModalOpen(false)}
      />
    </div>
  );
}
