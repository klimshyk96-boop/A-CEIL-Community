import {MAX_VERTICES,MAX_COORD,label,roomMetrics,nextDiagonal,makeRoom,demoRoom,sanitizeProject,isSimple} from './community-model.mjs';
const g=window['A·CEILGeometry'];
const $=id=>document.getElementById(id), NS='http://www.w3.org/2000/svg';
const initial=()=>({schema:1,rooms:[demoRoom()]});
let project;try{project=sanitizeProject(JSON.parse(localStorage.getItem('aceil-community-project')));}catch{project=initial();}
let active=0,mode='idle',draft=[],hist=[],view={x:0,y:0,k:1};
const room=()=>project.rooms[active], num=v=>Number(v), fmt=v=>Number.isFinite(v)?v.toFixed(2):'—';
const create=(tag,attrs={},text)=>{const e=document.createElement(tag);for(const [key,val] of Object.entries(attrs)){if(key==='class')e.className=val;else e.setAttribute(key,val);}if(text!==undefined)e.textContent=text;return e;};
const svg=(tag,attrs={},text)=>{const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text!==undefined)e.textContent=text;return e;};
function save(){try{localStorage.setItem('aceil-community-project',JSON.stringify(project));$('save-status').textContent='Saved on this device.';}catch{$('save-status').textContent='Local storage unavailable; export JSON to retain your work.';}}
function remember(){hist.push(JSON.stringify({project,active}));if(hist.length>60)hist.shift();}
function edit(fn,{fit=false,clearDiag=false}={}){remember();fn();if(clearDiag)room().diagonals={};if(fit)fitPlan();render();save();}
function fitPlan(){
 const r=room();let p=r.kind==='circle'?[{x:0,y:0},{x:r.diameter,y:r.diameter}]:[...r.points,...draft,...r.holes.flat()];
 if(!p.length)p=[{x:0,y:0},{x:600,y:400}];
 const b=g.bounds(p),w=Math.max(100,b.width),h=Math.max(100,b.height);const k=Math.min(620/w,400/h);
 view={k,x:380-(b.minX+b.maxX)/2*k,y:270-(b.minY+b.maxY)/2*k};
}
const toScreen=p=>({x:p.x*view.k+view.x,y:p.y*view.k+view.y});
const coords=p=>p.map(q=>{const s=toScreen(q);return s.x+','+s.y}).join(' ');
function drawPlan(m,diag){
 const el=$('plan');el.replaceChildren(svg('title',{},'Room plan'));
 const grid=svg('g'); const step=[1,5,10,20,50,100,200,500,1000,5000,10000].find(s=>s*view.k>=35)||20000;
 for(let i=Math.ceil(-view.x/(step*view.k));i<=Math.floor((760-view.x)/(step*view.k));i++){const x=view.x+i*step*view.k;grid.append(svg('line',{x1:x,y1:0,x2:x,y2:540,class:'grid-line'}));}
 for(let i=Math.ceil(-view.y/(step*view.k));i<=Math.floor((540-view.y)/(step*view.k));i++){const y=view.y+i*step*view.k;grid.append(svg('line',{x1:0,y1:y,x2:760,y2:y,class:'grid-line'}));}
 grid.append(svg('text',{x:15,y:25,class:'grid-label'},'Grid '+step+' cm'));el.append(grid);
 const r=room(),p=r.points;
 if(r.kind==='circle'){const c=toScreen({x:r.diameter/2,y:r.diameter/2});el.append(svg('circle',{cx:c.x,cy:c.y,r:r.diameter/2*view.k,class:'room-fill'}));el.append(svg('text',{x:c.x,y:c.y,'text-anchor':'middle',class:'dim-text'},'Ø '+fmt(r.diameter/100)+' m'));return;}
 if(p.length>1)el.append(svg(r.closed?'polygon':'polyline',{points:coords(p),class:r.closed?'room-fill':'open-line'}));
 for(const h of r.holes)el.append(svg('polygon',{points:coords(h),class:'cutout-fill'}));
 if(draft.length>1)el.append(svg('polyline',{points:coords(draft),class:'draft-line'}));
 const drawDiag=(a,b,klass)=>{const x=toScreen(p[a]),y=toScreen(p[b]);el.append(svg('line',{x1:x.x,y1:x.y,x2:y.x,y2:y.y,class:klass}));};
 for(const key of Object.keys(r.diagonals||{})){const [a,b]=key.split(':').map(Number);if(p[a]&&p[b])drawDiag(a,b,'measured');}
 if(diag.next&&p[diag.next.a]&&p[diag.next.b])drawDiag(diag.next.a,diag.next.b,'diagonal');
 for(let i=0;i<p.length;i++){
  const a=toScreen(p[i]);el.append(svg('circle',{cx:a.x,cy:a.y,r:4.5,class:'vertex'}));el.append(svg('text',{x:a.x+9,y:a.y-8,class:'vertex-text'},label(i)));
  if(i<p.length-1||r.closed){const j=(i+1)%p.length,b=toScreen(p[j]);el.append(svg('text',{x:(a.x+b.x)/2,y:(a.y+b.y)/2-8,'text-anchor':'middle',class:'dim-text'},fmt(g.distance(p[i],p[j])/100)+'m'));}
 }
 for(const q of draft){const a=toScreen(q);el.append(svg('circle',{cx:a.x,cy:a.y,r:4,class:'vertex'}));}
}
function renderPoints(){
 const root=$('point-list');root.replaceChildren();
 room().points.forEach((p,i)=>{const row=create('div',{class:'point-row'});row.append(create('span',{class:'pt-label'},label(i)));
   for(const axis of ['x','y']){const input=create('input',{type:'number',min:-MAX_COORD,max:MAX_COORD,step:1,'aria-label':label(i)+' '+axis.toUpperCase()+' cm'});input.value=p[axis];input.addEventListener('change',()=>{if(!Number.isFinite(num(input.value))||Math.abs(num(input.value))>MAX_COORD||input.value===''){input.value=p[axis];return;}edit(()=>{p[axis]=num(input.value);},{fit:true,clearDiag:true});});row.append(input);}
   const del=create('button',{type:'button','aria-label':'Remove vertex '+label(i)},'×');del.onclick=()=>edit(()=>{room().points.splice(i,1);if(room().points.length<3)room().closed=false;},{clearDiag:true,fit:true});row.append(del);root.append(row);});
 const holes=$('hole-list');holes.replaceChildren();room().holes.forEach((h,hi)=>{const block=create('div',{class:'cutout-block'});const title=create('h3',{},'Cutout '+(hi+1));const del=create('button',{type:'button'},'Remove');del.onclick=()=>edit(()=>room().holes.splice(hi,1),{fit:true});title.append(del);block.append(title);
   h.forEach((p,i)=>{const row=create('div',{class:'point-row'});row.append(create('span',{class:'pt-label'},label(i)));for(const axis of ['x','y']){const input=create('input',{type:'number',step:1,'aria-label':'Cutout '+(hi+1)+' '+label(i)+' '+axis});input.value=p[axis];input.onchange=()=>{if(input.value!==''&&Number.isFinite(num(input.value))&&Math.abs(num(input.value))<=MAX_COORD)edit(()=>p[axis]=num(input.value),{fit:true});else input.value=p[axis];};row.append(input);}row.append(create('span',{},''));block.append(row);});holes.append(block);});
 if(!room().holes.length)holes.append(create('p',{class:'muted'},'No cutouts.'));
}
function render(){
 const r=room(),m=roomMetrics(r,g),diag=nextDiagonal(r,g);
 const roomSelect=$('rooms');roomSelect.replaceChildren();project.rooms.forEach((v,i)=>roomSelect.append(create('option',{value:i},v.name)));roomSelect.value=active;
 if(document.activeElement!==$('name'))$('name').value=r.name;
 $('diameter').value=r.diameter;$('diameter-label').hidden=r.kind!=='circle';$('coords').hidden=r.kind==='circle';$('cutouts').hidden=r.kind==='circle';$('add-point').hidden=r.kind==='circle';
 $('polygon').classList.toggle('active',r.kind==='polygon');$('circle').classList.toggle('active',r.kind==='circle');$('draw').classList.toggle('active',mode==='draw');$('hole').classList.toggle('active',mode==='hole');
 $('draw').disabled=r.kind==='circle';$('hole').disabled=r.kind!=='polygon'||!r.closed||!isSimple(r.points,g);$('close').disabled=r.kind==='circle'||(mode==='hole'?draft.length<3:r.points.length<3||r.closed);$('undo').disabled=!hist.length&&mode!=='hole';$('delete-room').disabled=project.rooms.length<2;
 $('close').textContent=mode==='hole'?'Finish cutout':'Close outline';$('plan-note').textContent=mode==='draw'?'Tap the grid to add vertices; close the outline when finished.':mode==='hole'?'Tap vertices of the cutout, then choose Finish cutout.':'Draw an outline or enter exact coordinates.';
 $('geometry-status').textContent=m.valid?'Valid contour · '+m.cornerCount+' corners':m.reason;$('geometry-status').classList.toggle('bad',!m.valid);
 for(const [id,val] of [['area',m.net],['perimeter',m.wall],['cutout',m.cutout],['profile',m.total]])$(id).textContent=m.valid?fmt(val):'—';
 $('sides').replaceChildren();if(m.valid)for(let i=0;i<m.sides.length;i++){const s=create('span',{class:'side-item'},label(i)+'–'+label((i+1)%m.sides.length));s.append(create('b',{},fmt(m.sides[i]/100)+' m'));$('sides').append(s);}
 const messages={measure:'Measure the highlighted diagonal to improve constraint coverage.',complete:'Entered independent diagonals cover local constraints.',triangle:'Triangle: independent diagonals are not required.',conflict:'A recorded diagonal differs from the drawn contour. Recheck the input.',blocked:'No remaining unobstructed candidate was found.',unavailable:'Close a valid polygon first.',walls:'Close the contour and enter dimensions first.',manual:'Manual diagonal survey required.','invalid-contour':'The contour intersects itself.','wall-conflict':'Entered wall lengths conflict with the geometry.',unbuilt:'A reliable geometry is not available.'};
 $('diagonal-status').textContent=messages[diag.status]||'Check the contour.';$('diagonal-form').hidden=!diag.next;
 if(diag.next){$('diagonal-label').textContent='Measured '+label(diag.next.a)+'–'+label(diag.next.b)+' (cm)';$('diagonal-value').placeholder='Sketch: '+fmt(g.distance(r.points[diag.next.a],r.points[diag.next.b]));}
 $('diagonal-list').replaceChildren();for(const [key,val] of Object.entries(r.diagonals||{})){const [a,b]=key.split(':').map(Number);const row=create('div',{},label(a)+'–'+label(b)+': '+fmt(val)+' cm');const del=create('button',{type:'button'},'Remove');del.onclick=()=>edit(()=>delete room().diagonals[key]);row.append(del);$('diagonal-list').append(row);}
 const valid=project.rooms.map(x=>roomMetrics(x,g)).filter(x=>x.valid);$('totals').textContent=valid.length+' of '+project.rooms.length+' rooms calculated · '+fmt(valid.reduce((a,b)=>a+b.net,0))+' m² net · '+fmt(valid.reduce((a,b)=>a+b.total,0))+' m profile';
 drawPlan(m,diag);renderPoints();
}
$('plan').addEventListener('click',e=>{
 if(!['draw','hole'].includes(mode))return;
 const el=$('plan'),p=el.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(el.getScreenCTM().inverse());const pt={x:Math.round((q.x-view.x)/view.k/5)*5,y:Math.round((q.y-view.y)/view.k/5)*5};
 if(Object.values(pt).some(v=>Math.abs(v)>MAX_COORD))return;
 if(mode==='hole'){if(draft.length<MAX_VERTICES){draft.push(pt);render();}return;}
 if(room().points.length<MAX_VERTICES)edit(()=>{room().points.push(pt);room().closed=false;},{clearDiag:true});
});
$('rooms').onchange=e=>{active=Number(e.target.value);mode='idle';draft=[];fitPlan();render();};
$('add-room').onclick=()=>edit(()=>{if(project.rooms.length<100){project.rooms.push(makeRoom('Room '+(project.rooms.length+1)));active=project.rooms.length-1;mode='draw';draft=[];}},{fit:true});
$('delete-room').onclick=()=>{if(project.rooms.length>1&&confirm('Delete this local room?'))edit(()=>{project.rooms.splice(active,1);active=Math.max(0,active-1);mode='idle';draft=[];},{fit:true});};
$('name').onchange=e=>edit(()=>room().name=e.target.value.trim().slice(0,120)||'Room');
$('polygon').onclick=()=>{if(room().kind!=='polygon')edit(()=>{room().kind='polygon';mode='idle';},{fit:true});};
$('circle').onclick=()=>{if(room().kind!=='circle')edit(()=>{room().kind='circle';mode='idle';draft=[];},{fit:true});};
$('diameter').onchange=e=>{const value=Number(e.target.value);if(value>0&&value<=MAX_COORD)edit(()=>room().diameter=value,{fit:true});else render();};
$('draw').onclick=()=>{if(room().kind==='circle')return;if(room().closed&&!confirm('Start a new outline in this room?'))return;if(room().closed)edit(()=>{room().points=[];room().closed=false;room().holes=[];room().diagonals={};mode='draw';draft=[];},{fit:true});else{mode='draw';draft=[];render();}};
$('hole').onclick=()=>{mode='hole';draft=[];render();};
$('close').onclick=()=>{if(mode==='hole'){const tmp={...room(),holes:[...room().holes,draft]};const m=roomMetrics(tmp,g);if(!m.valid){alert(m.reason);return;}edit(()=>{room().holes.push(draft);draft=[];mode='idle';});}else if(isSimple(room().points,g))edit(()=>{room().closed=true;mode='idle';},{fit:true});else alert('Close a simple polygon with at least three vertices.');};
$('add-point').onclick=()=>{if(room().points.length>=MAX_VERTICES)return;edit(()=>{const l=room().points.at(-1)||{x:0,y:0};room().points.push({x:Math.min(MAX_COORD,l.x+100),y:l.y});room().closed=false;mode='draw';},{clearDiag:true,fit:true});};
$('undo').onclick=()=>{if(mode==='hole'){if(draft.length)draft.pop();else mode='idle';render();return;}const entry=hist.pop();if(entry){const s=JSON.parse(entry);project=s.project;active=s.active;mode='idle';draft=[];fitPlan();render();save();}};
$('fit').onclick=()=>{fitPlan();render();};$('demo').onclick=()=>{if(confirm('Replace the current room with a synthetic example?'))edit(()=>{project.rooms[active]=demoRoom();draft=[];mode='idle';},{fit:true});};
$('diagonal-form').onsubmit=e=>{e.preventDefault();const d=nextDiagonal(room(),g),val=Number($('diagonal-value').value);if(d.next&&val>0&&val<=200000){edit(()=>room().diagonals[d.next.a+':'+d.next.b]=val);$('diagonal-value').value='';}};
$('export').onclick=()=>{const a=create('a',{download:'aceil-community-project.json',href:URL.createObjectURL(new Blob([JSON.stringify(project,null,2)],{type:'application/json'}))});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
$('import').onclick=()=>$('file').click();$('file').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>5000000)throw Error('File too large.');const parsed=sanitizeProject(JSON.parse(await f.text()));if(confirm('Replace the current local project with this file?'))edit(()=>{project=parsed;active=0;mode='idle';draft=[];},{fit:true});}catch(err){alert('Import failed: '+err.message);}finally{e.target.value='';}};
$('print').onclick=()=>window.print();
fitPlan();render();save();
