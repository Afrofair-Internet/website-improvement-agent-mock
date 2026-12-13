// 画面の外枠（サイドバー・ヘッダー）と簡易チャート。すべて架空データ。
// 現行CMSのお客様ポータルのメニュー（afro-cms-demo src/components/layout/nav.ts、2026-12-13 時点）。
// 「レポート（改善診断）」＝段階8 改善・AI診断を広げて、改善エージェントの画面をその下に並べる
const CMS_NAV = ['ホーム','確認・承認','スケジュール','相談','素材ドライブ'];
const NAV = [
  ['分析', [['dashboard','総合ダッシュボード'],['seo','SEO分析'],['ai','AI検索（AIO・GEO）'],['competitor','競合比較'],['heatmap','ヒートマップ・UX']]],
  ['改善', [['recs','AI改善提案',6],['effect','施策別の効果測定'],['report','月次レポート']]],
  ['設定', [['onboarding','企業情報・初期設定'],['keywords','キーワード・質問・競合'],['agents','分析部品と実行履歴'],['integrations','外部サービス連携']]],
];
function shell(){
  const b=document.body, active=b.dataset.active, title=b.dataset.title, crumb=b.dataset.crumb||'';
  const content=document.getElementById('content');
  const cms=`<div class="nav-h">お客様ポータル</div><div class="nav cms">`+CMS_NAV.map(l=>`<a data-k="cms"><i></i>${l}</a>`).join('')+'</div>';
  const nav=cms+`<div class="opt-h">レポート（改善診断）<span>オプション</span></div>`+NAV.map(([h,items])=>`<div class="nav-h">${h}</div><div class="nav">`+items.map(([k,l,c])=>`<a data-k="${k}" class="${k===active?'on':''}"><i></i>${l}${c?`<span class="cnt">${c}</span>`:''}</a>`).join('')+'</div>').join('');
  const app=document.createElement('div'); app.className='app';
  app.innerHTML=`<aside class="side"><div class="brand"><div class="logo">A</div><div>アフロAI-CMS<small>お客様ポータル</small></div></div>${nav}
  <div class="site"><span class="muted">対象サイト</span><b>株式会社みどり精工（架空）</b>midori-seiko.example</div></aside>
  <div class="main"><div class="top"><h1>${title}</h1><span class="crumb">${crumb}</span><span class="sp"></span>
  ${b.dataset.top||'<span class="chip">期間: 2026年11月</span><span class="chip">比較: 前月</span>'}<div class="avatar">担</div></div></div>`;
  const main=app.querySelector('.main'); content.classList.add('content'); main.appendChild(content);
  b.prepend(app);
  const s=document.createElement('span'); s.className='samplebadge'; s.textContent='架空のサンプルデータ';
  app.querySelector('.top .sp').after(s);
}
// 折れ線（複数系列）
function lineChart(el,{labels,series,w=560,h=200,max,unit='',min=0,invert=false}){
  const pl=44,pr=12,pt=12,pb=26, W=w-pl-pr, H=h-pt-pb;
  const all=series.flatMap(s=>s.data); max=max??Math.ceil(Math.max(...all)*1.15);
  const x=i=>pl+W*i/(labels.length-1), y=v=>invert? pt+H*(v-min)/(max-min) : pt+H-H*(v-min)/(max-min);
  let g='';
  for(let k=0;k<=4;k++){const v=min+(max-min)*k/4, yy=y(v); g+=`<line x1="${pl}" x2="${w-pr}" y1="${yy}" y2="${yy}" stroke="#eef2f7"/><text x="${pl-8}" y="${yy+4}" font-size="10" fill="#94a3b8" text-anchor="end">${Math.round(v).toLocaleString()}${unit}</text>`;}
  labels.forEach((l,i)=>g+=`<text x="${x(i)}" y="${h-8}" font-size="10" fill="#94a3b8" text-anchor="middle">${l}</text>`);
  series.forEach(s=>{
    const pts=s.data.map((v,i)=>`${x(i)},${y(v)}`).join(' ');
    if(s.area) g+=`<polygon points="${pl},${invert?pt:pt+H} ${pts} ${x(s.data.length-1)},${invert?pt:pt+H}" fill="${s.color}" opacity=".08"/>`;
    g+=`<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="2.4" ${s.dash?'stroke-dasharray="5 4"':''} stroke-linejoin="round"/>`;
    s.data.forEach((v,i)=>{ if(i===s.data.length-1) g+=`<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="#fff" stroke="${s.color}" stroke-width="2.4"/>`; });
  });
  el.innerHTML=`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${g}</svg>`;
}
function barChart(el,{labels,data,w=560,h=200,color='#2563eb',unit='',max,highlight}){
  const pl=40,pr=8,pt=14,pb=26,W=w-pl-pr,H=h-pt-pb; max=max??Math.ceil(Math.max(...data)*1.2);
  const bw=W/labels.length*0.56; let g='';
  for(let k=0;k<=4;k++){const v=max*k/4,yy=pt+H-H*k/4; g+=`<line x1="${pl}" x2="${w-pr}" y1="${yy}" y2="${yy}" stroke="#eef2f7"/><text x="${pl-8}" y="${yy+4}" font-size="10" fill="#94a3b8" text-anchor="end">${Math.round(v)}${unit}</text>`;}
  data.forEach((v,i)=>{const cx=pl+W*(i+.5)/labels.length, bh=H*v/max;
    g+=`<rect x="${cx-bw/2}" y="${pt+H-bh}" width="${bw}" height="${bh}" rx="4" fill="${highlight===i?color:color}" opacity="${highlight===undefined||highlight===i?1:.35}"/>`;
    g+=`<text x="${cx}" y="${pt+H-bh-5}" font-size="10" fill="#334155" text-anchor="middle" font-weight="600">${v}</text>`;
    g+=`<text x="${cx}" y="${h-8}" font-size="10" fill="#94a3b8" text-anchor="middle">${labels[i]}</text>`;});
  el.innerHTML=`<svg width="${w}" height="${h}">${g}</svg>`;
}
function spark(el,data,color='#2563eb',w=120,h=34){
  const mx=Math.max(...data),mn=Math.min(...data);
  const pts=data.map((v,i)=>`${w*i/(data.length-1)},${h-3-(h-6)*(v-mn)/((mx-mn)||1)}`).join(' ');
  el.innerHTML=`<svg width="${w}" height="${h}"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2"/></svg>`;
}
function donut(el,{value,color='#2563eb',size=96,label=''}){
  const r=size/2-8,c=2*Math.PI*r;
  el.innerHTML=`<svg width="${size}" height="${size}"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="#edf2f7" stroke-width="10"/>
  <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${color}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c*value/100} ${c}" transform="rotate(-90 ${size/2} ${size/2})"/>
  <text x="50%" y="50%" text-anchor="middle" dy="5" font-size="18" font-weight="700" fill="#0f172a">${value}%</text>
  <text x="50%" y="${size/2+20}" text-anchor="middle" font-size="9.5" fill="#64748b">${label}</text></svg>`;
}
shell();
