/**
 * 站長名單：誰登入玩過。權限由資料庫規則把關（admins/{uid}），這頁只負責顯示。
 */
import { ref, get } from 'firebase/database';
import { initAuth, getCurrentUser } from '../../network/auth-manager.js';
import { initFirebase, escapeHTML } from '../../network/firebase-manager.js';
import { showAuthModal } from '../../components/auth-modal.js';
import { navigate } from '../../router.js';

const HONG = ['還沒過關', '序章', '第一章', '第二章', '第三章', '第四章', '第五章', '終章（破關）', '全部破完'];
const when = t => t ? new Date(t).toLocaleString('zh-TW', { dateStyle: 'short', timeStyle: 'short' }) : '—';
const span = s => s >= 3600 ? `${Math.floor(s / 3600)} 小時 ${Math.floor(s % 3600 / 60)} 分` : s >= 60 ? `${Math.floor(s / 60)} 分` : `${s || 0} 秒`;

export async function renderPlayers(container) {
  container.innerHTML = `
    <div style="max-width:980px;margin:0 auto;padding:20px 14px;color:var(--color-text-primary);">
      <div style="display:flex;gap:10px;align-items:center;margin-bottom:14px;">
        <button class="btn btn-ghost btn-sm" id="pl-back">返回大廳</button>
        <h2 style="margin:0;font-size:1.3rem;">玩家名單・紅</h2>
        <button class="btn btn-primary btn-sm" id="pl-reload" style="margin-left:auto;">重新整理</button>
      </div>
      <div id="pl-body" style="overflow-x:auto;">讀取中…</div>
    </div>`;
  const body = container.querySelector('#pl-body');
  let alive = true, seq = 0;

  const load = async () => {
    const my = ++seq, user = getCurrentUser();
    if (!user || user.isAnonymous) {
      body.innerHTML = '<p>這一頁只有站長看得到，請先登入。</p><button class="btn btn-primary btn-sm" id="pl-login">登入</button>';
      body.querySelector('#pl-login').onclick = () => showAuthModal();
      return;
    }
    body.textContent = '讀取中…';
    try {
      const { db } = initFirebase();
      const [plays, users] = await Promise.all([get(ref(db, 'plays/hong-plaza')), get(ref(db, 'users'))]);
      if (!alive || my !== seq) return;
      const U = users.val() || {}, rows = Object.entries(plays.val() || {}).sort((a, b) => (b[1].lastAt || 0) - (a[1].lastAt || 0));
      const td = (t, x = '') => `<td style="padding:8px 10px;border-bottom:1px solid rgba(0,0,0,.08);white-space:nowrap;${x}">${t}</td>`;
      body.innerHTML = `<p style="color:var(--color-text-secondary);font-size:.85rem;">註冊帳號 ${Object.keys(U).length} 個，登入玩過《紅》的 ${rows.length} 人。沒登入的訪客不會記錄。</p>` + (rows.length ? `
        <table style="border-collapse:collapse;width:100%;font-size:.88rem;background:var(--color-bg-card);border-radius:12px;">
          <thead><tr>${['玩家', '信箱', '打到', '玩了多久', '次數', '第一次', '最近一次'].map(h => `<th style="text-align:left;padding:10px;white-space:nowrap;">${h}</th>`).join('')}</tr></thead>
          <tbody>${rows.map(([id, r]) => `<tr>${td(escapeHTML(r.name || '玩家'))}${td(escapeHTML(U[id]?.email || '—'))}${td(HONG[Number(r.progress) || 0] || '—')}${td(span(Number(r.seconds) || 0))}${td(Number(r.count) || 1)}${td(when(Number(r.firstAt)))}${td(when(Number(r.lastAt)))}</tr>`).join('')}</tbody>
        </table>` : '<p>還沒有人登入玩過。</p>');
    } catch (e) {
      if (alive && my === seq) body.innerHTML = /permission/i.test(e.message) ? '<p>這個帳號不是站長，看不到名單。</p>' : '<p>讀取失敗，請稍後再試。</p>';
    }
  };

  container.querySelector('#pl-back').onclick = () => navigate('/');
  container.querySelector('#pl-reload').onclick = load;
  let last;
  initAuth(user => { if (alive && (user?.uid || '') !== last) { last = user?.uid || ''; load(); } });
  return () => { alive = false; };
}
