const one = selector => document.querySelector(selector);
const sections = [...document.querySelectorAll('section')];
const figures = sections.map(el => el.querySelector('figure'));
const marks = [...document.querySelectorAll('.rail a')];
const next = one('.next');
const turn = one('.turn');
const clock = one('.time time');
const menu = one('dialog');
const theme = one('.theme');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const tehran = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Tehran', hour: '2-digit', minute: '2-digit', second: '2-digit'
});
function tick() {
  const now = new Date();
  clock.dateTime = now.toISOString();
  clock.textContent = tehran.format(now);
  clock.dataset.small = clock.textContent.slice(0,5);
}
tick();
setInterval(tick, 1000);

one('.index-trigger').hidden = theme.hidden = false;
one('.index-trigger').onclick = () => menu.showModal();
menu.onclick = event => {
  if (event.target.closest('button,a') || event.target === menu) menu.close();
};
const root = document.documentElement;
theme.setAttribute('aria-pressed', root.dataset.theme === 'dark');
theme.onclick = () => {
  const dark = root.dataset.theme !== 'dark';
  root.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-pressed', dark);
  try { localStorage.setItem('theme-preference', root.dataset.theme); } catch {}
};

// Only request public repositories, once the reader approaches the workbench.
async function updateProjects() {
  try {
    const response = await fetch('https://api.github.com/users/razavioo/repos?type=owner&sort=pushed&per_page=24', {
      credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(6000)
    });
    if (!response.ok) return;
    const repos = (await response.json()).filter(repo =>
      !repo.fork && !repo.private && !repo.archived && repo.name !== 'emad.dev'
      && repo.owner.login === 'razavioo' && repo.pushed_at
    ).slice(0, 3);
    if (!repos.length) return;
    const format = new Intl.DateTimeFormat('en-GB', {year:'numeric', month:'short', day:'numeric', timeZone:'UTC'});
    const items = repos.map(repo => {
      const row = document.createElement('li');
      const a = document.createElement('a');
      const time = document.createElement('time');
      a.href = 'https://github.com/razavioo/' + encodeURIComponent(repo.name);
      a.textContent = repo.name;
      time.dateTime = repo.pushed_at;
      time.textContent = format.format(new Date(repo.pushed_at));
      row.append(a, time);
      return row;
    });
    one('#repos').replaceChildren(...items);
    one('#feed-status').textContent = 'Latest pushes on GitHub';
  } catch { /* The HTML includes a dated selection for offline reading. */ }
}
const watch = new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) {
    watch.disconnect();
    updateProjects();
  }
}, {rootMargin:'90% 0px'});
watch.observe(one('#lately'));

// Cord exits in the static renders, in normalized image coordinates.
const ends = [[.3421,.9016],[.6572,.8192],[.3912,.8075],[.4083,.8723],[.3139,.8412],
              [.3279,.8582],[.7009,.8068],[.3357,.9225],[.2449,.8232]];
const ns = 'http://www.w3.org/2000/svg';
const cords = ends.map(() => {
  const svg = document.createElementNS(ns,'svg');
  svg.setAttribute('class','cord');
  svg.setAttribute('aria-hidden','true');
  svg.append(document.createElementNS(ns,'path'));
  document.body.append(svg);
  return svg;
});
let layout = [];
function connect(i, [u,v]) {
  const a = layout[i], b = layout[i+1];
  if (!b) return;
  const path = cords[i].firstChild;
  const x = u*a.size, y = v*a.size;
  const end = b.y-a.y + b.size*.55;
  const side = i===1 || i===6 ? 1 : -1;
  const middle = (end+y)/2;
  const d = a.size*.23*side;
  path.setAttribute('d', 'M'+x+' '+y+' C'+(x+d*.88)+' '+(y+28)+' '+(x+d)+' '+(middle-45)+' '+(a.size*.5)+' '+middle+
    ' S'+(a.size*.54-d)+' '+(end-87)+' '+(b.x-a.x+b.size*.51)+' '+end);
}
function measure() {
  layout = figures.map(el => {
    const r = el.getBoundingClientRect();
    return {x:r.left, y:r.top+scrollY, size:r.width};
  });
  cords.forEach((svg,i) => {
    const a=layout[i];
    svg.style.cssText='left:'+a.x+'px;top:'+a.y+'px;width:'+a.size+'px;height:'+(layout[i+1].y-a.y+a.size)+'px;stroke-width:'+a.size*.0095+'px';
    connect(i,ends[i]);
  });
  update();
}
let current = -1, draw, angle = 0, drag, scrollFrame, spinFrame;
const canvas = document.createElement('canvas');
canvas.setAttribute('aria-hidden','true');
function flat() {
  draw = undefined;
  turn.hidden = true;
  canvas.remove();
  if (ends[current]) connect(current,ends[current]);
}
function render() {
  if (!draw || current<0) return;
  const figure = figures[current];
  const size = layout[current].size;
  const offset = (layout[current].y + size/2 - scrollY - innerHeight/2)/innerHeight;
  const tilt = motion.matches ? 0 : Math.max(-.18,Math.min(.18,offset*.39));
  try {
    const end = draw(current,Math.min(Math.round(size*devicePixelRatio*1.25),1440),angle + tilt,tilt*.23);
    if (canvas.parentNode !== figure) figure.append(canvas);
    if (ends[current]) connect(current,end);
    turn.hidden = false;
  } catch { flat(); }
}
function update() {
  scrollFrame = null;
  const center=scrollY + innerHeight/2;
  let index=0;
  sections.forEach((node,i) => {if(node.offsetTop<=center)index=i});
  if (index!==current) {
    cancelAnimationFrame(spinFrame);
    if (ends[current]) connect(current,ends[current]);
    current=index;
    angle=0;
    drag=null;
    const after=sections[index+1];
    marks.forEach((link,i) => i===index ? link.setAttribute('aria-current','location') : link.removeAttribute('aria-current'));
    one('.counter b').textContent=String(index+1).padStart(2,'0');
    next.href='#'+(after?.id || sections[0].id);
    next.classList.toggle('up',!after);
    next.querySelector('span').textContent=!after ? 'Back to the desk' : index===0 ? 'Scroll for stories' : after.querySelector('.eyebrow').lastChild.textContent.trim();
  }
  render();
}
function requestUpdate() {
  if (!scrollFrame) scrollFrame=requestAnimationFrame(update);
}
function rotateTo(target) {
  cancelAnimationFrame(spinFrame);
  if (motion.matches) {angle=target;render();return;}
  const from=angle, start=performance.now();
  function frame(now) {
    const f=Math.min(1,(now-start)/650);
    angle=from+(target-from)*(1-(1-f)**3);
    render();
    if(f<1)spinFrame=requestAnimationFrame(frame);
  }
  spinFrame=requestAnimationFrame(frame);
}
turn.onclick=()=>rotateTo(angle>.3 ? -.55 : angle<-.3 ? 0 : .65);
figures.forEach(figure => {
  figure.onpointerdown = e => {
    if(!draw || !e.isPrimary || figure!==figures[current] || e.button!==0) return;
    cancelAnimationFrame(spinFrame);
    drag={x:e.clientX,from:angle};
    figure.setPointerCapture(e.pointerId);
  };
  figure.onpointermove = e => {
    if (!drag || !figure.hasPointerCapture(e.pointerId))return;
    angle=Math.max(-.83,Math.min(.83,drag.from+(e.clientX-drag.x)*3.3/figure.clientWidth));
    requestUpdate();
  };
  figure.onlostpointercapture=()=>{if(drag){drag=null;rotateTo(0)}};
});
addEventListener('scroll',requestUpdate,{passive:true});
addEventListener('resize',measure);
new ResizeObserver(measure).observe(document.querySelector('main'));
measure();
canvas.addEventListener('webglcontextlost',flat);
async function start() {
  if (navigator.connection?.saveData) return;
  try {
    const {theatre} = await import('./scene.js');
    draw=theatre(canvas);
    render();
  } catch { flat(); }
}
start();
