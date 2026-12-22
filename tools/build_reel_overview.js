// Reel N Overview page = the lab's stitch of that reel's Overview shots, cut under the 350px header.
// The five "Top sources of views" bars are redrawn at exact length from the clean 76.8% bar
// in Reel 3's source shot (the image model draws them a few percent long).
const sharp=require('/agent/repos/screen-edit-lab/node_modules/sharp');
const D='/agent/repos/screen-edit-lab/data/',V='/workspace/v2/',W=1290,SHOT=2796;
const REF=process.argv[2]||__dirname+'/reel_sources_ref.png';
const VAL={1:[78.4,12.6,4.9,2.8,0.7],2:[83.1,9.7,3.8,2.1,0.5],3:[74.6,14.8,5.6,3.3,0.9],4:[79.8,11.7,4.4,2.6,0.6],5:[76.9,13.5,5.2,2.9,0.8]};
const {redrawLine}=require('./graph_line.js');
// Views over time: fast start then flattening, ending at the reel's Instagram views on a 0..top axis.
const VIEWS={1:{end:543004,top:600000,a:.58,t1:.03,t2:.38},2:{end:1749455,top:2000000,a:.34,t1:.05,t2:.3},3:{end:1626645,top:2000000,a:.72,t1:.022,t2:.45},4:{end:3183967,top:4000000,a:.5,t1:.035,t2:.33}};
// Share of viewers still watching, start to end of the reel.
// Falls fast then flattens (two decays above a tail e), with a dip at the very end. Reels watched longer
// for their length hold more people. The lab's Skip rate is what each curve has lost by 3 seconds, so
// changing a curve here means re-editing that reel's Skip rate: 47.1, 44.2, 50.3, 42.7, 44.6.
const HOLD={1:{e:.10,a:.72,t1:.18,t2:.44,drop:.05},2:{e:.15,a:.60,t1:.20,t2:.46,drop:.055},3:{e:.07,a:.85,t1:.17,t2:.45,drop:.045},4:{e:.18,a:.75,t1:.27,t2:.52,drop:.06},5:{e:.22,a:.55,t1:.27,t2:.50,drop:.07}};
// Reel 5 is a collaboration post: Instagram shows it no "Views over time" and no "Ad" section, so its
// last shot ends with the source rows and everything on it sits lower.
const LOWER={5:298};
let label2M=null;
const raw=f=>sharp(f).removeAlpha().raw().toBuffer();
const px=(b,x,y)=>{const k=(y*W+x)*3;return [b[k],b[k+1],b[k+2]]};
const isFill=(b,x,y)=>{const [R,G,B]=px(b,x,y);return R>150&&G<110&&B>150};
(async()=>{
 const ref=await raw(REF);
 let ry=-1,rx1=0;for(let y=1650;y<1800&&ry<0;y++){let n=0;for(let x=40;x<1100;x++)if(isFill(ref,x,y))n++;if(n>100)ry=y}
 for(let x=40;x<1100;x++)if(isFill(ref,x,ry+12))rx1=x;
 console.log('ref bar y',ry,'x1',rx1,((rx1-48)/10.14).toFixed(1)+'%');
 for(const n of [2,1,3,4,5]){
  const meta=await sharp(D+`_stitched/reel${n}-overview.png`).metadata();const s=await raw(D+`_stitched/reel${n}-overview.png`);
  const dy=meta.height-SHOT,low=LOWER[n]||0;const a=px(ref,20,2330),b=px(s,20,2330+dy);const off=b.map((v,i)=>v-a[i]);
  VAL[n].forEach((t,i)=>{const x1n=Math.round(48+t*10.14),w=x1n-48;
   for(let r=-4;r<28;r++){const sy=ry+r,y=ry+134*i+r+dy+low;
    for(let x=40;x<1104;x++){let c;
     if(w<32)c=x<=48+(w>>1)?px(ref,x,sy):x<=x1n?px(ref,rx1-(x1n-x),sy):x<=1040?px(ref,1000,sy):px(ref,x,sy);
     else if(x<64)c=px(ref,x,sy);
     else if(x<=x1n-16)c=px(ref,400,sy);
     else if(x<=x1n)c=px(ref,rx1-(x1n-x),sy);
     else if(x<=1040)c=px(ref,1000,sy);
     else c=px(ref,x,sy);   // track end cap, then plain background up to the percentage
     const k=(y*W+x)*3;for(let j=0;j<3;j++)s[k+j]=Math.max(0,Math.min(255,c[j]+off[j]));}}});
  // smooth "Views over time" and "How long people watched" lines
  let v=null;if(VIEWS[n]){const g=VIEWS[n],k1=1-Math.exp(-1/g.t2),grow=t=>(g.a*(1-Math.exp(-t/g.t1))+(1-g.a)*(1-Math.exp(-t/g.t2))/k1)*g.end/g.top;
  v=await redrawLine(s,W,2500,3000,grow);}
  if(n===2)label2M={buf:Buffer.from(s),y:v.grid[0]};
  if(n===3)for(let y=-28;y<=28;y++)label2M.buf.copy(s,((v.grid[0]+y)*W+30)*3,((label2M.y+y)*W+30)*3,((label2M.y+y)*W+146)*3);
  const h=HOLD[n],ss=x=>x<=0?0:x>=1?1:x*x*(3-2*x),keep=t=>h.e+(1-h.e)*(h.a*Math.exp(-t/h.t1)+(1-h.a)*Math.exp(-t/h.t2))-h.drop*ss((t-0.955)/0.045);
  const r=await redrawLine(s,W,dy+low+1006,dy+low+1406,keep);
  console.log('  views grid',v?v.grid.join(',')+' x '+v.x0+' '+v.x1+' w '+v.sw:'none','| watch grid',r.grid.join(','),'x',r.x0,r.x1,'w',r.sw);
  const out=s.subarray(350*W*3);
  await sharp(out,{raw:{width:W,height:meta.height-350,channels:3}}).png({compressionLevel:9}).toFile(V+`reel${n}_ov.png`);
  console.log('reel',n,'height',meta.height-350,'tone',off.join(','));
  await sharp(out,{raw:{width:W,height:meta.height-350,channels:3}}).extract({left:0,top:meta.height-350-1350,width:W,height:1350}).resize(640).toFile(`/tmp/syn/srcout${n}.png`);
 }
 await sharp({create:{width:1950,height:670,channels:3,background:'#800'}}).composite([1,2,3].map((n,i)=>({input:`/tmp/syn/srcout${n}.png`,left:i*650,top:0}))).png().toFile('/tmp/syn/srcout.png');
})();
