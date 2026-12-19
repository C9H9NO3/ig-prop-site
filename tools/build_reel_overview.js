// Reel N Overview page = the lab's stitch of that reel's Overview shots, cut under the 350px header.
// The five "Top sources of views" bars are redrawn at exact length from the clean 76.8% bar
// in Reel 3's source shot (the image model draws them a few percent long).
const sharp=require('/agent/repos/screen-edit-lab/node_modules/sharp');
const D='/agent/repos/screen-edit-lab/data/',V='/workspace/v2/',W=1290,SHOT=2796;
const REF=process.argv[2]||__dirname+'/reel_sources_ref.png';
const VAL={1:[78.4,12.6,4.9,2.8,0.7],2:[83.1,9.7,3.8,2.1,0.5],3:[74.6,14.8,5.6,3.3,0.9]};
const raw=f=>sharp(f).removeAlpha().raw().toBuffer();
const px=(b,x,y)=>{const k=(y*W+x)*3;return [b[k],b[k+1],b[k+2]]};
const isFill=(b,x,y)=>{const [R,G,B]=px(b,x,y);return R>150&&G<110&&B>150};
(async()=>{
 const ref=await raw(REF);
 let ry=-1,rx1=0;for(let y=1650;y<1800&&ry<0;y++){let n=0;for(let x=40;x<1100;x++)if(isFill(ref,x,y))n++;if(n>100)ry=y}
 for(let x=40;x<1100;x++)if(isFill(ref,x,ry+12))rx1=x;
 console.log('ref bar y',ry,'x1',rx1,((rx1-48)/10.14).toFixed(1)+'%');
 for(const n of [1,2,3]){
  const meta=await sharp(D+`_stitched/reel${n}-overview.png`).metadata();const s=await raw(D+`_stitched/reel${n}-overview.png`);
  const dy=meta.height-SHOT;const a=px(ref,20,2330),b=px(s,20,2330+dy);const off=b.map((v,i)=>v-a[i]);
  VAL[n].forEach((t,i)=>{const x1n=Math.round(48+t*10.14),w=x1n-48;
   for(let r=-4;r<28;r++){const sy=ry+r,y=ry+134*i+r+dy;
    for(let x=40;x<1104;x++){let c;
     if(w<32)c=x<=48+(w>>1)?px(ref,x,sy):x<=x1n?px(ref,rx1-(x1n-x),sy):x<=1040?px(ref,1000,sy):px(ref,x,sy);
     else if(x<64)c=px(ref,x,sy);
     else if(x<=x1n-16)c=px(ref,400,sy);
     else if(x<=x1n)c=px(ref,rx1-(x1n-x),sy);
     else if(x<=1040)c=px(ref,1000,sy);
     else c=px(ref,x,sy);   // track end cap, then plain background up to the percentage
     const k=(y*W+x)*3;for(let j=0;j<3;j++)s[k+j]=Math.max(0,Math.min(255,c[j]+off[j]));}}});
  const out=s.subarray(350*W*3);
  await sharp(out,{raw:{width:W,height:meta.height-350,channels:3}}).png({compressionLevel:9}).toFile(V+`reel${n}_ov.png`);
  console.log('reel',n,'height',meta.height-350,'tone',off.join(','));
  await sharp(out,{raw:{width:W,height:meta.height-350,channels:3}}).extract({left:0,top:meta.height-350-1350,width:W,height:1350}).resize(640).toFile(`/tmp/syn/srcout${n}.png`);
 }
 await sharp({create:{width:1950,height:670,channels:3,background:'#800'}}).composite([1,2,3].map((n,i)=>({input:`/tmp/syn/srcout${n}.png`,left:i*650,top:0}))).png().toFile('/tmp/syn/srcout.png');
})();
