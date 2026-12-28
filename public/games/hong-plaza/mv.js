// 主題曲 MV 連結：載入時與過關畫面才出現。純推薦，點不點都不影響遊戲，也沒有獎勵
const ui = document.getElementById('ui'), a = document.createElement('a');
a.id = 'mv'; a.href = 'https://www.youtube.com/watch?v=CJjiMx8a8Iw'; a.target = '_blank'; a.rel = 'noopener'; a.tabIndex = -1;
a.innerHTML = '<img src="art/mv.webp" alt=""><span><b>主題曲 MV</b><small>到 YouTube 看看</small></span>';
const st = document.createElement('style');
st.textContent = '#mv{position:absolute;z-index:30;top:4%;right:3%;display:none;align-items:center;gap:10px;padding:6px 14px 6px 6px;border:1px solid #d9ab6488;border-radius:10px;background:#0a0207d0;color:#ffeadb;text-decoration:none;font-family:HongSans,HongSans2,sans-serif}#mv.on{display:flex}#mv img{width:clamp(72px,11vmin,128px);aspect-ratio:16/9;border-radius:6px;display:block}#mv b,#mv small{display:block;text-align:left}#mv b{font-size:clamp(13px,2.3vmin,19px)}#mv small{font-size:clamp(11px,1.8vmin,15px);color:#e6b9b0;margin-top:2px}#mv:hover{border-color:#ff5a4a}';
document.head.append(st); document.getElementById('stage').append(a);
setInterval(() => { const m = window.GAME?.mode; a.classList.toggle('on', m === 'load' || (['clear', 'end'].includes(m) && !ui.classList.contains('hide') && !!ui.querySelector('h1'))); }, 200);
