const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const window={};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/core/098-aceil-geometry-core.js'),'utf8'),{window});
const g=window['A·CEILGeometry'],name=i=>String.fromCharCode(65+i),state=p=>({pts:p,realPts:p,lengths:p.map((q,i)=>g.distance(q,p[(i+1)%p.length])),closed:true,wallTypes:p.map(()=> 'straight'),diagonals:[],diagonalOverrides:{}});
const add=(s,pair,len)=>{s.diagonals.push([pair.a,pair.b]);s.diagonalOverrides[name(pair.a)+name(pair.b)]=len??g.distance(s.realPts[pair.a],s.realPts[pair.b]);};
const rectangle=state([{x:0,y:0},{x:400,y:0},{x:400,y:300},{x:0,y:300}]);
let p=g.smartDiagonalPlan(rectangle);assert.equal(p.status,'measure');assert.equal(p.required,1);assert.equal(p.done,0);
const alt=g.smartDiagonalPlan(rectangle,[p.next.a+':'+p.next.b]);assert.equal(alt.status,'measure');assert.notDeepEqual(alt.next,p.next);
add(rectangle,p.next,500);p=g.smartDiagonalPlan(rectangle);assert.equal(p.status,'complete');assert.equal(p.done,1);assert.equal(p.checks,0);assert.equal(p.next,undefined);
add(rectangle,alt.next,500);p=g.smartDiagonalPlan(rectangle);assert.equal(p.status,'complete');assert.equal(p.checks,1);assert.equal(p.next,undefined);
rectangle.diagonalOverrides.AC=550;p=g.smartDiagonalPlan(rectangle);assert.equal(p.status,'conflict');assert.equal(p.previous,550);
const concave=state([{x:0,y:0},{x:500,y:0},{x:500,y:450},{x:250,y:450},{x:250,y:200},{x:0,y:200}]);
p=g.smartDiagonalPlan(concave);assert.equal(p.required,3);
for(let i=0;i<3;i++){assert.equal(p.status,'measure');assert.equal(p.done,i);add(concave,p.next);p=g.smartDiagonalPlan(concave);}
assert.equal(p.done,3);assert.equal(p.status,'complete');assert.equal(p.next,undefined);assert.equal(p.checks,0);
const pentagon=state([{x:0,y:0},{x:500,y:0},{x:500,y:200},{x:250,y:300},{x:0,y:200}]);
p=g.smartDiagonalPlan(pentagon);assert.equal(p.required,2);const skip=[];while(p.status==='measure'){skip.push(p.next.a+':'+p.next.b);p=g.smartDiagonalPlan(pentagon,skip);}assert.equal(p.status,'blocked');assert.equal(p.done,0);
const duplicate=state([{x:0,y:0},{x:300,y:0},{x:300,y:200},{x:0,y:200}]);duplicate.diagonals=[[0,2],[2,0]];duplicate.diagonalOverrides.AC=360.555;assert.equal(g.smartDiagonalPlan(duplicate).checks,0);
const incomplete=state([{x:0,y:0},{x:100,y:0},{x:0,y:100}]);assert.equal(g.smartDiagonalPlan(incomplete).status,'triangle');incomplete.lengths[1]=0;assert.equal(g.smartDiagonalPlan(incomplete).status,'walls');
const crossed=state([{x:0,y:0},{x:200,y:200},{x:0,y:200},{x:200,y:0}]);assert.equal(g.smartDiagonalPlan(crossed).status,'invalid-contour');
console.log('SMART DIAGONAL PLAN PASS — rectangle, concave, independent progress, alternate rays, no automatic extra measurements, conflict, duplicate, missing walls, triangle and invalid contour');

