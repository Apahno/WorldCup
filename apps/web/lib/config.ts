export const SESSION_KEY = 'wc_session_id';
const NICKNAME_KEY = 'wc_nickname';

export function getSessionId(): string {
  if (typeof window === 'undefined') return '';
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

export function getNickname(): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem(NICKNAME_KEY) ?? '';
}

export function setNickname(name: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(NICKNAME_KEY, name.trim());
}

export function getDisplayName(): string {
  const nick = getNickname();
  if (nick) return nick;
  const sid = getSessionId();
  return `游客${sid.slice(-4)}`;
}
