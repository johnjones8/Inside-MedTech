"""Inside MedTech site judge.

Opens every page in a real browser at three widths and checks four things:
  1. Function: console errors, failed requests, broken links and anchors, dead buttons, controls that
     do nothing, sliders whose readout never changes, quiz answers that give no feedback.
  2. Accessibility: one h1, names on controls, alt text, contrast, focus visibility, target size,
     heading order, duplicate ids, broken ARIA references.
  3. Craft: horizontal overflow, off-grid spacing, how many radii / font sizes / colors are in use,
     z-index values, transition: all.
  4. AI-template tells: gradients, glows, glass blur, tracked uppercase labels, emoji, exclamation
     marks, headline periods, heavy headline weights, looping animation, pill badges, nested cards.

Usage:  python3 tools/judge/judge.py http://localhost:8765/ [page.html ...]
Writes tools/judge/report.md and tools/judge/report.json. Exit code 1 if anything is marked "fail".
Needs Python Playwright and Chrome (set CHROME to its path if it is not /usr/bin/google-chrome).
"""
import json, os, re, sys, time, urllib.request, urllib.error
from urllib.parse import urljoin, urlparse
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PAGES = ['index.html', 'learning-library.html', 'pulse-oximeter.html', 'pulse-oximeter-explorer.html',
         'lab-light.html', 'ppg-signal-explorer.html', 'lab-noise.html', 'lab-filter.html', 'lab-calibration.html',
         'engineering-concepts.html', 'engineering-concepts.html#ppg', 'engineering-concepts.html#beer-lambert',
         'engineering-concepts.html#signal-processing', 'about.html', '404.html']
WIDTHS = [(1440, 900), (820, 1180), (390, 844), (320, 640)]  # 320 also stands in for 200% zoom (WCAG 1.4.10 reflow)
IGNORE_HOSTS = ('gc.zgo.at', 'goatcounter.com', 'forms.gle', 'docs.google.com', 'accounts.google.com')

STATIC_JS = r"""
() => {
  const out = [];
  const add = (sev, kind, el, msg) => out.push({sev, kind, msg, el: el ? (el.outerHTML||'').replace(/\s+/g,' ').slice(0,150) : ''});
  { const bar = document.querySelector('.nav__bar'); if (bar) { const kids=[...bar.children].filter(k=>getComputedStyle(k).display!=='none'); const tops=new Set(kids.map(k=>Math.round(k.getBoundingClientRect().top/8))); if (tops.size>1) add('fail','craft',bar,'header wraps onto two rows (logo and menu do not fit)'); } }
  const vis = el => { const s = getComputedStyle(el); const r = el.getBoundingClientRect();
    return s.display!=='none' && s.visibility!=='hidden' && +s.opacity!==0 && (r.width>0||r.height>0) && !el.closest('[hidden],[aria-hidden=true]'); };
  const name = el => {
    if (el.getAttribute('aria-label')) return el.getAttribute('aria-label').trim();
    if (el.getAttribute('aria-labelledby')) return el.getAttribute('aria-labelledby').split(/\s+/).map(i=>document.getElementById(i)?.textContent||'').join(' ').trim();
    if (el.id) { const l = document.querySelector(`label[for="${el.id}"]`); if (l) return l.textContent.trim(); }
    if (el.closest('label')) return el.closest('label').textContent.trim();
    if (el.title) return el.title;
    return (el.textContent||'').trim() || (el.querySelector('img[alt]')?.alt||'');
  };
  const W = document.documentElement.clientWidth;
  /* ---- document basics ---- */
  if (!document.documentElement.lang) add('fail','meta',null,'<html> has no lang');
  if (!document.title || document.title.length < 10) add('fail','meta',null,'missing or short <title>');
  const md = document.querySelector('meta[name=description]'); if (!md || (md.content||'').length < 50) add('warn','meta',null,'missing or short meta description');
  if (!document.querySelector('meta[property="og:image"]')) add('warn','meta',null,'no og:image (blank share card)');
  if (!document.querySelector('link[rel=icon]')) add('warn','meta',null,'no favicon');
  if (document.querySelectorAll('main').length !== 1) add('fail','a11y',null,'main landmark count = '+document.querySelectorAll('main').length);
  const h1 = [...document.querySelectorAll('h1')].filter(vis); if (h1.length !== 1) add('fail','a11y',null,'visible h1 count = '+h1.length);
  let prev = 0; [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(vis).forEach(h => { const l = +h.tagName[1]; if (prev && l > prev+1) add('warn','a11y',h,`heading level skips h${prev} to h${l}`); prev = l; });
  const ids = {}; document.querySelectorAll('[id]').forEach(e => ids[e.id] = (ids[e.id]||0)+1);
  Object.entries(ids).filter(([k,v])=>v>1).forEach(([k])=>add('fail','a11y',null,'duplicate id #'+k));
  document.querySelectorAll('[aria-labelledby],[aria-describedby],[aria-controls],label[for],output[for]').forEach(e => {
    ['aria-labelledby','aria-describedby','aria-controls','for'].forEach(a => { const v = e.getAttribute(a); if (!v) return;
      v.split(/\s+/).forEach(i => { if (!document.getElementById(i)) add('fail','a11y',e,`${a} points to missing #${i}`); }); }); });
  document.querySelectorAll('button,a[href],input:not([type=hidden]),select,textarea,[role=button],[role=slider],[tabindex]:not([tabindex="-1"])').forEach(e => {
    if (!vis(e)) return; if (!name(e)) add('fail','a11y',e,'control has no accessible name'); });
  document.querySelectorAll('img').forEach(i => { if (!i.hasAttribute('alt')) add('fail','a11y',i,'img without alt'); });
  document.querySelectorAll('svg').forEach(s => { if (s.closest('[aria-hidden=true]')||s.getAttribute('aria-hidden')==='true'||s.closest('button,a')) return;
    const nm = s.getAttribute('aria-label')||s.getAttribute('aria-labelledby')||s.querySelector(':scope > title'); if (!nm && vis(s)) add('warn','a11y',s,'svg neither named nor hidden'); });
  document.querySelectorAll('canvas').forEach(c => { if (!c.getAttribute('aria-label') && c.getAttribute('aria-hidden')!=='true' && !c.closest('[aria-label],[role=img]')) add('warn','a11y',c,'canvas without label'); });
  document.querySelectorAll('[aria-hidden=true] a[href],[aria-hidden=true] button,[aria-hidden=true] input').forEach(e => add('fail','a11y',e,'focusable element inside aria-hidden'));
  document.querySelectorAll('a[target=_blank]').forEach(a => { if (!/noopener/.test(a.rel)) add('fail','security',a,'target=_blank without rel=noopener');
    if (!/new tab|new window/i.test(a.textContent+(a.getAttribute('aria-label')||''))) add('warn','a11y',a,'opens a new tab without saying so'); });
  document.querySelectorAll('a').forEach(a => { const h = a.getAttribute('href'); if (h===null) return;
    if (h==='#' || h==='' || /^javascript:/i.test(h)) add('fail','function',a,'link goes nowhere (href="'+h+'")'); });
  document.querySelectorAll('div[onclick],span[onclick]').forEach(e => add('fail','a11y',e,'clickable div/span instead of a button'));
  document.querySelectorAll('th').forEach(th => { if (!th.textContent.trim() && !th.getAttribute('aria-label')) add('warn','a11y',th,'empty table header cell'); });
  document.querySelectorAll('input:not([type=hidden]),select,textarea').forEach(e => { if (!name(e)) add('fail','a11y',e,'form field without label'); });
  /* ---- contrast ---- */
  const parse = c => { const m = (c||'').match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}; };
  const lum = ({r,g,b}) => { const f = v => { v/=255; return v<=.03928? v/12.92 : Math.pow((v+.055)/1.055, 2.4); }; return .2126*f(r)+.7152*f(g)+.0722*f(b); };
  const bgOf = el => { for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage !== 'none' && !/url\(/.test(s.backgroundImage)) return null; const c = parse(s.backgroundColor); if (c && c.a > 0.5) return c; } return {r:255,g:255,b:255,a:1}; };
  const ratio = (a,b) => { const L1 = lum(a), L2 = lum(b); return (Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05); };
  const seen = new Set();
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (tw.nextNode()) { const t = tw.currentNode; if (!t.textContent.trim()) continue; const el = t.parentElement;
    if (!el || seen.has(el) || !vis(el) || el.closest('svg,.sr,noscript')) continue; seen.add(el);
    const s = getComputedStyle(el); const fg = parse(s.color); if (!fg) continue; const b = bgOf(el); if (!b) continue;
    const cr = ratio(fg,b); const size = parseFloat(s.fontSize), bold = +s.fontWeight >= 700; const large = size >= 24 || (bold && size >= 18.66);
    if (cr < (large ? 3 : 4.5)) add('fail','a11y',el,`text contrast ${cr.toFixed(2)}:1 (${s.color} on rgb(${b.r},${b.g},${b.b}) at ${size}px)`);
    if (size < 12 && !el.closest('svg')) add('warn','craft',el,`text smaller than 12px (${size}px)`); }
  /* ---- target size ---- */
  document.querySelectorAll('button,a[href],input,select,[role=button]').forEach(e => { if (!vis(e) || e.classList.contains('skip')) return; const r = e.getBoundingClientRect();
    if (e.tagName==='A' && e.closest('p,li,td,figcaption,dd,small')) return;
    if (e.type==='radio' && e.closest('label')) { const l = e.closest('label').getBoundingClientRect(); if (l.height>=24) return; }
    if (r.width < 24 || r.height < 24) add('fail','a11y',e,`target ${Math.round(r.width)}x${Math.round(r.height)}px is under 24px`);
    else if (W < 600 && r.height < 40 && !(e.tagName==='A' && getComputedStyle(e).display==='inline')) add('warn','a11y',e,`touch target ${Math.round(r.height)}px tall on a phone`); });
  /* ---- overflow ---- */
  const ow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (ow > 1) { add('fail','craft',null,`page scrolls sideways by ${ow}px`);
    [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.right > W+1 && r.width>0 && getComputedStyle(e).position!=='fixed' && !e.closest('[style*=overflow],.chain,.sp'); }).slice(0,4).forEach(e => add('fail','craft',e,'element sticks out past the right edge')); }
  /* ---- AI-template tells and craft stats ---- */
  const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{1F000}-\u{1F2FF}]/u;
  const radii = new Set(), sizes = new Set(), colors = new Set(), zs = new Set(); let offgrid = 0, offEx = [];
  document.querySelectorAll('body *').forEach(e => { if (!vis(e) || e.closest('svg') || e.tagName==='svg') return; const s = getComputedStyle(e);
    if (/gradient\(/.test(s.backgroundImage) && !e.closest('[data-allow-gradient]')) add('warn','tell',e,'gradient background');
    if (/gradient\(/.test(s.backgroundImage) && s.webkitBackgroundClip==='text') add('fail','tell',e,'gradient text');
    if (s.backdropFilter && s.backdropFilter!=='none') add('warn','tell',e,'backdrop blur (glass panel)');
    if (s.boxShadow!=='none') { const m = s.boxShadow.match(/rgba?\([^)]+\)/g)||[]; m.forEach(c => { const p = parse(c); if (p && p.a>0.15 && Math.max(p.r,p.g,p.b)-Math.min(p.r,p.g,p.b) > 60 && !(p.r===p.g&&p.g===p.b)) add('warn','tell',e,'colored shadow or glow ('+c+')'); }); }
    if (s.textTransform==='uppercase' && parseFloat(s.letterSpacing)/parseFloat(s.fontSize) > 0.04 && (e.textContent||'').trim()) add('warn','tell',e,'tracked uppercase label');
    if (s.animationIterationCount==='infinite' && s.animationName!=='none') add('warn','tell',e,'looping animation ('+s.animationName+')');
    if (/\ball\b/.test(s.transitionProperty) && parseFloat(s.transitionDuration)>0) add('warn','craft',e,'transition: all');
    if (/H[1-3]/.test(e.tagName) && +s.fontWeight >= 700) add('warn','tell',e,'heavy headline weight '+s.fontWeight);
    const r = s.borderTopLeftRadius; if (r && r!=='0px') radii.add(r);
    if (e.childNodes.length && [...e.childNodes].some(n=>n.nodeType===3 && n.textContent.trim())) { sizes.add(s.fontSize); colors.add(s.color); }
    if (s.zIndex!=='auto' && s.position!=='static') zs.add(s.zIndex);
    ['paddingTop','paddingRight','paddingBottom','paddingLeft','marginTop','marginBottom','rowGap','columnGap'].forEach(k => { const v = parseFloat(s[k]); if (v > 2 && Math.abs(v - Math.round(v/4)*4) > 0.6) { offgrid++; if (offEx.length<6) offEx.push(`${e.tagName.toLowerCase()}.${(e.className&&e.className.baseVal===undefined?e.className:'').toString().split(' ')[0]} ${k}=${v}px`); } });
    /* a card inside a card: two nested boxes that both have a border or background and a radius */
    const boxed = x => { const t = getComputedStyle(x); return t.borderTopLeftRadius!=='0px' && (t.borderTopStyle!=='none' || (parse(t.backgroundColor)||{a:0}).a>0) && x.getBoundingClientRect().width>220; };
    if (boxed(e) && e.parentElement && e.parentElement.closest('*') && [...(function*(){let p=e.parentElement;let n=0;while(p&&n<4){yield p;p=p.parentElement;n++}})()].some(p=>p!==document.body&&boxed(p)) && e.children.length>1 && e.getBoundingClientRect().height>120) add('info','tell',e,'boxed panel inside another boxed panel');
  });
  if (offgrid) add('info','craft',null,`${offgrid} spacing values off the 4px grid, e.g. ${offEx.join('; ')}`);
  add('info','stats',null,`radii in use: ${[...radii].sort().join(' ')}`);
  add('info','stats',null,`font sizes in use: ${[...sizes].map(parseFloat).sort((a,b)=>a-b).join(' ')}`);
  add('info','stats',null,`text colors in use: ${colors.size}`);
  if (zs.size) add('info','stats',null,`z-index values: ${[...zs].join(' ')}`);
  /* copy tells */
  const t2 = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (t2.nextNode()) { const n = t2.currentNode; const el = n.parentElement; if (!el || el.closest('script,style,noscript,svg') || !vis(el)) continue; const s = n.textContent;
    if (emoji.test(s)) add('warn','tell',el,'emoji in interface text');
    if (/!\s*$|!\s+[A-Z]/.test(s) && !el.closest('code,pre,.math,.calc')) add('warn','tell',el,'exclamation mark in copy'); }
  document.querySelectorAll('h1,h2,h3,button,.btn,.btn2,figcaption .ft,legend').forEach(h => { if (!vis(h)) return; const t = (h.textContent||'').trim(); if (/[^.][.]$/.test(t) && !/\.\.\.$/.test(t) && t.split(/[.!?]\s/).length < 2) add('warn','tell',h,'heading or button ends with a period'); });
  if (/(lorem ipsum|company name|your name here|coming soon!)/i.test(document.body.innerText)) add('fail','tell',null,'placeholder text on the page');
  return out;
}
"""

def http_ok(url, cache={}):
    if url in cache: return cache[url]
    try:
        with urllib.request.urlopen(url, timeout=10) as r: ok = r.status
    except urllib.error.HTTPError as e: ok = e.code
    except Exception as e: ok = str(e)
    cache[url] = ok; return ok

def main():
    base = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/'
    pages = sys.argv[2:] or PAGES
    issues = []  # dicts: page, width, sev, kind, msg, el
    def log(page, width, sev, kind, msg, el=''):
        issues.append(dict(page=page, width=width, sev=sev, kind=kind, msg=msg, el=el))
    tested = {'buttons': 0, 'links': 0, 'sliders': 0, 'radios': 0, 'selects': 0, 'pages': 0}
    titles, descs = {}, {}
    chrome = os.environ.get('CHROME', '/usr/bin/google-chrome')
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=chrome, args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        for (w, h) in WIDTHS:
            ctx = b.new_context(viewport={'width': w, 'height': h}, is_mobile=w < 600, has_touch=w < 600)
            if w == 320: pages_here = [p for p in pages if '#' not in p]
            else: pages_here = pages
            pg = ctx.new_page()
            errs, fails = [], []
            pg.on('pageerror', lambda e: errs.append('JS error: ' + str(e).split('\n')[0]))
            pg.on('console', lambda m: m.type == 'error' and not any(x in m.text for x in ('ERR_TUNNEL', 'ERR_CONNECTION', 'net::', 'Failed to load resource')) and errs.append('console: ' + m.text[:200]))
            pg.on('requestfailed', lambda r: not any(x in r.url for x in IGNORE_HOSTS) and fails.append(r.url))
            pg.on('response', lambda r: r.status >= 400 and not any(x in r.url for x in IGNORE_HOSTS) and fails.append(f'{r.status} {r.url}'))
            for name in pages_here:
                errs.clear(); fails.clear(); tested['pages'] += 1
                pg.goto('about:blank')  # fresh load, so hash routes are not same-document navigations
                pg.goto(base + name, wait_until='load'); pg.wait_for_timeout(700)
                if w == 1440:
                    t = pg.title(); titles.setdefault(t, []).append(name)
                    d = pg.evaluate("document.querySelector('meta[name=description]')?.content||''"); descs.setdefault(d, []).append(name)
                for r in pg.evaluate(STATIC_JS):
                    log(name, w, r['sev'], r['kind'], r['msg'], r['el'])
                # keyboard focus visibility on the first 50 tab stops
                pg.add_style_tag(content='html{scroll-behavior:auto!important}')
                pg.evaluate('window.scrollTo(0,0)'); pg.keyboard.press('Tab')
                first = pg.evaluate("document.activeElement && document.activeElement.className")
                if w == 1440 and first != 'skip': log(name, w, 'warn', 'a11y', f'first Tab stop is not the skip link ({first})')
                bad = set()
                for _ in range(50):
                    info = pg.evaluate("""() => { const e = document.activeElement; if (!e || e===document.body) return null; const s = getComputedStyle(e);
                      const r = e.getBoundingClientRect();
                      return {d: e.tagName+':'+(e.textContent||e.id||e.getAttribute('aria-label')||'').trim().slice(0,40), ol: s.outlineStyle!=='none' && parseFloat(s.outlineWidth)>0, sh: s.boxShadow!=='none',
                        off: r.bottom < 0 || r.top > innerHeight,
                        hid: (() => { const n = document.querySelector('.nav'); if (!n || e.closest('.nav') || r.width===0) return false;
                          const x = Math.min(Math.max(r.left + r.width/2, 1), innerWidth-1), y = Math.min(Math.max(r.top + Math.min(r.height/2, 12), 1), innerHeight-1);
                          const top = document.elementFromPoint(x, y); return !!(top && n.contains(top)); })()}; }""")
                    if info and not (info['ol'] or info['sh']): bad.add(info['d'])
                    if info and info['off']: bad.add('scrolled out of view: ' + info['d'])
                    if info and info.get('hid'): bad.add('hidden under the sticky header (WCAG 2.4.11): ' + info['d'])
                    pg.keyboard.press('Tab')
                for d in sorted(bad): log(name, w, 'fail', 'a11y', 'keyboard focus not visible: ' + d)
                # links: every internal link resolves, and its #anchor exists
                if w == 1440:
                    links = pg.evaluate("[...document.querySelectorAll('a[href]')].map(a=>a.href)")
                    for href in sorted(set(links)):
                        tested['links'] += 1
                        u = urlparse(href)
                        if u.scheme in ('mailto', 'tel'): continue
                        if not href.startswith(base):
                            if any(x in href for x in IGNORE_HOSTS): continue
                            continue  # outside links are not fetched from the sandbox
                        target = href.split('#')[0]
                        st = http_ok(target)
                        if st != 200: log(name, w, 'fail', 'function', f'broken link {href} ({st})'); continue
                        frag = u.fragment
                        if frag:
                            q = ctx.new_page(); q.goto(href, wait_until='load'); q.wait_for_timeout(500)
                            ok = q.evaluate(f"!!document.getElementById({json.dumps(frag)}) || (location.pathname.endsWith('engineering-concepts.html') && !!document.querySelector('#h1'))")
                            q.close()
                            if not ok: log(name, w, 'fail', 'function', f'link to missing anchor {href}')
                # every button: fresh page, click it, something must change
                n_btn = pg.evaluate("[...document.querySelectorAll('button')].length") if w == 1440 else 0
                for i in range(n_btn):
                    pg.goto(base + name, wait_until='load'); pg.wait_for_timeout(350)
                    errs.clear()
                    info = pg.evaluate(f"""(i) => {{ const b = document.querySelectorAll('button')[i]; if (!b) return null; const s = getComputedStyle(b), r = b.getBoundingClientRect();
                        const vis = s.display!=='none' && s.visibility!=='hidden' && r.width>0 && !b.closest('[hidden]'); return {{vis, dis: b.disabled, txt: (b.textContent||b.getAttribute('aria-label')||'').trim().slice(0,50)}}; }}""", i)
                    if not info or not info['vis'] or info['dis']: continue
                    tested['buttons'] += 1
                    before = pg.evaluate("""(i) => { window.__mut = 0; const o = new MutationObserver(m => window.__mut += m.length); o.observe(document.body,{subtree:true,childList:true,attributes:true,characterData:true});
                        window.__scroll = scrollY; return location.href; }""", i)
                    try:
                        loc = pg.locator('button').nth(i); loc.scroll_into_view_if_needed(timeout=2000); loc.click(timeout=3000)
                    except Exception as e:
                        log(name, w, 'fail', 'function', f'button "{info["txt"]}" could not be clicked ({str(e).splitlines()[0][:90]})'); continue
                    pg.wait_for_timeout(450)
                    try: after = pg.evaluate("({mut: window.__mut||0, href: location.href, scrolled: Math.abs(scrollY-(window.__scroll||0))>5})")
                    except Exception: after = {'mut': 1, 'href': 'navigated', 'scrolled': False}
                    if after['mut'] == 0 and after['href'] == before and not after['scrolled']:
                        log(name, w, 'fail', 'function', f'button "{info["txt"]}" did nothing visible')
                    for e in errs: log(name, w, 'fail', 'function', f'after clicking "{info["txt"]}": {e}')
                # sliders: Home and End must change their readout
                pg.goto(base + name, wait_until='load'); pg.wait_for_timeout(400)
                for sid in pg.evaluate("[...document.querySelectorAll('input[type=range]')].filter(i=>i.offsetParent).map(i=>i.id)"):
                    tested['sliders'] += 1
                    out = f"document.querySelector('output[for=\"{sid}\"]')||document.getElementById('{sid}').parentElement.querySelector('output')"
                    pg.focus('#' + sid); pg.keyboard.press('Home'); pg.wait_for_timeout(120)
                    a = pg.evaluate(f"({out})?.textContent"); pg.keyboard.press('End'); pg.wait_for_timeout(120)
                    z = pg.evaluate(f"({out})?.textContent")
                    if a is None: log(name, w, 'warn', 'function', f'slider #{sid} has no visible readout')
                    elif a == z: log(name, w, 'fail', 'function', f'slider #{sid} readout did not change ({a})')
                    vt = pg.evaluate(f"document.getElementById('{sid}').getAttribute('aria-valuetext')")
                    if not vt: log(name, w, 'warn', 'a11y', f'slider #{sid} has no aria-valuetext')
                    pg.keyboard.press('Home')
                for e in errs: log(name, w, 'fail', 'function', 'while moving sliders: ' + e)
                # quiz answers: the first option of each question must produce feedback
                qs = pg.evaluate("[...new Set([...document.querySelectorAll('input[type=radio]')].map(r=>r.name))]")
                for qn in qs[:8]:
                    tested['radios'] += 1
                    pg.locator(f'input[name="{qn}"]').first.check(force=True); pg.wait_for_timeout(120)
                    fb = pg.evaluate(f"(document.querySelector('input[name=\"{qn}\"]').closest('fieldset')?.querySelector('[role=status],.qfb')?.textContent||'').trim()")
                    if not fb: log(name, w, 'fail', 'function', f'quiz question {qn} gave no feedback')
                for sel in pg.evaluate("[...document.querySelectorAll('select')].filter(s=>s.offsetParent).map((s,i)=>i)"):
                    tested['selects'] += 1
                    loc = pg.locator('select').nth(sel); opts = loc.evaluate("s=>[...s.options].map(o=>o.value)")
                    if len(opts) > 1: loc.select_option(opts[-1]); pg.wait_for_timeout(150)
                for e in errs: log(name, w, 'fail', 'function', 'during form tests: ' + e)
                for e in sorted(set(fails)): log(name, w, 'fail', 'function', 'request failed: ' + e)
            # mobile menu
            if w < 600:
                pg.goto(base + 'index.html'); pg.wait_for_timeout(300)
                if pg.locator('.nav__toggle').count():
                    pg.click('.nav__toggle'); pg.wait_for_timeout(200)
                    if not pg.locator('#menu').is_visible(): log('all', w, 'fail', 'function', 'menu button does not open the menu')
                    pg.keyboard.press('Escape'); pg.wait_for_timeout(150)
                    if pg.locator('#menu').is_visible(): log('all', w, 'warn', 'function', 'Escape does not close the menu')
            ctx.close()
        b.close()
    for t, ps in titles.items():
        if len(set(p.split('#')[0] for p in ps)) > 1: log(', '.join(ps), 1440, 'fail', 'meta', f'same <title> on several pages: "{t}"')
    for d, ps in descs.items():
        if d and len(set(p.split('#')[0] for p in ps)) > 1: log(', '.join(ps), 1440, 'warn', 'meta', 'same meta description on several pages')
    # de-duplicate identical findings across widths
    merged = {}
    for it in issues:
        k = (it['page'], it['sev'], it['kind'], it['msg'], it['el'])
        merged.setdefault(k, dict(it, widths=[]))['widths'].append(it['width'])
    rows = sorted(merged.values(), key=lambda r: ({'fail': 0, 'warn': 1, 'info': 2}[r['sev']], r['page'], r['kind']))
    nfail = sum(r['sev'] == 'fail' for r in rows); nwarn = sum(r['sev'] == 'warn' for r in rows)
    json.dump(dict(tested=tested, issues=rows), open(os.path.join(HERE, 'report.json'), 'w'), indent=1)
    with open(os.path.join(HERE, 'report.md'), 'w') as f:
        f.write(f"# Site judge report\n\n{time.strftime('%Y-%m-%d %H:%M')}. Pages: {len(pages)} at widths {', '.join(str(w) for w,_ in WIDTHS)}.\n\n")
        f.write(f"Tested {tested['buttons']} button clicks, {tested['links']} links, {tested['sliders']} sliders, {tested['radios']} quiz questions, {tested['selects']} selects.\n\n")
        f.write(f"**{nfail} failures, {nwarn} warnings.**\n\n")
        for sev in ('fail', 'warn', 'info'):
            rs = [r for r in rows if r['sev'] == sev]
            if not rs: continue
            f.write(f"## {sev}\n\n")
            for r in rs:
                f.write(f"- **{r['page']}** ({'/'.join(str(x) for x in sorted(set(r['widths'])))}) [{r['kind']}] {r['msg']}" + (f"  `{r['el'][:110]}`" if r['el'] else '') + "\n")
            f.write('\n')
    print(f"{nfail} failures, {nwarn} warnings. Tested: {tested}")
    sys.exit(1 if nfail else 0)

if __name__ == '__main__':
    main()
