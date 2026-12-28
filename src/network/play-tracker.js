/**
 * Play Tracker — 已登入的玩家玩過哪款遊戲、玩多久、打到哪裡
 * 寫到 plays/{game}/{uid}；玩家只能讀寫自己的，名單只有站長（admins/{uid}）看得到。訪客不記錄。
 */
import { ref, get, update, increment, serverTimestamp } from 'firebase/database';
import { initAuth, getCurrentUser, getUserProfile } from './auth-manager.js';
import { initFirebase } from './firebase-manager.js';

const FLUSH_SEC = 60;

/**
 * @param {string} game 遊戲代號
 * @param {{active: () => boolean, progress?: () => number}} opt active：真的在玩（標題、暫停不算）
 * @returns {() => void} 離開頁面時呼叫
 */
export function trackPlay(game, { active, progress = () => 0 }) {
  initAuth();
  const { db } = initFirebase();
  let sec = 0, countedFor = null, busy = false;

  const flush = async () => {
    const user = getCurrentUser();
    if (!db || !user || user.isAnonymous || busy) return;
    const first = countedFor !== user.uid, s = sec;
    if (!s) return;
    busy = true; sec = 0;
    try {
      const node = ref(db, `plays/${game}/${user.uid}`);
      const data = {
        name: String(getUserProfile()?.displayName || user.displayName || '玩家').slice(0, 40),
        lastAt: serverTimestamp(),
        seconds: increment(s),
        progress: Math.max(0, Math.min(99, Number(progress()) || 0))
      };
      if (first) {
        data.count = increment(1);
        if (!(await get(node)).exists()) data.firstAt = serverTimestamp();
      }
      await update(node, data);
      countedFor = user.uid;
    } catch (e) {
      sec += s;
      console.warn('[PlayTracker] 紀錄沒寫成功，下次再試：', e.message);
    } finally {
      busy = false;
    }
  };

  const timer = setInterval(() => {
    let on = false;
    try { on = !document.hidden && active(); } catch (e) {}
    if (!on) return;
    sec++;
    if (sec >= FLUSH_SEC || (sec >= 5 && getCurrentUser() && countedFor !== getCurrentUser().uid)) flush();
  }, 1000);
  const onHide = () => { if (document.hidden) flush(); };
  document.addEventListener('visibilitychange', onHide);

  return () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', onHide);
    flush();
  };
}
