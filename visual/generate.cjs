
const fs=require('fs'),path=require('path');
const THREE=require('three');
const {cubicBezier}=require('motion');
const root=__dirname,out=path.resolve(root,'../assets');
const outlines=JSON.parse(fs.readFileSync(path.join(root,'type-outlines.json'),'utf8'));
const pi=Math.PI, ease=cubicBezier(.37,0,.63,1), N=28;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const rgb=a=>'#'+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
const f=n=>(Math.round(n*10)/10).toString();
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
function type(text,x,y,height,color,weight='medium',align='left'){
 const g=outlines[weight+'|'+text];if(!g)throw Error('Texto ausente: '+text);
 const k=height/g.height,w=g.width*k;
 if(align==='center')x-=w/2;if(align==='right')x-=w;
 return '<path fill="'+color+'" transform="translate('+f(x)+' '+f(y)+') scale('+k.toFixed(4)+')" d="'+g.d+'"/>';
}
function frame(w,h,title,desc,accent,body){
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" role="img" aria-labelledby="title desc">'+
 '<title id="title">'+esc(title)+'</title><desc id="desc">'+esc(desc)+'</desc>'+
 '<defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#11131b"/><stop offset=".62" stop-color="#1b2030"/><stop offset="1" stop-color="#25273c"/></linearGradient>'+
 '<pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#b9c5fa" stroke-opacity=".045"/></pattern>'+
 '<clipPath id="clip"><rect width="'+w+'" height="'+h+'" rx="16"/></clipPath>'+
 '<style>.still{display:none}@media(prefers-reduced-motion:reduce){.moving{display:none}.still{display:inline}}</style></defs>'+
 '<g clip-path="url(#clip)"><rect width="'+w+'" height="'+h+'" fill="url(#bg)"/><rect width="'+w+'" height="'+h+'" fill="url(#grid)"/>'+
 '<path d="M0 0H'+w+'" stroke="'+accent+'" stroke-width="5"/>'+body+'</g></svg>';
}
function mesh(){
 const faces=[];
 return {faces,poly:(v,c,kind='fill')=>faces.push({v,c,kind})};
}
function transform(v,rot){return v.clone().applyEuler(new THREE.Euler(...rot))}
function normal(v){
 let n=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).normalize();
 if(n.z<0)n.negate();return n;
}
const light=V(-.5,.8,1).normalize(),rim=V(.8,-.15,1).normalize();

function shade(v,c,kind){
 if(kind==='line')return rgb(c);
 let n=normal(v),diff=Math.max(0,n.dot(light));
 let rx=2*n.z*n.x,ry=2*n.z*n.y,rz=2*n.z*n.z-1;
 const soft=(x,w)=>Math.exp(-(x*x)/(w*w));
 let box=soft(ry-.42,.28)*(.52+.48*Math.max(0,rz));
 let strip=soft(rx+.60,.16)*.75;
 let rim=soft(ry+.72,.11)*.30;
 return rgb(c.map((x,i)=>x*(.34+.54*diff)+255*(box*.57+strip*.42+rim*.28)*(i===2?1:.97)));
}
function project(v,cx,cy,scale){
 let p=1/(1-v.z*.065);
 return [cx+v.x*scale*p,cy-v.y*scale*p];
}

function geometry(name,phase){
 let m=mesh(),p=phase*2*pi,amount=ease((1-Math.cos(p))/2);
 const line=(v,c)=>m.poly(v,hex(c),'line');
 if(name==='hero'){
  const point=(t,u)=>{
   let R=1.38,v=(u-.5)*1.12,a=t*1.5;
   return V((R+v*Math.cos(a))*Math.cos(t),(R+v*Math.cos(a))*Math.sin(t),v*Math.sin(a));
  };
  for(let i=0;i<128;i++)for(let j=0;j<8;j++){
   let a=i*2*pi/128,b=(i+1)*2*pi/128,u=j/8,v=(j+1)/8;
   let col=mix(hex('#4266e8'),hex('#ef9c63'),(1+Math.sin(a*1.5-.8))/2);
   col=mix(col,hex('#a894ff'),j*.025);
   m.poly([point(a,u),point(b,u),point(b,v),point(a,v)],col);
  }
  for(let i=0;i<128;i++)for(let u of [0,.20,.40,.60,.80,1]){
   let a=i*2*pi/128,b=(i+1)*2*pi/128;
   line([point(a,u),point(b,u)],u===0||u===1?'#ffcba3':'#929fff');
  }
  return {m,rot:[.82+Math.sin(p)*.14,-.22+Math.sin(p)*.38,-.48+Math.cos(p)*.13],scale:87,cx:754,cy:179};
 }
 if(name==='intelligence'){
  const colors=['#319b95','#4568c4','#7959c2','#657cdb'].map(hex);
  function box(y,c,top){
   let x=1.22,z=.86,h=.052;
   let v=[V(-x,y-h,-z),V(x,y-h,-z),V(x,y-h,z),V(-x,y-h,z),V(-x,y+h,-z),V(x,y+h,-z),V(x,y+h,z),V(-x,y+h,z)];
   for(const f of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]])m.poly(f.map(i=>v[i]),mix(c,hex('#29334d'),.32));
   m.poly([v[4],v[5],v[6],v[7]],mix(c,hex('#28354f'),.36));
   let yy=y+h+.012;
   line([V(-x,yy,-z),V(x,yy,-z),V(x,yy,z),V(-x,yy,z),V(-x,yy,-z)],'#a9bfff');
   for(let j=0;j<7;j++){
    let xx=-1.02+j*.34;
    line([V(xx,yy,-.68),V(xx,yy,-.36),V(xx+.14,yy,-.17),V(xx+.14,yy,.13)],'#91b1f6');
    line([V(xx,yy,.68),V(xx,yy,.43),V(xx-.12,yy,.30)],'#7699d8');
   }
   if(top){
    let hh=yy+.07;
    let b=[V(-.47,yy,-.22),V(.47,yy,-.22),V(.47,yy,.30),V(-.47,yy,.30),
           V(-.47,hh,-.22),V(.47,hh,-.22),V(.47,hh,.30),V(-.47,hh,.30)];
    for(let f of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]])m.poly(f.map(i=>b[i]),hex('#de9e68'));
    for(let j=0;j<5;j++)line([V(-.32+j*.16,hh+.009,-.12),V(-.32+j*.16,hh+.009,.20)],'#ffe0ab');
   }
  }
  colors.forEach((c,i)=>box((i-1.5)*(.36+amount*.23),c,i===3));
  return {m,rot:[.58+Math.sin(p)*.08,-.62+Math.sin(p)*.18,-.05],scale:78,cx:753,cy:139};
 }
 if(name==='evidence'){
  const point=(x,z,k)=>V(x,(k-1)*.30+.20*x*x+.025*z,z);
  for(let k=0;k<3;k++){
   let c=hex(['#3856b6','#607ad8','#a3aaf4'][k]);
   for(let i=0;i<20;i++){
    let x=-1.16+i*2.32/20,xx=x+2.32/20;
    m.poly([point(x,-.84,k),point(xx,-.84,k),point(xx,.84,k),point(x,.84,k)],c);
    line([point(x,.84,k),point(xx,.84,k)],'#c1c8ff');
   }
   if(k===2){
    for(let j=0;j<7;j++){
     let z=-.61+j*.195, end=j<2?.20:.08+(j%3)*.12, pts=[];
     for(let i=0;i<=12;i++){let x=-.94+(end+.94)*i/12;pts.push(point(x,z,k).add(V(0,.015,0)))}
     line(pts,j===0?'#ffd29a':'#43569d');
    }
    for(let rad of [.26,.19,.08]){
     let pts=[];for(let j=0;j<=32;j++){let t=j*2*pi/32;pts.push(point(.66+rad*Math.cos(t),.20+rad*Math.sin(t),k).add(V(0,.018,0)))}
     line(pts,'#ffcf91');
    }
   }
  }
  return {m,rot:[.60+Math.sin(p)*.08,-.54+Math.sin(p)*.18,-.14],scale:87,cx:247,cy:148};
 }

 if(name==='victor'){
  const pt=(r,a,z)=>V(r*Math.cos(a),r*Math.sin(a),z);
  const circle=(r,z,cx=0,cy=0)=>Array.from({length:64},(_,i)=>{let a=i*2*pi/64;return V(cx+r*Math.cos(a),cy+r*Math.sin(a),z)});

  // Deux cadres de média derrière la lentille.
  for(let k=0;k<2;k++){
   let z=-.76-k*.18,dx=k*.16,dy=k*.13;
   const q=(x,y)=>V(x+dx,y+dy,z);
   m.poly([q(-1.8,-.89),q(1.8,-.89),q(1.8,.89),q(-1.8,.89)],hex(k?'#412d43':'#593747'));
   line([q(-1.8,-.89),q(1.8,-.89),q(1.8,.89),q(-1.8,.89),q(-1.8,-.89)],'#e9a170');
   for(let j=0;j<15;j++){
    let x=-1.65+j*.235;
    line([q(x,.70),q(x+.09,.70)],'#e4a478');
    line([q(x,-.70),q(x+.09,-.70)],'#e4a478');
   }
  }
  const rings=[[1.35,-.46],[1.43,-.39],[1.43,-.08],[1.35,.04],[1.19,.055],[1.12,.04]];
  for(let k=0;k<rings.length-1;k++)for(let i=0;i<64;i++){
   let a=i*2*pi/64,b=(i+1)*2*pi/64,[r,z]=rings[k],[rr,zz]=rings[k+1];
   m.poly([pt(r,a,z),pt(r,b,z),pt(rr,b,zz),pt(rr,a,zz)],hex(k===1?(i%2?'#855442':'#b37651'):k===3?'#edab70':'#a9684e'));
  }
  for(let i=0;i<64;i++){let a=i*2*pi/64;line([pt(1.438,a,-.36),pt(1.438,a,-.11)],'#dfa270')}
  for(let k=0;k<8;k++){
   let a=k*2*pi/8,b=(k+1)*2*pi/8,inner=.39+amount*.12,pts=[];
   for(let j=0;j<=8;j++)pts.push(pt(1.12,a+(b-a)*j/8,.045));
   for(let j=8;j>=0;j--)pts.push(pt(inner,a+(b-a)*j/8+.84,.08));
   m.poly(pts,mix(hex('#704a53'),hex('#e89961'),k%2?.38:.85));
  }
  for(let k=0;k<5;k++){
   let r=.50-k*.09,z=.09+k*.009;
   m.poly(circle(r,z),mix(hex('#163363'),hex('#56c9db'),k/5));
  }
  for(let k=0;k<8;k++){
   let a=k*2*pi/8,x=1.27*Math.cos(a),y=1.27*Math.sin(a);
   m.poly(circle(.035,.063,x,y),hex('#492e35'));
   line([V(x-.017,y,.065),V(x+.017,y,.065)],'#f2b884');
  }
  let glint=Array.from({length:18},(_,i)=>{let a=.4+i*.07;return pt(.34,a,.139)});
  line(glint,'#a9f3f3');
  return {m,rot:[.56+Math.sin(p)*.10,-.66+Math.sin(p)*.19,.13],scale:76,cx:753,cy:140};
 }
 throw Error(name);
}

function saveAnimated(name,svg){
 fs.writeFileSync(path.join(out,name+'.svg'),svg);
 const still=svg.replace(/<g class="moving">[\s\S]*?<\/g>/g,'').replace(/<animate\b[^>]*\/>/g,'').replace('<g class="still">','<g class="still" style="display:inline">');
 fs.writeFileSync(path.join(out,name+'-estatico.svg'),still);
}

function drawObject(name){
 let frames=[];
 for(let i=0;i<=N;i++){
  let g=geometry(name,i/N);
  frames.push(g.m.faces.map(face=>{
   let v=face.v.map(v=>transform(v,g.rot)),pts=v.map(v=>project(v,g.cx,g.cy,g.scale));
   let d='M'+pts.map(p=>f(p[0])+' '+f(p[1])).join('L')+(face.kind==='line'?'':'Z');
   return {d,c:shade(v,face.c,face.kind),z:v.reduce((s,v)=>s+v.z,0)/v.length,kind:face.kind};
  }));
 }
 const order=frames[0].map((v,i)=>i).sort((a,b)=>frames[0][a].z-frames[0][b].z);
 let moving='',still='',defs='';
 const tint=(h,k)=>rgb(mix(hex(h),k>0?hex('#ffffff'):hex('#101527'),Math.abs(k)));
 for(const i of order){
  let a=frames.map(fr=>fr[i]),v=a[0],line=v.kind==='line',id='shade-'+name+'-'+i;
  let attrs=line?'fill="none" stroke="'+v.c+'" stroke-width="'+(name==='hero'?'.65':'1')+'" stroke-opacity=".82" stroke-linecap="round" stroke-linejoin="round"':
   'fill="url(#'+id+')" stroke="url(#'+id+')" stroke-width=".65" stroke-linejoin="round"';
  if(!line){
   const stop=(offset,k)=>'<stop offset="'+offset+'" stop-color="'+tint(v.c,k)+'"><animate attributeName="stop-color" dur="6s" repeatCount="indefinite" values="'+a.map(q=>tint(q.c,k)).join(';')+'"/></stop>';
   defs+='<linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1">'+stop('0',name==='hero'?.045:.13)+stop('.48',.01)+stop('1',name==='hero'?-.045:-.14)+'</linearGradient>';
  }
  let anim='<animate attributeName="d" dur="6s" repeatCount="indefinite" values="'+a.map(x=>x.d).join(';')+'"/>';
  moving+='<path d="'+v.d+'" '+attrs+'>'+anim+'</path>';
  let fixed=attrs;
  still+='<path d="'+v.d+'" '+fixed+'/>';
 }
 return '<defs>'+defs+'</defs><g class="moving">'+moving+'</g><g class="still">'+still+'</g>';
}
function technical(w,h,accent,index,cx=753){
 return '<g fill="none" stroke="'+accent+'" stroke-opacity=".33"><path d="M'+(w-72)+' 24h44v22M28 '+(h-24)+'h44"/>'+
 '<circle cx="'+cx+'" cy="'+Math.round(h/2)+'" r="'+(h*.40)+'" stroke-dasharray="2 8"/></g>'+
 '<text x="'+(w-30)+'" y="'+(h-22)+'" text-anchor="end" fill="#a9b4d1" font-family="monospace" font-size="11" letter-spacing="2">'+index+'</text>';
}
const hero=frame(1000,360,'Braian Mesquita','Faixa de metal torcida em perspectiva, animada em vetor.','#8c9dff',
 technical(1000,360,'#9baaff','01 / MSQ')+
 type('Estúdio de engenharia',46,31,13,'#a7b5e1')+
 type('Braian',42,70,67,'#f4f1e9','bold')+
 type('Mesquita',42,145,67,'#a4a8ff','bold')+
 type('Engenharia de software',46,240,19,'#f4f1e9')+
 type('Sistemas de agentes e experiências digitais',46,269,15,'#c0c9e3')+
 '<path d="M46 311h412" stroke="#66739b"/>'+
 drawObject('hero'));
saveAnimated('msq-hero',hero);

const projects=[
 ['intelligence','mSq Intelligence','Conhecimento, criação e verificação','#73dfc9','02 / SISTEMAS','Em desenvolvimento'],
 ['evidence','Evidence-driven','Investigação e entrega verificável','#92a5ff','03 / ENGENHARIA','Skill e plugin'],
 ['victor','Victor Mesquita','Design esportivo e audiovisual','#ed9662','04 / EXPERIÊNCIA','Projeto colaborativo']
];
for(const [name,title,sub,accent,index,status] of projects){
 let body;
 if(name==='evidence'){
  body=technical(1000,300,accent,index,247)+
   type('Projetos em destaque',500,29,12,accent)+
   type(title,497,74,41,'#f4f1e9','bold')+type('Engineering',497,121,41,accent,'bold')+
   type(sub,500,184,18,'#c8d2ed')+'<path d="M500 227h390" stroke="#657397"/>'+
   type(status,500,242,13,accent)+drawObject(name);
 }else if(name==='intelligence'){
  body=technical(1000,300,accent,index)+type('Projetos em destaque',46,28,12,accent)+
   type(title,42,66,44,'#f4f1e9','bold')+type(sub,46,136,18,'#c8d2ed')+
   '<path d="M46 184h406" stroke="#657397"/>'+
   type('01 · Conhecimento',46,201,14,'#73dfc9')+type('02 · Criação',255,201,14,'#a891ff')+
   type('03 · Agentes',46,230,14,'#92a5ff')+type('04 · Verificação',255,230,14,'#edb27f')+
   drawObject(name);
 }else{
  body=technical(1000,300,accent,index)+type('Projetos em destaque',46,28,12,accent)+
   type(title,42,75,46,'#f4f1e9','bold')+type(sub,46,157,18,'#c8d2ed')+
   '<path d="M46 220h400" stroke="#986d58"/>'+type(status,46,240,13,accent)+drawObject(name);
 }
 saveAnimated('project-'+name+'-motion',frame(1000,300,title,sub,accent,body));
}
function logoSymbol(name){
 let svg=fs.readFileSync(path.join(root,'logos',name+'.svg'),'utf8'),view=(svg.match(/viewBox="([^"]+)"/)||[])[1]||'0 0 128 128';
 let body=svg.slice(svg.indexOf('>')+1,svg.lastIndexOf('</svg>'));
 const ids=[...body.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 for(const id of ids){let safe=id.replace(/[.*+?^\${}()|[\]\\]/g,'\\$&');body=body.replace(new RegExp('([#"])'+safe+'(?=["\\)])','g'),'$1'+name+'-'+id)}
 body=body.replace(/fill="(?:#000000|#000|black)"/gi,'fill="#f4f1e9"');
 return '<symbol id="logo-'+name+'" viewBox="'+view+'" fill="#f4f1e9">'+body+'</symbol>';
}
const tech=[['javascript','JavaScript'],['typescript','TypeScript'],['html5','HTML'],['css3','CSS'],['python','Python'],['powershell','PowerShell'],['sqlite','SQL / SQLite'],['nodejs','Node.js'],['threejs','Three.js'],['blender','Blender'],['motion','Motion']];
let defs=tech.map(([n])=>logoSymbol(n)).join('');
function cell(n,label,x,y){
 return '<g><rect x="'+(x+12)+'" y="'+y+'" width="116" height="104" rx="12" fill="#252b3c" stroke="#39435b"/>'+
 '<use href="#logo-'+n+'" x="'+(x+48)+'" y="'+(y+11)+'" width="44" height="44"/>'+
 type(label,x+70,y+71,14,'#e9ecfa','medium','center')+'</g>';
}
let track=tech.map(([n,l],i)=>cell(n,l,i*140,0)).join('');
let span=tech.length*140;
let ticker='<defs>'+defs+'<clipPath id="track"><rect x="0" y="60" width="1000" height="117"/></clipPath></defs>'+
 type('Linguagens e ferramentas',36,20,25,'#f4f1e9','bold')+
 '<g clip-path="url(#track)"><g transform="translate(0 66)"><g class="moving">'+track+'<g transform="translate('+span+' 0)">'+track+'</g>'+
 '<animateTransform attributeName="transform" type="translate" from="0 0" to="-'+span+' 0" dur="32s" repeatCount="indefinite"/></g>'+
 '<g class="still">'+track+'</g></g></g>'+
 '<path d="M36 188h928" stroke="#59688e"/>'+type('Tecnologias em movimento',36,198,12,'#a9b4d1');
fs.writeFileSync(path.join(out,'msq-linguagens.svg'),frame(1000,222,'Linguagens e ferramentas','Faixa contínua com logos de linguagens e ferramentas.','#a4a8ff',ticker));
let staticBody=type('Linguagens e ferramentas',36,24,25,'#f4f1e9','bold')+tech.map(([n,l],i)=>cell(n,l,30+(i%6)*157,66+Math.floor(i/6)*113)).join('');
fs.writeFileSync(path.join(out,'msq-linguagens-estatico.svg'),frame(1000,310,'Linguagens e ferramentas','Grade estática de tecnologias.','#a4a8ff',staticBody));
