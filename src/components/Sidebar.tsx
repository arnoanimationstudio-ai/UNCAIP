import {
  BarChart3,
  Bell,
  Gamepad2,
  Info,
  LogOut,
  MessageSquarePlus,
  MessageSquareText,
  PanelLeftClose,
  Ticket,
  Trash2,
} from 'lucide-react';
import { UNIVERSITY_BRANDING } from '../config/branding';
import { Dictionary, Lang } from '../i18n/dictionary';

export interface ChatSummary {
  id: string;
  title: string;
  modelId: string;
  createdAt: string;
  updatedAt: string;
}

export type ActivePanel = 'chat' | 'usage' | 'tickets' | 'demo' | 'about';

interface SidebarProps {
  dict: Dictionary;
  lang: Lang;
  isOpenDesktop: boolean;
  isOpenMobile: boolean;
  chats: ChatSummary[];
  activeChatId: string | null;
  activePanel: ActivePanel;
  userEmail: string;
  announcementCount: number;
  onCloseMobile: () => void;
  onToggleDesktop: () => void;
  onNewChat: () => void;
  onSelectChat: (chatId: string) => void;
  onDeleteChat: (chatId: string) => void;
  onSelectPanel: (panel: ActivePanel) => void;
  onOpenAnnouncements: () => void;
  onLogout: () => void;
}

export function Sidebar({
  dict,
  lang,
  isOpenDesktop,
  isOpenMobile,
  chats,
  activeChatId,
  activePanel,
  userEmail,
  announcementCount,
  onCloseMobile,
  onToggleDesktop,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onSelectPanel,
  onOpenAnnouncements,
  onLogout,
}: SidebarProps) {
  const isRtl = dict.dir === 'rtl';

  const mobileTransform = isOpenMobile
    ? 'translate-x-0'
    : isRtl
    ? 'translate-x-full'
    : '-translate-x-full';

  return (
    <>
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-30 bg-black/45 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Workspace Navigation"
        className={`
          fixed lg:static inset-y-0 start-0 z-40 flex flex-col
          border-e transition-transform duration-200 ease-out
          ${mobileTransform}
          ${isOpenDesktop ? 'lg:w-72 lg:translate-x-0' : 'lg:w-0 lg:overflow-hidden lg:border-e-0'}
          w-72 shrink-0
        `}
        style={{
          backgroundColor: 'var(--bg-sidebar)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-primary)',
        }}
      >
        <div
          className="flex items-center justify-between gap-2 px-4 py-3.5 border-b shrink-0"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="min-w-0">
            <span className="font-display font-bold text-base tracking-tight block truncate">
              {UNIVERSITY_BRANDING.appName}
            </span>
            <span className="text-xs block truncate" style={{ color: 'var(--text-muted)' }}>
              {lang === 'fa' ? UNIVERSITY_BRANDING.departmentFa : UNIVERSITY_BRANDING.departmentEn}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onToggleDesktop();
            }}
            aria-label={dict.nav.collapseSidebar}
            className="p-2 rounded-lg transition-colors hover:bg-black/5 dark:hover:bg-white/5 shrink-0"
            style={{ color: 'var(--text-secondary)' }}
          >
            <PanelLeftClose className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <div className="p-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onCloseMobile();
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-fg)',
            }}
          >
            <MessageSquarePlus className="w-4 h-4 shrink-0" />
            <span className="truncate">{dict.nav.newChat}</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-1 min-h-0">
          <div
            className="px-2 pt-2 pb-1 text-xs font-medium"
            style={{ color: 'var(--text-muted)' }}
          >
            {dict.nav.recentChats}
          </div>

          {chats.length === 0 ? (
            <p className="px-2 py-2 text-xs" style={{ color: 'var(--text-muted)' }}>
              {dict.nav.noChatsYet}
            </p>
          ) : (
            chats.map((chat) => {
              const isSelected = activePanel === 'chat' && activeChatId === chat.id;
              return (
                <div
                  key={chat.id}
                  className="group flex items-center gap-1 rounded-xl transition-colors"
                  style={{
                    backgroundColor: isSelected ? 'var(--accent-soft)' : 'transparent',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectChat(chat.id);
                      onCloseMobile();
                    }}
                    className="flex-1 min-w-0 flex items-center gap-2.5 px-2.5 py-2 text-start text-sm rounded-xl"
                    style={{
                      color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                      fontWeight: isSelected ? 600 : 400,
                    }}
                  >
                    <MessageSquareText className="w-4 h-4 shrink-0 opacity-75" />
                    <span className="truncate">{chat.title}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteChat(chat.id)}
                    aria-label={`${dict.nav.deleteChat}: ${chat.title}`}
                    className="p-1.5 me-1 rounded-lg opacity-60 hover:opacity-100 transition-opacity shrink-0"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        <nav
          aria-label="Academic Tools"
          className="px-3 py-2.5 border-t space-y-1 shrink-0"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <button
            type="button"
            onClick={() => {
              onSelectPanel('usage');
              onCloseMobile();
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-sm transition-colors whitespace-nowrap"
            style={{
              backgroundColor: activePanel === 'usage' ? 'var(--accent-soft)' : 'transparent',
              color: activePanel === 'usage' ? 'var(--text-primary)' : 'var(--text-secondary)',
              fontWeight: activePanel === 'usage' ? 600 : 400,
            }}
          >
            <BarChart3 className="w-4 h-4 shrink-0" />
            <span className="truncate">{dict.nav.usageQuota}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectPanel('tickets');
              onCloseMobile();
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-sm transition-colors whitespace-nowrap"
            style={{
              backgroundColor: activePanel === 'tickets' ? 'var(--accent-soft)' : 'transparent',
              color: activePanel === 'tickets' ? 'var(--text-primary)' : 'var(--text-secondary)',
              fontWeight: activePanel === 'tickets' ? 600 : 400,
            }}
          >
            <Ticket className="w-4 h-4 shrink-0" />
            <span className="truncate">{dict.nav.supportTickets}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectPanel('demo');
              onCloseMobile();
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-sm transition-colors whitespace-nowrap"
            style={{
              backgroundColor: activePanel === 'demo' ? 'var(--accent-soft)' : 'transparent',
              color: activePanel === 'demo' ? 'var(--text-primary)' : 'var(--text-secondary)',
              fontWeight: activePanel === 'demo' ? 600 : 400,
            }}
          >
            <Gamepad2 className="w-4 h-4 shrink-0" />
            <span className="truncate">{dict.nav.demoRoadmap}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenAnnouncements();
              onCloseMobile();
            }}
            className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-sm transition-colors whitespace-nowrap"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Bell className="w-4 h-4 shrink-0" />
              <span className="truncate">{dict.nav.announcements}</span>
            </span>
            {announcementCount > 0 && (
              <span className="text-xs font-mono tabular-nums" style={{ color: 'var(--accent)' }}>
                {announcementCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectPanel('about');
              onCloseMobile();
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-sm transition-colors whitespace-nowrap"
            style={{
              backgroundColor: activePanel === 'about' ? 'var(--accent-soft)' : 'transparent',
              color: activePanel === 'about' ? 'var(--text-primary)' : 'var(--text-secondary)',
              fontWeight: activePanel === 'about' ? 600 : 400,
            }}
          >
            <Info className="w-4 h-4 shrink-0" />
            <span className="truncate">{dict.nav.aboutCreators}</span>
          </button>
        </nav>

        <div
          className="px-3.5 py-3 border-t flex items-center justify-between gap-2 shrink-0"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <span className="text-xs truncate min-w-0" style={{ color: 'var(--text-secondary)' }} dir="ltr">
            {userEmail}
          </span>
          <button
            type="button"
            onClick={onLogout}
            aria-label={dict.nav.signOut}
            title={dict.nav.signOut}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap transition-colors hover:bg-red-500/10 hover:text-red-600 hover:border-red-500/30 shrink-0"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span>{dict.nav.signOut}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
