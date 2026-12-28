/**
 * 手機怎麼玩（從大廳選單打開的整頁版）
 */
import { navigate } from '../../router.js';
import { mountPhoneGuide } from '../../components/phone-guide.js';

export async function renderPwaGuide(container) {
  const el = document.createElement('div'); el.className = 'pg-page';
  container.replaceChildren(el);
  mountPhoneGuide(el, { startText: '玩《紅・惡魔來襲的廣場》', onStart: () => navigate('/hong-plaza'), onClose: () => navigate('/') });
  return () => {};
}
