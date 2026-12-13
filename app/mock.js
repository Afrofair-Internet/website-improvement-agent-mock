// GitHub Pages 版だけに足す操作。mockups/src の各画面の最後に読み込まれる（すべて架空データ）。
(() => {
  const PAGE = {
    dashboard: 'dashboard.html', seo: 'seo.html', ai: 'ai_visibility.html', competitor: 'competitor.html',
    heatmap: 'heatmap.html', recs: 'recommendations.html', effect: 'effect_measurement.html',
    report: 'monthly_report.html', onboarding: 'onboarding.html', integrations: 'integrations.html',
  };
  const KEYS = Object.keys(PAGE);
  const STATE_KEY = 'wia-mock-state';
  const load = () => { try { return JSON.parse(localStorage.getItem(STATE_KEY)) || {}; } catch { return {}; } };
  const save = s => { try { localStorage.setItem(STATE_KEY, JSON.stringify(s)); } catch { /* 保存できなくても表示は続ける */ } };
  const file = location.pathname.split('/').pop() || 'dashboard.html';
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];

  // ---- PCの狭い窓では画面を縮める（スマホは viewport width=1440 で端末が縮める）（デザインは 1440×900 固定） ----
  const fit = () => { document.querySelector('.app').style.zoom = Math.min(1, window.innerWidth / 1440); };
  fit(); window.addEventListener('resize', fit);
  document.title = `${document.body.dataset.title}｜Webサイト改善エージェント モック`;

  // ---- 通知 ----
  const toast = msg => {
    let t = $('.mk-toast');
    if (!t) { t = document.createElement('div'); t.className = 'mk-toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600);
  };
  const go = href => () => { location.href = href; };
  const link = (el, href) => { if (el) { el.classList.add('mk-link'); el.addEventListener('click', go(href)); } };
  const todo = (el, msg) => { if (el) { el.classList.add('mk-link'); el.addEventListener('click', () => toast(msg)); } };

  // ---- サイドバー ----
  $$('.side .nav a').forEach((a, i) => { a.href = PAGE[KEYS[i]]; });
  link($('.side .brand'), 'dashboard.html');

  // ---- モックであることの帯 ----
  const bar = document.createElement('div');
  bar.className = 'mk-bar';
  bar.innerHTML = '<b>操作できるモック</b><span>画面・数値・企業名はすべて架空です。ボタンの一部は動きを再現しています。</span>'
    + '<a href="../index.html">← サービス紹介に戻る</a><button type="button" class="mk-reset">操作をリセット</button>';
  document.body.appendChild(bar);
  $('.mk-reset', bar).addEventListener('click', () => { localStorage.removeItem(STATE_KEY); location.reload(); });

  // ---- 同じ並びのチップは選択を切り替える ----
  $$('.chip').forEach(c => {
    const sibs = $$(':scope > .chip', c.parentElement);
    if (sibs.length < 2 || !sibs.some(s => s.classList.contains('on'))) return;
    if (/^(期間|並び順|比較)/.test(c.textContent)) return;
    c.classList.add('mk-link');
    c.addEventListener('click', () => { sibs.forEach(s => s.classList.toggle('on', s === c)); c.dispatchEvent(new CustomEvent('mk-pick', { bubbles: true })); });
  });

  // ---- 承認状態（提案一覧と詳細でつながる） ----
  const STATUS = {
    approved: ['t-blue', '承認済み・反映待ち'], rejected: ['t-red', '却下'], hold: ['t-gray', '保留'],
  };
  const setTag = (el, st) => { if (el && STATUS[st]) { el.className = 'tag ' + STATUS[st][0]; el.textContent = STATUS[st][1]; } };

  const decide = (id, st, msg) => {
    const s = load(); s[id] = st; save(s); toast(msg);
  };

  const modal = (title, body, okLabel, onOk) => {
    const m = document.createElement('div'); m.className = 'mk-modal';
    m.innerHTML = `<div class="mk-dlg"><h3>${title}</h3>${body}<div class="mk-act"><button type="button" class="btn mk-cancel">キャンセル</button><button type="button" class="btn pri mk-ok">${okLabel}</button></div></div>`;
    document.body.appendChild(m);
    $('.mk-cancel', m).addEventListener('click', () => m.remove());
    m.addEventListener('click', e => { if (e.target === m) m.remove(); });
    $('.mk-ok', m).addEventListener('click', () => { if (onOk(m) !== false) m.remove(); });
    $('textarea,select', m)?.focus();
  };

  const page = {};

  page['dashboard.html'] = () => {
    $$('.rec').forEach(r => link(r, 'recommendations.html'));
    $$('.card h3').forEach(h => {
      if (h.textContent.startsWith('施策の実施状況')) link(h.parentElement.querySelector('table'), 'effect_measurement.html');
      if (h.textContent.startsWith('AI検索への露出')) link(h.nextElementSibling, 'ai_visibility.html');
      if (h.textContent.startsWith('競合とのAI紹介率')) link(h.nextElementSibling, 'competitor.html');
    });
  };

  page['recommendations.html'] = () => {
    const rows = $$('table')[0].querySelectorAll('tr');
    const body = [...rows].slice(1);
    const s = load();
    // 1行目: REC-001（制作依頼・変更前後プレビュー）、2行目: REC-002（詳細画面）
    const ids = ['rec-001', 'rec-002'];
    body.forEach((tr, i) => {
      const st = s[ids[i]]; if (st) setTag(tr.lastElementChild.querySelector('.tag'), st);
      tr.classList.add('mk-row');
      tr.addEventListener('click', i === 0 ? go('before_after.html') : i === 1 ? go('approval.html')
        : () => toast('このモックで詳細を見られるのは上の2件です'));
    });
    const waiting = body.filter(tr => tr.lastElementChild.textContent.includes('承認待ち')).length;
    const kpi = $$('.sum .kpi').find(k => k.textContent.includes('承認待ち'));
    if (kpi) kpi.querySelector('.v').innerHTML = `${waiting}<small>件</small>`;
    // 分類で絞り込み
    const MATCH = { 'すべて': null, 'SEO': /SEO/, 'AIO・GEO': /AIO|GEO/, 'UX・CRO': /CRO|UX/ };
    document.addEventListener('mk-pick', e => {
      const re = MATCH[e.target.textContent.trim()];
      if (re === undefined) return;
      body.forEach(tr => { tr.style.display = !re || re.test(tr.children[2].textContent) ? '' : 'none'; });
    });
  };

  page['approval.html'] = () => {
    const id = 'rec-002';
    const head = $$('.content > .card')[0];
    const tag = $$('.tag', head).pop();
    const st = load()[id]; if (st) setTag(tag, st);
    link($('.top .chip'), 'recommendations.html');
    const [ng, hold, ok] = $$('.act .btn');
    ok.addEventListener('click', () => modal('この提案を承認しますか？',
      '<p>CMS に下書きとして作成済みのページが承認フローに載ります。本番への公開は、お客様が CMS の「公開」を押したときです。</p>',
      '承認する', () => { decide(id, 'approved', '承認しました。CMS の承認フローに載りました（モック）'); setTag(tag, 'approved'); }));
    hold.addEventListener('click', () => { decide(id, 'hold', '保留にしました。来月の提案で再検討します（モック）'); setTag(tag, 'hold'); });
    ng.addEventListener('click', () => modal('却下の理由を入力してください',
      '<p>理由は企業別ナレッジに保存され、次回以降の提案に反映されます。</p><select><option>事実と異なる</option><option>ブランド方針に合わない</option><option>今は優先しない</option><option>その他</option></select><textarea rows="3" placeholder="例：チタン加工は受注を絞っているため、事例ページは作らない"></textarea>',
      '却下する', m => {
        const reason = $('select', m).value + ($('textarea', m).value ? '：' + $('textarea', m).value : '');
        decide(id, 'rejected', `却下しました（${reason}）。以後の提案で考慮します（モック）`); setTag(tag, 'rejected');
      }));
    [ng, hold, ok].forEach(b => b.classList.add('mk-link'));
  };

  page['before_after.html'] = () => {
    const ok = $('.top .btn.ok');
    const s = load();
    if (s['rec-001'] === 'approved') { ok.textContent = '承認済み'; ok.classList.add('mk-done'); }
    ok.classList.add('mk-link');
    ok.addEventListener('click', () => {
      if (load()['rec-001'] === 'approved') return toast('承認済みです。制作担当が反映作業に入ります（モック）');
      modal('この変更を承認しますか？', '<p>トップページの変更は「制作依頼」として当社の制作担当に回ります。反映前にもう一度ご確認いただきます。</p>',
        '承認する', () => { decide('rec-001', 'approved', '承認しました。制作担当に依頼が届きました（モック）'); ok.textContent = '承認済み'; ok.classList.add('mk-done'); });
    });
    const diffOnly = $$('.top .chip').find(c => c.textContent === '差分のみ');
    document.addEventListener('mk-pick', () => {
      document.body.classList.toggle('mk-diffonly', diffOnly.classList.contains('on'));
    });
  };

  page['monthly_report.html'] = () => {
    $$('.btn').forEach(b => {
      if (b.textContent.includes('PDF')) todo(b, 'モックのため PDF は作成されません');
      if (b.textContent.includes('送信')) b.addEventListener('click', () => modal('お客様にレポートを送信しますか？',
        '<p>宛先：みどり精工 ご担当者さま（架空）<br>担当者の確認が済んだレポートだけが送信できます。</p>', '送信する',
        () => { toast('送信しました（モックのため実際には送られません）'); b.textContent = '送信済み'; b.classList.add('mk-done'); }));
      b.classList.add('mk-link');
    });
  };

  page['onboarding.html'] = () => {
    $$('.btn').forEach(b => todo(b, b.textContent.includes('保存') ? '下書きを保存しました（モック）' : 'モックはこの画面までです。次の「目標の設定」は未作成です'));
  };

  page['integrations.html'] = () => {
    $$('.btn').forEach(b => todo(b, b.textContent.includes('接続') ? '接続画面は外部サービス側の認可画面に移ります（モックでは開きません）' : 'モックのため設定画面は開きません'));
  };

  page[file]?.();
})();
