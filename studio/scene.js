import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const PI=Math.PI, V=T.Vector3, sin=Math.sin, cos=Math.cos;
const orange=0xf45822, ink=0x253133, navy=0x1d4149, blue=0x39717b, mint=0x89aba0,
      oak=0xcf8650, walnut=0x884331, sand=0xe6b675, cream=0xffefcf, paper=0xfff9eb,
      brass=0xe49e41, steel=0x999e9b, green=0x526c37, red=0x9b3826;
const colors=new Map();
function material(color,extra) {
  if(color?.isMaterial)return color;
  if(!extra && colors.has(color))return colors.get(color);
  const m=new T.MeshStandardMaterial({color,roughness:.72,...extra});
  if(!extra)colors.set(color,m);
  return m;
}
function put(g,m,x=0,y=0,z=0) {
  g.add(m); m.position.set(x,y,z); return m;
}
function group(g,x,y,z){return put(g,new T.Group(),x,y,z)}
function mesh(g,geometry,color,x,y,z){
  const m=new T.Mesh(geometry,material(color));
  m.castShadow=m.receiveShadow=true;
  return put(g,m,x,y,z);
}
function box(g,c,x,y,z,w,h,d,r=0){
  return mesh(g,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),c,x,y,z);
}
function cyl(g,c,x,y,z,rt,h,rb=rt,n=36) {
  return mesh(g,new T.CylinderGeometry(rt,rb,h,n),c,x,y,z);
}
function ball(g,c,x,y,z,rx,ry=rx,rz=rx){
  const m=mesh(g,new T.SphereGeometry(1,24,16),c,x,y,z);
  m.scale.set(rx,ry,rz);return m;
}
function ring(g,c,x,y,z,r,d){
  return mesh(g,new T.TorusGeometry(r,d,10,48),c,x,y,z);
}
function rod(g,c,a,b,r,rt=r){
  const v=new V(...b).sub(new V(...a));
  const m=cyl(g,c,...v.clone().multiplyScalar(.5).add(new V(...a)).toArray(),rt,v.length(),r,14);
  m.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());
  return m;
}
function cord(g,points,r=.031,c=orange) {
  g.userData.end=new V(...points.at(-1));
  const path=new T.CatmullRomCurve3(points.map(p=>new V(...p)));
  return mesh(g,new T.TubeGeometry(path,Math.max(28,points.length*7),r,10),c,0,0,0);
}
function shape(g,c,x,y,z,points,d=.03,bevel=.004) {
  const path=new T.Shape(points.map(([a,b])=>new T.Vector2(a,b)));
  const geo=new T.ExtrudeGeometry(path,{depth:d,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2});
  return mesh(g,geo,c,x,y,z);
}
function paint(w,h,draw){
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h; draw(canvas.getContext('2d'),w,h);
  const map=new T.CanvasTexture(canvas); map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;return material(0xffffff,{map});
}
function label(g,c,x,y,z,w,h){
  const m=mesh(g,new T.PlaneGeometry(w,h),c,x,y,z);
  m.castShadow=false;return m;
}
function deskLegs(g,w,h,d){
  for(const s of [-1,1]){
    for(const t of [-1,1])
      rod(g,walnut,[s*w,0,t*d],[s*(w-.16),h,t*(d-.09)],.05,.094);
    box(g,oak,s*(w-.08),h*.43,0,.115,.1,d*1.9,.015);
  }
  box(g,walnut,0,h*.44,-.06,2*w-.15,.1,.12,.02);
}
function book(g,x,y,z,w,h,d,c,tilt=0) {
  const b=group(g,x,y,z);b.rotation.y=tilt;
  box(b,paper,0,0,0,w-.045,h-.025,d-.04,.012);
  for(const s of [-1,1])box(b,c,0,s*h/2,0,w,.02,d,.009);
  box(b,c,0,0,d*.5,w,h,.03,.015);
  for(const s of [-1,1])box(b,sand,s*w*.39,0,d*.5+.016,.021,h,.004);
  box(b,cream,0,0,d*.5+.017,w*.28,.016,.005);
  return b;
}
function rug(g,x,z,w,d){
  const c=paint(864,480,(p,W,H)=>{
    p.fillStyle='#a33723';p.fillRect(0,0,W,H);
    function gem(x,y,r,col){
      p.fillStyle=col;p.beginPath();
      for(let i=0;i<4;i++){
        const a=i*PI/2;for(let j=0;j<=5;j++){
          const u=r*(1-j/5),v=r*j/5;
          p.lineTo(x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a));
          p.lineTo(x+(u-r/10)*cos(a)-v*sin(a),y+(u-r/10)*sin(a)+v*cos(a));
        }
      }p.fill();
    }
    const palette=['#f0c476','#143643','#f9e3b2','#c94d28'];
    for(let i=0;i<6;i++){
      let m=[6,13,22,44,55,64][i];p.lineWidth=[6,5,12,30,4,7][i];
      p.strokeStyle=palette[[1,2,3,1,2,0][i]];p.strokeRect(m,m,W-2*m,H-2*m);
    }
    for(let j=0;j<2;j++){
      for(let i=40;i<W-35;i+=28)gem(i,j?H-40:40,11,palette[i%3===0?3:2]);
      for(let i=68;i<H-45;i+=28)gem(j?W-40:40,i,11,palette[0]);
    }
    for(let x=96;x<W-70;x+=38)for(let y=87;y<H-70;y+=38)gem(x,y,7,palette[0]);
    for(const n of [-1,0,1])for(const [i,r] of [131,118,100,78,59,39,24,11].entries())
      gem(W/2+n*235,H/2,r,palette[[0,1,3,2,1,3,0,1][i]]);
  });
  box(g,red,x,.024,z,w,.035,d,.012);
  label(g,c,x,.043,z,w,d).rotation.x=-PI/2;
  for(let i=0;i<40;i++)for(const s of [-1,1])
    box(g,cream,x+s*(w/2+.065),.025,z+d*((i+.5)/40-.5),.17+.04*sin(i*3),.02,d/70);
}
function plant(g,x,y,z,s=1){
  const b=group(g,x,y,z);b.scale.setScalar(s);
  cyl(b,0xb8522a,0,.21,0,.265,.42,.18);
  cyl(b,0xd46639,0,.4,0,.29,.085);
  cyl(b,walnut,0,.445,0,.248,.01);
  for(let i=0;i<14;i++){
    const a=2.4*i,r=.28+.13*sin(i*4),h=.73+.31*cos(i*2);
    const v=[r*cos(a),h,r*sin(a)];rod(b,green,[0,.43,0],v,.013);
    const leaf=ball(b,[green,0x557c49,0x7d903b,0x3c663c][i%4],...v,.105,.23,.044);
    leaf.rotation.order='YXZ';leaf.rotation.y=PI/2-a;leaf.rotation.x=.8+.42*sin(i);
  }
}
function tea(g,x,y,z,scale=1){
  const b=group(g,x,y,z);b.scale.setScalar(scale);
  cyl(b,cream,0,.024,0,.28,.05,.22);
  ring(b,brass,0,.05,0,.246,.012).rotation.x=PI/2;
  cyl(b,0xc0580a,0,.167,0,.107,.235,.14);
  cyl(b,0xa7340b,0,.315,0,.15,.11,.105);
  cyl(b,0x772109,0,.372,0,.143,.01);
  const glass=material(0xffebce,{transparent:true,opacity:.32,roughness:.13});
  cyl(b,glass,0,.249,0,.166,.389,.15);
  ring(b,cream,0,.445,0,.157,.01).rotation.x=PI/2;
  ring(b,glass,.165,.26,0,.093,.019);
}
function terminal(g,x,y,z,w,h,rtl=false){
  box(g,0x192f35,x,y,z,w,h,.02,.01);
  for(let i=0;i<8;i++){
    const length=[.34,.5,.28,.31,.52,.36,.15,.08][i];
    const start=rtl?1:-1;
    const pos=x+start*w*(.41-(i%3)*.035-length*.5);
    box(g,[0xf89749,cream,mint,0x9ccace][i%4],pos,y+h*(.337-i*.094),z+.014,w*length,h*.031,.006);
  }
}
function laptop(g,x,y,z,s=1){
  const b=group(g,x,y,z);b.scale.setScalar(s);
  box(b,steel,0,.032,0,1.52,.066,.96,.04);
  box(b,ink,0,.069,-.119,1.36,.017,.455,.008);
  for(let i=0;i<4;i++)for(let j=0;j<12;j++)
    box(b,0x435153,(j-5.5)*.11,.083,-.28+i*.106,.093,.012,.09);
  box(b,0xbec5c3,0,.068,.297,.46,.009,.256);
  const top=group(b,0,.05,-.424);top.rotation.x=-.19;
  box(top,steel,0,.49,0,1.52,.99,.066,.045);
  terminal(top,0,.5,.037,1.416,.864);
  return b;
}

function windowView(g){
  const b=group(g,-.43,.72,-1.45);
  const w=1.58,h=2.26;
  function arch(r) {
    return [[-r,0],[r,0],...Array.from({length:41},(_,i)=>[r*cos(i*PI/40),h+r*sin(i*PI/40)])];
  }
  shape(b,walnut,0,-.055,-.175,arch(w+.128),.162,.022);
  shape(b,0xaccdd2,0,0,0,arch(w));
  cyl(b,0xffbb50,.4,2.77,.062,.395,.034).rotation.x=PI/2;
  for(let n=0;n<3;n++) {
    const p=[[-1.58,0],[1.58,0]];
    const yy=[[2.48,2.39,2.68,2.2,2.34,2.02,2.31,2.86,2.41,2.16,2.43,2.52,2.23],
              [1.84,2,1.98,2.26,1.97,1.78,1.9,2.21,2.38,1.99,2.28,1.92,1.82],
              [1.47,1.75,1.51,1.57,1.86,1.6,1.55,1.53,1.71,1.44,1.61,1.57,1.4]][n];
    yy.forEach((v,i)=>p.push([1.58-3.16*i/12,v]));
    shape(b,[0x849eac,0x698492,0x456470][n],0,0,.09+n*.05,p);
  }
  shape(b,paper,0,0,.13,[[-.525,2.41],[-.264,2.86],[0,2.31],[-.185,2.52],[-.272,2.46],[-.35,2.61]]);
  const tower=group(b,.85,0,.26);
  cyl(tower,cream,0,1.49,0,.032,2.14,.104,10);
  cyl(tower,navy,0,2.57,0,.141,.135,.064,12);
  cyl(tower,sand,0,2.66,0,.104,.054,.14,12);
  cyl(tower,cream,0,2.88,0,.006,.42,.032);
  for(let i=0;i<17;i++){
    const x=(i-8)*.184,h=1.14+.15*sin(i*2)+.303*cos(i*1.67);
    box(b,[cream,sand,oak,mint][i%4],x,h/2,.346,.182,h,.112);
    for(let j=0;j<4;j++)box(b,navy,x,h-.1-j*.131,.407,.084,.066,.01);
  }
  for(const s of [-1,1])box(b,oak,s*(w+.04),h/2,.2,.125,h,.575,.012);
  const arc=new T.TorusGeometry(w+.04,.074,10,64,PI);
  mesh(b,arc,oak,0,h,.18);
  mesh(b,arc.clone(),sand,0,h,.281);
  box(b,oak,0,h,.44,3.21,.074,.09,.014);
  box(b,oak,-.636,1.82,.434,.062,3.64,.081,.013);
  box(b,oak,0,0,.2,3.61,.14,.77,.024);
}
function lamp(g){
  const b=group(g,1.56,1.77,.16);
  cyl(b,orange,0,.046,0,.347,.08,.36);
  cyl(b,orange,0,.104,0,.2,.056,.3);
  const pivots=[[0,.1,0],[.44,.95,0],[-.34,1.475,0]];
  for(let i=1;i<3;i++){
    for(let s of [-1,1])rod(b,orange,pivots[i-1].map((v,j)=>j===2?s*.06:v),pivots[i].map((v,j)=>j===2?s*.06:v),.035);
    cyl(b,ink,...pivots[i],.096,.2).rotation.x=PI/2;
    cyl(b,brass,...pivots[i],.047,.212).rotation.x=PI/2;
  }
  const shade=group(b,...pivots[2]);shade.rotation.z=-.66;
  cyl(shade,orange,0,-.16,0,.158,.39,.39);
  cyl(shade,orange,0,.08,0,.122,.16);
  cyl(shade,cream,0,-.36,0,.39,.019,.39);
  ball(shade,new T.MeshBasicMaterial({color:0xfff8d1}),0,-.363,0,.157,.109,.157);
  const light=put(shade,new T.PointLight(0xffbf62,1.38,2.2),0,-.49,0);
  light.castShadow=false;
  cord(b,[[0,.079,0],[.53,.036,.13],[.774,.016,.13],[.91,-.22,.13],[.87,-1.54,.18],[.77,-1.725,.66],[.096,-1.729,1.46],[-.474,-1.725,1.92],[-.09,-1.728,2.12],[.36,-1.729,1.87],[.1,-1.659,1.62],[-.73,-1.718,1.53],[-1.76,-1.705,2.22]]);
}
function desk(g) {
  windowView(g);rug(g,-.1,.19,4.29,2.68);deskLegs(g,1.981,1.64,.727);
  box(g,oak,0,1.676,0,4.511,.185,1.831,.043);
  box(g,walnut,0,1.511,.577,3.65,.212,.43,.015);
  for(let s of [-1,1]){
    box(g,oak,s*.908,1.515,.806,1.79,.215,.091,.022);
    box(g,brass,s*.918,1.509,.893,.36,.049,.091,.012);
  }
  lamp(g);plant(g,-1.78,1.77,-.32,.81);
  book(g,-1.55,1.849,.37,.926,.135,.54,blue,-.172);
  book(g,-1.54,1.99,.389,.854,.109,.542,red,.042);
  tea(g,.84,1.774,.514,.9);
  laptop(g,-.205,1.77,.223,1.009).rotation.y=.34;
  const seat=group(g,-1.34,.04,1.407);seat.rotation.y=.18;
  for(const a of [-1,1])for(const b of [-1,1])rod(seat,walnut,[a*.419,0,b*.37],[a*.33,.78,b*.3],.038,.06);
  box(seat,walnut,0,.78,0,.96,.091,.885,.046);
  box(seat,navy,0,.89,0,.988,.163,.912,.08);
  for(let s of [-1,1])rod(seat,walnut,[s*.399,.79,.34],[s*.404,1.78,.5],.041);
  box(seat,oak,0,1.611,.466,1.05,.37,.082,.041).rotation.x=.167;
}
function phone(g,x,y,z,s=1,cal=false) {
  const b=group(g,x,y,z);b.scale.setScalar(s);
  box(b,ink,0,0,0,1.3,2.52,.184,.091);
  box(b,cal?paper:mint,0,0,.091,1.17,2.16,.024,.01);
  box(b,steel,0,1.171,.099,.23,.029,.012);
  if(cal){
    box(b,blue,0,.702,.113,1.17,.732,.015);
    for(let i=0;i<35;i++)box(b,i===17?orange:steel,(i%7-3)*.152,.14-Math.floor(i/7)*.217,.129,i===17?.142:.058,i===17?.146:.071,.017);
    box(b,paper,0,.752,.13,.657,.063,.017);
  } else terminal(b,0,.29,.118,1.102,1.219);
  return b;
}
function pencil(g,x,y,z,s,angle) {
  const b=group(g,x,y,z);b.scale.setScalar(s);b.rotation.z=angle;
  cyl(b,orange,0,0,0,.084,1.98,.084,6);
  cyl(b,sand,0,1.128,0,.018,.28,.083);cyl(b,ink,0,1.294,0,0,.076,.023);
  cyl(b,brass,0,-1.031,0,.089,.129);cyl(b,red,0,-1.141,0,.082,.102);
}
function date(g){
  const b=group(g,-.38,.111,0);
  box(g,navy,-.38,.069,-.26,3.82,.128,1.51,.045);
  box(b,navy,0,1.367,-.53,3.78,2.881,.133,.035).rotation.x=.278;
  const pages=group(b,0,0,.38);pages.rotation.x=-.267;
  box(pages,navy,0,1.427,-.116,3.8,2.908,.128,.018);
  box(pages,cream,0,1.42,.087,3.723,2.793,.315,.046);
  box(pages,paper,0,1.427,.25,3.72,2.78,.032,.016);
  box(pages,orange,0,2.495,.278,3.73,.66,.024);
  const cal=paint(1050,613,(p,w,h)=>{
    p.fillStyle='#fffbec';p.fillRect(0,0,w,h);
    p.font='58px Georgia';p.textAlign='center';
    for(let i=0;i<31;i++){
      const x=75+i%7*150,y=72+Math.floor(i/7)*118;
      p.fillStyle=i%7===6?'#cf4723':'#304649';p.fillText(i+1,x,y+11);
    }
    p.strokeStyle='#f95721';p.lineWidth=11;p.beginPath();p.ellipse(378,309,62,47,-.22,0,2*PI);p.stroke();
  });
  label(pages,cal,0,1.082,.275,3.561,2.075);
  label(pages,paint(900,125,(p,w,h)=>{p.fillStyle='#f45822';p.fillRect(0,0,w,h);p.fillStyle='#fff9e7';p.font='bold 80px Georgia';p.fillText('Farvardin',27,90)}),0,2.432,.294,3.517,.456);
  for(let i=0;i<10;i++)ring(pages,ink,(i-4.5)*.367,2.79,0,.373,.039).rotation.y=PI/2;
  phone(g,1.686,1.31,.828,1,true).rotation.set(-.219,.17,0);
  pencil(g,-.354,.09,1.389,1.122,1.571);
  cord(g,[[1.81,.117,1.19],[2.378,.04,1.268],[2.359,.038,1.869],[1.141,.038,2.13],[.831,.041,1.644],[1.305,.03,1.577],[1.243,.117,2.058],[.28,.031,2.374]]);
}
function kotlin(g){
  const b=group(g,1.075,.382,-.396);b.rotation.y=.068;
  book(b,0,-.245,0,2.724,.232,1.979,walnut,.065);
  book(b,0,-.06,0,2.749,.128,1.801,blue,-.085);
  laptop(b,0,.022,0,1.695);
  phone(g,-1.725,1.437,0,1.113).rotation.set(-.17,.295,0);
  box(g,oak,-1.741,.081,0,1.749,.155,.944,.04);
  for(let i=0;i<=13;i++){
    const t=i/13;
    box(g,sand,-1.637+2.886*t,.217+sin(t*PI)*.534,.927+.56*sin(t*PI),.195,.089,.804,.025).rotation.z=cos(t*PI)*.466;
  }
  for(const s of [-1,1])cord(g,Array.from({length:15},(_,i)=>[-1.644+2.886*i/14,.165+.534*sin(i*PI/14),.927+.56*sin(i*PI/14)+s*.31]),.054,walnut);
  cord(g,[[-1.72,.17,.392],[-1.66,.333,.871],[-.884,.756,1.364],[-.1,.812,1.533],[.658,.605,1.411],[1.32,.204,1.049],[1.928,.036,1.176],[2.282,.037,1.696],[1.235,.037,2.097],[.271,.033,2.248]],.037);
}
function parcel(g,x,y,z,s=1){
  const b=group(g,x,y,z);b.scale.setScalar(s);
  box(b,0xd18c52,0,.343,0,.941,.675,.788,.019);
  box(b,0xeab579,0,.695,0,.976,.105,.824,.017);
  box(b,cream,0,.382,0,.047,.774,.872);
  box(b,cream,0,.383,0,1.002,.774,.04);
  box(b,paper,-.224,.757,.175,.271,.014,.194).rotation.y=.175;
  return b;
}
function courtyard(g) {
  box(g,sand,0,.127,0,4.872,.249,3.475,.081);
  for(let i=0;i<10;i++)for(let j=0;j<7;j++)
    box(g,i%2===0&&j%3===0?0xd4a775:0xe4b77d,(i-4.5)*.48,.254,(j-3)*.481,.469,.056,.469,.012);
  const a=group(g,0,.28,-1.259);
  for(let s of [-1,1]){
    box(a,oak,s*1.574,1.154,0,1.417,2.317,.562);
    for(let j=0;j<10;j++)for(let i=0;i<3;i++)
      box(a,[sand,0xce8551,0xd69361][(i+j)%3],s*(1.105+.47*i),.12+j*.23,.293,.459,.221,.063,.012);
    box(a,blue,s*1.605,.998,.358,.72,1.26,.072);
    for(let u=-1;u<=1;u++)box(a,navy,s*1.605+.214*u,1.052,.409,.168,.921,.064);
    box(a,cream,s*1.605,.476,.408,.902,.089,.186);
  }
  const arch=[[.93,0],[.93,2.841],[-.93,2.841],[-.93,0],[-.859,0],[-.859,1.429]];
  for(let i=0;i<=20;i++)arch.push([-.859*cos(i*PI/20),1.429+.992*sin(i*PI/20)]);
  arch.push([.859,0]);
  shape(a,oak,0,0,-.312,arch,.643);
  for(let i=0;i<=18;i++){
    const t=i*PI/18;
    box(a,i%2?mint:blue,-.906*cos(t),1.453+1.013*sin(t),.383,.14,.161,.127,.013).rotation.z=-t;
  }
  for(const s of [-1,1]){
    box(a,blue,s*.906,.731,.383,.14,1.445,.121);
    box(a,walnut,s*1.612,2.297,0,1.438,.13,.778,.024);
  }
  box(a,navy,0,2.859,0,2.176,.172,.962,.026);
  cyl(g,cream,0,.388,.47,.898,.222,.921,8);
  cyl(g,0x377c8d,0,.507,.47,.788,.029,.788,8);
  cyl(g,cream,0,.602,.47,.13,.19,.207);
  plant(g,-1.787,.291,-.388,1.529);plant(g,1.874,.291,-.168,1.075);
  parcel(g,1.516,.289,.715,.825);parcel(g,1.56,.929,.703,.581).rotation.y=.28;
  cord(g,[[1.78,.328,1],[1.99,.316,1.479],[1.86,.309,1.679],[1.778,.053,1.918],[.603,.033,2.238],[-.484,.034,1.916],[-.758,.037,2.294],[.717,.039,2.683]]);
}


// Bake static parts together so one lamp or keyboard does not need dozens of draw calls.
function batch(root) {
  const batches=new Map(),parts=[];
  root.updateMatrixWorld(true);
  root.traverse(m=>{
    if(!m.isMesh || m.material.transparent)return;
    const a=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();
    a.applyMatrix4(m.matrixWorld);
    const key=m.material;
    if(!batches.has(key))batches.set(key,[]);
    batches.get(key).push(a);parts.push(m);
  });
  parts.forEach(m=>{m.geometry.dispose();m.removeFromParent()});
  for(const [color,geos] of batches){
    mesh(root,mergeGeometries(geos),color);
    geos.forEach(geo=>geo.dispose());
  }
}
function createModel(n){
  const root=new T.Group();
  const makers=[desk,date,kotlin,courtyard,computer,shop,exchange,clock,steps,twoTeas];
  makers[n](root);
  root.updateMatrixWorld(true);
  let end=root.userData.end;
  root.traverse(node=>{if(!end&&node.userData.end)end=node.localToWorld(node.userData.end.clone())});
  root.userData.end=end;batch(root);
  return root;
}
export function theatre(canvas) {
  const ren=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
  ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,80);
  const sun=put(scene,new T.DirectionalLight(0xffedcf,2.38),-4,9,6);
  sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:.1,far:23});
  sun.shadow.normalBias=.018;sun.shadow.bias=-.00015;
  scene.add(new T.HemisphereLight(0xfffaff,0xffdbbb,1.77));
  put(scene,new T.DirectionalLight(0xfff5dc,1.2),3,4,-4);
  // A radial contact shadow stays soft at the canvas edge.
  const shadow=paint(256,256,(p)=>{
    const gradient=p.createRadialGradient(128,128,4,128,128,128);
    gradient.addColorStop(0,'rgba(77,42,18,.30)');gradient.addColorStop(.68,'rgba(86,47,19,.15)');gradient.addColorStop(1,'rgba(74,38,10,0)');
    p.fillStyle=gradient;p.fillRect(0,0,256,256);
  });
  const contact=label(scene,new T.MeshBasicMaterial({map:shadow.map,transparent:true,depthWrite:false}),0,.002,0,5.78,4.32);
  contact.rotation.x=-PI/2;
  const models=new Map();let current;
  function show(n){
    if(n===current)return;
    if(current!=null)scene.remove(models.get(current).root);
    if(!models.has(n)){
      const root=createModel(n);
      const yaw=[.45,-.4,.375,.48,.455,.493,-.41,.481,.697,.572][n],pitch=[.365,.3,.423,.45,.325,.34,.289,.302,.39,.489][n];
      root.rotation.y=-yaw;
      root.updateMatrixWorld(true);
      const bounds=new T.Box3(),v=new V(),axis=new V(1,0,0);
      root.traverse(m=>{
        if(!m.isMesh)return;
        const verts=m.geometry.attributes.position;
        for(let i=0;i<verts.count;i++)bounds.expandByPoint(v.fromBufferAttribute(verts,i).applyMatrix4(m.matrixWorld).applyAxisAngle(axis,pitch));
      });
      const center=bounds.getCenter(new V()).applyAxisAngle(new V(1,0,0),-pitch);
      const size=bounds.getSize(new V());
      models.set(n,{root,center,yaw,pitch,span:Math.max(size.x,size.y)*1.12});
    }
    const {root,span}=models.get(n);
    scene.add(root);
    contact.scale.setScalar(span/6);
    camera.top=camera.right=span/2;
    camera.bottom=camera.left=-span/2;
    camera.updateProjectionMatrix();current=n;
  }
  function draw(n,width,turn=0,lift=0){
    show(n);
    const {root,yaw,pitch,center}=models.get(n);
    root.rotation.y=-yaw+turn;
    if(canvas.width!==width)ren.setSize(width,width,false);
    camera.position.copy(center).add(new V(0,sin(pitch+lift)*16,cos(pitch+lift)*16));
    camera.lookAt(center);ren.render(scene,camera);
    const point=root.localToWorld(root.userData.end.clone()).project(camera);
    return [(point.x+1)/2,(1-point.y)/2];
  }
  return draw;
}

function computer(g){
  const b=group(g,0,0,-.496);
  box(b,0xbaa98c,0,.136,0,3.269,.272,1.914,.114);
  box(b,cream,0,1.568,0,3.525,2.911,2.186,.217);
  box(b,0xd7b98d,0,1.773,1.091,3.083,2.024,.197,.09);
  box(b,ink,0,1.773,1.187,2.898,1.893,.161,.08);
  terminal(b,0,1.775,1.288,2.754,1.748,true);
  box(b,walnut,.679,.45,1.114,1.511,.076,.057,.024);
  box(b,orange,-1.249,.465,1.124,.197,.208,.073,.026);
  for(let i=0;i<10;i++)box(b,walnut,1.762,2.431,-.707+i*.141,.012,.66,.059);
  const keys=group(g,-.1,.096,1.499);
  keys.rotation.x=.114;
  box(keys,0xd3c2a9,0,0,0,3.585,.226,1.032,.073);
  for(let i=0;i<4;i++)for(let j=0;j<14;j++){
    if(i===3&&j>=4&&j<10)continue;
    box(keys,i===2&&j===13?orange:j%13===0?sand:cream,(j-6.5)*.24,.146,(i-1.5)*.225,.211,.116,.199,.027);
  }
  box(keys,paper,-.002,.155,.331,1.408,.106,.188,.023);
  cord(g,[[1.54,.27,-.88],[2.109,.061,-.864],[2.272,.053,.692],[1.576,.04,.94],[.057,.042,.869],[-.637,.113,.98]],.044,ink);
  cord(g,[[1.657,.123,1.496],[2.44,.05,1.61],[2.478,.042,2.058],[1.114,.033,2.426],[-.135,.038,2.305]],.042);
}
function shop(g) {
  box(g,sand,0,.123,0,4.613,.246,3.461,.079);
  box(g,oak,-.058,1.761,-.352,4.182,3.077,1.964,.066);
  for(let i=0;i<12;i++)
    for(let j=0;j<4;j++)box(g,[0xaf6235,oak,0xc37840][(i+j)%3],2.038,.386+i*.248,-1.088+.491*j,.031,.231,.472,.018);
  box(g,walnut,-.064,3.258,-.367,4.444,.157,2.18,.026);
  box(g,sand,-.064,3.379,-.367,4.416,.113,2.14,.026);
  const front=group(g,0,.245,.663);
  box(front,navy,-.692,1.195,0,2.519,1.787,.077);
  box(front,blue,1.205,1.132,0,1.144,2.259,.104);
  box(front,navy,1.21,1.536,.092,.872,1.051,.105);
  box(front,navy,1.21,.505,.092,.872,.681,.105);
  ball(front,brass,.824,.98,.194,.072);
  for(const s of [-1,1])box(front,cream,1.205+s*.586,1.065,.124,.088,2.187,.184);
  for(let i=0;i<2;i++){
    box(front,cream,-.693,.341+i*.829,.161,2.638,.09,.495,.024);
    for(let j=0;j<3;j++){
      const b=group(front,-1.477+j*.766,.682+i*.818,.25);
      const c=[orange,sand,mint,paper,orange,sand][i*3+j];
      if(i===0)parcel(b,0,-.271,0,.535);
      else {
        ring(b,c,0,.047,0,.232,.03);
        for(let side of [-1,1])ball(b,c,side*.206,-.076,.042,.081,.135,.119);
      }
    }
  }
  for(let i=0;i<13;i++){
    const c=i%2?paper:orange,x=(i-6)*.324;
    const awning=group(front,x,2.643,-.068);
    awning.rotation.x=.413;
    box(awning,c,0,0,.543,.325,.096,1.136,.012);
    box(front,c,x,2.126,.95,.325,.184,.097);
    cyl(front,c,x,2.037,.95,.162,.09).rotation.x=PI/2;
  }
  plant(front,1.9,0,.56,.667);
  parcel(front,-1.707,0,.738,.854);parcel(front,-1.566,.657,.742,.524).rotation.y=-.158;
  parcel(front,-.905,0,.846,.629).rotation.y=.262;
  box(front,red,1.186,.032,.743,.968,.051,.572,.018);
  cord(g,[[-1.535,.295,.88],[-.708,.306,1.017],[.114,.287,1.403],[.27,.286,1.626],[.328,.246,1.783],[.363,.045,1.878],[1.513,.037,2.247],[1.897,.039,1.994],[1.42,.04,1.853],[.114,.046,2.511]]);
}
function plane(g,x,y,z,s=1){
  const b=group(g,x,y,z);b.scale.setScalar(s);
  for(const k of [-1,1]){
    const flap=group(b);flap.rotation.x=-k*.203;
    const wing=shape(flap,paper,0,0,0,[[1.182,0],[-.88,0],[-1.096,.857*k]],.013);
    wing.rotation.x=PI/2;
    shape(b,cream,0,0,0,[[1.182,0],[-.879,0],[-.731,-.303]],.021).rotation.y=k*.044;
  }return b;
}
function exchange(g){
  const b=group(g,-.416,.052,-.267);b.rotation.x=-.096;
  box(b,oak,0,1.471,0,3.651,2.892,1.192,.15);
  box(b,cream,0,1.488,.582,3.336,2.649,.115,.055);
  box(b,navy,0,1.503,.646,3.036,1.586,.042,.023);
  for(let i=0;i<7;i++){
    let x=(i-3)*.417;
    for(let j=0;j<4;j++){
      const y=.921+.381*j;
      cyl(b,brass,x,y,.681,.131,.062).rotation.x=PI/2;
      cyl(b,ink,x,y,.728,.086,.051).rotation.x=PI/2;
    }
    const led=[orange,green,0x83a663][i%3];
    ball(b,led,x,2.521,.654,.074);
    cyl(b,ink,x,.451,.67,.107,.144).rotation.x=PI/2;
    box(b,paper,x,.489,.749,.018,.062,.015);
  }
  for(const [i,j,k,l,col] of [[-3,3,-2,1,orange],[-1,2,2,1,orange],[0,3,3,2,mint]]){
    const x=i*.417,y=.921+j*.381,u=k*.417,v=.921+l*.381;
    for(let [a,t] of [[x,y],[u,v]])cyl(b,col,a,t,.876,.073,.331).rotation.x=PI/2;
    cord(b,[[x,y,1],[x,y-.25,1.262],[(x+u)/2,v-.693,1.581],[u,v-.173,1.275],[u,v,1]],.047,col);
  }
  cord(g,[[.411,1.061,.484],[.531,.167,1.401],[1.442,.052,1.582],[2.013,.51,.952],[1.665,1.783,.615],[1.912,2.888,.326]],.039);
  plane(g,2.044,3.236,.359,.873).rotation.set(.391,-.212,.341);
  parcel(g,-1.697,.002,1.305,1.12).rotation.y=-.242;
  cord(g,[[-1.827,.342,1.292],[-2.389,.056,1.534],[-2.293,.042,2.154],[-.616,.035,2.034],[.63,.042,2.369]]);
}
function clock(g){
  const b=group(g,-.21,0,-.19);
  box(b,ink,0,.112,0,3.106,.215,1.992,.087);
  box(b,blue,0,1.61,0,2.97,3.11,1.76,.231);
  box(b,ink,0,3.165,0,1.967,.117,.392,.052);
  const card=group(b,0,3.167,.044);card.rotation.z=.078;
  box(card,cream,0,.549,0,1.45,1.252,.068,.025);
  box(card,orange,0,.979,.04,1.297,.106,.03);
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)
    box(card,walnut,(j-1)*.434,.784-i*.195,.041,.354,.028,.029);
  for(const [z,r,c] of [[.928,1.079,navy],[1.007,.992,brass],[1.066,.935,paper]])cyl(b,c,0,1.897,z,r,.118).rotation.x=PI/2;
  for(let i=0;i<60;i++){
    const t=i*PI/30;box(b,ink,sin(t)*.827,1.897+cos(t)*.827,1.134,i%5?.011:.035,i%5?.059:.142,.02).rotation.z=-t;
  }
  for(let [t,l,c] of [[1.03,.494,navy],[-1.142,.66,navy],[2.874,.796,orange]])
    rod(b,c,[0,1.897,1.163],[l*sin(t),1.897+l*cos(t),1.172],c===orange?.013:.04);
  ball(b,orange,0,1.897,1.196,.08);
  box(b,ink,0,.56,.918,1.907,.27,.12,.04);
  box(b,steel,0,.562,1.013,1.588,.084,.093,.027);
  rod(b,brass,[1.27,1.178,0],[1.811,1.178,0],.094);
  rod(b,steel,[1.811,1.175,0],[1.811,2.57,.807],.07);
  ball(b,orange,1.811,2.563,.807,.242);
  cord(g,[[1.118,.223,.275],[1.884,.054,.409],[1.851,.053,1.302],[.419,.045,1.635],[-1.809,.041,1.435],[-1.748,.04,1.804],[-.323,.04,2.104]],.045);
}
function steps(g){
  const b=group(g,0,0,-.162);b.rotation.y=.237;
  box(b,oak,0,.116,0,4.87,.226,3.264,.06);
  const grid=paint(750,500,(p,w,h)=>{
    p.fillStyle='#fffbec';p.fillRect(0,0,w,h);
    p.strokeStyle='#8bb4ba';p.lineWidth=1;
    for(let i=0;i<w;i+=25){p.strokeRect(i,0,25,h);p.strokeRect(0,i,w,25)}
  });
  label(b,grid,0,.232,0,4.627,3.115).rotation.x=-PI/2;
  for(let i=0;i<8;i++){
    const x=-1.876+.518*i,h=.356*(i+1);
    box(b,i===7?orange:cream,x,h/2+.24,-.24,.514,h,1.281,.026);
    box(b,i===7?orange:sand,x,h+.24,-.24,.533,.046,1.333,.009);
  }
  rod(b,walnut,[1.768,3.076,-.26],[1.768,4.364,-.26],.026);
  ball(b,brass,1.768,4.36,-.26,.051);
  shape(b,orange,1.764,4.286,-.254,[[0,0],[-.964,-.238],[0,-.449]]);
  const pen=group(b,-.746,1.568,.947);
  pen.rotation.x=-.347;pencil(pen,0,0,0,1.641,-.813);
  const ladder=group(b,1.67,.234,1.301);ladder.rotation.x=-.304;
  for(let s of [-1,1])rod(ladder,walnut,[s*.243,0,0],[s*.243,3.094,0],.036);
  for(let j=0;j<8;j++)rod(ladder,oak,[-.246,.212+j*.369,0],[.246,.212+j*.369,0],.033);
  cord(g,[[-1.76,.321,-.19],[-2.247,.307,.557],[-1.932,.291,1.571],[-1.788,.082,1.876],[-.874,.044,2.006],[.112,.045,1.748],[.952,.045,2.001],[.639,.042,2.341],[-.149,.043,2.229]]);
}
function twoTeas(g){
  rug(g,0,0,4.936,3.222);
  const b=group(g,0,.057,0);
  deskLegs(b,1.502,.89,.906);
  box(b,oak,0,.932,0,3.59,.195,2.39,.071);
  box(b,walnut,0,.811,0,3.307,.087,2.192,.015);
  tea(b,-.961,1.044,.269,2.081);tea(b,1.011,1.044,-.378,2.081);
  cyl(b,blue,0,1.228,.585,.313,.313,.203);
  for(let i=0;i<8;i++)box(b,paper,.159*sin(i*2),1.405+.105*(i%2),.585+.16*cos(i*2),.121,.119,.122,.014).rotation.set(i,0,i*3);
  plane(b,-.486,1.272,-.658,.611).rotation.set(.105,-.18,.143);
  cord(g,[[1.707,.072,0],[2.272,.079,.477],[2.33,.078,1.325],[1.29,.061,1.98],[-.279,.044,1.97],[-1.273,.041,2.179],[-1.14,.039,2.468],[-.543,.04,2.404],[.355,.041,2.295]],.04);
  box(g,orange,.49,.091,2.295,.321,.176,.224,.042);
  for(let s of [-1,1])rod(g,brass,[.631,.087,2.295+s*.064],[.821,.087,2.295+s*.064],.021);
}
