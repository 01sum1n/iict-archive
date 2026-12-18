'use strict';
const $=id=>document.getElementById(id);
const canvasLimit=4096, pixelLimit=8400000;
const shapeNames=['triangle','square','circle','ring','cross'];
const toolNames=['select','type','pattern','stamp','brush'];
const settings={type:{size:620,text:'a'},pattern:{size:90,spacing:12},stamp:{size:160},brush:{size:90,spacing:12},texture:100,rotation:0,shape:'square',mono:false};
let materials=[],selected=null,nodes=[],selectedNode=null,tool='select',paper='white';
let canvasWidth=1000,canvasHeight=1000,ready=false,dirty=true,gesture=null;
let history=[],future=[],effectsEnabled=false,effect='touch',contactRadius=65,contact=null,contactDown=false;
let sourceImage=null,sourceMode='image',selection=null,sourceDrag=null,stream=null,cameraFrame=0,recording=null,recordTimer=null;
let previewPlaying=false,lastTick=Date.now(),previewTick=0,cursorNode=null;
const runtime=new Map(),tileCache=new Map();
const sourceCanvas=$('source'),sourceContext=sourceCanvas.getContext('2d');
const maskCanvas=document.createElement('canvas'),maskContext=maskCanvas.getContext('2d');
const hitCanvas=document.createElement('canvas');hitCanvas.width=hitCanvas.height=1;
const hitContext=hitCanvas.getContext('2d',{willReadFrequently:true});
const pathCanvas=document.createElement('canvas'),pathContext=pathCanvas.getContext('2d');
const cap=(x,a,b)=>Math.max(a,Math.min(b,x));
const mod=(x,n)=>((x%n)+n)%n;
const copy=x=>JSON.parse(JSON.stringify(x));
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const current=()=>materials.find(m=>m.id===selected);
const layer=()=>nodes.find(n=>n.id===selectedNode);
const materialById=id=>materials.find(m=>m.id===id);
function status(text){$('status').textContent=text;}
function requestRender(){dirty=true;}
function prepareMaterial(m){
  m.frames=m.frames||[];m.frameData=m.frameData||[];m.wear=m.wear||[];m.duration=m.duration||0;m.revision=m.revision||0;
  m.behavior=m.behavior||'still';
  if(!runtime.has(m.id))runtime.set(m.id,{phase:0,time:0});return m;
}
function addMaterial(image,name,origin,id=uid()){
  const m=prepareMaterial({id,name,origin,image,data:image.toDataURL('image/png')});materials.push(m);chooseMaterial(m.id,false);return m;
}
function chooseMaterial(id,apply=true){
  selected=id;previewPlaying=false;contact=null;
  const n=layer();if(apply&&n)n.material=id;
  renderDrawer();syncControls();requestRender();
}
function makeSample(kind){
  const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d'),im=ctx.createImageData(512,512);let seed=3217+kind*391;
  const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    let v;if(kind===0)v=40+rand()*50+18*Math.sin(x*.13+y*.7)+25*Math.sin(x*.012+y*.03);
    else if(kind===1)v=226+rand()*29-(rand()>.996?80:0);
    else if(kind===2)v=125+55*Math.sin(x*1.6)+35*Math.cos(y*1.7)+rand()*23;
    else v=150+45*Math.sin(y*.12+6*Math.sin(x*.009))+rand()*36;
    const p=(y*512+x)*4;im.data[p]=im.data[p+1]=im.data[p+2]=cap(v,0,255);im.data[p+3]=255;
  }ctx.putImageData(im,0,0);return c;
}
function makeMotionDemo(){
  const base=document.createElement('canvas');base.width=base.height=256;base.getContext('2d').drawImage(makeSample(0),0,0,256,256);const frames=[];
  for(let i=0;i<12;i++){const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');
    for(let y=0;y<256;y+=2){const off=Math.sin(y*.045+i*.5)*i*1.8;for(const k of [-1,0,1])ctx.drawImage(base,0,y,256,2,off+k*256,y,256,2);}frames.push(c);
  }
  const m=addMaterial(frames[0],'Ripple','Generated motion sample','motion-demo');m.frames=frames;m.frameData=frames.map(c=>c.toDataURL('image/jpeg',.8));m.duration=2;m.behavior='replay';return m;
}
function params(){const n=layer();return n||{...settings,...(settings[tool]||settings.stamp),kind:tool};}
function newNode(kind,x,y){return{id:uid(),kind,x,y,material:selected,texture:settings.texture,rotation:settings.rotation,mono:settings.mono,shape:settings.shape,...copy(settings[kind]||{})};}
function snapshot(){return{nodes:copy(nodes),selectedNode,selected,settings:copy(settings),tool,paper,canvasWidth,canvasHeight,memories:materials.map(m=>({id:m.id,wear:copy(m.wear),behavior:m.behavior}))};}
function checkpoint(){history.push(snapshot());if(history.length>40)history.shift();future=[];syncHistory();}
function syncHistory(){$('undo').disabled=!history.length;$('redo').disabled=!future.length;}
function restore(s){
  nodes=copy(s.nodes);selectedNode=s.selectedNode;selected=materialById(s.selected)?s.selected:materials[0]?.id;Object.assign(settings,copy(s.settings));tool=s.tool;paper=s.paper;
  for(const item of s.memories||[]){const m=materialById(item.id);if(m){m.wear=copy(item.wear);m.behavior=item.behavior;m.revision++;}}
  setCanvasDimensions(s.canvasWidth,s.canvasHeight);tileCache.clear();contact=null;gesture=null;contactDown=false;syncControls();renderDrawer();renderLayers();syncHistory();requestRender();
}
function setCanvasDimensions(w,h){
  canvasWidth=w;canvasHeight=h;maskCanvas.width=w;maskCanvas.height=h;
  $('canvas-width').value=w;$('canvas-height').value=h;$('artboard').style.aspectRatio=`${w} / ${h}`;
  if(ready)resizeCanvas(w,h);requestRender();
}
function resizePaper(w,h){
  if(!Number.isInteger(w)||!Number.isInteger(h)||w<100||h<100||w>canvasLimit||h>canvasLimit||w*h>pixelLimit){status('Use 100–4096 px per side, up to 8.4 million pixels.');return false;}
  checkpoint();const sx=w/canvasWidth,sy=h/canvasHeight;
  for(const n of nodes){n.x*=sx;n.y*=sy;}
  setCanvasDimensions(w,h);persist();return true;
}
function renderDrawer(){
  $('materials').replaceChildren();materials.forEach(m=>{
    const b=document.createElement('button');b.className='material'+(m.id===selected?' active':'');b.setAttribute('aria-pressed',String(m.id===selected));
    const im=document.createElement('img');im.src=m.data;im.alt=m.name;const name=document.createElement('span');name.textContent=m.name;
    const badge=document.createElement('span');badge.className='material-badge';const a=document.createElement('em'),v=document.createElement('em');a.textContent=m.frames.length?'Motion':m.behavior==='flow'?'Flow':'Still';v.textContent=m.wear.length?'Used':'Fresh';badge.append(a,v);b.append(im,name,badge);
    b.onclick=()=>{checkpoint();chooseMaterial(m.id);persist();};$('materials').append(b);
  });$('material-count').textContent=materials.length;syncMaterialUI();
}
function syncMaterialUI(){
  const m=current();$('material-name').value=m?.name||'';$('material-name').disabled=!m;$('delete-material').disabled=!m;
  $('material-origin').textContent=m?.origin||'';$('material-behavior').value=m?.behavior||'still';$('material-behavior').disabled=!m;
  $('material-behavior').querySelector('option[value="replay"]').disabled=!m?.frames.length;
  $('material-kind').textContent=m?.behavior==='flow'?'Flow':m?.frames.length?'Captured motion':'Still';
  $('material-duration').textContent=m?.frames.length?`${m.duration.toFixed(1)} s / ${m.frames.length} frames`:'1 frame';
  $('memory-count').textContent=m?.wear.length?`${m.wear.length} traces`:'Untouched';$('heal-material').disabled=!m?.wear.length;
  $('preview-motion').textContent=previewPlaying?'Pause ‖':'Play ↗';$('preview-motion').disabled=!m||m.behavior==='still';
  $('time-label').textContent=m?.behavior==='flow'?'Assigned motion':m?.frames.length?'Captured time':'Time';
  $('record-motion').disabled=sourceMode!=='camera'||!stream||!!recording;
}
function renderLayers(){
  $('layers').replaceChildren();[...nodes].reverse().forEach(n=>{const b=document.createElement('button');b.className=n.id===selectedNode?'active':'';const a=document.createElement('span'),k=document.createElement('span');a.textContent=n.kind==='type'?(n.text||'Text'):n.kind.charAt(0).toUpperCase()+n.kind.slice(1);k.textContent=n.kind==='type'?'Text':n.kind==='brush'?`${n.points.length} marks`:'';b.append(a,k);b.onclick=()=>{selectLayer(n.id);tool='select';effectsEnabled=false;syncControls();requestRender();};$('layers').append(b);});
  const i=nodes.findIndex(n=>n.id===selectedNode);$('delete-layer').disabled=i<0;$('layer-up').disabled=i<0||i===nodes.length-1;$('layer-down').disabled=i<=0;
}
function selectLayer(id){selectedNode=id;const n=layer();if(n){selected=n.material;previewPlaying=false;}renderDrawer();syncControls();renderLayers();requestRender();}
function syncControls(){
  const p=params(),kind=layer()?.kind||tool;
  document.querySelectorAll('[data-tool]').forEach(b=>{b.classList.toggle('active',b.dataset.tool===tool);b.setAttribute('aria-pressed',String(b.dataset.tool===tool));});
  document.querySelectorAll('[data-for]').forEach(el=>el.hidden=!el.dataset.for.split(' ').includes(kind));
  if(document.activeElement!==$('type-text'))$('type-text').value=p.text??settings.type.text;$('size').value=p.size||160;$('size-value').textContent=p.size||160;$('size-label').textContent=kind==='type'?'Letter size':'Mark size';
  $('texture-scale').value=p.texture;$('texture-value').textContent=p.texture+'%';$('rotation').value=p.rotation;$('rotation-value').textContent=p.rotation+'°';$('spacing').value=p.spacing??12;$('spacing-value').textContent=p.spacing??12;$('mark-shape').value=p.shape||'square';$('monochrome').checked=p.mono;
  $('effect-enabled').checked=effectsEnabled;$('effect-state').textContent=effectsEnabled?'On':'Off';document.querySelector('.effect-tools').dataset.enabled=String(effectsEnabled);
  document.querySelectorAll('[data-effect]').forEach(b=>{b.classList.toggle('active',b.dataset.effect===effect);b.setAttribute('aria-pressed',String(b.dataset.effect===effect));});
  document.querySelectorAll('[data-paper]').forEach(b=>b.classList.toggle('active',b.dataset.paper===paper));
  $('artboard').classList.toggle('effects-active',effectsEnabled);if(cursorNode)cursorNode.style.display='none';syncMaterialUI();
}
function shapePath(ctx,shape,size){
  const r=size/2;ctx.beginPath();
  if(shape==='circle'||shape==='ring'){ctx.arc(0,0,r,0,Math.PI*2);if(shape==='ring'){ctx.moveTo(r*.53,0);ctx.arc(0,0,r*.53,0,Math.PI*2,true);}return;}
  if(shape==='square'){ctx.rect(-r,-r,size,size);return;}
  if(shape==='cross'){const d=r*.32;const points=[[-d,-r],[d,-r],[d,-d],[r,-d],[r,d],[d,d],[d,r],[-d,r],[-d,d],[-r,d],[-r,-d],[-d,-d]];points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();return;}
  const count=3;
  for(let i=0;i<count;i++){const a=-Math.PI/2+i*Math.PI*2/count,rad=r;const x=Math.cos(a)*rad,y=Math.sin(a)*rad;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();
}
function tileDimensions(m,texture){const w=Math.max(16,Math.round(200*texture/100));return{w,h:Math.max(1,Math.min(1400,Math.round(w*m.image.height/m.image.width)))};}
function tileFor(mid,texture,mono){
  const m=materialById(mid);if(!m)return null;const r=runtime.get(mid),index=m.behavior==='replay'&&m.frames.length?Math.min(m.frames.length-1,Math.floor(r.time/Math.max(.1,m.duration)*m.frames.length)):0,phase=m.behavior==='flow'?Math.round(r.time*12):0;
  const key=[mid,texture,mono,m.revision,index,phase].join(':');if(tileCache.has(key))return tileCache.get(key);if(tileCache.size>100)tileCache.clear();
  const {w,h}=tileDimensions(m,texture),c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d'),image=m.behavior==='replay'&&m.frames.length?m.frames[index]:m.image;
  if(mono)ctx.filter='grayscale(1)';
  if(m.behavior==='flow'&&phase>0){const base=document.createElement('canvas');base.width=w;base.height=h;base.getContext('2d').drawImage(image,0,0,w,h);const strength=Math.sin(Math.min(1,r.time/1.2)*Math.PI/2);for(let y=0;y<h;y+=4){const dx=Math.sin(y/h*Math.PI*4+r.time*3)*strength*w*.13;for(const k of [-1,0,1])ctx.drawImage(base,0,y,w,Math.min(4,h-y),dx+k*w,y,w,Math.min(4,h-y));}}
  else ctx.drawImage(image,0,0,w,h);
  ctx.filter='none';ctx.globalCompositeOperation='destination-out';
  for(const p of m.wear){ctx.fillStyle=`rgba(0,0,0,${p.strength})`;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){ctx.beginPath();ctx.ellipse((p.u+dx)*w,(p.v+dy)*h,p.rx*w,p.ry*h,0,0,Math.PI*2);ctx.fill();}}
  ctx.globalCompositeOperation='source-over';tileCache.set(key,c);return c;
}
function fillSurface(ctx,n){const t=tileFor(n.material,n.texture,n.mono);if(!t)return false;ctx.fillStyle=ctx.createPattern(t,'repeat');return true;}
function textLines(ctx,n,callback){ctx.font=`300 ${n.size}px Pretendard`;ctx.textAlign='center';ctx.textBaseline='alphabetic';const lines=n.text.split('\n');lines.forEach((line,i)=>{const met=ctx.measureText(line),a=met.actualBoundingBoxAscent||n.size*.7,d=met.actualBoundingBoxDescent||0;callback(line,(i-(lines.length-1)/2)*n.size*.95+(a-d)/2);});}
function patternCells(n,callback){const step=n.size+n.spacing,cols=Math.max(0,Math.floor((n.w+n.spacing)/step)),rows=Math.max(0,Math.floor((n.h+n.spacing)/step));for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)callback(-n.w/2+n.size/2+i*step,-n.h/2+n.size/2+j*step);}
function stampAt(ctx,n,x=0,y=0){ctx.save();ctx.translate(x,y);shapePath(ctx,n.shape,n.size);if(fillSurface(ctx,n))ctx.fill('evenodd');ctx.restore();}
function nodeBounds(n){
  if(n.kind==='pattern')return{x:-n.w/2,y:-n.h/2,w:n.w,h:n.h};
  if(n.kind==='brush'){const xs=n.points.map(p=>p.x),ys=n.points.map(p=>p.y),r=n.size/2;const x=Math.min(...xs)-r,y=Math.min(...ys)-r;return{x,y,w:Math.max(...xs)+r-x,h:Math.max(...ys)+r-y};}
  if(n.kind==='stamp')return{x:-n.size/2,y:-n.size/2,w:n.size,h:n.size};
  let width=0;pathContext.font=`300 ${n.size}px Pretendard`;n.text.split('\n').forEach(t=>width=Math.max(width,pathContext.measureText(t).width));const height=n.size*.95*Math.max(1,n.text.split('\n').length);return{x:-width/2,y:-height/2,w:width,h:height};
}
function renderNode(ctx,n){
  if(n.kind==='type'){
    maskContext.setTransform(1,0,0,1,0,0);maskContext.clearRect(0,0,canvasWidth,canvasHeight);maskContext.save();maskContext.translate(n.x,n.y);maskContext.rotate(n.rotation*Math.PI/180);maskContext.fillStyle='#000';textLines(maskContext,n,(s,y)=>maskContext.fillText(s,0,y));
    maskContext.globalCompositeOperation='source-in';const extent=Math.max(canvasWidth,canvasHeight)*3;if(fillSurface(maskContext,n))maskContext.fillRect(-extent,-extent,extent*2,extent*2);maskContext.restore();maskContext.globalCompositeOperation='source-over';ctx.drawImage(maskCanvas,0,0);return;
  }
  ctx.save();ctx.translate(n.x,n.y);ctx.rotate(n.rotation*Math.PI/180);
  if(n.kind==='stamp')stampAt(ctx,n);
  else if(n.kind==='brush')n.points.forEach(p=>stampAt(ctx,n,p.x,p.y));
  else if(n.kind==='pattern')patternCells(n,(x,y)=>stampAt(ctx,n,x,y));
  ctx.restore();
}
function drawComposition(ctx,overlays=false){
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvasWidth,canvasHeight);ctx.fillStyle=paper==='black'?'#000':'#fff';ctx.fillRect(0,0,canvasWidth,canvasHeight);nodes.forEach(n=>renderNode(ctx,n));
  if(overlays&&!effectsEnabled){const n=layer();if(n){const b=nodeBounds(n);ctx.save();ctx.translate(n.x,n.y);ctx.rotate(n.rotation*Math.PI/180);ctx.strokeStyle=paper==='black'?'#fff':'#000';ctx.lineWidth=Math.max(1,canvasWidth/900);ctx.setLineDash([7,5]);ctx.strokeRect(b.x-5,b.y-5,b.w+10,b.h+10);ctx.restore();}
    if(gesture?.kind==='pattern'){ctx.strokeStyle=paper==='black'?'#fff':'#000';ctx.setLineDash([7,5]);ctx.strokeRect(gesture.start.x,gesture.start.y,gesture.end.x-gesture.start.x,gesture.end.y-gesture.start.y);}
  }ctx.restore();
}
function localPoint(x,y,n){const a=-n.rotation*Math.PI/180,dx=x-n.x,dy=y-n.y;return{x:dx*Math.cos(a)-dy*Math.sin(a),y:dx*Math.sin(a)+dy*Math.cos(a)};}
function shapeContains(shape,size,x,y){pathContext.setTransform(1,0,0,1,0,0);shapePath(pathContext,shape,size);return pathContext.isPointInPath(x,y,'evenodd');}
function hitNode(x,y,n){
  const p=localPoint(x,y,n);let hit=null;
  if(n.kind==='type'){
    const b=nodeBounds(n);if(p.x<b.x||p.x>b.x+b.w||p.y<b.y||p.y>b.y+b.h)return null;
    hitContext.setTransform(1,0,0,1,0,0);hitContext.clearRect(0,0,1,1);hitContext.save();hitContext.translate(-p.x,-p.y);hitContext.fillStyle='#000';textLines(hitContext,n,(s,y)=>hitContext.fillText(s,0,y));hitContext.restore();if(hitContext.getImageData(0,0,1,1).data[3])hit={x:p.x,y:p.y};
  }else if(n.kind==='stamp'){if(shapeContains(n.shape,n.size,p.x,p.y))hit=p;}
  else if(n.kind==='brush'){for(let i=n.points.length-1;i>=0;i--){const q={x:p.x-n.points[i].x,y:p.y-n.points[i].y};if(shapeContains(n.shape,n.size,q.x,q.y)){hit=q;break;}}}
  else if(n.kind==='pattern'){patternCells(n,(x,y)=>{if(!hit&&shapeContains(n.shape,n.size,p.x-x,p.y-y))hit={x:p.x-x,y:p.y-y};});}
  return hit?{...hit,node:n,material:n.material,texture:n.texture}:null;
}
function materialAt(x,y){if(x<0||y<0||x>=canvasWidth||y>=canvasHeight)return null;for(let i=nodes.length-1;i>=0;i--){const hit=hitNode(x,y,nodes[i]);if(hit)return hit;}return null;}
function editMemory(hit,repair=false){
  const m=materialById(hit.material);if(!m)return;const {w,h}=tileDimensions(m,hit.texture),u=mod(hit.x,w)/w,v=mod(hit.y,h)/h,rx=Math.min(.25,contactRadius*.32/w),ry=Math.min(.25,contactRadius*.32/h);
  if(repair)m.wear=m.wear.filter(p=>{const dx=Math.min(Math.abs(p.u-u),1-Math.abs(p.u-u)),dy=Math.min(Math.abs(p.v-v),1-Math.abs(p.v-v));return(dx/(rx+p.rx))**2+(dy/(ry+p.ry))**2>1;});
  else{const last=m.wear.at(-1);if(last&&Math.abs(last.u-u)<rx*.23&&Math.abs(last.v-v)<ry*.23)last.strength=Math.min(.95,last.strength+.05);else{m.wear.push({u,v,rx,ry,strength:.26});if(m.wear.length>350)m.wear.shift();}}
  m.revision++;tileCache.clear();requestRender();
}
function setEffects(on,newEffect=effect){effectsEnabled=on;effect=newEffect;gesture=null;contactDown=false;contact=null;syncControls();requestRender();}
function bindCanvas(){
  const c=document.querySelector('#artboard canvas');cursorNode=document.createElement('div');cursorNode.id='contact-cursor';$('artboard').append(cursorNode);
  const point=e=>{const b=c.getBoundingClientRect();return{x:(e.clientX-b.left)*canvasWidth/b.width,y:(e.clientY-b.top)*canvasHeight/b.height,cx:e.clientX-b.left,cy:e.clientY-b.top,scale:b.width/canvasWidth};};
  function updateContact(p){contact=materialAt(p.x,p.y);cursorNode.style.display='block';cursorNode.style.left=p.cx+'px';cursorNode.style.top=p.cy+'px';cursorNode.style.width=cursorNode.style.height=contactRadius*p.scale+'px';
    if(contactDown&&contact&&effect!=='touch')editMemory(contact,effect==='heal');
  }
  c.addEventListener('pointerdown',e=>{
    if(e.button!==0&&e.button!==undefined)return;e.preventDefault();c.setPointerCapture(e.pointerId);const p=point(e);
    if(effectsEnabled){if(effect!=='touch')checkpoint();contactDown=true;updateContact(p);return;}
    if(tool==='select'){const hit=materialAt(p.x,p.y);selectLayer(hit?.node.id||null);if(hit){checkpoint();gesture={kind:'move',id:hit.node.id,dx:p.x-hit.node.x,dy:p.y-hit.node.y};}return;}
    if(!current()){status('Collect a material first.');return;}checkpoint();
    if(tool==='pattern'){gesture={kind:'pattern',start:p,end:p};selectedNode=null;}
    else{const n=newNode(tool,p.x,p.y);if(tool==='brush')n.points=[{x:0,y:0}];nodes.push(n);selectedNode=n.id;gesture=tool==='brush'?{kind:'brush',id:n.id,last:p}:null;renderLayers();syncControls();}requestRender();
  });
  c.addEventListener('pointermove',e=>{
    const p=point(e);if(effectsEnabled){updateContact(p);return;}if(!gesture)return;
    const n=nodes.find(n=>n.id===gesture.id);
    if(gesture.kind==='move'&&n){n.x=p.x-gesture.dx;n.y=p.y-gesture.dy;}
    else if(gesture.kind==='pattern')gesture.end=p;
    else if(gesture.kind==='brush'&&n){const dx=p.x-gesture.last.x,dy=p.y-gesture.last.y,d=Math.hypot(dx,dy),step=Math.max(3,n.size*(.1+n.spacing/100));if(d>=step){const count=Math.min(1000,Math.floor(d/step));for(let i=1;i<=count;i++){const q=localPoint(gesture.last.x+dx/d*i*step,gesture.last.y+dy/d*i*step,n);n.points.push(q);}gesture.last={x:gesture.last.x+dx/d*count*step,y:gesture.last.y+dy/d*count*step};}}
    requestRender();
  });
  function finish(){
    if(gesture?.kind==='pattern'){const {start,end}=gesture,w=Math.abs(end.x-start.x),h=Math.abs(end.y-start.y);const n=newNode('pattern',(start.x+end.x)/2,(start.y+end.y)/2);n.w=w<10?Math.min(400,canvasWidth):w;n.h=h<10?Math.min(400,canvasHeight):h;nodes.push(n);selectedNode=n.id;}
    if(gesture||contactDown){gesture=null;contactDown=false;renderLayers();renderDrawer();syncControls();persist();requestRender();}
  }
  c.addEventListener('pointerup',finish);c.addEventListener('pointercancel',()=>{finish();contact=null;});c.addEventListener('pointerleave',()=>{if(!contactDown)contact=null;cursorNode.style.display='none';});
}
function tickMaterials(){
  const now=Date.now(),dt=Math.min(.1,(now-lastTick)/1000);lastTick=now;let changed=false;
  for(const m of materials){const r=runtime.get(m.id),old=r.time,d=m.duration||2,active=(effectsEnabled&&effect==='touch'&&contact?.material===m.id)||(previewPlaying&&selected===m.id);
    if(active){r.phase+=dt;const p=r.phase%(d*2);r.time=p<=d?p:2*d-p;}else{r.time=Math.max(0,r.time-dt*.8);r.phase=r.time;}
    if(m.behavior!=='still'&&Math.abs(r.time-old)>.0001)changed=true;
  }
  if(++previewTick%3===0){const m=current(),c=$('material-preview'),ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);if(m){ctx.fillStyle=ctx.createPattern(tileFor(m.id,60,false),'repeat');ctx.fillRect(0,0,c.width,c.height);const r=runtime.get(m.id),d=m.duration||2;$('time-readout').textContent=m.behavior==='still'?'Still':`${r.time.toFixed(1)} / ${d.toFixed(1)} s`;$('time-progress').style.width=(m.behavior==='still'?0:r.time/d*100)+'%';}}
  return changed;
}
function setup(){const c=createCanvas(canvasWidth,canvasHeight);c.parent('artboard');pixelDensity(1);frameRate(24);ready=true;setCanvasDimensions(canvasWidth,canvasHeight);bindCanvas();document.fonts.ready.then(()=>requestRender());}
function draw(){const changed=tickMaterials();if(dirty||changed){drawComposition(drawingContext,true);dirty=false;}}
function sourceRect(){const w=sourceMode==='camera'?$('camera').videoWidth:sourceImage?.width,h=sourceMode==='camera'?$('camera').videoHeight:sourceImage?.height;if(!w||!h)return null;const scale=Math.min(600/w,600/h);return{x:(600-w*scale)/2,y:(600-h*scale)/2,w:w*scale,h:h*scale,scale};}
function drawSource(){sourceContext.clearRect(0,0,600,600);sourceContext.fillStyle='#fff';sourceContext.fillRect(0,0,600,600);const r=sourceRect();if(!r)return;sourceContext.drawImage(sourceMode==='camera'?$('camera'):sourceImage,r.x,r.y,r.w,r.h);if(selection){const s=selection;sourceContext.save();sourceContext.lineWidth=4;sourceContext.strokeStyle='#fff';sourceContext.strokeRect(s.x,s.y,s.w,s.h);sourceContext.lineWidth=1.5;sourceContext.strokeStyle='#000';sourceContext.setLineDash([8,6]);sourceContext.strokeRect(s.x,s.y,s.w,s.h);sourceContext.restore();}}
function sourcePoint(e){const b=sourceCanvas.getBoundingClientRect(),r=sourceRect();if(!r)return null;return{x:cap((e.clientX-b.left)*600/b.width,r.x,r.x+r.w),y:cap((e.clientY-b.top)*600/b.height,r.y,r.y+r.h)};}
sourceCanvas.addEventListener('pointerdown',e=>{if(recording)return;const p=sourcePoint(e);if(!p)return;sourceDrag=p;selection={x:p.x,y:p.y,w:0,h:0};sourceCanvas.setPointerCapture(e.pointerId);drawSource();});
sourceCanvas.addEventListener('pointermove',e=>{if(!sourceDrag)return;const p=sourcePoint(e);selection={x:Math.min(p.x,sourceDrag.x),y:Math.min(p.y,sourceDrag.y),w:Math.abs(p.x-sourceDrag.x),h:Math.abs(p.y-sourceDrag.y)};drawSource();});
sourceCanvas.addEventListener('pointerup',()=>{sourceDrag=null;if(selection&&(selection.w<8||selection.h<8))selection=null;drawSource();});sourceCanvas.addEventListener('pointercancel',()=>sourceDrag=null);
function cancelRecording(){if(!recording)return;clearInterval(recordTimer);recording=null;recordTimer=null;$('record-motion').textContent='Record 2 seconds ↗';$('record-state').textContent='';syncMaterialUI();}
function stopCamera(){cancelRecording();cancelAnimationFrame(cameraFrame);if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;$('camera').srcObject=null;}
function setSourceMode(next){cancelRecording();sourceMode=next;selection=null;if(next==='image')stopCamera();$('image-tab').classList.toggle('active',next==='image');$('camera-tab').classList.toggle('active',next==='camera');$('image-tab').setAttribute('aria-pressed',String(next==='image'));$('camera-tab').setAttribute('aria-pressed',String(next==='camera'));$('camera-placeholder').hidden=next!=='camera'||!!stream;drawSource();syncMaterialUI();}
function cropSource(maxSize=512,s=selection,r=sourceRect()){
  if(!r||!s||s.w<8||s.h<8)throw new Error('Choose an area first');const w=s.w/r.scale,h=s.h/r.scale,f=Math.min(1,maxSize/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*f));c.height=Math.max(1,Math.round(h*f));c.getContext('2d').drawImage(sourceMode==='camera'?$('camera'):sourceImage,(s.x-r.x)/r.scale,(s.y-r.y)/r.scale,w,h,0,0,c.width,c.height);return c;
}
$('image-tab').onclick=()=>setSourceMode('image');$('camera-tab').onclick=()=>setSourceMode('camera');
$('enable-camera').onclick=async()=>{
  if(!navigator.mediaDevices?.getUserMedia){status('Camera requires HTTPS or localhost. You can import an image.');return;}$('enable-camera').disabled=true;
  try{stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:1280},height:{ideal:720}},audio:false});if(sourceMode!=='camera'){stopCamera();return;}$('camera').srcObject=stream;await $('camera').play();$('camera-placeholder').hidden=true;syncMaterialUI();const tick=()=>{if(!stream||sourceMode!=='camera')return;drawSource();cameraFrame=requestAnimationFrame(tick);};tick();status('');}catch(e){stopCamera();$('camera-placeholder').hidden=false;status('Camera unavailable or permission denied. Import an image instead.');}finally{$('enable-camera').disabled=false;}
};
$('capture').onclick=()=>{try{const image=cropSource();addMaterial(image,'Surface '+String(materials.length+1).padStart(2,'0'),sourceMode==='camera'?'Camera capture':'Imported image');persist();status('');}catch(e){status('Select a rectangle in the source first.');}};
$('record-motion').onclick=()=>{
  const r=sourceRect();if(sourceMode!=='camera'||!stream||!r||!selection||selection.w<8||selection.h<8){status('Enable the camera and select a rectangle first.');return;}const s={...selection};recording={frames:[]};syncMaterialUI();
  recordTimer=setInterval(()=>{if(!recording)return;if(!stream||sourceMode!=='camera'){cancelRecording();return;}
    try{recording.frames.push(cropSource(256,s,r));}catch(e){cancelRecording();status('The camera frame could not be captured. Try again.');return;}
    const count=recording.frames.length;$('record-motion').textContent=`Recording ${(count/6).toFixed(1)} / 2.0 s`;
    if(count===12){const frames=recording.frames;clearInterval(recordTimer);recordTimer=null;recording=null;const m=addMaterial(frames[0],'Motion '+String(materials.length+1).padStart(2,'0'),'Camera capture');m.frames=frames;m.frameData=frames.map(c=>c.toDataURL('image/jpeg',.8));m.duration=2;m.behavior='replay';m.revision++;$('record-motion').textContent='Record 2 seconds ↗';renderDrawer();persist();requestRender();status('');}
  },2000/12);
};
function imageFromFile(file){return new Promise((resolve,reject)=>{const url=URL.createObjectURL(file),im=new Image();im.onload=()=>{URL.revokeObjectURL(url);resolve(im);};im.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('Invalid image'));};im.src=url;});}
function loadImageData(data){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=data;});}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);}
$('upload').onclick=()=>$('image-file').click();$('image-file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{sourceImage=await imageFromFile(f);setSourceMode('image');status('');}catch(e){status('Could not open this image. Try PNG or JPEG.');}e.target.value='';};
function projectData(){return{version:3,width:canvasWidth,height:canvasHeight,paper,tool,settings:copy(settings),selected,selectedNode,nodes:copy(nodes),materials:materials.map(m=>({id:m.id,name:m.name,origin:m.origin,data:m.data,frames:m.frameData,duration:m.duration,behavior:m.behavior,wear:m.wear}))};}
function persist(){try{localStorage.setItem('surface-library-v3',JSON.stringify(projectData()));}catch(e){status('Browser storage is full. Save project to preserve your work.');}}
function migrateLegacy(d){
  const result={version:3,width:1000,height:1000,paper:d.settings?.paper||'white',selected:d.selected,materials:d.materials,nodes:[],tool:'select',settings:copy(settings)};
  const s=d.settings||{};
  if(d.mode==='type'&&s.text&&!s.blank)result.nodes.push({id:uid(),kind:'type',x:s.x||500,y:s.y||500,material:d.selected,texture:s.texture||100,rotation:s.rotation||0,mono:!!s.mono,size:s.size||620,text:s.text});
  if(d.mode==='pattern'&&!s.blank)result.nodes.push({id:uid(),kind:'pattern',x:500,y:500,w:1000,h:1000,material:d.selected,texture:s.texture||100,rotation:s.rotation||0,mono:!!s.mono,shape:shapeNames.includes(s.shape)?s.shape:'square',size:s.size||150,spacing:s.spacing??12});
  for(const kind of ['stamp','brush'])for(const stroke of d.marks?.[kind]||[]){for(const mark of stroke)result.nodes.push({id:uid(),kind:'stamp',x:mark.x,y:mark.y,size:mark.size,material:mark.material,texture:mark.texture,rotation:mark.rotation,mono:!!mark.mono,shape:shapeNames.includes(mark.shape)?mark.shape:'square'});}
  return result;
}
async function importProject(raw){
  if(![1,2,3].includes(raw?.version)||!Array.isArray(raw.materials))throw new Error('Invalid project');const data=raw.version===3?raw:migrateLegacy(raw);
  const w=Number(data.width),h=Number(data.height);if(!Number.isInteger(w)||!Number.isInteger(h)||w<100||h<100||w>canvasLimit||h>canvasLimit||w*h>pixelLimit||!Array.isArray(data.nodes)||data.nodes.length>2000||data.materials.length>60)throw new Error('Invalid canvas');
  const usedIds=new Set();const imported=await Promise.all(data.materials.map(async m=>{
    if(typeof m.id!=='string'||usedIds.has(m.id)||typeof m.data!=='string'||!m.data.startsWith('data:image/')||m.data.length>4000000)throw new Error('Invalid material');usedIds.add(m.id);
    const frames=m.frames||[],wear=m.wear||[];if(!Array.isArray(frames)||frames.length>12||frames.some(f=>typeof f!=='string'||!f.startsWith('data:image/')||f.length>1000000)||!Array.isArray(wear)||wear.length>350||wear.some(p=>!p||!['u','v','rx','ry','strength'].every(k=>Number.isFinite(p[k]))||p.u<0||p.u>1||p.v<0||p.v>1||p.rx<=0||p.rx>.5||p.ry<=0||p.ry>.5||p.strength<0||p.strength>1))throw new Error('Invalid memory');
    const image=await loadImageData(m.data),decoded=await Promise.all(frames.map(loadImageData));if(image.width*image.height>4000000)throw new Error('Image too large');
    return{id:m.id,name:String(m.name||'Surface').slice(0,36),origin:String(m.origin||'Project'),data:m.data,image,frames:decoded,frameData:frames,duration:frames.length?cap(Number(m.duration)||2,.1,5):0,behavior:['still','replay','flow'].includes(m.behavior)?m.behavior:'still',wear:copy(wear),revision:0};
  }));
  const layerIds=new Set();let totalPoints=0;const safeNodes=data.nodes.map(n=>{
    if(!n||typeof n.id!=='string'||layerIds.has(n.id)||!['type','pattern','stamp','brush'].includes(n.kind)||!usedIds.has(n.material)||!['x','y','size','texture','rotation'].every(k=>Number.isFinite(n[k]))||Math.abs(n.x)>100000||Math.abs(n.y)>100000||n.size<10||n.size>1000||n.texture<25||n.texture>250)throw new Error('Invalid layer');layerIds.add(n.id);
    const v={id:n.id,kind:n.kind,x:n.x,y:n.y,size:n.size,texture:n.texture,rotation:cap(n.rotation,-180,180),material:n.material,mono:!!n.mono,shape:shapeNames.includes(n.shape)?n.shape:'square'};
    if(n.kind==='type')v.text=String(n.text??'').slice(0,100);
    if(n.kind==='pattern'){if(!Number.isFinite(n.w)||!Number.isFinite(n.h)||n.w<1||n.h<1||n.w>10000||n.h>10000)throw new Error('Invalid pattern');v.w=n.w;v.h=n.h;v.spacing=cap(Number(n.spacing)||0,0,100);}
    if(n.kind==='brush'){if(!Array.isArray(n.points)||!n.points.length||n.points.length>20000||n.points.some(p=>!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||Math.abs(p.x)>100000||Math.abs(p.y)>100000))throw new Error('Invalid stroke');totalPoints+=n.points.length;if(totalPoints>100000)throw new Error('Too many marks');v.points=copy(n.points);v.spacing=cap(Number(n.spacing)||0,0,100);}
    return v;
  });
  const cfg=data.settings||{};
  materials=imported;runtime.clear();materials.forEach(prepareMaterial);nodes=safeNodes;selected=usedIds.has(data.selected)?data.selected:materials[0]?.id;selectedNode=layerIds.has(data.selectedNode)?data.selectedNode:null;tool=toolNames.includes(data.tool)?data.tool:'select';paper=data.paper==='black'?'black':'white';
  for(const kind of ['type','pattern','stamp','brush']){const p=cfg[kind]||{};settings[kind].size=cap(Number(p.size)||settings[kind].size,10,1000);if(kind==='type')settings.type.text=String(p.text??settings.type.text).slice(0,100);if(['pattern','brush'].includes(kind))settings[kind].spacing=cap(Number(p.spacing)||0,0,100);}
  settings.texture=cap(Number(cfg.texture)||100,25,250);settings.rotation=cap(Number(cfg.rotation)||0,-180,180);settings.shape=shapeNames.includes(cfg.shape)?cfg.shape:'square';settings.mono=!!cfg.mono;
  history=[];future=[];gesture=null;contact=null;contactDown=false;effectsEnabled=false;previewPlaying=false;tileCache.clear();setCanvasDimensions(w,h);renderDrawer();renderLayers();syncControls();syncHistory();requestRender();
}
$('save-project').onclick=()=>{download(new Blob([JSON.stringify(projectData())],{type:'application/json'}),'surface-library.json');status('');};
$('load-project').onclick=()=>$('project-file').click();$('project-file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>40000000)throw new Error('Too large');await importProject(JSON.parse(await f.text()));persist();status('');}catch(e){status('Could not open this project. Choose a Surface Library JSON file.');}e.target.value='';};
$('export').onclick=()=>{const c=document.createElement('canvas');c.width=canvasWidth;c.height=canvasHeight;drawComposition(c.getContext('2d'),false);c.toBlob(b=>{if(b)download(b,'surface-library.png');},'image/png');status('');};
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{tool=b.dataset.tool;selectedNode=null;gesture=null;setEffects(false);renderLayers();syncControls();requestRender();});
$('effect-enabled').onchange=e=>setEffects(e.target.checked);document.querySelectorAll('[data-effect]').forEach(b=>b.onclick=()=>setEffects(true,b.dataset.effect));
$('touch-radius').oninput=e=>{contactRadius=Number(e.target.value);$('touch-radius-value').textContent=contactRadius;};
$('material-behavior').onchange=e=>{const m=current();if(!m)return;checkpoint();m.behavior=e.target.value;if(m.behavior==='replay'&&!m.frames.length)m.behavior='still';runtime.set(m.id,{phase:0,time:0});m.revision++;tileCache.clear();renderDrawer();persist();requestRender();};
$('preview-motion').onclick=()=>{previewPlaying=!previewPlaying;syncMaterialUI();};$('rewind-motion').onclick=()=>{previewPlaying=false;if(current())runtime.set(selected,{phase:0,time:0});syncMaterialUI();requestRender();};
$('heal-material').onclick=()=>{const m=current();if(!m?.wear.length)return;checkpoint();m.wear=[];m.revision++;tileCache.clear();renderDrawer();persist();requestRender();};
function changeSetting(key,value){
  const n=layer();if(n)n[key]=value;
  if(['size','spacing','text'].includes(key)){const kind=n?.kind||tool;if(settings[kind])settings[kind][key]=value;else if(key==='size')settings.stamp.size=value;}
  else settings[key]=value;
  syncControls();renderLayers();requestRender();
}
for(const [id,key]of[['size','size'],['texture-scale','texture'],['rotation','rotation'],['spacing','spacing']]){
  $(id).addEventListener('pointerdown',checkpoint);$(id).addEventListener('keydown',e=>{if(e.key.startsWith('Arrow'))checkpoint();});$(id).oninput=e=>changeSetting(key,Number(e.target.value));$(id).onchange=persist;
}
$('type-text').addEventListener('focus',checkpoint);$('type-text').oninput=e=>changeSetting('text',e.target.value);$('type-text').onchange=persist;
$('mark-shape').onchange=e=>{checkpoint();changeSetting('shape',e.target.value);persist();};$('monochrome').onchange=e=>{checkpoint();changeSetting('mono',e.target.checked);persist();};
document.querySelectorAll('[data-paper]').forEach(b=>b.onclick=()=>{checkpoint();paper=b.dataset.paper;syncControls();requestRender();persist();});
$('material-name').onchange=e=>{if(current()){current().name=e.target.value.trim()||'Surface';renderDrawer();persist();}};
$('delete-material').onclick=()=>{if(!current())return;const mid=selected;materials=materials.filter(m=>m.id!==mid);nodes=nodes.filter(n=>n.material!==mid);selectedNode=null;selected=materials[0]?.id;history=[];future=[];tileCache.clear();runtime.delete(mid);renderDrawer();renderLayers();syncControls();syncHistory();persist();requestRender();};
$('undo').onclick=()=>{if(history.length){future.push(snapshot());restore(history.pop());persist();}};$('redo').onclick=()=>{if(future.length){history.push(snapshot());restore(future.pop());persist();}};
$('clear').onclick=()=>{checkpoint();nodes=[];selectedNode=null;gesture=null;renderLayers();syncControls();requestRender();persist();};
function removeLayer(){const i=nodes.findIndex(n=>n.id===selectedNode);if(i<0)return;checkpoint();nodes.splice(i,1);selectedNode=null;renderLayers();syncControls();requestRender();persist();}
$('delete-layer').onclick=removeLayer;
for(const[id,direction]of[['layer-up',1],['layer-down',-1]])$(id).onclick=()=>{const i=nodes.findIndex(n=>n.id===selectedNode),j=i+direction;if(i<0||j<0||j>=nodes.length)return;checkpoint();[nodes[i],nodes[j]]=[nodes[j],nodes[i]];renderLayers();requestRender();persist();};
$('canvas-form').onsubmit=e=>{e.preventDefault();resizePaper(Number($('canvas-width').value),Number($('canvas-height').value));};
$('help-button').onclick=()=>$('help').showModal();$('close-help').onclick=()=>$('help').close();
$('reset').onclick=()=>{if(!confirm('Reset all materials, layers and memories? Save your project first to keep them.'))return;try{for(const v of [1,2,3])localStorage.removeItem('surface-library-v'+v);}catch(e){}stopCamera();location.reload();};
document.addEventListener('keydown',e=>{if(['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)||$('help').open)return;if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();(e.shiftKey?$('redo'):$('undo')).click();}else if(!e.metaKey&&!e.ctrlKey&&['Delete','Backspace'].includes(e.key)){e.preventDefault();removeLayer();}else if(e.key==='Escape'){setEffects(false);tool='select';syncControls();}else if(e.key.toLowerCase()==='v'){tool='select';setEffects(false);}});
window.addEventListener('pagehide',stopCamera);
async function startStudio(){
  ['Graphite','Paper','Woven','Grain'].forEach((name,i)=>addMaterial(makeSample(i),name,'Generated studio sample','sample-'+i));
  const sheet=document.createElement('canvas');sheet.width=sheet.height=800;materials.forEach((m,i)=>sheet.getContext('2d').drawImage(m.image,(i%2)*400,Math.floor(i/2)*400,400,400));sourceImage=sheet;
  makeMotionDemo();const initial=newNode('type',500,500);nodes.push(initial);selectedNode=null;setCanvasDimensions(1000,1000);
  let saved=null;try{saved=localStorage.getItem('surface-library-v3')||localStorage.getItem('surface-library-v2')||localStorage.getItem('surface-library-v1');}catch(e){}
  if(saved){try{await importProject(JSON.parse(saved));}catch(e){status('Previous session could not be restored. You can open a saved project.');}}
  drawSource();renderDrawer();renderLayers();syncControls();syncHistory();requestRender();
}
startStudio();
