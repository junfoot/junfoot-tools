"use strict";

let D, C, G, P, keys, vs, ordered, cal;
const $ = s => document.querySelector(s),
  M = $('main'),
  H = $('header'),
  num = '〇一二三四五六七',
  vn = v => '第' + num[v] + '卷' + (v >= 6 ? ' · 静火版' : ''),
  esc = t => String(t).split('&').join('&amp;').split('<').join('&lt;').split('>').join('&gt;').split('"').join('&quot;'),
  ref = (u, t) => '<a target="_blank" rel="noopener noreferrer" href="' + esc(u) + '">' + esc(t) + ' ↗</a>',
  go = (u, t) => '<a href="#' + u + '">' + esc(t) + '</a>',
  para = t => '<p>' + esc(t) + '</p>',
  line = k => '<div class="line"><small>' + k.slice(1) + '</small><div>' + go('a' + k, C[k].t) + '<small>' + esc(C[k].d) + '</small></div></div>',
  list = v => keys.filter(k => C[k].v === v),
  blk = (a, b, open = false) => '<details ' + (open ? 'open' : '') + '><summary>' + esc(a) + '</summary>' + b + '</details>';
function held(id) {
  return D.hold.includes(id);
}
function photo(id) {
  let [t, u] = P[id],
    [title, ...desc] = t.split('｜');
  return '<figure><img tabindex="0" loading="lazy" data-id="' + id + '" alt="' + esc(title) + '"><figcaption><b>' + esc(title) + '</b>' + esc(desc.join('｜')) + '　' + ref(u, '图源 · ' + new URL(u).hostname) + '</figcaption></figure>';
}
function grid(ids) {
  return '<div class="grid">' + ids.map(photo).join('') + '</div>';
}
function focusReader(target) {
  if (!target || window.frameElement?.hidden || document.querySelector('dialog[open]')) return;
  if (!target.matches('button,a,input,select,[tabindex]')) target.tabIndex = -1;
  target.focus({preventScroll:true});
}
function fill() {
  M.querySelectorAll('img[data-id]').forEach(i => {
    const id = i.dataset.id;
    const [w, h] = D.sizes[id];
    // Reserve the image's actual layout before lazy decoding. Without an
    // explicit width, an offscreen photo can push the restored paragraph down.
    i.width = w;
    i.height = h;
    if (i.closest('article')) i.style.width = 'min(' + w + 'px, 100%, ' + (55 * w / h) + 'vh)';
    i.style.aspectRatio = w + '/' + h;
    i.setAttribute('role','button');
    i.setAttribute('aria-haspopup','dialog');
    i.setAttribute('aria-label','查看大图 · ' + i.alt);
    i.src = P[id][2];
    i.onclick = () => {
      let d = $('#lightbox'),
        im = $('#lightbox img');
      i.focus({preventScroll:true});
      im.alt = i.alt;
      im.src = i.src;
      im.className = '';
      d.showModal();
      im.parentNode.scrollTo(0, 0);
    };
    i.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!e.repeat) i.click();
      }
    };
  });
}
const warning = '第六、七卷依所提供合集的“静火版”收录，含编者拟题、讲话节录和转录材料。编注反映编者立场，未逐条取得档案原件。文中政治定性不能当作个人事实。';
function sources(v) {
  let ids = {
    2: [0, 7],
    3: [0, 7],
    4: [5, 1, 7],
    5: [7, 2],
    6: [6, 2, 7],
    7: [2, 3, 4, 7]
  }[v] || [7];
  return '<footer>本卷延伸阅读<br>' + ids.map(j => ref(D.r[j][1], D.r[j][0])).join('<br>') + '</footer>';
}
function register() {
  let out = '<h2>校读记录</h2><p>原段定位以这套电子书的段落顺序为准，题名、日期、注释也占段号。短评为本版解读。网络转录可能互相转载，相同文句只作查找线索。</p>';
  out += '<h3>题署、异文与后续纠正</h3>' + keys.filter(k => C[k].err || C[k].ed === '？？？').map(k => line(k) + para(C[k].err || '底本题注缺失，未确认记录者。') + (C[k].check ? ref(C[k].check, '对照材料') : '')).join('');
  out += '<h3>逐篇索引</h3>';
  for (let v of vs) out += blk(vn(v) + ' · ' + list(v).length + ' 篇', list(v).map(k => {
    let a = C[k];
    return '<section class="reg">' + go('a' + k, a.t) + '<br>' + esc(a.focus[0]) + '<br>' + go('a' + k + '-' + a.focus[2], '原段 ' + (a.focus[2] + 1)) + (a.endAt !== a.focus[2] ? '　' + go('a' + k + '-' + a.endAt, '参读 ' + (a.endAt + 1)) : '') + (a.duo ? '<p>' + esc(a.duo[2]) + '<br>' + a.duo.slice(0, 2).map(n => go('a' + k + '-' + n, '第 ' + (n + 1) + ' 段')).join('　') + '</p>' : '') + (a.parallel ? '　' + ref(a.parallel[0], a.parallel[1] ? '文句对读' : '题名线索') : '') + '</section>';
  }).join(''));
  let groups = Object.values(G).filter(g => g.background);
  if (groups.length) out += '<h3>专题背景 · ' + groups.length + ' 组</h3>' + groups.map(g => blk(g.title, ref(g.background[1], g.background[0]) + '<div class="links">' + g.evs.map(j => ref(cal[j][4], cal[j][1] + ' ' + cal[j][2])).join('') + '</div>')).join('');
  out += '<h3>图像整理</h3>' + para('本文件收录 ' + Object.keys(P).length + ' 幅，其中 ' + D.hold.length + ' 幅单列待考。待考图保留旧注用于追查，不进入文章。可读的转载页未必是底片的最早出处。') + go('atlas', '打开图录');
  if (vs.length === 7) out += para('原有212条图片记录。合并同图异尺寸的湖南土地房产所有证、中共八大会场、毛泽东与刘少奇会场照、《人民日报》联合公报版面和河北土改场景，共五组。');
  out += blk('待考清单', D.hold.map(id => '<p>' + esc(P[id][0]) + ' ' + ref(P[id][1], '旧链接') + '</p>').join(''));
  return out;
}
function home() {
  return '<p class="entry">' + go('proof', '校读记录　·　篇目、异文与史料索引 →') + '</p>' + '<h3>按卷阅读</h3>' + '<div class="books">' + vs.map(v => '<a class="card" href="#v' + v + '"><small>' + vn(v) + '　／　' + D.y[v] + '</small><b>' + D.n[v] + '</b><small>' + (v === 3 ? '31 篇 ＋ 1 份附录' : list(v).length + ' 篇') + '　→</small></a>').join('') + '</div><h3>怎样读这套书</h3><p>每页一篇。先看导读，再读原文，最后对照解读。点注号就地查看原注，关闭后接着读。篇首可直达解读，段号可返回原文。正文配图仅供对照。图源失效或画面不足以支持原图注的资料，已从文章移入待考图档。</p><p class="quiet">' + warning + '</p><footer>年表链接供核对事件和日期，解释性文字为编者判断。网络转录可能源自同一底本，不能互相证明真伪。底本为本地《毛泽东选集》一至七卷合集。分卷沿用合集编排。第三卷附录按正文顺序补入。题名中的注码和个别明显重字仅在目录中整理，展开底本可核对。外部出处需联网。下载完整离线版后可在本机阅读。' + '</footer>';
}
function volume(v) {
  let body = '<small>' + vn(v) + '　·　' + D.y[v] + '</small><h2>' + D.n[v] + '</h2>' + (v >= 6 ? '<aside class="note">' + warning + '</aside>' : '');
  if (v === 1) return body + list(1).map(line).join('');
  for (let g of Object.values(G).filter(g => g.v === v)) body += '<h3>' + esc(g.title) + '</h3>' + g.arts.map(line).join('');
  return body + sources(v);
}
function original(k) {
  const a = C[k],
    z = a.cut;
  function row(p, i) {
    let u = '',
      last = 0;
    for (let [b, e, n, m] of a.marks[i] || []) {
      const mark = esc(p.slice(b, e));
      u += esc(p.slice(last, b)) + '<a class="noteref" aria-haspopup="dialog" href="#a' + k + '-' + (n < 0 ? z : n) + '" onclick="showNote(event,' + k + ',' + i + ',' + b + ')">' + mark + '</a>';
      last = e;
    }
    return '<p id="p' + i + '">' + u + esc(p.slice(last)) + '</p>';
  }
  return '<details id="bodytext" open><summary>原文</summary><div class="raw">' + a.raw.slice(0, z).map(row).join('') + '</div></details>' + (z < a.raw.length ? '<details id="endnotes"><summary>查看全部原注</summary><div class="raw">' + a.raw.slice(z).map((p, i) => row(p, z + i)).join('') + '</div></details>' : '') + ([612, 670, 846].includes(+k) ? '<button onclick="noteJump(' + (z + 1) + ')">查看题注</button> ' : '') + '<button onclick="jumpSection(\'u3\')">继续读解读 ↓</button>';
}
function showNote(ev, k, i, b) {
  ev.preventDefault();
  const a = C[k],
    q = ev.currentTarget,
    [,, n, msg] = a.marks[i].find(x => x[0] === b);
  const box = document.createElement('dialog');
  box.className = 'notebox';
  box.setAttribute('aria-label', '原注');
  box.innerHTML = '<div><b>原注</b><button autofocus>返回原句 ×</button></div><section>' + (msg ? '<p class="notice">' + esc(msg) + '</p>' : '') + (n >= 0 ? (k == 427 && n == 5 ? [a.raw[n].split('。')[0] + '。'] : a.raw.slice(n, a.ends[n])).map((p, x) => a.marks[n + x] ? '<p>' + $('#p' + (n + x)).innerHTML + '</p>' : para(p)).join('') : '') + '</section><button>到篇末查看 ↘</button>';
  document.body.append(box);
  let [close, go] = box.querySelectorAll('button');
  close.onclick = () => box.close();
  function wire() {
    box.querySelectorAll('a.noteref').forEach(link => {
      link.onclick = e => {
        e.preventDefault();
        let j = Number(link.hash.split('-')[1]);
        let sub = document.createElement('section');
        sub.innerHTML = a.raw.slice(j, a.ends[j]).map(para).join('');
        let dest = box.querySelector('section');
        if (!dest.dataset.main) dest.dataset.main = dest.innerHTML;
        dest.innerHTML = '<button>↑ 返回题注</button>' + sub.innerHTML;
        dest.scrollTop = 0;
        dest.querySelector('button').onclick = () => {
          dest.innerHTML = dest.dataset.main;
          dest.scrollTop = 0;
          wire();
        };
      };
    });
  }
  wire();
  box.onclick = e => {
    if (e.target === box) box.close();
  };
  go.onclick = () => {
    box.close('go');
  };
  box.onclose = () => {
    box.remove();
    if (!q.isConnected) return;
    if (box.returnValue === 'go') {
      let back = $('#backNote') || document.createElement('button');
      back.id = 'backNote';
      back.textContent = '↑ 返回原句';
      back.onclick = () => {
        q.focus({
          preventScroll: true
        });
        q.scrollIntoView({
          block: 'center'
        });
        back.remove();
      };
      let j = n < 0 ? a.cut : n;
      noteJump(j);
      $('#p' + j).before(back);
      focusReader(back);
      back.scrollIntoView();
    } else q.focus({
      preventScroll: true
    });
  };
  box.showModal();
}
function readAt(j, origin = 'focusText') {
  document.getElementById('backToGuide')?.remove();
  noteJump(j);
  let p = document.getElementById('p' + j);
  if (!document.getElementById('backToGuide')) {
    let el = document.createElement('button');
    el.id = 'backToGuide';
    el.textContent = '↑ 返回刚才的解读';
    el.onclick = () => jumpSection(origin);
    if (origin === 'afterText' && p.textContent.length > 900) {
      p.after(el);
      focusReader(el);
      el.scrollIntoView({
        block: 'end'
      });
      return;
    }
    p.before(el);
    focusReader(el);
  }
  p.previousElementSibling.scrollIntoView({
    block: 'start'
  });
}
function noteJump(j) {
  let p = $('#p' + j);
  if (!p) return;
  p.closest('details').open = true;
  M.querySelectorAll('.mark').forEach(t => t.classList.remove('mark'));
  p.classList.add('mark');
  focusReader(p);
  p.scrollIntoView({
    block: p.offsetHeight > innerHeight * .55 ? 'start' : 'center'
  });
}
function excerpt(a, i, len) {
  let t = a.raw[i];
  return '<p class="note">' + esc(t.slice(0, len)) + (t.length > len ? '……' : '') + ' <button onclick="noteJump(' + i + ')">对照原处</button></p>';
}
function article(k) {
  const a = C[k],
    v = a.v,
    g = G[a.g],
    pos = keys.indexOf(k),
    [title, body, j] = a.focus;
  const head = (n, t, s) => '<section class="unit" id="u' + n + '"><h3><span>0' + n + '</span>' + t + '</h3>' + s + '</section>';
  const sub = t => t ? '<h4>' + esc(t) + '</h4>' : '';
  const btn = (n, t) => '<button type="button" onclick="jumpSection(\'u' + n + '\')">' + t + '</button>';
  let w = '<article><small>' + go('v' + v, vn(v)) + '　／　' + k.slice(1) + '　·　' + esc(a.d) + (v >= 6 ? '　·　民间辑本' : '') + '</small><h2>' + esc(a.t) + '</h2>';
  w += '<div class="jumpbar">' + btn(1, '导读') + '<button onclick="noteJump(0)">读原文 ↓</button>' + btn(3, '解读') + btn(4, '对读') + '</div>';
  let caution = a.err || '';
  if (v > 1 && (!a.ed || a.ed === '？？？')) caution += ' 底本缺少出处说明，题署及记录来源待核。';
  const pic = n => a.slots?.[n] ? photo(a.slots[n]) : '';
  let lead = '<div class="opening">' + esc(a.p) + '</div>';
  if (caution) lead += '<div class="caution"><b>校读提示　</b>' + esc(caution) + (a.check ? ' ' + ref(a.check, '依据') : '') + '</div>';
  lead += (a.noRepeat ? '' : a.intro || para(a.guide[1])) + pic(-1) + sub('历史背景') + a.history.map(para).join('') + pic(-2);
  if (k == '604') lead += '<small>' + ref('https://cpc.people.com.cn/GB/64162/64164/4415986.html', '迁驻日期出处 · 中国共产党大事记（1937年）') + '</small>';
  if (a.bio.length) lead += sub('人物介绍') + '<dl class="people">' + a.bio.map(([n, b]) => '<div><dt>' + esc(n) + (a.loc[n] != null ? '<button class="inlineLink" onclick="noteJump(' + a.loc[n] + ')">原文第 ' + (a.loc[n] + 1) + ' 段 ↗</button>' : '<small>背景人物</small>') + '</dt><dd>' + esc(b) + '</dd></div>').join('') + '</dl>';
  w += head(1, '开篇导读', lead);
  let comment = '<h4 id="focusText">' + esc(title) + '</h4><p>' + esc(body) + ' <button class="inlineLink" onclick="readAt(' + j + ')">原文第 ' + (j + 1) + ' 段 ↗</button></p>';
  let deep = a.flowFirst ? a.flowFirst.replace('@@COMMENT@@', () => comment) : a.flow.map(([kind, t], n) => (kind === 'h' ? sub(t) : kind === 'focus' ? comment : para(t)) + pic(n)).join('');
  if (a.add) deep = deep.replace(comment, () => comment + para(a.add));
  let bridge = '';
  if (a.duo) {
    let [x, y, caption, note] = a.duo;
    bridge = '<h4 id="compareText">' + esc(caption) + '</h4><p>' + esc(note) + ' ' + [x, y].map(i => '<button class="inlineLink" onclick="readAt(' + i + ',\'compareText\')">第 ' + (i + 1) + ' 段 ↗</button>').join(' ') + '</p>';
  }
  const ending = '<p id="afterText">' + esc(a.after) + (a.endAt === j && !a.tail ? '' : ' <button class="inlineLink" onclick="readAt(' + a.endAt + ',\'afterText\')">原文第 ' + (a.endAt + 1) + ' 段 ↗</button>') + '</p>';
  if (bridge) {
    let pivot = comment + (a.add ? para(a.add) : '');
    deep = deep.replace(pivot, () => pivot + bridge);
  }
  if (a.flowFirst && deep.includes('<details')) deep = deep.replace('<details', () => ending + '<details');else if (a.endAt === j) deep = deep.replace(comment, () => comment + ending);else deep += ending;
  let related = '',
    used = new Set([k]);
  if (a.trail) {
    related += sub(a.trailTitle) + a.trail.map(([id, t, date, b]) => {
      used.add(id);
      return '<p><small>第' + num[+id[0] - 1] + '卷　' + esc(date) + '</small><br>' + (C[id] ? go('a' + id, t) : '<b>' + esc(t) + '</b>') + '<br>' + esc(b) + '</p>';
    }).join('');
  }
  for (let id of a.links) if (C[id] && !used.has(id)) {
    related += line(id);
    used.add(id);
  }
  if (!related) related += list(v).filter(id => id !== k && Math.abs(keys.indexOf(id) - pos) <= 2).map(line).join('');
  const rest = (g?.arts || []).filter(id => C[id] && !used.has(id));
  if (rest.length) related += blk('同一专题的其他篇目', rest.map(line).join(''));
  let refs = a.citations || '';
  if (a.ed && a.ed !== '？？？') refs += sub(v >= 6 ? '辑本题注' : '原书题注') + para(a.ed);
  if (a.parallel) {
    const [u, hit] = a.parallel;
    refs += '<div class="parallel">' + ref(u, hit ? '文句对读' : '同题检索') + ' <small>' + esc(new URL(u).hostname) + ' · ' + (hit ? '有相同文句，未作版本认证' : '仅作题名线索') + '</small></div>';
  }
  refs += '<div class="links">' + (a.src ? ref(a.src, '史料对照') : '') + (a.ref ? ref(a.ref, '专题资料') : '') + (g?.evs ? ref(g.background[1], g.background[0]) + g.evs.map(i => ref(cal[i][4], cal[i][2])).join('') + (g.add ? ref(g.add[1], g.add[0]) : '') : '') + '</div>' + sources(v);
  let orig = '';
  if (a.toc?.length) orig += blk('分节定位', '<div class="sec">' + a.toc.map(([n, t]) => '<button onclick="noteJump(' + n + ')">' + esc(t) + '</button>').join('') + '</div>');
  w += head(2, '原文与注释', orig + original(k));
  w += head(3, '深入解读', deep);
  w += head(4, '延伸对读', blk('关联篇目', related) + chronology(k) + blk('版本与出处', refs));
  return w + '<div class="goto">' + (pos > 0 ? go('a' + keys[pos - 1], '← 上一篇') : '') + go('v' + v, '分卷目录') + (pos < keys.length - 1 ? go('a' + keys[pos + 1], '下一篇 →') : '') + '</div></article>';
}
function evrow(e) {
  return '<div class="ev"><small>' + e[1] + '</small><b>' + esc(e[2]) + '</b>' + para(e[3]) + '<small>' + ref(e[4], new URL(e[4]).hostname) + '</small></div>';
}
function chronology(k) {
  let a = C[k],
    date = a.ym,
    i = ordered.indexOf(k),
    unit = date % 10000 === 0 ? 10000 : date % 100 === 0 ? 100 : 1;
  let prior = cal.filter(e => e[0] < date && !(e[0] % 100 === 0 && Math.floor(e[0] / 100) === Math.floor(date / 100))).slice(-2),
    same = cal.filter(e => Math.floor(e[0] / unit) === Math.floor(date / unit) || e[0] % 100 === 0 && Math.floor(e[0] / 100) === Math.floor(date / 100)),
    later = cal.filter(e => e[0] > date && !same.includes(e)).slice(0, 2);
  let row = '<div class="clock">' + prior.map(evrow).join('') + '<div class="now"><small>底本题署　／　' + esc(a.d) + '</small><b>' + esc(a.t) + '</b></div>' + (same.length ? '<small>同一时期　·　月份相同不代表事情发生在写作前</small>' + same.map(evrow).join('') : '') + '</div>';
  if (a.span) row = '<small>合编或多日期材料，以题署中的首个时间定位。下列前后均相对这个起点。</small>' + row;
  if (later.length) row += blk('接下来发生了什么', later.map(evrow).join(''));
  return blk('写作前后　／　' + Math.floor(date / 10000) + ' 年', row, false) + blk('按题署日期相邻的文章', ordered.slice(Math.max(i - 2, 0), i + 3).filter(j => j !== k).map(line).join('') + '<small>按题署起始年月排序，非发表先后。卷内保留选集原序。</small>');
}
function calendar() {
  let ys = [...new Set(ordered.map(k => Math.floor(C[k].ym / 10000)))];
  M.innerHTML = '<h2>按年代读</h2><p class="quiet">按底本所署首个时间排列。只有月份的篇章置于月初；同一天的几篇依卷内次序排列。</p><select id="year">' + ys.map(y => '<option>' + y + '</option>').join('') + '</select><div id="cy"></div>';
  let sel = $('#year');
  sel.setAttribute('aria-label','按年份浏览');
  sel.value = ys.includes(year) ? year : ys[0];
  sel.onchange = () => {
    year = +sel.value;
    let items = ordered.filter(k => Math.floor(C[k].ym / 10000) === year),
      ee = cal.filter(e => Math.floor(e[0] / 10000) === year);
    $('#cy').innerHTML = '<h3>' + year + ' 年　·　' + items.length + ' 篇</h3>' + ee.map(evrow).join('') + items.map(line).join('');
  };
  sel.onchange();
}
let year = 0;
function fullsearch() {
  M.innerHTML = '<h2>全书检索</h2><input type="search" id="q" placeholder="例：重庆谈判、白求恩、庐山会议"><p class="quiet">匹配题名、导读、原文和注释。年份也可输入阿拉伯数字。点击原文命中段落即可定位。</p><div id="results"></div>';
  let box = $('#q'),
    timer;
  box.value = query;
  box.setAttribute('aria-label', '全书检索')
  let tick = async () => {
    query = box.value.trim();
    let q = query.replace(/[0-9]/g, x => '〇一二三四五六七八九'[x]),
      hits = [],
      mark = t => {
        let i = t.indexOf(query);
        if (i < 0) i = t.replace(/[○零O]/g, '〇').indexOf(q);
        return i;
      },
      snippet = t => {
        let i = mark(t);
        return (i > 24 ? '…' : '') + esc(t.slice(Math.max(0, i - 24), i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length, i + q.length + 48)) + '…';
      };
    if (!query) {
      $('#results').innerHTML = '<small>可输入正文中记得的半句话。</small>';
      return;
    }
    const submitted = query;
    $('#results').innerHTML = '<small role="status">正在检索七卷…</small>';
    try {
      await ensureAll();
    } catch {
      if ($('#q') === box && submitted === box.value.trim()) {
        errorMessage($('#results'), tick, '部分书稿未能载入');
      }
      return;
    }
    if ($('#q') !== box || submitted !== box.value.trim()) return;
    for (let k of keys) {
      let a = C[k],
        intro = [a.t, a.d, a.p, ...(a.essay || []), ...(a.brief || []), ...(a.guide || []), ...(a.extra || []), a.trailTitle || "", ...(G[a.g]?.pars || []), ...(a.bio || []).flat(), a.index || ''].find(t => mark(t) >= 0),
        j = a.raw.findIndex(t => mark(t) >= 0);
      if (intro || j >= 0) {
        let out = line(k);
        if (intro) out += '<small>' + snippet(intro) + '</small>';
        if (j >= 0) out += '<p class="note"><a href="#a' + k + '-' + j + '">原文定位　' + snippet(a.raw[j]) + '</a></p>';
        hits.push([mark(a.t) >= 0 ? 0 : j >= 0 ? 1 : 2, out]);
      }
    }
    $('#results').innerHTML = '<small role="status">' + hits.length + (hits.length ? ' 条 · 标题命中优先' : ' 条 · 请换一个关键词试试') + '</small>' + hits.sort((a, b) => a[0] - b[0]).map(x => x[1]).join('');
  };
  box.oninput = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if ($('#q') === box) tick();
    }, 180);
  };
  tick();
  box.focus();
}
let query = '';
function atlas() {
  let w = '<h2>图录与地图</h2><p>图录按收录卷归类，同一幅图只列一次。地图依原制图者的图例与年代解读。图源包含转载，摄影日期与版权归属以馆藏记录为准。</p>';
  let seen = new Set();
  for (let m of [0, 1, 2]) {
    let z = '';
    for (let v of vs) {
      let ids = Object.values(G).filter(g => g.v === v).flatMap(g => g.photos).filter(id => {
        if (seen.has(id) || (held(id) ? 2 : P[id][0].startsWith('图·') ? 1 : 0) !== m) return false;
        seen.add(id);
        return true;
      });
      if (ids.length) z += blk(vn(v) + '　·　' + ids.length + ' 幅', grid(ids));
    }
    if (z) w += '<h3>' + ['照片、报刊和文献', '地图与形势图', '待考图档 · 不作正文证据'][m] + '</h3>' + z;
  }
  return w;
}
function jumpSection(id) {
  let s = document.getElementById(id);
  if (!s) return;
  let d = s.closest('details');
  if (d) d.open = true;
  focusReader(s.querySelector('h3') || s);
  s.scrollIntoView();
}
