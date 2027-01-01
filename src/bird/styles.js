export const css = `
:host{display:block;color:var(--primary-text-color,#213447);font:14px system-ui}
ha-card{display:block;overflow:hidden;container-type:inline-size;--ink:var(--primary-text-color,#213447);--accent:#116951}
.dark{--accent:#80dfbe;--ink:var(--primary-text-color,#eef6ff)}
header{height:90px;--accent:#116951;color:#213447;display:flex;align-items:center;gap:9px;padding:0 12px;position:relative;background:linear-gradient(145deg,#dcf4ff,#fff4ce);box-shadow:inset 0 -5px #69957a}
header.night{--accent:#80dfbe;color:#eef6ff;background:linear-gradient(125deg,#193747,#363657);box-shadow:inset 0 -5px #538074}
header.pond{background:linear-gradient(140deg,#e1f4ff,#f9dee0);box-shadow:inset 0 -5px #669fbb}
header.night.pond{background:linear-gradient(140deg,#193449,#573959);box-shadow:inset 0 -5px #4d8197}
header.pond::after{background:repeating-linear-gradient(165deg,transparent 0 7px,#ddf8ff66 7px 9px)}
.scene{position:absolute;height:85px;bottom:5px;left:46%;width:28%}
i{border-radius:50%;width:40px;height:40px;display:grid;place-items:center;flex:none;color:var(--accent);background:color-mix(in srgb,var(--accent) 13%,transparent)}
strong{font-size:18px}strong,b,small{display:block;overflow-wrap:anywhere}small{color:var(--accent);font-size:13px;margin-top:4px}
header div{max-width:33%;overflow:hidden}header div>*{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
em{background:color-mix(in srgb,var(--accent) 12%,transparent);color:var(--accent);border-radius:16px;padding:4px 9px;font:600 13px system-ui;margin-left:auto;white-space:nowrap}
button{color:inherit;background:transparent;border:1px solid color-mix(in srgb,var(--ink) 18%,transparent);border-radius:22px;min-height:36px;cursor:pointer;font:inherit;padding:5px 10px}
button:hover{background:color-mix(in srgb,var(--accent) 7%,transparent)}
button[aria-pressed=true]{color:var(--accent);border-color:currentColor}
nav{display:flex;gap:8px;margin:12px;flex-wrap:wrap}
section{display:grid;gap:8px;padding:0 12px 12px;max-height:390px;overflow:auto;align-content:start}
.grid{grid-template-columns:repeat(auto-fit,minmax(min(158px,100%),1fr))}
article{display:flex;align-items:center;gap:8px;background:color-mix(in srgb,var(--ink) 5%,transparent);padding:12px;border-radius:10px}
.grid article{display:grid;grid-template-columns:40px 1fr}
.grid article div,.grid button,.grid audio{grid-column:1/-1}
article div{min-width:0;flex:1}
audio{display:block;width:100%;height:34px}
article button{padding:4px 8px;justify-self:end}
article:has(audio){flex-wrap:wrap}
  .zoom { all: unset; position: absolute; z-index: 2; top: 5px; right: 5px; cursor: pointer; width: 24px; height: 24px; border-radius: 50%;
          display: grid; place-items: center; color: #33506b; background: rgba(255,255,255,.55); box-shadow: inset 0 0 0 1px rgba(255,255,255,.7);
          -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); }
  .night .zoom { color: #ffffff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
  .zoom:hover { background: rgba(255,255,255,.75); }
  .night .zoom:hover { background: rgba(255,255,255,.22); }
  .zoom .icon { width: 16px; height: 16px; }
.zoom:focus-visible{outline:2px solid currentColor;outline-offset:2px}
header:has(.zoom) em{margin-right:22px}
header::after{content:"";position:absolute;inset:auto 0 0;height:5px;background:repeating-linear-gradient(115deg,#38583155 0 1px,transparent 1px 5px)}
article em{font-size:13px}
article button{font-size:13px}
/* The bird breathes, blinks and sings. Its lid and its notes are only there while they move. */
.lid,.note{opacity:0}
@media (prefers-reduced-motion: no-preference) {
.bird{animation:bird-breathe 2.25s ease-in-out infinite}
.lid{animation:bird-blink 4.5s linear infinite}
.note{animation:bird-note 4.5s ease-out infinite backwards}
.n1{animation-delay:.7s}.n2{animation-delay:1.4s}
}
@keyframes bird-breathe{50%{transform:translateY(-1.2px)}}
@keyframes bird-blink{0%,44%,52%,100%{opacity:0}46%,50%{opacity:1}}
@keyframes bird-note{0%{transform:translate(4px,6px);opacity:0}15%{opacity:1}60%,100%{transform:translate(-13px,-15px);opacity:0}}
@container(max-width:410px){.scene{width:21%;left:43%}header{gap:5px;padding:0 8px}article{padding:9px}header div{max-width:26%}}
@container(max-width:315px){.scene{display:none}header div{max-width:40%}}
`;
