// Community adapter. All internal coordinates are centimetres.
export const MAX_VERTICES = 80;
export const MAX_COORD = 100000;
export const label = i => { let n=i+1, s=''; while(n>0){n--;s=String.fromCharCode(65+n%26)+s;n=Math.floor(n/26);}return s; };
const validPoint = p => p && Number.isFinite(p.x) && Number.isFinite(p.y) && Math.abs(p.x)<=MAX_COORD && Math.abs(p.y)<=MAX_COORD;
const eq = (a,b) => Math.abs(a.x-b.x)<1e-7 && Math.abs(a.y-b.y)<1e-7;
const cross = (a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
const on = (a,b,c) => Math.abs(cross(a,b,c))<1e-7 && c.x >= Math.min(a.x,b.x)-1e-7 && c.x <= Math.max(a.x,b.x)+1e-7 && c.y >= Math.min(a.y,b.y)-1e-7 && c.y <= Math.max(a.y,b.y)+1e-7;
export function intersects(a,b,c,d) {
  return (cross(a,b,c)*cross(a,b,d)<0 && cross(c,d,a)*cross(c,d,b)<0) || on(a,b,c)||on(a,b,d)||on(c,d,a)||on(c,d,b);
}
const edges = p => p.map((a,i)=>[a,p[(i+1)%p.length]]);
const boundariesIntersect = (a,b) => edges(a).some(([p,q])=>edges(b).some(([r,s])=>intersects(p,q,r,s)));
export function isSimple(p,g) {
  if(!Array.isArray(p)||p.length<3||p.length>MAX_VERTICES||!p.every(validPoint)||g.area(p)<1e-7) return false;
  const e=edges(p);
  if(e.some(([a,b])=>eq(a,b))) return false;
  for(let i=0;i<e.length;i++)for(let j=i+2;j<e.length;j++){
    if(i===0&&j===e.length-1)continue;
    if(intersects(...e[i],...e[j]))return false;
  }
  return true;
}
export function roomMetrics(room,g) {
  if(room.kind==='circle'){
    const diameter=Number(room.diameter);
    if(!Number.isFinite(diameter)||diameter<=0||diameter>MAX_COORD)return {valid:false,reason:'Enter a positive diameter.'};
    const m=g.calculate({circleMode:true,circleDiamCm:diameter});
    return {valid:true,gross:m.areaM2,net:m.areaM2,wall:m.perimeterM,cutout:0,total:m.perimeterM,sides:[],cornerCount:0};
  }
  const p=room.points, holes=room.holes||[];
  if(!room.closed) return {valid:false,reason:'Close the room outline before calculating.'};
  if(!isSimple(p,g))return {valid:false,reason:'The outline must be a simple polygon with at least three unique vertices.'};
  for(let i=0;i<holes.length;i++){
    const h=holes[i];
    if(!isSimple(h,g)||h.some(q=>!g.pointInPolygon(q,p))||boundariesIntersect(h,p))return {valid:false,reason:'A cutout must be fully inside the room and cannot touch its boundary.'};
    for(let j=0;j<i;j++)if(boundariesIntersect(h,holes[j])||g.pointInPolygon(h[0],holes[j])||g.pointInPolygon(holes[j][0],h))return {valid:false,reason:'Cutouts may not overlap or contain each other.'};
  }
  const m=g.calculate(p), cutout=holes.reduce((n,h)=>n+g.perimeter(h)/100,0), gross=m.areaM2;
  const net=gross-holes.reduce((n,h)=>n+g.area(h)/10000,0);
  return {valid:true,gross,net,wall:m.perimeterM,cutout,total:m.perimeterM+cutout,sides:m.sideLengthsCm,cornerCount:p.length+holes.reduce((n,h)=>n+h.length,0)};
}
export function nextDiagonal(room,g){
  if(room.kind!=='polygon'||!room.closed||!isSimple(room.points,g))return {status:'unavailable'};
  const p=room.points, diagonals=[],diagonalOverrides={};
  for(const [key,value] of Object.entries(room.diagonals||{})){
    const [a,b]=key.split(':').map(Number);
    if(Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b<p.length&&b>a&&Number.isFinite(value)&&value>0){
      diagonals.push([a,b]);diagonalOverrides[label(a)+label(b)]=value;
    }
  }
  return g.smartDiagonalPlan({pts:p,realPts:p,lengths:g.sideLengths(p),closed:true,wallTypes:p.map(()=> 'straight'),diagonals,diagonalOverrides});
}
export const makeRoom=(name='Room')=>({name,kind:'polygon',points:[],holes:[],closed:false,diameter:400,diagonals:{}});
export function demoRoom(){return {...makeRoom('Example room'),points:[{x:0,y:0},{x:520,y:0},{x:520,y:320},{x:380,y:320},{x:380,y:440},{x:0,y:440}],closed:true,holes:[[{x:190,y:145},{x:230,y:145},{x:230,y:185},{x:190,y:185}]]};}
export function sanitizeProject(raw){
  if(!raw||raw.schema!==1||!Array.isArray(raw.rooms)||!raw.rooms.length||raw.rooms.length>100)throw Error('Unsupported project file.');
  const points=p=>{if(!Array.isArray(p)||p.length>MAX_VERTICES||!p.every(validPoint))throw Error('Invalid vertex coordinates.');return p.map(({x,y})=>({x,y}));};
  return {schema:1,rooms:raw.rooms.map((r,i)=>{
    if(!r||!['circle','polygon'].includes(r.kind))throw Error('Invalid room geometry.');
    const room={...makeRoom(typeof r.name==='string'?r.name.slice(0,120):'Room '+(i+1)),kind:r.kind,closed:r.closed===true,points:points(r.points||[]),diameter:Number(r.diameter)};
    if(!Number.isFinite(room.diameter)||room.diameter<=0||room.diameter>MAX_COORD)room.diameter=400;
    if(!Array.isArray(r.holes)||r.holes.length>30)throw Error('Invalid cutout data.');
    room.holes=r.holes.map(points);
    for(const [key,val] of Object.entries(r.diagonals||{})){const [a,b]=key.split(':').map(Number);if(/^\d+:\d+$/.test(key)&&Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b<room.points.length&&b>a+1&&!(a===0&&b===room.points.length-1)&&Number.isFinite(val)&&val>0)room.diagonals[key]=val;}
    return room;
  })};
}
