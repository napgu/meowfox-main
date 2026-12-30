'use strict';
const $ = (selector, context = document) => context.querySelector(selector);
const all = (selector, context = document) => [...context.querySelectorAll(selector)];
const root = document.documentElement;
const save = (key, value) => {try {localStorage.setItem('meowfox-' + key, value)} catch {}};
const read = key => {try {return localStorage.getItem('meowfox-' + key)} catch {return null}};
const describe = (button, text) => {
  button.title = text;
  button.setAttribute('aria-label', text);
};
let messageTimer;
function notify(message) {
  const toast = $('.toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => toast.classList.remove('visible'), 2400);
}

// Navigation
const menu = $('.menu'), nav = $('nav');
function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? '收起导航' : '展开导航');
  $('use', menu).setAttribute('href', open ? '#close' : '#list');
}
menu.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  toggleMenu(open);
  if (open) $('a', nav).focus({preventScroll:true});
});
document.addEventListener('click', e => {if (!menu.contains(e.target)) toggleMenu(false)});
document.addEventListener('focusin', e => {if (!e.target.closest('header')) toggleMenu(false)});
document.addEventListener('keydown', e => {
  if(e.key === 'Escape' && nav.classList.contains('open')) {toggleMenu(false);menu.focus()}
});
const links = all('a', nav);
const sections = links.map(link => $(link.hash));
let current = 0;
function onScroll(){
  const edge = $('header').offsetHeight + innerHeight * .26;
  let next = sections.reduce((active, section, i) => section.getBoundingClientRect().top <= edge ? i : active, 0);
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 3) next = links.length-1;
  if (current !== next) {
    links[current].removeAttribute('aria-current');
    links[next].setAttribute('aria-current','location');
    current = next;
  }
}
addEventListener('scroll', onScroll, {passive:true});
addEventListener('resize', onScroll);
onScroll();

// Launchers and the art viewer
const launcher = $('#launcher'), gallery = $('#gallery'), booklet = $('#booklet');
all('.launch').forEach(button => button.onclick = () => launcher.showModal());
all('dialog').forEach(dialog => {
  $('.dismiss', dialog).onclick = () => dialog.close();
  dialog.addEventListener('click', e => {
    if (e.target.closest('a')) dialog.close();
    if (e.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
  });
});
function applyTheme(){
  const night = root.classList.contains('night');
  describe($('.theme'), night ? '切换到晴空' : '切换到星夜');
  $('meta[name="theme-color"]').content = night ? '#0d1233' : '#f9fcff';
}
$('.theme').onclick = () => {
  save('theme', root.classList.toggle('night') ? 'night' : 'day');
  applyTheme();
};
applyTheme();

// Use the same illustrations in the viewer and in the story collection.
const paintings = [
  ['sky', '晴空下，白发狐耳的喵狐迎风回头比耶'],
  ['stars', '星夜里，喵狐在海湾上空眨了眨眼'],
  ['echo', '岸上有喵狐，水中有喵湖'],
  ...['spring', 'river', 'pool'].map(name => [
    name, $('.service.' + name + ' .scene').getAttribute('aria-label')
  ])
];
function painting(container, index){
  const [name, caption] = paintings[index];
  const item = document.createElement(index < 3 ? 'img' : 'div');
  if (index < 3) {
    item.src = 'assets/' + name + '.webp';
    item.alt = caption;
  } else {
    item.className = 'scene ' + name;
    item.setAttribute('role','img');
    item.setAttribute('aria-label',caption);
  }
  container.replaceChildren(item);
}
function selection(buttons,index){
  buttons.forEach((button,i) => button.setAttribute('aria-pressed',String(i === index)));
}
const thumbnails = all('.gallery-list button');
let activeArt = 0;
function showArt(index) {
  activeArt = index;
  selection(thumbnails,index);
  painting($('.gallery-stage'),index);
}
thumbnails.forEach((button,i) => button.onclick = () => showArt(i));
all('.art-mode').forEach(button => button.onclick = () => {
  showArt(button.closest('#about') ? 2 : Number(root.classList.contains('night')));
  gallery.showModal();
});
gallery.addEventListener('click', e => {
  if (e.target === gallery || e.target.matches('.gallery-stage')) gallery.close();
});
let touchX = null;
gallery.addEventListener('touchstart',e => {
  touchX = e.touches.length === 1 && e.target.closest('.gallery-stage') ? e.touches[0].clientX : null;
}, {passive:true});
gallery.addEventListener('touchend',e => {
  if(touchX === null) return;
  const dx = touchX - e.changedTouches[0].clientX;
  if (Math.abs(dx)>60) showArt((activeArt + Math.sign(dx) + paintings.length) % paintings.length);
  touchX = null;
});

// Stories are independent from the product actions.
const stories = [
  {title:'第一声回应', image:2, lines:[
    '很久以前，群山之间有一片湖。水面静得能照见一根胡须。',
    '一天，一只坚信自己是猫的小狐狸来到湖边。她往左歪了歪头。水里那只白绒绒的小家伙也往左歪了歪头。',
    '「喵？」她小心地打了个招呼。',
    '风从湖上经过。过了一小会儿，远处的山谷里也传来一声。「喵——」',
    '那是她收到的第一个回应。她高兴得往前挪了半步，一只爪子踩进水里。水中的耳朵散成一圈圈波纹，又慢慢聚了回来。',
    '「那就这么说好啦。我叫喵狐，你住的地方叫喵湖。」'
  ]},
  {title:'留个名字', image:3, lines:[
    '喵湖畔最早建起的楼阁，叫吾水阁。门前的石阶一直伸进水里，檐下留着一张桌子。',
    '清晨，新来的客人坐在桌边，把名签写了又擦。',
    '「我这个名字，会不会太普通了？」',
    '喵狐翻出自己当年的名签，郑重地摆在桌上。',
    '上面歪歪扭扭地画着一枚爪印。'
  ]},
  {title:'哪一条河', image:4, lines:[
    '河流入湖的地方，架着一座通往百川阁的桥。每条河都有自己的颜色和声音。',
    '「哪条河最好？」一个赶路的人问。',
    '喵狐带他沿岸走了一圈，听完了流水撞上石头的声音，又听完风吹过芦苇的声音。',
    '「对了，你要去哪儿呀？」',
    '客人指了指对岸。喵狐指了指身后的桥。'
  ]},
  {title:'捞月亮', image:5, lines:[
    '夜里，千潭阁的窗一扇扇亮起来。有人在找资料，有人在动手试做，还有人在核对最后一处细节。',
    '咕嘎一头扎进潭里，月亮碎了。',
    '它慌慌张张跑来，扯了扯喵狐的衣角。喵狐牵着它翻过山坡。',
    '下一潭里，月亮好端端的。',
    '它们回过头。刚才那一潭，也悄悄把月亮拼好了。'
  ]},
  {title:'载鸭时，往左偏一点', image:2, lines:[
    '五水在图纸上画了一条笔直的航线。喵狐照着图，把一艘纸船放进湖里。',
    '「从这里出发，刚好能到对岸的百川阁。」',
    '船在半路拐了弯。咕嘎正趴在船头打盹，一只脚还拖在水里。',
    '喵狐看了很久，拿起笔，在图纸下方认真地添了一行小字。',
    '「载鸭时，往左偏一点。」'
  ]}
];
const chapters = all('.chapters button');
let chapter = 0;
function showStory(index) {
  chapter = index;
  selection(chapters,index);
  const {title, image, lines} = stories[index];
  painting($('.story-art'),image);
  $('#story-title').textContent = title;
  $('#story-text').replaceChildren(...lines.map(line => {
    const p=document.createElement('p');
    p.textContent=line;
    return p;
  }));
  $('.next-story').textContent = index < stories.length-1 ? '下一篇 · ' + stories[index+1].title : '合上故事集';
  booklet.scrollTop = 0;
  $('.story-page').scrollTop = 0;
}
function openStory(index) {
  showStory(index);
  booklet.showModal();
}
$('.read-story').onclick = () => openStory(0);
chapters.forEach((button,i) => button.onclick = () => showStory(i));
$('.next-story').onclick = () => chapter === stories.length-1 ? booklet.close() : showStory(chapter+1);
for (const viewer of [booklet,gallery]) {
  viewer.addEventListener('keydown',e => {
    if(e.altKey || e.metaKey || e.ctrlKey || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    const step = e.key === 'ArrowLeft' ? -1 : 1;
    const [index, buttons, select] = viewer === gallery ? [activeArt, thumbnails, showArt] : [chapter, chapters, showStory];
    const next = (index + step + buttons.length) % buttons.length;
    select(next);
    buttons[next].focus({preventScroll:true});
  });
}
$('.duck').onclick = () => openStory(4);
const lake = $('.lake');
function mirror(revealed) {
  lake.setAttribute('aria-pressed', String(revealed));
  $('#mirror').textContent = revealed ? '喵湖' : '喵狐';
  describe(lake, revealed ? '岸上有喵狐，水中有喵湖。再点一次还原倒影' : '轻点湖面，看看喵狐的倒影');
}
lake.onclick = () => mirror(lake.getAttribute('aria-pressed') !== 'true');
// Music is only loaded when requested.
const music = $('audio'), sound = $('.sound');
music.volume = .38;
function showAudioStatus(playing){
  sound.setAttribute('aria-pressed', String(playing));
  describe(sound, (playing?'暂停':'播放') + '背景音乐《晴空漫步》');
  $('use', sound).setAttribute('href',playing ? '#pause' : '#play');
}
music.onplay = () => showAudioStatus(true);
music.onpause = () => showAudioStatus(false);
sound.onclick = async () => {
  if(!music.paused) return music.pause();
  try {await music.play()} catch(error) {
    showAudioStatus(false);
    if(error.name !== 'AbortError') notify('暂时无法播放音乐，请稍后再试');
  }
};

// Each example keeps the visitor's own edits when switching topics.
const examples = [
  {
    title:'把难点讲明白', question:'教我中序遍历',
    content:'我刚学会二叉树的递归遍历，但还不懂怎么用栈做中序遍历。请画一棵有 5 个节点的树，逐步列出栈里的元素和已访问的节点。最后给我一道类似的题，等我作答后再讲解。',
    tip:'说说你已经会什么、卡在哪里，让 AI 从那一步开始讲。'
  },{
    title:'写一篇社团招新帖', question:'帮我写招新文案',
    content:'请给刚入学、没有比赛经验的同学写一篇机器人社团招新帖。用第一次让小车跑起来的场景开头，语气像学长聊天，控制在 180 字内。报名时间和地点先留空，给我三个标题备选。',
    tip:'告诉 AI 读者是谁、希望用什么语气，以及哪些内容不能编造。'
  },{
    title:'复现并修复一个问题', question:'帮我修一下网页',
    content:'我的网页在手机上偶尔会出现横向滚动条。我会贴出页面代码，请先找出可能溢出的元素，给出验证方法。等我确认原因后，再给最小修改方案，并列出需要回归测试的屏幕宽度。',
    tip:'补上出错环境和复现步骤，先验证原因，再动手修改。'
  },{
    title:'把项目交给自主助手', question:'做个复习网站',
    content:'请把资料目录整理成一个可搜索的课程复习网站。先清点文件并列出缺失章节，再并行整理各章知识点，最后加上搜索和手机布局。保留原始资料，将结果写入新的 review 目录。交付前检查每个链接，列出测试结果和仍需我确认的问题。',
    tip:'约定执行范围、阶段成果和验收条件，长任务就有了清晰的终点。'
  }
];
const editor = $('#prompt'), buttons = all('.choices button'), copy = $('.copy');
const drafts = examples.map(x => x.content);
let selected = 0;
function choose(index){
  selected = index;
  selection(buttons,index);
  $("#question").textContent = examples[index].question;
  $('#example').textContent = examples[index].title;
  $('#tip').textContent = examples[index].tip;
  editor.value = drafts[index];
  copy.disabled = !editor.value.trim();
}
buttons.forEach((button, i) => button.onclick = () => choose(i));
editor.oninput = () => {drafts[selected] = editor.value;copy.disabled = !editor.value.trim()};
$('.reset').onclick = () => {drafts[selected] = examples[selected].content;choose(selected)};
choose(0);
copy.onclick = async () => {
  const text = editor.value.trim();
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    notify('提示词已复制');
  } catch {
    editor.select();
    let copied = false;
    try {copied = document.execCommand('copy')} catch {}
    notify(copied ? '提示词已复制' : '已选中提示词，请手动复制');
  }
};

// Small glints are positioned away from the eyes and the headline.
const hero = $('#home'), sky = $('.art');
[[4,32,14],[6,68,24],[35,15,17],[41,27,26],[51,13,12],[45,57,14],[38,78,28],[22,90,14],[57,68,24],[79,60,16],[87,22,20],[93,48,31],[88,78,26],[95,17,14]].forEach(([x,y,size],idx) => {
  const glint = $('.kicker svg').cloneNode(true);
  glint.style.cssText = 'left:'+x+'%;top:'+y+'%;width:'+size+'px;height:'+size+'px;animation-delay:-'+idx*.82+'s';
  $('.twinkles').append(glint);
});

const canvas = $('#wind'), ctx = canvas.getContext('2d');
const fx = $('.toggle-fx');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
let motion = read('motion') === 'on' || (read('motion') !== 'off' && !preference.matches);
let visible = true, frame = null, previous = 0, width, height;
let targetX = 0, targetY = 0, offsetX = 0, offsetY = 0, time = 0;
const rand = (min,max) => min + Math.random()*(max-min);
function petal(initial=false) {
  const size = rand(4,12);
  return {x:rand(0,width*1.4), y:initial ? rand(-10,height) : -22, phase:rand(0,6.28), size, speed:rand(16,31)+size, rate:rand(.6,1.6)};
}
let petals = [], trails = [];
const shape = new Path2D('M-1 0 Q-.45 -.78 .62 -.43 Q1.07 -.21 .8 -.03 Q1.1 .04 .82 .28 Q.15 .78 -1 0');
const paint = ctx.createLinearGradient(-1,-.3,.85,.45);
paint.addColorStop(0,'#fff9fc');paint.addColorStop(.45,'#ffbddb');paint.addColorStop(1,'#ff78ae');
function resize(){
  const resolution = Math.min(window.devicePixelRatio || 1,2);
  width = hero.clientWidth;height = hero.clientHeight;
  canvas.width = Math.round(width*resolution);canvas.height = Math.round(height*resolution);
  ctx.setTransform(resolution,0,0,resolution,0,0);
  petals = Array.from({length:Math.min(28, Math.ceil(width/72))},() => petal(true));
}
new ResizeObserver(resize).observe(hero);
resize();
hero.addEventListener('pointermove', e => {
  if (!motion || e.pointerType !== 'mouse') return;
  const r = hero.getBoundingClientRect();
  targetX = (.5-(e.clientX-r.x)/width) * Math.min(width*.016,20);
  targetY = (.5-(e.clientY-r.y)/height) * Math.min(height*.015,14);
});
hero.addEventListener('pointerleave',()=>{targetX=0;targetY=0});
hero.addEventListener('pointerdown',e => {
  if (!motion || e.target.closest('a,button')) return;
  const rect=hero.getBoundingClientRect();
  for(let i=0;i<9;i++){
    const angle = Math.PI*2*i/9;
    trails.push({x:e.clientX-rect.x,y:e.clientY-rect.y,vx:Math.cos(angle)*rand(62,122),vy:Math.sin(angle)*rand(62,122),left:.63,hue:i%3});
  }
});
function animate(now){
  if(now-previous < 1000/50){frame=requestAnimationFrame(animate);return}
  const dt = Math.min((now-previous)*.001,.05);
  previous = now;time +=dt;
  offsetX += (targetX-offsetX)*dt*4;
  offsetY += (targetY-offsetY)*dt*4;
  if (Math.abs(offsetX-targetX)>.01 || Math.abs(offsetY-targetY)>.01){
    sky.style.setProperty('--dx',offsetX.toFixed(2)+'px');
    sky.style.setProperty('--dy',offsetY.toFixed(2)+'px');
  }
  ctx.clearRect(0,0,width,height);
  const night = root.classList.contains('night');
  for(let i=0;i<petals.length;i++){
    const p=petals[i],s=time*p.rate+p.phase;
    p.y += dt*(p.speed*.8+Math.sin(s)*8);
    p.x -= dt*(p.speed*1.28+Math.sin(s*.95)*24);
    if(p.y>height+18 || p.x < -20){petals[i]=petal();continue}
    ctx.save();
    ctx.globalAlpha = (width<760 ? p.y>height*.48 : p.x<.45*width && p.y>height*.21 && p.y<height*.76) ? .39 : .83;
    ctx.translate(p.x,p.y);ctx.rotate(-.5+Math.sin(s)*.8);
    ctx.scale(p.size,p.size*Math.cos(s*1.55));
    ctx.fillStyle=paint;
    if (night){ctx.shadowBlur=9;ctx.shadowColor='#fb60ff'}
    ctx.fill(shape);ctx.restore();
  }
  trails = trails.filter(p=>p.left>0);
  for(const p of trails){
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=150*dt;p.left-=dt;
    ctx.save();ctx.globalAlpha=Math.max(0,p.left*1.5);
    ctx.translate(p.x,p.y);ctx.rotate(p.left);
    ctx.fillStyle=['#fff','#fc8abc','#72c9ff'][p.hue];
    const r=p.left*15;
    ctx.beginPath();ctx.moveTo(0,-r);
    for(let i=0;i<4;i++){ctx.quadraticCurveTo(0,0,r,0);ctx.rotate(Math.PI/2)}
    ctx.fill();ctx.restore();
  }
  frame=requestAnimationFrame(animate);
}
function syncAnimation(){
  if (frame!==null) cancelAnimationFrame(frame);
  frame=null;
  if (motion && visible && !document.hidden && !$("dialog[open]")) frame=requestAnimationFrame(animate);
}
function setMotion(){
  root.classList.toggle('no-motion',!motion);
  if (!motion) mirror(true);
  root.classList.toggle('allow-motion',motion);
  fx.setAttribute('aria-pressed',String(motion));
  describe(fx,motion?'暂停动态特效':'开启动态特效');
  if(!motion){sky.removeAttribute('style');trails=[];offsetX=offsetY=targetX=targetY=0}
  syncAnimation();
}
fx.onclick=()=>{motion=!motion;save('motion',motion?'on':'off');setMotion()};
preference.addEventListener('change',e=>{if(read('motion')===null){motion=!e.matches;setMotion()}});
new IntersectionObserver(([e])=>{visible=e.isIntersecting;syncAnimation()}).observe(hero);
document.addEventListener('visibilitychange',syncAnimation);
const modalObserver = new MutationObserver(syncAnimation);
all('dialog').forEach(dialog => modalObserver.observe(dialog,{attributes:true,attributeFilter:['open']}));
setMotion();
