
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright-core');
const three=process.env.THREE_DIR||path.dirname(require.resolve('three'));
const browserPath=process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const motionFile=process.env.MOTION_FILE||path.join(path.dirname(require.resolve('motion')),'../motion.js');
const output=path.resolve(__dirname,'../assets');
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');let file;
 if(url.pathname==='/')file=path.join(__dirname,'scene.html');
 else if(url.pathname==='/motion.js')file=motionFile;
 else if(/^\/three\/(three\.module\.js|three\.core\.js)$/.test(url.pathname))file=path.join(three,path.basename(url.pathname));
 else{res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',file.endsWith('.html')?'text/html; charset=utf-8':'text/javascript');
 fs.createReadStream(file).on('error',()=>{res.statusCode=404;res.end()}).pipe(res);
});
function palette(frames){
 const hist=new Uint32Array(32768);
 for(const f of frames)for(let i=0;i<f.length;i+=16){let k=((f[i]>>3)<<10)|((f[i+1]>>3)<<5)|(f[i+2]>>3);hist[k]++}
 const points=[];for(let k=0;k<hist.length;k++)if(hist[k])points.push({rgb:[(k>>10&31)*8+4,(k>>5&31)*8+4,(k&31)*8+4],n:hist[k]});
 function box(p){let lo=[255,255,255],hi=[0,0,0],n=0;for(const v of p){n+=v.n;for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],v.rgb[j]);hi[j]=Math.max(hi[j],v.rgb[j])}}let ranges=hi.map((v,j)=>v-lo[j]);let axis=ranges.indexOf(Math.max(...ranges));return {p,n,axis,score:p.length>1?Math.max(...ranges)*Math.sqrt(n):0}}
 let boxes=[box(points)];
 while(boxes.length<256){boxes.sort((a,b)=>b.score-a.score);let b=boxes.shift();if(!b||!b.score){if(b)boxes.push(b);break}
 b.p.sort((a,c)=>a.rgb[b.axis]-c.rgb[b.axis]);let sum=0,k=1;for(;k<b.p.length;k++){sum+=b.p[k-1].n;if(sum>=b.n/2)break}k=Math.min(k,b.p.length-1);boxes.push(box(b.p.slice(0,k)),box(b.p.slice(k)))}
 let colors=boxes.map(b=>{let c=[0,0,0];for(const v of b.p)for(let j=0;j<3;j++)c[j]+=v.rgb[j]*v.n;return c.map(x=>Math.round(x/b.n))});
 while(colors.length<256)colors.push([0,0,0]);
 let lut=new Uint8Array(32768);
 for(let k=0;k<32768;k++){let r=(k>>10&31)*8+4,g=(k>>5&31)*8+4,b=(k&31)*8+4,best=Infinity,idx=0;
 for(let j=0;j<256;j++){let c=colors[j],d=(r-c[0])**2+(g-c[1])**2+(b-c[2])**2;if(d<best){best=d;idx=j}}lut[k]=idx}
 return {colors,lut};
}
function lzw(data){
 let dict=new Map(),next=258,acc=0,bits=0,out=[],miss=0;
 function put(c){acc|=c<<bits;bits+=9;while(bits>=8){out.push(acc&255);acc>>>=8;bits-=8}}
 put(256);let p=data[0];
 for(let i=1;i<data.length;i++){let k=data[i],key=p*256+k,v=dict.get(key);
 if(v!==undefined){p=v;continue}
 put(p);dict.set(key,next++);p=k;
 if(++miss===200){put(256);dict.clear();next=258;miss=0}
 }
 put(p);put(257);if(bits)out.push(acc&255);
 return Buffer.from(out);
}
function gif(frames,w,h){
 let {colors,lut}=palette(frames),parts=[];
 const u16=n=>Buffer.from([n&255,n>>8&255]);
 parts.push(Buffer.from('GIF89a'),u16(w),u16(h),Buffer.from([0xf7,0,0]),Buffer.from(colors.flat()));
 parts.push(Buffer.from([0x21,0xff,0x0b]),Buffer.from('NETSCAPE2.0'),Buffer.from([3,1,0,0,0]));
 for(const f of frames){let ind=Buffer.alloc(w*h);for(let i=0,j=0;i<f.length;i+=4,j++)ind[j]=lut[((f[i]>>3)<<10)|((f[i+1]>>3)<<5)|(f[i+2]>>3)];
 parts.push(Buffer.from([0x21,0xf9,4,4,9,0,0,0,0x2c]),u16(0),u16(0),u16(w),u16(h),Buffer.from([0,8]));
 let compressed=lzw(ind);for(let i=0;i<compressed.length;i+=255){let chunk=compressed.subarray(i,i+255);parts.push(Buffer.from([chunk.length]),chunk)}parts.push(Buffer.from([0]));
 }
 parts.push(Buffer.from([0x3b]));return Buffer.concat(parts);
}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({executablePath:browserPath,headless:true,args:['--use-angle=swiftshader']});
 let page=await browser.newPage({viewport:{width:760,height:300}});page.on('pageerror',e=>console.error(e));
 await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>window.ready===true);
 for(const mode of ['hero','fluxo','camadas']){
 let frames=[];for(let i=0;i<32;i++){let raw=await page.evaluate(({t,mode})=>{window.renderFrame(t,mode);return window.getPixels()},{t:i/32,mode});frames.push(Buffer.from(raw,'base64'))}
 let data=gif(frames,760,300),name=mode==='hero'?'msq-3d.gif':mode==='fluxo'?'msq-fluxo.gif':'msq-camadas.gif';fs.writeFileSync(path.join(output,name),data);console.log(name,data.length,'bytes',frames.length,'quadros');
 }
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
