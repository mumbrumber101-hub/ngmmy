// Exercise the map's actual draw routines in a DOM-free canvas mock.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const data=fs.readFileSync(__dirname+'/atlas-data.js','utf8');
const mock=new Proxy({
 measureText(text){return {width:text.length*7}},
 createRadialGradient(){return {addColorStop(){}}}
},{get:(target,key)=>key in target?target[key]:()=>{}});
const scope={assert,console,document:{body:{classList:{contains:()=>false}},
 getElementById(id){return {getContext:()=>mock,getBoundingClientRect:()=>({top:id==='scene-controls'?scope.mapHeight-96:0,bottom:24})}}}};
vm.createContext(scope);
vm.runInContext(data+'\n'+code.slice(0,code.indexOf('function panel(id)'))+String.raw`
const pointers=new Set();
let cases=0;
for(const [w,h] of [[278,504],[320,360],[390,440],[726,520],[679,574],[980,720]]){
 width=w;height=h;globalThis.mapHeight=h;
 for(const sc of register.scenes){
  if(sc.kind==='interpretive'){
   for(const node of sc.nodes){
    const x=entries.get(node.id);
    for(let i=0;i<x.diagram.steps.length;i++){
     const a=plateDrawing(x.id,0,i),b=plateDrawing(x.id,1,i);
     assert(a!==b&&Math.min(a.length,b.length)>650&&!/undefined|NaN/.test(a+b),'missing drawing '+x.id);
    }
   }
   continue;
  }
  activeScene=sc;nodes=sc.nodes;edges=register.relationships.filter(e=>sc.renderedRelations.includes(e.id));
  yaw=sc.home.yaw;pitch=sc.home.pitch;zoom=sc.home.zoom;
  fitMap();
  for(const selection of nodes){
   chosen=selection.id;draw();
   const msg=[width,sc.id,chosen].join(' ');
   assert(projected.length===nodes.length,msg+' missing marker');
   for(const n of projected){
    assert(n.x>0&&n.y>0&&n.x<width&&n.y<height,msg+' off screen '+n.id);
    if(n.id===chosen||n.kind==='sun')assert(labelBoxes.some(b=>b.id===n.id),msg+' missing critical label '+n.id);
   }
   for(const [i,b] of labelBoxes.entries()){
    assert(b.x>=0&&b.y>=0&&b.x+b.w<=width&&b.y+b.h<=height,msg+' label outside canvas');
    assert(!labelBoxes.slice(0,i).some(o=>overlaps(o,b)),msg+' overlapping names');
   }
   if(w===679&&chosen===sc.defaultEntry)assert.equal(labelBoxes.length,nodes.length,msg+' incomplete initial view');
   cases++;
  }
 }
}
console.log({cases,status:'Checked map names, markers and selection at six sizes.'});
`,scope);
assert(code.includes("e.kind==='reported_last_leg'?[2,6]"));
assert(code.includes("e.kind==='time_reversal'?[7,4]"));
