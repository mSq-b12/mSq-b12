
const fs=require('fs'),path=require('path'),T=require('three');
const {cubicBezier}=require('motion');
const root=__dirname,out=path.resolve(root,'../assets');
const font=JSON.parse(fs.readFileSync(path.join(root,'section-outlines.json'),'utf8'));
const ease=cubicBezier(.37,0,.63,1),pi=Math.PI,N=24;
const V=(x,y,z)=>new T.Vector3(x,y,z);
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const f=n=>(Math.round(n*10)/10).toString();
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const rgb=a=>'#'+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
function type(s,x,y,h,color='#f4f1e9',weight='medium',align='left'){
 let g=font[weight+'|'+s];if(!g)throw Error('Texto ausente: '+s);
 let k=h/g.height,w=g.width*k;if(align==='center')x-=w/2;if(align==='right')x-=w;
 return '<path fill="'+color+'" transform="translate('+f(x)+' '+f(y)+') scale('+k.toFixed(4)+')" d="'+g.d+'"/>';
}
function label(s,x,y,anchor='start'){
 return '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="#aab6d6" font-family="monospace" font-size="11" letter-spacing="1.3">'+esc(s)+'</text>';
}
function shell(title,desc,accent,body){
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 280" role="img" aria-labelledby="title desc">'+
 '<title id="title">'+esc(title)+'</title><desc id="desc">'+esc(desc)+'</desc>'+
 '<defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#11131b"/><stop offset=".62" stop-color="#1b2030"/><stop offset="1" stop-color="#25273c"/></linearGradient>'+
 '<linearGradient id="trace"><stop stop-color="'+accent+'"/><stop offset="1" stop-color="#8d9fff"/></linearGradient>'+
 '<radialGradient id="halo"><stop stop-color="'+accent+'" stop-opacity=".16"/><stop offset="1" stop-color="'+accent+'" stop-opacity="0"/></radialGradient>'+
 '<pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#b9c5fa" stroke-opacity=".045"/></pattern>'+
 '<clipPath id="clip"><rect width="1000" height="280" rx="16"/></clipPath></defs>'+
 '<g clip-path="url(#clip)"><rect width="1000" height="280" fill="url(#bg)"/><rect width="1000" height="280" fill="url(#grid)"/>'+
 '<path d="M0 0H1000" stroke="'+accent+'" stroke-width="5"/>'+body+'</g></svg>';
}
function save(name,title,desc,accent,make){
 const animated=make(true),still=make(false);
 fs.writeFileSync(path.join(out,'secao-'+name+'.svg'),shell(title,desc,accent,animated));
 fs.writeFileSync(path.join(out,'secao-'+name+'-estatico.svg'),shell(title,desc,accent,still));
}
function corner(n,accent,x=970){
 return '<path d="M'+(x-50)+' 23h50v22" fill="none" stroke="'+accent+'" stroke-opacity=".45"/>'+
 label(n,x,261,'end');
}
function faceColor(a,b,c,base){
 let n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();if(n.z<0)n.negate();
 let l=Math.max(0,n.dot(V(-.4,.75,1).normalize()));
 let r=2*n.z*n.y,sp=Math.exp(-Math.pow((r-.45)/.28,2))*.42;
 return rgb(base.map(v=>v*(.43+.50*l)+255*sp));
}
function render3d(build,animated,{cx,cy,scale}){
 let frames=[];
 for(let i=0;i<=N;i++){
  let t=i/N,p=2*pi*t,q=ease((1-Math.cos(p))/2);
  let {faces,rot}=build(p,q);
  frames.push(faces.map(({v,c,line=false})=>{
   let a=v.map(x=>x.clone().applyEuler(new T.Euler(...rot)));
   let pts=a.map(x=>{let k=1/(1-x.z*.065);return [cx+x.x*scale*k,cy-x.y*scale*k]});
   return {d:'M'+pts.map(z=>f(z[0])+' '+f(z[1])).join('L')+(line?'':'Z'),
    color:line?c:faceColor(a[0],a[1],a[2],c),z:a.reduce((s,v)=>s+v.z,0)/a.length,line};
  }));
 }
 let order=frames[0].map((v,i)=>i).sort((a,b)=>frames[0][a].z-frames[0][b].z);
 return order.map(i=>{
  let a=frames.map(x=>x[i]),v=a[0],col=v.line?rgb(v.color):v.color;
  let anim=animated?'<animate attributeName="d" dur="6s" repeatCount="indefinite" values="'+a.map(x=>x.d).join(';')+'"/>'+
   (v.line?'':'<animate attributeName="fill" dur="6s" repeatCount="indefinite" values="'+a.map(x=>x.color).join(';')+'"/>'):'';
  return '<path d="'+v.d+'" '+(v.line?'fill="none" stroke="'+col+'" stroke-width=".8" stroke-opacity=".82" stroke-linecap="round"':
   'fill="'+col+'" stroke="'+col+'" stroke-width=".45" stroke-linejoin="round"')+'>'+anim+'</path>';
 }).join('');
}
function builder(){let faces=[];return {faces,poly:(v,c)=>faces.push({v,c:hex(c)}),line:(v,c)=>faces.push({v,c:hex(c),line:true})}}
function topography(p){
 let m=builder(),point=(x,z)=>V(x,.42*Math.sin(1.8*x+p*.35)*Math.cos(1.8*z-.4)+.16*Math.cos(2.4*z-x),z);
 // Fase periódica para fechar o ciclo.
 point=(x,z)=>V(x,.48*Math.sin(1.8*x+Math.sin(p)*.7)*Math.cos(1.65*z-.4)+.14*Math.cos(2.4*z-x+Math.cos(p)*.3),z);
 for(let i=0;i<34;i++)for(let j=0;j<20;j++){
  let x=-1.55+i*3.1/34,xx=x+3.1/34,z=-.95+j*1.9/20,zz=z+1.9/20;
  let c=rgb(mix(hex('#5675f1'),hex('#77d8cf'),(1+Math.sin(x*1.4+z))/2));
  m.poly([point(x,z),point(xx,z),point(xx,zz),point(x,zz)],c);
 }
 return {...m,rot:[.64+Math.sin(p)*.08,-.52+Math.cos(p)*.16,0]};
}
function sphere(p){
 let m=builder(),pt=(a,b,r=1)=>V(r*Math.cos(b)*Math.cos(a),r*Math.sin(b),r*Math.cos(b)*Math.sin(a));
 for(let i=0;i<32;i++)for(let j=0;j<16;j++){
  let a=i*2*pi/32,b=(i+1)*2*pi/32,u=-pi/2+j*pi/16,v=u+pi/16;
  let c=rgb(mix(hex('#637ef0'),hex('#d9986e'),(1+Math.sin(a*2+u))/2));
  m.poly([pt(a,u),pt(b,u),pt(b,v),pt(a,v)],c);
 }
 return {...m,rot:[.24+Math.sin(p)*.14,Math.sin(p)*.7,-.12]};
}
function envelope(p,q){
 let m=builder(),v=[V(-1.35,-.79,0),V(1.35,-.79,0),V(1.35,.65,0),V(-1.35,.65,0)];
 m.poly(v,'#5368aa');
 m.poly([v[0],v[1],V(0,.02,.13)],'#788de5');
 m.poly([v[0],v[3],V(0,.02,.13)],'#4f6cc2');
 m.poly([v[1],v[2],V(0,.02,.13)],'#6f81dc');
 let tip=V(0,.04+q*.45,.17+q*.23);
 m.poly([v[3],v[2],tip],'#d69466');
 m.line([v[0],V(0,.02,.14),v[1]],'#a5bbff');
 m.line([v[3],tip,v[2]],'#ffd0a2');
 return {...m,rot:[.40+Math.sin(p)*.08,-.34+Math.sin(p)*.2,-.10]};
}
save('perfil','Visão de trabalho','Superfície topográfica em movimento representa a ligação entre pesquisa, código e experiência.','#73dfc9',animated=>
 '<ellipse cx="746" cy="146" rx="238" ry="128" fill="url(#halo)"/>'+corner('01 / PERFIL','#73dfc9')+
 type('Engenharia em prática',43,68,35,'#f4f1e9','bold')+
 '<path d="M46 128h390" stroke="#637395"/>'+
 type('Pesquisa',46,154,17,'#73dfc9')+type('Arquitetura',168,154,17,'#a9a4ff')+type('Interface',326,154,17,'#edb27f')+
 label('VISÃO DE TRABALHO',46,229)+render3d(topography,animated,{cx:751,cy:143,scale:72}));
function process(animated){
 let nodes=[150,500,850],colors=['#73dfc9','#a9a4ff','#edb27f'],icons=[
 '<circle cx="0" cy="0" r="12"/><path d="M9 9l10 10"/>',
 '<path d="M-18 8l18-10 18 10L0 18z M-18 0l18-10 18 10 M-18-8L0-18l18 10"/>',
 '<path d="M-16 0l11 12 23-26"/>'
 ];
 let s=type('Da ideia à entrega',40,27,30,'#f4f1e9','bold')+label('FLUXO DE TRABALHO',960,49,'end')+
 '<path d="M150 142H850" stroke="#3b4868" stroke-width="3"/><path d="M150 142H850" stroke="url(#trace)" stroke-width="1.5"/>';
 if(animated)s+='<circle r="5" fill="#fff"><animateMotion dur="5s" repeatCount="indefinite" path="M150 142H500H850H500H150"/></circle>';
 nodes.forEach((x,i)=>{
  s+='<circle cx="'+x+'" cy="142" r="36" fill="#252d43" stroke="'+colors[i]+'" stroke-width="1.6"/>'+
  '<g transform="translate('+x+' 142)" fill="none" stroke="'+colors[i]+'" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">'+icons[i]+
  (animated?'<animateTransform attributeName="transform" type="rotate" additive="sum" values="0;7;0;-7;0" dur="5s" repeatCount="indefinite"/>':'')+'</g>'+
  type(['Investigação','Implementação','Verificação'][i],x,205,17,colors[i],'medium','center')+
  label('0'+(i+1),x,251,'middle');
 });
 return s;
}
save('processo','Da ideia à entrega','Três etapas conectadas de investigação, implementação e verificação.','#a9a4ff',process);
save('laboratorio','Oficina de formas','Estudo de geometria e iluminação em uma cena tridimensional.','#edb27f',animated=>
 '<ellipse cx="248" cy="160" rx="215" ry="118" fill="url(#halo)"/>'+
 '<path d="M65 220h372M95 232h310M127 244h247" stroke="#8d79ad" stroke-opacity=".45"/>'+
 render3d(sphere,animated,{cx:246,cy:135,scale:87})+
 type('Oficina de formas',495,59,36,'#f4f1e9','bold')+
 type('Geometria',500,141,17,'#73dfc9')+type('Luz',655,141,17,'#a9a4ff')+type('Movimento',750,141,17,'#edb27f')+
 '<path d="M500 192h392" stroke="#637395"/>'+label('ESTUDO VISUAL',500,225)+corner('05 / LABORATÓRIO','#edb27f'));
function skills(animated){
 let names=['Evidence-driven Engineering','Engineering Method','mSq Intelligence'];
 let colors=['#92a5ff','#73dfc9','#edb27f'];
 let icons=['<circle r="13"/><path d="M-21 0h42M0-21v42"/>','<path d="M-20 14l14-11 12 5 16-23M-20 21h42"/>','<circle r="7"/><circle cx="-18" cy="-12" r="5"/><circle cx="18" cy="-12" r="5"/><path d="M-13-9l8 5m18-5L5-4M0 7v15"/>'];
 let s=type('Capacidades conectadas',40,24,28,'#f4f1e9','bold');
 for(let i=0;i<3;i++){
  let x=35+i*316,c=colors[i];
  s+='<rect x="'+x+'" y="77" width="298" height="174" rx="12" fill="#222a3d" stroke="#405070"/>'+
   '<path d="M'+(x+15)+' 79h268" stroke="'+c+'" stroke-width="2" stroke-dasharray="45 223">'+
   (animated?'<animate attributeName="stroke-dashoffset" values="0;-268" dur="'+(6+i)+'s" repeatCount="indefinite"/>':'')+'</path>'+
   '<g transform="translate('+(x+42)+' 124)" stroke="'+c+'" fill="none" stroke-width="2" stroke-linecap="round">'+icons[i]+'</g>'+
   type(names[i],x+18,174,16,'#e9ecfa')+label('0'+(i+1),x+18,230);
 }
 return s;
}
save('metodos','Capacidades conectadas','Três módulos de métodos e ferramentas com indicadores em movimento.','#92a5ff',skills);
function contributions(animated){
 let colors=['#73dfc9','#a9a4ff','#edb27f'],ys=[72,140,208];
 let s=type('Frentes de trabalho',42,48,34,'#f4f1e9','bold');
 ['Ferramentas para agentes','Sistemas de conhecimento','Experiências digitais'].forEach((t,i)=>{
  s+=type(t,46,119+i*36,16,colors[i]);
  let y=ys[i],d='M510 140 C620 140 620 '+y+' 748 '+y+' S840 '+y+' 895 '+y;
  s+='<path d="'+d+'" fill="none" stroke="#28334d" stroke-width="13" stroke-linecap="round"/>'+
  '<path d="'+d+'" fill="none" stroke="'+colors[i]+'" stroke-opacity=".65" stroke-width="2.4"/>'+
  (animated?'<circle r="4" fill="'+colors[i]+'"><animateMotion dur="4s" begin="'+(-i*.9)+'s" repeatCount="indefinite" path="'+d+'"/></circle>':'')+
  '<circle cx="905" cy="'+y+'" r="10" fill="#20283b" stroke="'+colors[i]+'" stroke-width="2"/>';
 });
 return s+'<circle cx="510" cy="140" r="13" fill="#28334d" stroke="#aab6d6" stroke-width="2"/>'+corner('07 / COLABORAÇÃO','#73dfc9');
}
save('colaboracao','Frentes de trabalho','Três caminhos de colaboração conectados por sinais em movimento.','#73dfc9',contributions);
function contact(animated){
 let s='<ellipse cx="750" cy="145" rx="235" ry="122" fill="url(#halo)"/>'+
 type('Vamos conversar',42,63,40,'#f4f1e9','bold')+type('Instagram',46,147,18,'#edb27f')+
 type('GitHub',190,147,18,'#a9a4ff')+type('Salvador · Brasil',46,208,15,'#aab6d6')+
 render3d(envelope,animated,{cx:735,cy:138,scale:72})+corner('08 / CONEXÃO','#edb27f');
 return s;
}
save('contato','Vamos conversar','Envelope vetorial em perspectiva com a aba em movimento.','#edb27f',contact);
