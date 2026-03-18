import {
  Animated,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  Platform,
  useWindowDimensions,
  ScrollView,
} from 'react-native';
import { useEffect, useRef, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
  Home: undefined;
  Login: undefined;
  Register: undefined;
  Main: undefined;
};
type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

/* ─────────────────────────────────────────────────────────────────────────
   FULL SCREEN WEB HTML (GSAP + Canvas 3D BST)
   Injected into an iframe for complete layout independence.
───────────────────────────────────────────────────────────────────────── */
const WEB_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<link href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet"/>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{--indigo:#4f46e5;--dark:#1e1b4b;--slate:#64748b}
html,body{width:100%;height:100%;overflow-x:hidden;background:#f8f7ff;font-family:'DM Sans',sans-serif;scroll-behavior:smooth}

/* ── HERO: true full-viewport, two equal cols ── */
.hero{
  width:100%;height:100vh;
  display:grid;grid-template-columns:1fr 1fr;
  align-items:center;
  padding:0 6vw;gap:40px;
  background:linear-gradient(140deg,#f8f7ff 55%,#eef2ff 100%);
  position:relative;overflow:hidden;
}
.blob{position:absolute;border-radius:50%;filter:blur(90px);pointer-events:none}
.blob1{width:500px;height:500px;background:rgba(99,102,241,.1);top:-80px;right:-60px}
.blob2{width:340px;height:340px;background:rgba(167,139,250,.12);bottom:40px;left:6%}

/* ── LEFT column ── */
.left{display:flex;flex-direction:column;justify-content:center}

.badge{
  display:inline-flex;align-items:center;gap:7px;
  background:#ede9fe;color:#6d28d9;
  font-size:10px;font-weight:700;letter-spacing:2px;text-transform:uppercase;
  padding:6px 14px;border-radius:100px;width:fit-content;margin-bottom:22px;
}
.badge-dot{width:6px;height:6px;background:#7c3aed;border-radius:50%;flex-shrink:0}

h1{
  font-family:'Syne',sans-serif;
  font-size:clamp(38px,4.8vw,64px);
  font-weight:800;color:var(--dark);
  line-height:1.05;letter-spacing:-2px;margin-bottom:16px;
}
h1 .accent{color:var(--indigo)}

.sub{
  font-size:clamp(14px,1.1vw,17px);color:var(--slate);
  line-height:1.78;max-width:400px;margin-bottom:28px;
}

.pills{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:32px}
.pill{
  display:inline-flex;align-items:center;gap:6px;
  background:#fff;border:1.5px solid #e0e7ff;
  border-radius:100px;padding:7px 13px;
  font-size:12px;font-weight:500;color:#3730a3;
  box-shadow:0 1px 6px rgba(99,102,241,.07);
}

.cta-row{display:flex;align-items:center;gap:16px;margin-bottom:36px}
.btn-primary{
  display:inline-flex;align-items:center;gap:9px;
  background:var(--indigo);color:#fff;
  font-family:'DM Sans',sans-serif;font-size:15px;font-weight:600;
  padding:14px 28px;border-radius:12px;border:none;cursor:pointer;
  box-shadow:0 8px 24px rgba(79,70,229,.32);
  transition:transform .15s,box-shadow .15s;text-decoration:none;
  outline:none;-webkit-appearance:none;
}
.btn-primary:hover{transform:translateY(-2px);box-shadow:0 12px 32px rgba(79,70,229,.44)}
.btn-ghost{
  font-size:13.5px;font-weight:600;color:var(--indigo);text-decoration:none;
  display:inline-flex;align-items:center;gap:6px;opacity:.8;transition:opacity .15s;
  background:none;border:none;cursor:pointer;font-family:'DM Sans',sans-serif;
  outline:none;-webkit-appearance:none;padding:0;
}
.btn-ghost:hover{opacity:1}

.stats{display:flex;gap:32px}
.stat-num{font-family:'Syne',sans-serif;font-size:26px;font-weight:800;color:var(--dark);letter-spacing:-1px}
.stat-label{font-size:11px;color:var(--slate);font-weight:500;margin-top:1px}

/* ── RIGHT column ── */
.right{
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;
}
.canvas-wrap{
  background:#fff;border-radius:22px;padding:20px 20px 14px;
  border:1.5px solid #e0e7ff;
  box-shadow:0 20px 56px rgba(99,102,241,.13);
  width:100%;max-width:460px;
}
.canvas-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.canvas-eyebrow{font-size:9.5px;font-weight:700;letter-spacing:2.5px;color:#a5b4fc;text-transform:uppercase}
.tabs{display:flex;gap:4px;background:#f1f5f9;border-radius:8px;padding:3px}
.tab{
  padding:5px 13px;border-radius:6px;font-size:11px;font-weight:600;
  color:#94a3b8;cursor:pointer;border:none;background:transparent;
  transition:all .2s;font-family:'DM Sans',sans-serif;
}
.tab.active{background:#fff;color:var(--indigo);box-shadow:0 1px 6px rgba(0,0,0,.07)}
#dsa3d{display:block;width:100%;height:auto}
.canvas-caption{font-size:11px;color:#c7d2fe;text-align:center}

/* ── FEATURES ── */
.features-section{padding:80px 6vw;background:#fff}
.section-label{font-size:10px;font-weight:700;letter-spacing:2px;color:#a5b4fc;text-transform:uppercase;margin-bottom:10px}
.section-title{
  font-family:'Syne',sans-serif;font-size:clamp(26px,3.2vw,40px);
  font-weight:800;color:var(--dark);letter-spacing:-1px;margin-bottom:44px;line-height:1.15;
}
.feat-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.feat-card{
  border:1.5px solid #e0e7ff;border-radius:18px;padding:26px 20px;
  background:#fafbff;transition:transform .2s,box-shadow .2s;
}
.feat-card:hover{transform:translateY(-4px);box-shadow:0 14px 36px rgba(99,102,241,.11)}
.feat-icon{
  width:42px;height:42px;border-radius:11px;
  background:linear-gradient(135deg,#ede9fe,#e0e7ff);
  display:flex;align-items:center;justify-content:center;
  font-size:19px;margin-bottom:12px;
}
.feat-title{font-family:'Syne',sans-serif;font-size:15.5px;font-weight:700;color:var(--dark);margin-bottom:6px}
.feat-desc{font-size:12.5px;color:var(--slate);line-height:1.68}

/* ── FOOTER CTA ── */
.footer-cta{
  padding:80px 6vw;
  background:linear-gradient(135deg,#1e1b4b,#312e81);
  display:flex;flex-direction:column;align-items:center;text-align:center;gap:16px;
}
.footer-cta h2{
  font-family:'Syne',sans-serif;font-size:clamp(24px,3.5vw,46px);
  font-weight:800;color:#fff;letter-spacing:-1.5px;max-width:560px;line-height:1.1;
}
.footer-cta p{font-size:15px;color:#a5b4fc;max-width:460px;line-height:1.72}
</style>
</head>
<body>

<section class="hero">
  <div class="blob blob1"></div>
  <div class="blob blob2"></div>

  <div class="left" id="leftCol">
    <div class="badge"><span class="badge-dot"></span>Interactive DSA Learning</div>
    <h1>Master <span class="accent">Algorithms</span><br/>Visually.</h1>
    <p class="sub">DSAExplorer brings every data structure &amp; algorithm to life — rotating 3D models, frame-by-frame code tracing, and timed challenges.</p>
    <div class="pills">
      <div class="pill">🌳 Binary Trees</div>
      <div class="pill">🔗 Graph Traversal</div>
      <div class="pill">⚡ Sorting Races</div>
      <div class="pill">📐 DP Tables</div>
      <div class="pill">🧩 Code Tracer</div>
      <div class="pill">🏆 Challenges</div>
    </div>
    <div class="cta-row">
      <button class="btn-primary" id="startBtn" onclick="window.parent.postMessage({type:'NAVIGATE',screen:'Login'},'*')">
        Get Started
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2.5 7h9M8 3l4 4-4 4" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <button class="btn-ghost" onclick="window.parent.postMessage({type:'NAVIGATE',screen:'Login'},'*')">
        Watch demo
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><polygon points="4,2 10,6 4,10" fill="#4f46e5"/></svg>
      </button>
    </div>
    <div class="stats">
      <div class="stat"><div class="stat-num">50+</div><div class="stat-label">Algorithms</div></div>
      <div class="stat"><div class="stat-num">3D</div><div class="stat-label">Live Visuals</div></div>
      <div class="stat"><div class="stat-num">Free</div><div class="stat-label">To Start</div></div>
    </div>
  </div>

  <div class="right" id="rightCol">
    <div class="canvas-wrap">
      <div class="canvas-top">
        <span class="canvas-eyebrow">Live 3D · DSA</span>
        <div class="tabs">
          <button class="tab active" onclick="switchViz('bst',this)">BST</button>
          <button class="tab" onclick="switchViz('graph',this)">Graph</button>
          <button class="tab" onclick="switchViz('sort',this)">Sort</button>
        </div>
      </div>
      <canvas id="dsa3d" width="420" height="300"></canvas>
    </div>
    <div class="canvas-caption" id="cap">Rotating Binary Search Tree</div>
  </div>
</section>

<section class="features-section" id="featSec">
  <div class="section-label">What You'll Learn</div>
  <div class="section-title">Everything DSA,<br/>animated &amp; interactive.</div>
  <div class="feat-grid">
    <div class="feat-card"><div class="feat-icon">🌳</div><div class="feat-title">Tree Structures</div><div class="feat-desc">BST, AVL, Red-Black, Tries — animated insertions and traversals show every pointer update in real time.</div></div>
    <div class="feat-card"><div class="feat-icon">🔗</div><div class="feat-title">Graph Algorithms</div><div class="feat-desc">BFS, DFS, Dijkstra — watch the frontier expand node by node on interactive directed graphs.</div></div>
    <div class="feat-card"><div class="feat-icon">⚡</div><div class="feat-title">Sorting Races</div><div class="feat-desc">Merge, Quick, Heap Sort side-by-side. Real-time bar swaps make time complexity tangible.</div></div>
    <div class="feat-card"><div class="feat-icon">📐</div><div class="feat-title">DP Heat Maps</div><div class="feat-desc">DP tables fill cell-by-cell. LCS, Knapsack, Edit Distance — never a mystery again.</div></div>
    <div class="feat-card"><div class="feat-icon">🧩</div><div class="feat-title">Code Tracer</div><div class="feat-desc">Step through pseudocode and TypeScript side-by-side with the visual. Pause, rewind, skip.</div></div>
    <div class="feat-card"><div class="feat-icon">🏆</div><div class="feat-title">Challenges</div><div class="feat-desc">Timed coding problems with instant visual feedback. Build Big-O intuition through play.</div></div>
  </div>
</section>

<div class="footer-cta" id="footerCta">
  <h2>Ready to think algorithmically?</h2>
  <p>Join thousands of learners who visualize before they memorize. Free forever for core content.</p>
  <button class="btn-primary" onclick="window.parent.postMessage({type:'NAVIGATE',screen:'Login'},'*')" style="background:#818cf8;box-shadow:0 8px 28px rgba(129,140,248,.4);font-size:15.5px;padding:16px 34px">
    Start Learning Free
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2.5 7h9M8 3l4 4-4 4" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
  </button>
</div>

<script>
gsap.registerPlugin(ScrollTrigger);

// ── Entry animations — use fromTo so elements are NEVER stuck invisible ──
const tl = gsap.timeline({defaults:{ease:'power3.out',clearProps:'all'}});
tl.fromTo('#leftCol',{opacity:0,x:-30},{opacity:1,x:0,duration:.8})
  .fromTo('#rightCol',{opacity:0,x:40},{opacity:1,x:0,duration:.8},'-=.55');

// Inside left col — stagger children
gsap.from('#leftCol > *',{
  opacity:0,y:20,duration:.55,stagger:.08,ease:'power2.out',
  delay:.2,clearProps:'all'
});

// CTA pulse
gsap.to('#startBtn',{
  boxShadow:'0 10px 34px rgba(79,70,229,.56)',
  repeat:-1,yoyo:true,duration:1.8,ease:'sine.inOut'
});

// Canvas card float
gsap.to('.canvas-wrap',{y:-8,repeat:-1,yoyo:true,duration:3.4,ease:'sine.inOut'});

// Feature cards
gsap.from('.feat-card',{
  opacity:0,y:24,duration:.55,stagger:.07,ease:'power2.out',
  clearProps:'all',
  scrollTrigger:{trigger:'#featSec',start:'top 80%'}
});

// Footer
gsap.from('#footerCta > *',{
  opacity:0,y:20,duration:.6,stagger:.08,ease:'power2.out',
  clearProps:'all',
  scrollTrigger:{trigger:'#footerCta',start:'top 85%'}
});

// ── 3D Canvas ──────────────────────────────────────
const canvas=document.getElementById('dsa3d');
const ctx=canvas.getContext('2d');
const W=canvas.width,H=canvas.height;
let raf,t=0,mode='bst';

const VIZ={
  bst:{
    nodes:[
      {l:'8', x:0,    y:1.4,  z:0},
      {l:'4', x:-1.1, y:.35,  z:.3},
      {l:'12',x:1.1,  y:.35,  z:-.3},
      {l:'2', x:-1.65,y:-.75, z:.55},
      {l:'6', x:-.5,  y:-.75, z:.1},
      {l:'10',x:.5,   y:-.75, z:-.1},
      {l:'14',x:1.65, y:-.75, z:-.55},
    ],
    edges:[[0,1],[0,2],[1,3],[1,4],[2,5],[2,6]],
    cap:'Rotating Binary Search Tree'
  },
  graph:{
    nodes:[
      {l:'A',x:0,    y:1.2,  z:0},
      {l:'B',x:-1.3, y:.2,   z:.4},
      {l:'C',x:1.3,  y:.2,   z:-.4},
      {l:'D',x:-.8,  y:-.85, z:.2},
      {l:'E',x:.8,   y:-.85, z:-.2},
      {l:'F',x:0,    y:-.35, z:.6},
    ],
    edges:[[0,1],[0,2],[1,3],[2,4],[3,4],[1,2],[0,5],[5,3]],
    cap:'Directed graph — BFS frontier'
  },
  sort:{
    nodes:[
      {l:'1',x:-1.8,y:-1.0,z:0},
      {l:'3',x:-1.1,y:-.4, z:.1},
      {l:'5',x:-.3, y:.15, z:.1},
      {l:'7',x:.5,  y:.7,  z:0},
      {l:'9',x:1.3, y:1.2, z:-.1},
    ],
    edges:[[0,1],[1,2],[2,3],[3,4]],
    cap:'Sorted linked list chain'
  }
};

function proj(x3,y3,z3,rx,ry){
  const cy=Math.cos(ry),sy=Math.sin(ry);
  const x1=x3*cy+z3*sy,z1=-x3*sy+z3*cy;
  const cx=Math.cos(rx),sx=Math.sin(rx);
  const y2=y3*cx-z1*sx,z2=y3*sx+z1*cx;
  const f=5,s=f/(f+z2);
  return{x:W/2+x1*s*76,y:H/2-y2*s*76,s};
}

function draw(){
  ctx.clearRect(0,0,W,H);
  t+=.008;
  const ry=t,rx=Math.sin(t*.38)*.22;
  const d=VIZ[mode];
  const pts=d.nodes.map(n=>({...proj(n.x,n.y,n.z,rx,ry),l:n.l}));
  for(const[a,b] of d.edges){
    const p1=pts[a],p2=pts[b],al=.13+.2*((p1.s+p2.s)/2);
    const gr=ctx.createLinearGradient(p1.x,p1.y,p2.x,p2.y);
    gr.addColorStop(0,'rgba(99,102,241,'+(al+.1)+')');
    gr.addColorStop(1,'rgba(129,140,248,'+al+')');
    ctx.beginPath();ctx.moveTo(p1.x,p1.y);ctx.lineTo(p2.x,p2.y);
    ctx.strokeStyle=gr;ctx.lineWidth=1.8;ctx.stroke();
  }
  for(const p of pts){
    const r=20*p.s,al=.48+.42*p.s;
    const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r*2.4);
    g.addColorStop(0,'rgba(129,140,248,'+(al*.28)+')');
    g.addColorStop(1,'rgba(99,102,241,0)');
    ctx.beginPath();ctx.arc(p.x,p.y,r*2.4,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();
    const c=ctx.createRadialGradient(p.x-r*.3,p.y-r*.3,0,p.x,p.y,r);
    c.addColorStop(0,'rgba(129,140,248,'+al+')');
    c.addColorStop(1,'rgba(67,56,202,'+al+')');
    ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();
    ctx.strokeStyle='rgba(165,180,252,'+(al*.9)+')';ctx.lineWidth=1.6;ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,'+al+')';
    ctx.font='bold '+Math.round(12*p.s)+'px monospace';
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(p.l,p.x,p.y);
  }
  raf=requestAnimationFrame(draw);
}
draw();

function switchViz(v,el){
  mode=v;
  document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('cap').textContent=VIZ[v].cap;
  gsap.fromTo('#dsa3d',{opacity:.2},{opacity:1,duration:.4,ease:'power2.out'});
}
</script>
</body>
</html>`;

/* ─────────────────────────────────────────────
   WebHero — full-screen iframe on web
   Listens for postMessage from iframe to trigger
   React Navigation from inside the iframe.
───────────────────────────────────────────── */
const WebHero = ({ navigation }: { navigation: HomeScreenNavigationProp }) => {
  const containerRef = useRef<any>(null);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const container = containerRef.current as HTMLDivElement | null;
    if (!container) return;

    // Create & inject iframe
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'width:100%;height:100%;border:none;display:block;position:absolute;inset:0';
    container.appendChild(iframe);
    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (doc) { doc.open(); doc.write(WEB_HTML); doc.close(); }

    // Listen for navigation messages from iframe
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'NAVIGATE') {
        const screen = event.data.screen as keyof RootStackParamList;
        try { navigation.navigate(screen); } catch (e) { console.warn('Navigation error:', e); }
      }
    };
    window.addEventListener('message', handleMessage);

    return () => {
      window.removeEventListener('message', handleMessage);
      try { container.removeChild(iframe); } catch (_) {}
    };
  }, [navigation]);

  if (Platform.OS !== 'web') return null;
  return <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }} />;
};

/* ─────────────────────────────────────────────
   Mobile Canvas (narrow web only)
───────────────────────────────────────────── */
const MobileCanvas = () => {
  const ref = useRef<any>(null);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const canvas = ref.current as HTMLCanvasElement | null;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf2: number, t = 0;
    const W = canvas.width, H = canvas.height;
    const nodes = [
      { l: '8', x: 0, y: 1.1, z: 0 },
      { l: '4', x: -1.1, y: .3, z: .3 },
      { l: '12', x: 1.1, y: .3, z: -.3 },
      { l: '2', x: -1.6, y: -.7, z: .5 },
      { l: '6', x: -.5, y: -.7, z: .1 },
      { l: '10', x: .5, y: -.7, z: -.1 },
      { l: '14', x: 1.6, y: -.7, z: -.5 },
    ];
    const edges = [[0,1],[0,2],[1,3],[1,4],[2,5],[2,6]];
    const proj = (x3: number, y3: number, z3: number, rx: number, ry: number) => {
      const cy = Math.cos(ry), sy = Math.sin(ry);
      const x1 = x3*cy+z3*sy, z1 = -x3*sy+z3*cy;
      const cx = Math.cos(rx), sx = Math.sin(rx);
      const y2 = y3*cx-z1*sx, z2 = y3*sx+z1*cx;
      const f=5, s=f/(f+z2);
      return { x: W/2+x1*s*60, y: H/2-y2*s*60, s };
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H); t += .009;
      const pts = nodes.map(n => ({ ...proj(n.x,n.y,n.z,Math.sin(t*.4)*.22,t), l: n.l }));
      for (const [a,b] of edges) {
        const p1=pts[a], p2=pts[b];
        const al = .13+.2*((p1.s+p2.s)/2);
        ctx.beginPath(); ctx.moveTo(p1.x,p1.y); ctx.lineTo(p2.x,p2.y);
        ctx.strokeStyle=`rgba(99,102,241,${al})`; ctx.lineWidth=1.5; ctx.stroke();
      }
      for (const p of pts) {
        const r=17*p.s, al=.48+.42*p.s;
        const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r*2.2);
        g.addColorStop(0,`rgba(129,140,248,${al*.28})`); g.addColorStop(1,'rgba(99,102,241,0)');
        ctx.beginPath(); ctx.arc(p.x,p.y,r*2.2,0,Math.PI*2); ctx.fillStyle=g; ctx.fill();
        const c=ctx.createRadialGradient(p.x-r*.3,p.y-r*.3,0,p.x,p.y,r);
        c.addColorStop(0,`rgba(129,140,248,${al})`); c.addColorStop(1,`rgba(67,56,202,${al})`);
        ctx.beginPath(); ctx.arc(p.x,p.y,r,0,Math.PI*2); ctx.fillStyle=c; ctx.fill();
        ctx.strokeStyle=`rgba(165,180,252,${al*.9})`; ctx.lineWidth=1.4; ctx.stroke();
        ctx.fillStyle=`rgba(255,255,255,${al})`;
        ctx.font=`bold ${Math.round(11*p.s)}px monospace`;
        ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(p.l,p.x,p.y);
      }
      raf2 = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf2);
  }, []);
  if (Platform.OS !== 'web') return null;
  return <canvas ref={ref} width={300} height={200} style={{ display: 'block' }} />;
};

/* ─────────────────────────────────────────────
   Main Export
───────────────────────────────────────────── */
export const Home = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { width } = useWindowDimensions();
  const isWeb = Platform.OS === 'web';
  const isWide = isWeb && width >= 768;

  /* ── Wide Web: full-screen iframe ── */
  if (isWide) {
    return (
      <View style={{ flex: 1, width: '100%', height: '100%' }}>
        <WebHero navigation={navigation} />
      </View>
    );
  }

  /* ── Mobile / narrow ── */
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(28)).current;
  const [pressAnim] = useState(new Animated.Value(1));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
    ]).start();
  }, []);

  const onPressIn = () => Animated.spring(pressAnim, { toValue: .96, useNativeDriver: true, speed: 12 }).start();
  const onPressOut = () => Animated.spring(pressAnim, { toValue: 1, friction: 5, tension: 40, useNativeDriver: true }).start();

  const features = [
    { icon: '🌳', title: 'Tree Structures', desc: 'BST, AVL, Trie — animated insertions and traversals with every pointer update.' },
    { icon: '🔗', title: 'Graph Algorithms', desc: 'BFS & DFS frontier expanding node by node on interactive directed graphs.' },
    { icon: '⚡', title: 'Sorting Races', desc: 'Side-by-side bar races with comparison counts — complexity made tangible.' },
    { icon: '📐', title: 'DP Heat Maps', desc: 'Tables fill cell-by-cell for LCS, Knapsack, Edit Distance and more.' },
    { icon: '🧩', title: 'Code Tracer', desc: 'Step through pseudocode and TypeScript side-by-side with the visual.' },
    { icon: '🏆', title: 'Challenges', desc: 'Timed coding problems with instant visual feedback and runtime graphs.' },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8f7ff' }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 48 }} showsVerticalScrollIndicator={false}>

        {/* ── Hero text ── */}
        <Animated.View style={{
          opacity: fadeAnim, transform: [{ translateY: slideAnim }],
          alignItems: 'center', paddingTop: Platform.OS === 'ios' ? 44 : 36, paddingHorizontal: 24,
        }}>
          <View style={{
            backgroundColor: '#ede9fe', borderRadius: 100,
            paddingHorizontal: 13, paddingVertical: 5, marginBottom: 16,
          }}>
            <Text style={{ color: '#7c3aed', fontSize: 10, fontWeight: '700', letterSpacing: 2 }}>
              INTERACTIVE LEARNING
            </Text>
          </View>

          <Text style={{
            fontSize: 38, fontWeight: '800', color: '#1e1b4b',
            textAlign: 'center', letterSpacing: -1.5, lineHeight: 44,
          }}>
            Master{' '}
            <Text style={{ color: '#4f46e5' }}>Algorithms</Text>
            {'\n'}Visually.
          </Text>

          <Text style={{
            marginTop: 12, color: '#64748b', textAlign: 'center',
            fontSize: 15, lineHeight: 24, maxWidth: 320,
          }}>
            Real-time 3D visualizations, step-by-step code tracing, and timed challenges for every DSA topic.
          </Text>
        </Animated.View>

        {/* ── 3D Canvas (web narrow) ── */}
        {isWeb && (
          <Animated.View style={{ opacity: fadeAnim, alignItems: 'center', marginTop: 24, paddingHorizontal: 24 }}>
            <View style={{
              backgroundColor: '#fff', borderRadius: 20, padding: 16,
              borderWidth: 1.5, borderColor: '#e0e7ff', alignItems: 'center',
              shadowColor: '#6366f1', shadowOffset: { width: 0, height: 8 }, shadowOpacity: .13, shadowRadius: 22,
            }}>
              <Text style={{ fontSize: 9, fontWeight: '700', letterSpacing: 2.5, color: '#a5b4fc', marginBottom: 8 }}>
                BINARY SEARCH TREE · LIVE 3D
              </Text>
              <MobileCanvas />
            </View>
          </Animated.View>
        )}

        {/* ── Stats ── */}
        <Animated.View style={{
          opacity: fadeAnim, flexDirection: 'row', justifyContent: 'space-around',
          marginHorizontal: 24, marginTop: 22, backgroundColor: '#fff', borderRadius: 18,
          padding: 18, borderWidth: 1.5, borderColor: '#e0e7ff',
          shadowColor: '#6366f1', shadowOffset: { width: 0, height: 4 }, shadowOpacity: .08, shadowRadius: 12,
        }}>
          {[['50+', 'Algorithms'], ['3D', 'Live Visuals'], ['Free', 'To Start']].map(([n, l]) => (
            <View key={l} style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 26, fontWeight: '800', color: '#1e1b4b', letterSpacing: -1 }}>{n}</Text>
              <Text style={{ fontSize: 11, color: '#94a3b8', fontWeight: '500', marginTop: 1 }}>{l}</Text>
            </View>
          ))}
        </Animated.View>

        {/* ── Topic Pills ── */}
        <Animated.View style={{
          opacity: fadeAnim, flexDirection: 'row', flexWrap: 'wrap',
          gap: 8, paddingHorizontal: 24, marginTop: 20, justifyContent: 'center',
        }}>
          {['🌳 Binary Trees', '🔗 Graph Traversal', '⚡ Sorting', '📐 DP Tables', '🧩 Code Tracer', '🏆 Challenges'].map(p => (
            <View key={p} style={{
              backgroundColor: '#fff', borderRadius: 100, borderWidth: 1.5,
              borderColor: '#e0e7ff', paddingHorizontal: 13, paddingVertical: 7,
            }}>
              <Text style={{ color: '#3730a3', fontSize: 12, fontWeight: '600' }}>{p}</Text>
            </View>
          ))}
        </Animated.View>

        {/* ── Feature Cards ── */}
        <View style={{ paddingHorizontal: 24, marginTop: 28 }}>
          <Text style={{ fontSize: 11, fontWeight: '700', letterSpacing: 2, color: '#a5b4fc', marginBottom: 6 }}>
            WHAT YOU'LL LEARN
          </Text>
          <Text style={{ fontSize: 22, fontWeight: '800', color: '#1e1b4b', letterSpacing: -0.7, marginBottom: 16, lineHeight: 28 }}>
            Every topic,{'\n'}animated & interactive.
          </Text>
          {features.map((f, i) => (
            <Animated.View
              key={i}
              style={{
                opacity: fadeAnim, backgroundColor: '#fff', borderRadius: 16,
                padding: 18, borderWidth: 1.5, borderColor: '#e0e7ff',
                flexDirection: 'row', gap: 14, marginBottom: 10,
              }}
            >
              <View style={{
                width: 44, height: 44, borderRadius: 12,
                backgroundColor: '#eef2ff', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <Text style={{ fontSize: 20 }}>{f.icon}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 15, fontWeight: '700', color: '#1e1b4b', marginBottom: 3 }}>{f.title}</Text>
                <Text style={{ fontSize: 13, color: '#64748b', lineHeight: 19 }}>{f.desc}</Text>
              </View>
            </Animated.View>
          ))}
        </View>

        {/* ── Footer CTA ── */}
        <View style={{
          marginHorizontal: 24, marginTop: 28, borderRadius: 22, overflow: 'hidden',
          backgroundColor: '#1e1b4b', padding: 28, alignItems: 'center',
        }}>
          <Text style={{ fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.7, textAlign: 'center', marginBottom: 10 }}>
            Ready to think{'\n'}algorithmically?
          </Text>
          <Text style={{ fontSize: 13, color: '#a5b4fc', textAlign: 'center', lineHeight: 20, marginBottom: 22 }}>
            Free forever for core content. No sign-up required to explore.
          </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('Login')}
            onPressIn={onPressIn}
            onPressOut={onPressOut}
            style={{ width: '100%' }}
          >
            <Animated.View style={{
              backgroundColor: '#818cf8', paddingVertical: 16, borderRadius: 14,
              alignItems: 'center', transform: [{ scale: pressAnim }],
              shadowColor: '#818cf8', shadowOffset: { width: 0, height: 8 }, shadowOpacity: .45, shadowRadius: 18,
            }}>
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>Get Started Free →</Text>
            </Animated.View>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};