/* script.js — cây to + lắc mạnh + bloom + nhiều particle + rabbit chạy vào hang */

// ---------- Helpers ----------
const rand = (min,max)=> Math.random()*(max-min)+min;
const $ = sel => document.querySelector(sel);

// ---------- Stars ----------
function makeStars(n=140){
  const stars = document.getElementById('stars');
  for(let i=0;i<n;i++){
    const s = document.createElement('div');
    s.className = 'star';
    const size = Math.floor(rand(1,4.6));
    s.style.position='absolute';
    s.style.left = `${Math.random()*100}%`;
    s.style.top = `${Math.random()*100}%`;
    s.style.width = `${size}px`;
    s.style.height = `${size}px`;
    s.style.borderRadius='50%';
    s.style.background = `rgba(255,255,255,${rand(0.45,0.95)})`;
    s.style.filter = 'drop-shadow(0 0 10px rgba(255,200,230,0.6))';
    s.style.opacity = Math.random();
    const dur = rand(3.5,9);
    s.style.animation = `twinkle ${dur}s ease-in-out ${rand(0,3)}s infinite`;
    stars.appendChild(s);
  }
  const style = document.createElement('style');
  style.innerHTML = `
  @keyframes twinkle {
    0%{ transform:scale(1); opacity:0.15}
    45%{ transform:scale(2.2); opacity:1}
    100%{ transform:scale(1); opacity:0.2}
  }`;
  document.head.appendChild(style);
}
makeStars(140);

// ---------- Floating flowers ----------
function makeFlowers(n=9){
  const wrap = document.getElementById('flowers');
  for(let i=0;i<n;i++){
    const el = document.createElement('div');
    el.className = 'flower';
    const sz = rand(26,66);
    el.style.width = `${sz}px`;
    el.style.height = `${sz}px`;
    el.style.left = `${rand(0,100)}%`;
    el.style.bottom = `${rand(0,42)}%`;
    el.style.animationDuration = `${rand(4,9)}s`;
    el.style.animationDelay = `${rand(0,3)}s`;
    el.innerHTML = `
      <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <g transform="translate(32,32)">
          <ellipse rx="8" ry="12" fill="#ffd8ea" transform="rotate(20) translate(12,0)"></ellipse>
          <ellipse rx="8" ry="12" fill="#ff8fb0" transform="rotate(80) translate(12,0)"></ellipse>
          <ellipse rx="8" ry="12" fill="#ffb1d2" transform="rotate(140) translate(12,0)"></ellipse>
          <circle r="4" fill="#fff7f2"></circle>
        </g>
      </svg>`;
    wrap.appendChild(el);
  }
}
makeFlowers(9);

// ---------- Lanterns (more frequent) ----------
function createLantern(x){
  const el = document.createElement('div');
  el.className = 'lantern';
  el.style.left = x;
  el.style.bottom = `-40px`;
  el.innerHTML = `
    <svg viewBox="0 0 40 56" xmlns="http://www.w3.org/2000/svg">
      <g>
        <ellipse cx="20" cy="18" rx="16" ry="12" fill="#fff6f2" opacity="0.7"/>
        <rect x="10" y="12" width="20" height="26" rx="8" fill="#ffb99f" />
        <ellipse cx="20" cy="38" rx="8" ry="4" fill="#ff7a5c"/>
      </g>
    </svg>`;
  document.getElementById('lanterns').appendChild(el);
  const dur = rand(9000,16000);
  el.animate([
    { transform: 'translateY(0) scale(.9)', opacity:0 },
    { transform: 'translateY(-60vh) scale(1.05)', opacity:1 },
    { transform: 'translateY(-120vh) scale(1.08)', opacity:0.06 }
  ], { duration: dur, easing: 'cubic-bezier(.2,.7,.2,1)', iterations: 1 });
  setTimeout(()=> el.remove(), dur+400);
}
function spawnLanterns(){
  createLantern(`${rand(6,86)}%`);
}
setInterval(spawnLanterns, 3300);
spawnLanterns();

// ---------- Typewriter ----------
(function typePoem(){
  const el = document.getElementById('typewriter');
  const text = el.dataset.text || '';
  let i=0;
  const tick = ()=>{
    if(i<=text.length){
      el.textContent = text.slice(0,i);
      i++;
      setTimeout(tick, text[i-1] === ' ' ? 30 : 42);
    }
  };
  setTimeout(tick, 650);
})();

// ---------- Audio controls ----------
const audio = document.getElementById('bgAudio');
const btnPlay = document.getElementById('btnPlay');
const btnMute = document.getElementById('btnMute');
let playing = false;
btnPlay.addEventListener('click', ()=>{
  if(!playing){
    audio.play().catch(()=>{});
    btnPlay.textContent = '⏸️ Pause';
  }else{
    audio.pause();
    btnPlay.textContent = '▶️ Play';
  }
  playing = !playing;
});
btnMute.addEventListener('click', ()=>{
  audio.muted = !audio.muted;
  btnMute.textContent = audio.muted ? '🔇 Muted' : '🔈 Mute';
});
document.addEventListener('pointerdown', ()=> { if(!playing){ audio.play().catch(()=>{}); btnPlay.textContent='⏸️ Pause'; playing=true }}, {once:true});

// ---------- Canvas: petals + sparks + fireflies (heavier) ----------
const canvas = document.getElementById('petalCanvas');
const ctx = canvas.getContext('2d');

function resizeCanvas(){
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Petal {
  constructor(){
    this.reset();
  }
  reset(){
    this.x = rand(0, canvas.width);
    this.y = rand(-canvas.height*0.8, -10);
    this.size = rand(6,24);
    this.speedY = rand(0.6, 3.0);
    this.speedX = rand(-1.2, 1.2);
    this.rot = rand(0, Math.PI*2);
    this.rotSpeed = rand(-0.05, 0.05);
    this.color = `hsl(${rand(320,350)},80%,${rand(55,78)}%)`;
    this.shape = Math.random() > 0.55 ? 'heart' : 'petal';
    this.alpha = rand(0.85,1);
  }
  update(){
    this.x += this.speedX + Math.sin(this.y*0.012 + this.rot)*0.4;
    this.y += this.speedY;
    this.rot += this.rotSpeed;
    if(this.y > canvas.height + 60) this.reset();
  }
  draw(){
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    ctx.globalAlpha = this.alpha;
    ctx.globalCompositeOperation = 'lighter';
    if(this.shape === 'heart'){
      ctx.beginPath();
      const s = this.size/14;
      ctx.moveTo(0, -6*s);
      ctx.bezierCurveTo(2*s, -14*s, 12*s, -12*s, 12*s, -2*s);
      ctx.bezierCurveTo(12*s, 6*s, 6*s, 10*s, 0, 14*s);
      ctx.bezierCurveTo(-6*s, 10*s, -12*s, 6*s, -12*s, -2*s);
      ctx.bezierCurveTo(-12*s, -12*s, -2*s, -14*s, 0, -6*s);
      ctx.closePath();
      ctx.fillStyle = this.color;
      ctx.fill();
    } else {
      ctx.beginPath();
      const grad = ctx.createRadialGradient(0,0,this.size*0.05, 0,0,this.size*1.2);
      grad.addColorStop(0, 'rgba(255,255,255,0.55)');
      grad.addColorStop(0.15, this.color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.ellipse(0, 0, this.size*0.66, this.size, 0, 0, Math.PI*2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.restore();
  }
}

class Spark {
  constructor(x,y){
    this.x = x || rand(0, canvas.width);
    this.y = y || rand(0, canvas.height*0.6);
    this.vx = rand(-0.6,0.6);
    this.vy = rand(-0.2,0.6);
    this.size = rand(1.2,4.2);
    this.life = rand(80, 280);
    this.maxLife = this.life;
    this.h = rand(330,360);
  }
  update(){
    this.x += this.vx;
    this.y -= this.vy;
    this.vx *= 0.996;
    this.vy *= 0.996;
    this.life--;
    if(this.life<=0) {
      this.x = rand(0, canvas.width);
      this.y = rand(0, canvas.height*0.6);
      this.life = this.maxLife = rand(80,280);
      this.vx = rand(-0.6,0.6);
      this.vy = rand(-0.2,0.6);
    }
  }
  draw(){
    const t = this.life/this.maxLife;
    ctx.beginPath();
    ctx.globalCompositeOperation = 'lighter';
    const alpha = 0.22 + 0.9 * t;
    ctx.fillStyle = `hsla(${this.h},90%,65%,${alpha})`;
    ctx.arc(this.x, this.y, this.size * (1 + (1-t)*2.2), 0, Math.PI*2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.beginPath();
    ctx.fillStyle = `rgba(255,255,255,${0.18 + 0.6*t})`;
    ctx.arc(this.x, this.y, this.size * 0.6, 0, Math.PI*2);
    ctx.fill();
  }
}

// create many petals + sparks (heavier)
const petals = [];
for(let i=0;i<220;i++) petals.push(new Petal());

const sparks = [];
for(let i=0;i<120;i++) sparks.push(new Spark(rand(0,canvas.width), rand(0,canvas.height*0.6)));

function createBurst(x,y, count=36){
  for(let i=0;i<count;i++){
    const s = new Spark(x + rand(-18,18), y + rand(-18,18));
    s.vx = rand(-5,5);
    s.vy = rand(-1,5);
    s.life = s.maxLife = rand(28,110);
    sparks.push(s);
  }
}

function animate(){
  ctx.clearRect(0,0,canvas.width,canvas.height);

  // subtle fade background to create trails
  ctx.fillStyle = 'rgba(255,250,250,0.02)';
  ctx.fillRect(0,0,canvas.width, canvas.height);

  // draw petals
  for(let i=0;i<petals.length;i++){
    petals[i].update();
    petals[i].draw();
  }

  // draw sparks (fireflies) bright
  for(let i=0;i<sparks.length;i++){
    sparks[i].update();
    sparks[i].draw();
  }

  requestAnimationFrame(animate);
}
animate();

// click burst + add petals
document.addEventListener('pointerdown', (ev)=>{
  createBurst(ev.clientX, ev.clientY, 36);
  for(let i=0;i<16;i++){
    const pt = new Petal();
    pt.x = ev.clientX + rand(-40,40);
    pt.y = ev.clientY + rand(-16,16);
    pt.speedY = rand(0.9,3.0);
    petals.push(pt);
    if(petals.length>420) petals.splice(0, petals.length-420);
  }
});

// parallax + stronger scene tilt on mouse
document.addEventListener('mousemove',(e)=>{
  const w = window.innerWidth, h = window.innerHeight;
  const cx = (e.clientX - w/2)/ (w/2);
  const cy = (e.clientY - h/2)/ (h/2);
  const stars = document.getElementById('stars');
  stars.style.transform = `translate(${cx*12}px, ${cy*12}px)`;
  const scene = document.getElementById('scene');
  scene.style.transform = `perspective(1400px) rotateX(${cy*3.4}deg) rotateY(${cx*3.4}deg)`;
});

// tree react to hover: amplify sway briefly
const treeWrap = document.querySelector('.tree-wrap');
if(treeWrap){
  treeWrap.addEventListener('mouseenter', ()=>{
    treeWrap.style.animation = 'treeSwayHover 1.1s ease-in-out 2';
  });
  treeWrap.addEventListener('mouseleave', ()=>{
    setTimeout(()=> treeWrap.style.animation = 'treeSway 4.6s ease-in-out infinite', 200);
  });
  const st = document.createElement('style');
  st.innerHTML = `
  @keyframes treeSwayHover {
    0% { transform: rotate(0deg) }
    30% { transform: rotate(12deg) translateY(-6px) }
    60% { transform: rotate(-12deg) translateY(6px) }
    100% { transform: rotate(0deg) translateY(0) }
  }`;
  document.head.appendChild(st);
}

// performance trimming
setInterval(()=> {
  if(petals.length>520) petals.splice(0, petals.length-440);
  if(sparks.length>700) sparks.splice(0, sparks.length-640);
}, 3000);

/* --------------------------
   RABBIT: chạy vào hang
   -------------------------- */

const rabbit = document.getElementById('rabbit');
const burrow = document.querySelector('.burrow');
const scene = document.getElementById('scene');

if (rabbit && burrow && scene) {

  // reset position off-screen left
  function resetRabbit() {
    rabbit.classList.remove('running','hide');
    rabbit.style.transition = 'none';
    rabbit.style.left = `-220px`;
    // small scale reset
    rabbit.style.transform = 'translateZ(80px) translateY(0) scale(1)';
    // allow next run after random delay
    setTimeout(startRabbitRun, rand(3000, 9000));
  }

  // start a run: compute target left relative to scene
  function startRabbitRun() {
    // ensure layout computed
    const sceneRect = scene.getBoundingClientRect();
    const burrowRect = burrow.getBoundingClientRect();
    const rabbitRect = rabbit.getBoundingClientRect();

    // target so rabbit nose approx at burrow center (slightly left)
    const targetLeftPx = (burrowRect.left - sceneRect.left) + (burrowRect.width * 0.5) - (rabbitRect.width * 0.28);

    // enable running style
    setTimeout(()=>{
      rabbit.classList.add('running');
      // transition for left must be present so it moves smoothly
      rabbit.style.transition = 'left 3.8s cubic-bezier(.22,.9,.34,1), transform 0.35s';
      rabbit.style.left = `${targetLeftPx}px`;
    }, 60);

    // when transition ends (arrival), hide into burrow
    const onEnd = (ev) => {
      if (ev.propertyName === 'left') {
        rabbit.removeEventListener('transitionend', onEnd);
        // short pause then hide into burrow
        setTimeout(()=> {
          rabbit.classList.remove('running');
          rabbit.classList.add('hide');
          // small nibble sound? (not included) - could add if you want
          // after hide animation, reset off-screen and schedule next run
          setTimeout(()=> {
            resetRabbit();
          }, 1000);
        }, 420);
      }
    };
    rabbit.addEventListener('transitionend', onEnd);
  }

  // start first run after small delay
  setTimeout(startRabbitRun, rand(1800, 4200));

  // also start again after each hide via reset function scheduling

  // on window resize ensure rabbit reposition next time correctly
  window.addEventListener('resize', ()=> {
    // keep current run intact; next run will recompute positions
  });
}
