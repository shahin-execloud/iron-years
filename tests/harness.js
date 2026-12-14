/* Test harness: loads the real app files into a simulated phone browser (jsdom).
   No network, no build step. Used by run.js and make-fixture.js. */
'use strict';
const fs=require('fs'),path=require('path');
const {JSDOM}=require('jsdom');

const ROOT=path.join(__dirname,'..');
const URL_='https://shahin-execloud.github.io/iron-years/';

function voice(name,lang){return{name,lang,voiceURI:name,default:false,localService:true}}

/* opt: storage {key:rawString}, voices [voice()], lang 'en'|'fa' (browser language), root (folder with the app), now (fixed date) */
function loadApp(opt){
  opt=opt||{};const root=opt.root||ROOT;
  let html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  html=html.replace(/<link rel="stylesheet"[^>]*>/g,'').replace(/<link rel="preload"[^>]*>/g,'')
    .replace(/<script src="([^"]+)"><\/script>/g,(m,src)=>'<script>'+fs.readFileSync(path.join(root,src),'utf8').replace(/<\/script/g,'<\\/script')+'\n</script>');
  const errors=[],net=[];
  const {VirtualConsole}=require('jsdom');
  const vc=new VirtualConsole();
  vc.on('jsdomError',e=>errors.push(String(e&&e.detail&&e.detail.stack||e&&e.stack||e)));
  vc.on('error',e=>errors.push(String(e)));
  const dom=new JSDOM(html,{url:URL_,runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){
    for(const k of Object.keys(opt.storage||{}))w.localStorage.setItem(k,opt.storage[k]);
    w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});
    /* opt.now: a fixed date and time, so views that depend on the day of the week can be checked on any day */
    if(opt.now){const R=w.Date,fixed=new R(opt.now).getTime();w.Date=class extends R{constructor(...a){if(a.length)super(...a);else super(fixed)}static now(){return fixed}}}
    w.scrollTo=()=>{};
    Object.defineProperty(w.navigator,'language',{value:opt.lang==='fa'?'fa-IR':'en-GB',configurable:true});
    /* speech: records what would be spoken; tests finish an utterance with w.__endSpeech() */
    w.__spoken=[];w.__cancels=0;w.__utt=null;
    w.SpeechSynthesisUtterance=function(t){this.text=t;this.onend=null;this.onerror=null};
    w.speechSynthesis={getVoices:()=>opt.voices||[],speak(u){w.__spoken.push(u);w.__utt=u},cancel(){w.__cancels++;w.__utt=null},pause(){},resume(){},addEventListener(){},removeEventListener(){}};
    w.__endSpeech=()=>{const u=w.__utt;w.__utt=null;if(u&&u.onend)u.onend({})};
    /* network: every attempt is recorded and refused */
    w.fetch=(...a)=>{net.push(['fetch',String(a[0])]);return Promise.reject(new Error('offline'))};
    w.XMLHttpRequest=function(){this.open=(m,u)=>net.push(['xhr',String(u)]);this.send=()=>{};this.setRequestHeader=()=>{}};
    w.navigator.sendBeacon=u=>{net.push(['beacon',String(u)]);return false};
    w.addEventListener('error',e=>errors.push(String(e.error&&e.error.stack||e.message)));
  }});
  const w=dom.window;
  const api={w,dom,errors,net,
    ev:code=>w.eval(code),
    $:sel=>w.document.querySelector(sel),
    $$:sel=>[...w.document.querySelectorAll(sel)],
    click(sel){const el=typeof sel==='string'?w.document.querySelector(sel):sel;if(!el)throw new Error('nothing to click: '+sel);el.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true}));return el},
    text:sel=>{const el=typeof sel==='string'?w.document.querySelector(sel):sel;return el?el.textContent.replace(/\s+/g,' ').trim():''},
    storage(){const o={};for(let i=0;i<w.localStorage.length;i++){const k=w.localStorage.key(i);o[k]=w.localStorage.getItem(k)}return o},
    close(){w.close()}};
  return api;
}

/* Text a person can see in an element, leaving out parts the app marks as raw (names, voice names, the language switch). */
function visibleText(w,el){
  let out='';const walk=n=>{
    if(n.nodeType===3){out+=n.nodeValue+' ';return}
    if(n.nodeType!==1)return;
    if(n.hidden||n.hasAttribute('hidden'))return;
    if(n.hasAttribute('data-raw')||n.hasAttribute('data-l'))return;
    const t=n.tagName;if(t==='SCRIPT'||t==='STYLE'||t==='TEXTAREA'||t==='OPTION')return;
    for(const a of ['aria-label','placeholder','title']){if(n.hasAttribute(a))out+=n.getAttribute(a)+' '}
    n.childNodes.forEach(walk)};
  walk(el);return out;
}

module.exports={loadApp,voice,visibleText,ROOT};
