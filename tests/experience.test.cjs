const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = process.argv[2] || path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scriptFile = html.match(/<script src="\.\/(entry-[a-f0-9]+\.js)"/)[1];
const source = fs.readFileSync(path.join(root, scriptFile), 'utf8');

function harness(storage = new Map()) {
  const elements = new Map();
  const element = key => {
    if (!elements.has(key)) elements.set(key, {
      innerHTML: '', textContent: '', open: false, hidden: false, checked: false,
      showModal() { this.open = true; }, close() { this.open = false; },
      querySelectorAll() { return []; }, addEventListener() {},
    });
    return elements.get(key);
  };
  const context = vm.createContext({
    window: { scrollTo() {} }, console, setTimeout: () => 1, clearTimeout() {},
    document: { getElementById: element, querySelector: element, addEventListener() {} },
    sessionStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: key => storage.delete(key),
    },
  });
  // In-process model test: do not start the arrival/declaration UI or contact the website.
  const last = 'S.world.arrival()';
  assert.equal(source.split(last).length, 2);
  vm.runInContext(source.replace(last, `S.regression = {
    action, advance, flow, link, people, sample, input, saveScratch,
    resume, render, validAnswers, profileComplete, clearScratch,
    get draft() { return draft; }, get view() { return view; }
  }`), context);
  return { app: context.window.SincereMatch.regression, storage, element };
}

test('GitHub Pages uses relative assets and no data submission', () => {
  assert.match(html, /免费体验 · 暂未开放真人匹配/);
  assert.match(html, /connect-src 'none'; form-action 'none'/);
  for (const asset of [scriptFile, 'lake.webp', 'portraits.webp', 'seasons.webp', 'stories.webp']) {
    assert(fs.statSync(path.join(root, asset)).size > 0, asset);
  }
});

test('custom answer selection survives reload, empty and filled', () => {
  const { app, storage } = harness();
  const custom = { name: 'custom-goal', value: '', disabled: false };
  const select = { name: 'goal', tagName: 'SELECT', value: '其他', nextElementSibling: custom };
  app.input(select);
  app.input(custom);
  app.input({ name: 'name', value: '回归虚构昵称' });
  app.saveScratch();
  const fresh = harness(storage);
  fresh.app.resume();
  assert.equal(fresh.app.draft.goal, '其他');
  assert.equal(fresh.app.draft.name, '回归虚构昵称');
  custom.value = '先通过共同兴趣了解';
  fresh.app.input(custom);
  fresh.app.saveScratch();
  const later = harness(storage);
  later.app.resume();
  assert.equal(later.app.draft.goal, '先通过共同兴趣了解');
  later.app.clearScratch();
  assert.equal(storage.size, 0);
});

test('opening and leaving the fictional mailbox preserves the original draft', () => {
  const { app, element, storage } = harness();
  app.input({ name: 'name', value: '来信回归昵称' });
  app.saveScratch();
  const before = [...storage.entries()];
  app.action('demo');
  assert.match(element('sheetBody').innerHTML, /人物、照片和微信号均为虚构/);
  app.action('begin');
  assert.match(element('sheetBody').innerHTML, /接受了你的邀请/);
  assert.match(element('sheetBody').innerHTML, /婉拒了你的邀请/);
  app.action('resumeDraft');
  assert.equal(app.view, 'edit');
  assert.equal(app.draft.name, '来信回归昵称');
  assert.deepEqual([...storage.entries()], before);
});

test('example contact appears only after staged consent; rejection stays closed', () => {
  const { app, element } = harness();
  app.action('begin');
  const [yes, no] = app.people;
  const rendered = p => {
    app.flow(p);
    return element('sheetBody').innerHTML;
  };
  assert.equal(app.link(no).step, 9);
  assert.doesNotMatch(rendered(no), /JH·示例|确认申请交换微信/);
  assert.equal(app.link(yes).step, 2);
  assert.doesNotMatch(rendered(yes), /南风 · 虚构照片|JH·示例/);
  app.advance(yes, 'agree');
  assert.equal(app.link(yes).step, 2, 'contact must not open before photo consent');
  app.advance(yes, 'photo');
  assert.equal(app.link(yes).step, 3);
  assert.doesNotMatch(rendered(yes), /南风 · 虚构照片|JH·示例/);
  app.advance(yes, 'allow');
  assert.match(rendered(yes), /南风 · 虚构照片/);
  assert.doesNotMatch(rendered(yes), /JH·示例/);
  app.advance(yes, 'interested');
  app.advance(yes, 'like');
  app.advance(yes, 'wechat');
  assert.equal(app.link(yes).step, 6);
  assert.doesNotMatch(rendered(yes), /JH·示例/);
  app.advance(yes, 'agree');
  assert.equal(app.link(yes).step, 8);
  assert.match(rendered(yes), /虚构号码，无法添加/);
  assert.doesNotMatch(rendered(yes), /支付 ¥/);
});

test('declining a photo or contact never opens the corresponding display', () => {
  for (const phase of ['photo', 'wechat']) {
    const { app, element } = harness();
    app.action('begin');
    const [p] = app.people;
    app.advance(p, 'photo');
    if (phase === 'wechat') for (const act of ['allow', 'interested', 'like', 'wechat']) app.advance(p, act);
    app.advance(p, 'decline');
    app.flow(p);
    assert.equal(app.link(p).step, 9);
    assert.doesNotMatch(element('sheetBody').innerHTML, /JH·示例|虚构照片/);
  }
});

test('profile and five-answer checks reject missing information', () => {
  const { app } = harness();
  assert.equal(app.profileComplete(app.sample), true);
  assert.equal(Boolean(app.profileComplete({ ...app.sample, city: '' })), false);
  assert.equal(app.validAnswers(app.sample), true);
  assert.equal(app.validAnswers({ ...app.sample, q4: '……' }), false);
  assert.equal(app.validAnswers({ ...app.sample, q4: '' }), false);
});

test('first notice takes five visible seconds and still requires scrolling to the end', () => {
  assert.match(html, /<progress id="read-progress" max="5"/);
  const elements = new Map();
  const element = id => {
    if (!elements.has(id)) elements.set(id, {
      checked: false, open: false,
      showModal() { this.open = true; },
      close() { this.open = false; this.onclose?.(); },
      reset() {}, focus() {},
    });
    return elements.get(id);
  };
  let now = 0;
  const listeners = new Map();
  const document = {
    hidden: false, addEventListener(name, fn) { listeners.set(name, fn); },
  };
  const S = { config: { USER_TERMS: [], PRIVACY_POLICY: [] } };
  const begin = source.indexOf('function arrival(){');
  const end = source.indexOf('async function photo(', begin);
  assert(begin >= 0 && end > begin);
  vm.runInNewContext(source.slice(begin, end) + '\narrival()', {
    $: element, S, document, performance: { now: () => now },
    setInterval: () => 1, clearInterval() {},
  });
  const form = element('enter');
  const rules = Object.assign(element('rules'), {
    clientHeight: 100, scrollHeight: 300, scrollTop: 0,
  });
  const start = element('start');
  const refresh = () => listeners.get('visibilitychange')();
  element('review').onclick();
  assert.equal(start.disabled, true);
  assert.equal(start.hidden, true);
  element('adult').checked = true;
  element('accept').checked = true;
  form.onchange();
  assert.match(element('read-status').textContent, /还需阅读 5 秒/);
  now = 1000; document.hidden = true; refresh();
  now = 11000; document.hidden = false; refresh();
  now = 14999; refresh();
  assert.match(element('read-status').textContent, /还需阅读 1 秒/);
  now = 15000; refresh();
  assert.equal(element('read-progress').value, 5);
  assert.equal(start.disabled, true);
  rules.scrollTop = 200; rules.onscroll();
  assert.equal(start.disabled, false);
  element('accept').checked = false; form.onchange();
  assert.equal(start.disabled, true);
  assert.equal(element('read-progress').value, 0);
  assert.equal(S.entered, undefined);
});

test('the editor no longer displays draft controls but still saves and restores a draft', () => {
  const { app, storage, element } = harness();
  app.render();
  assert.match(element('app-shell').innerHTML, /关于我/);
  assert.doesNotMatch(element('app-shell').innerHTML, /未提交的内容在当前标签页自动暂存|清除草稿/);
  app.input({ name: 'name', value: '未提交的虚构昵称' });
  app.saveScratch();
  const reopened = harness(storage);
  reopened.app.resume();
  assert.equal(reopened.app.draft.name, '未提交的虚构昵称');
});

test('after the notice the first view is the About Me form, without the demo card', () => {
  const { app, element } = harness();
  app.render();
  const body = element('app-shell').innerHTML;
  assert.equal(app.view, 'edit');
  assert.match(body, /<h2>关于我<\/h2>/);
  assert.doesNotMatch(body, /先看看，两个人怎么认识|体验匹配与站内信|data-action="demo"/);
  assert.doesNotMatch(html, /进入后可直接试读示例来信/);
});

test('only opened sample chats can be reported, and a plain block allows later reporting', () => {
  const { app, element } = harness();
  const sheet = () => element('sheetBody').innerHTML;
  app.action('begin');
  const p = app.people[0];
  const before = sheet();
  app.action('reportChat', p.id);
  assert.equal(sheet(), before);
  app.action('flow', p.id);
  assert.match(sheet(), /打开示例文字对话/);
  app.action('chat', p.id);
  assert.match(sheet(), /交友请谨慎/);
  assert.match(sheet(), /拉黑或举报/);
  app.action('chatSafety', p.id);
  assert.match(sheet(), /举报并拉黑/);
  assert.match(sheet(), />拉黑</);
  app.action('blockChat', p.id);
  assert.match(sheet(), /已拉黑，补报示例/);
  app.action('chat', p.id);
  assert.doesNotMatch(sheet(), /示例对话/);
  app.action('chatHistory');
  app.action('reportChat', p.id);
  assert.match(sheet(), /示例聊天截图/);
  assert.match(sheet(), /不受理站外纠纷/);
  assert.doesNotMatch(sheet(), /type="file"/);
  app.action('reportSample0', p.id);
  assert.match(sheet(), /已拉黑 · 模拟举报已记录/);
  assert.match(sheet(), /没有发送真实举报/);
  app.action('chatHistory');
  assert.match(sheet(), /已完成模拟举报/);
  assert.doesNotMatch(sheet(), /补报示例/);
});

test('report and block from the same menu does not require a separate block action', () => {
  const { app, element } = harness();
  app.action('begin');
  const p = app.people[0];
  app.action('chat', p.id);
  app.action('chatSafety', p.id);
  app.action('reportChat', p.id);
  app.action('reportSample1', p.id);
  assert.match(element('sheetBody').innerHTML, /已拉黑 · 模拟举报已记录/);
  app.action('chat', p.id);
  assert.match(element('sheetBody').innerHTML, /站内信/);
});

test('nine covers are selectable, and new cover choices survive reopening the draft', () => {
  const names = ['湖畔暖阳','海边来信','春日小径','山间小屋','秋日书房','星河入梦','雨后花园','金色原野','雪夜灯火'];
  const files = ['rain-garden-v2.webp','golden-fields-v2.webp','snow-lights.webp'];
  const { app, element, storage } = harness();
  app.render();
  const screen = () => element('app-shell').innerHTML;
  assert.equal((screen().match(/data-go="theme:[0-8]"/g) || []).length, 9);
  names.forEach((name, i) => {
    assert(screen().includes('aria-label="' + name + '"'));
    app.action('theme', String(i));
    assert.equal(element('themeName').textContent, name);
    assert.match(element('cover').innerHTML, new RegExp('class="art t' + i + '"'));
    assert.equal(element('cover').innerHTML, element('themePreview').innerHTML);
    if(i>=6){
      const pathName = files[i-6];
      assert(html.includes('.art.t' + i));
      assert(html.includes('url(./art/' + pathName + ')'));
      const art = fs.readFileSync(path.join(root,'art',pathName));
      assert.equal(art.toString('ascii',0,4), 'RIFF');
      assert.equal(art.toString('ascii',8,12), 'WEBP');
    }
    const reopened = harness(storage);
    reopened.app.resume();
    assert.equal(reopened.app.draft.theme,i);
    reopened.app.render();
    assert.match(reopened.element('app-shell').innerHTML, new RegExp('aria-pressed="true" data-go="theme:' + i + '"'));
  });
  app.action('theme','9');
  assert.equal(app.draft.theme,8);
});
