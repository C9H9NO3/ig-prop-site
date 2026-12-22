// Reel N's Engagement page, v2/reelN_eng.png: Reel N's own Overview page down to just above the
// tabs, then the reference Engagement screenshots (IMG_4076 with the lab-edited numbers, joined to
// IMG_4077 where the two are pixel-identical), with Reel N's thumbnail, length label and likes line.
const sharp=require('/agent/repos/screen-edit-lab/node_modules/sharp');
const {redrawLine}=require('./graph_line.js');
const D='/agent/repos/screen-edit-lab/data/',V='/workspace/v2/',W=1290;
const REF=process.argv[2]||__dirname+'/reel_engagement_ref.png';
const IDS=require('./reel_engagement_ids.json');
// Overview row 760 is reference row 1316 (tabs aligned, reference 1px to the left);
// IMG_4077 (reel_engagement_ref.png) row y is IMG_4076 row y+1356, and the two are joined at IMG_4076 row 2775.
const TOP=760,DY=1316,DX=1,SEAM=2775,DY2=1356,PAD=240;
// Share of likes per second of the reel (0:00 .. end), summing to ~100.
const LIKES={
  1:[19,31,13,8,3,4,2,3,1,2,4,1,2,1,2,1,2,1,3],
  2:[23,33,12,10,2,4,3,1,3,2,1,1,2,1,2,3],
  3:[17,29,14,9,4,2,3,2,1,2,1,3,1,1,2,1,2,1,1,2,3],
  4:[24,34,11,8,3,4,2,3,2,1,3,1,2,4],
  5:[21,30,14,9,5,4,3,5,2,4,6],
};
const LEN={1:18,2:15,3:20,4:13,5:10};
async function raw(f){const {data,info}=await sharp(f).removeAlpha().raw().toBuffer({resolveWithObject:true});return {d:data,W:info.width,H:info.height}}
const isMag=(r,g,b)=>r-g>14&&b-g>14;
function bbox(img,x0,x1,y0,y1,test){let a=[1e9,1e9,-1,-1];for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const k=(y*img.W+x)*3;if(test(img.d[k],img.d[k+1],img.d[k+2])){a=[Math.min(a[0],x),Math.min(a[1],y),Math.max(a[2],x),Math.max(a[3],y)]}}return a}
// the thumbnail: the longest run of rows whose centre is not background (text rows are short runs)
function thumb(img,y0,y1,x0,x1,min){let best=[0,0],a=-1;
  for(let y=y0;y<=y1;y++){let n=0;for(let x=x0;x<x1;x+=2){const k=(y*img.W+x)*3;if(Math.abs(img.d[k]-11)+Math.abs(img.d[k+1]-16)+Math.abs(img.d[k+2]-20)>12)n++}
    if(n>=min&&y<y1){if(a<0)a=y}else if(a>=0){if(y-a>best[1]-best[0])best=[a,y];a=-1}}
  return bbox(img,300,1000,best[0]-6,best[1]+6,(r,g,bl)=>Math.abs(r-11)+Math.abs(g-16)+Math.abs(bl-20)>12)}
const label=(r,g,b)=>!isMag(r,g,b)&&r+g+b>200;
// chart gridlines: rows whose non-line pixels are brighter than the rows 4 above and below
function grids(img,y0,y1){const med=a=>a.sort((p,q)=>p-q)[a.length>>1];
  const lum=y=>{const v=[];for(let x=300;x<1100;x+=3){const k=(y*img.W+x)*3;if(!isMag(img.d[k],img.d[k+1],img.d[k+2]))v.push(img.d[k]+img.d[k+1]+img.d[k+2])}return v.length>50?med(v):0};
  const g=[];for(let y=y0;y<=y1;y++){const l=lum(y);if(l&&l>lum(y-4)+12&&l>lum(y+4)+12&&(!g.length||y-g[g.length-1]>20))g.push(y)}return g}
(async()=>{
  const ref2=await raw(REF);
  for(const n of [1,2,3,4,5]){
    const ov=await raw(V+`reel${n}_ov.png`),ed=await raw(D+IDS[n]+'/round1_locked.png');
    const H=TOP+(SEAM-DY)+(ref2.H-(SEAM-DY2))+PAD,o=Buffer.alloc(W*H*3);
    const row=(src,sy,dy,dx)=>{for(let x=0;x<W;x++){const sx=Math.min(W-1,x+dx),k=(sy*W+sx)*3,q=(dy*W+x)*3;o[q]=src.d[k];o[q+1]=src.d[k+1];o[q+2]=src.d[k+2]}};
    let y=0;for(let s=0;s<TOP;s++)row(ov,s,y++,0);
    for(let s=DY;s<SEAM;s++)row(ed,s,y++,DX);
    for(let s=SEAM-DY2;s<ref2.H;s++)row(ref2,s,y++,DX);
    for(;y<H;y++)row(ref2,ref2.H-1,y,DX);
    const out={d:o,W,H};
    // thumbnail: Overview's "How long people watched" one, same size as the reference's
    const lo=TOP+(SEAM-DY)+(1500-(SEAM-DY2));
    const tE=thumb(out,lo,lo+700,560,730,60),tO=thumb(ov,ov.H-2900,ov.H-1000,tE[0]+4,tE[2]-4,3);
    const [w1,h1]=[tO[2]-tO[0],tO[3]-tO[1]];
    if(Math.abs(w1-tE[2]+tE[0])>2||Math.abs(h1-tE[3]+tE[1])>2)throw new Error(`reel ${n} thumbnails ${tO} / ${tE}`);
    for(let yy=-4;yy<=h1+4;yy++)for(let x=-4;x<=w1+4;x++){const k=((tO[1]+yy)*W+tO[0]+x)*3,q=((tE[1]+yy)*W+tE[0]+x)*3;o[q]=ov.d[k];o[q+1]=ov.d[k+1];o[q+2]=ov.d[k+2]}
    // reel length label under the right end of the x axis
    const lO=bbox(ov,1040,1275,tO[3]+300,tO[3]+760,label),lE=bbox(out,1040,1275,tE[3]+300,tE[3]+760,label);
    if(lO[2]<0||lE[2]<0)throw new Error(`reel ${n} axis label not found`);
    const bg=[o[((lE[1]-14)*W+1000)*3],o[((lE[1]-14)*W+1000)*3+1],o[((lE[1]-14)*W+1000)*3+2]];
    for(let yy=lE[1]-6;yy<=lE[3]+6;yy++)for(let x=lE[0]-8;x<=Math.min(W-1,lE[2]+8);x++){const q=(yy*W+x)*3;o[q]=bg[0];o[q+1]=bg[1];o[q+2]=bg[2]}
    const ox=lE[2]-lO[2],oy=lE[1]-lO[1];
    for(let yy=lO[1]-4;yy<=lO[3]+4;yy++)for(let x=lO[0]-6;x<=Math.min(W-1,lO[2]+6);x++){const k=(yy*W+x)*3,q=((yy+oy)*W+x+ox)*3;o[q]=ov.d[k];o[q+1]=ov.d[k+1];o[q+2]=ov.d[k+2]}
    // likes line: straight segments between per-second points, 40% at the top gridline
    const P=LIKES[n];if(P.length!==LEN[n]+1)throw new Error(`reel ${n} needs ${LEN[n]+1} points`);
    const f=t=>{const u=t*(P.length-1),i=Math.min(P.length-2,Math.floor(u)),r=u-i;return (P[i]+(P[i+1]-P[i])*r)/40};
    const g=await redrawLine(o,W,tE[3]+40,lE[1]-10,f);
    await sharp(o,{raw:{width:W,height:H,channels:3}}).png().toFile(V+`reel${n}_eng.png`);
    console.log(`reel ${n} height ${H} thumb ${w1}x${h1} label ${lO[2]-lO[0]}px grid ${g.grid} line ${g.x0}-${g.x1} sum ${P.reduce((a,b)=>a+b)}`);
  }
})().catch(e=>{console.error(e);process.exit(1)});
