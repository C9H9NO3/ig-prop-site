const sharp=require('/agent/repos/screen-edit-lab/node_modules/sharp');const fs=require('fs');
const D='/agent/repos/screen-edit-lab/data/',V='/workspace/v2/',W=1290;
const ids={};for(const l of fs.readFileSync(__dirname+'/reel_audience_ids.txt','utf8').trim().split('\n')){const [s,k,i]=l.split(' ');ids[s[4]+k]=i}
const raw=f=>sharp(f).removeAlpha().raw().toBuffer();
const latest=id=>{const m=JSON.parse(fs.readFileSync(D+id+'/meta.json'));return D+id+'/'+m.rounds[m.rounds.length-1].file};
const px=(b,x,y)=>{const k=(y*W+x)*3;return [b[k],b[k+1],b[k+2]]};
const isFill=(b,x,y)=>{const [R,G,B]=px(b,x,y);return (R>150&&G<110&&B>150)||(R<140&&G<90&&B>200)};
const bars=(b,yFrom,yTo)=>{const out=[];let s=-1,acc=[];for(let y=yFrom;y<yTo;y++){let x1=0,n=0;for(let x=40;x<1100;x++)if(isFill(b,x,y)){n++;x1=Math.max(x1,x)}
  if(n>3){if(s<0){s=y;acc=[]}acc.push(x1)}else if(s>=0){if(y-s>12)out.push({y:s,h:y-s,x1:acc.slice().sort((a,c)=>a-c)[acc.length>>1]});s=-1}}return out};
// Redraw bars in `e` at exact lengths, built from the clean bars of the unedited source `o`.
function fixBars(e,o,yFrom,yTo,targets){
  const ob=bars(o,yFrom,yTo);if(ob.length!==targets.length)throw new Error('bars '+ob.length+' vs '+targets.length);
  // a stub too short to copy from borrows the longest bar of its own colour anywhere on the shot;
  // empty track comes from the shortest bar's row, since a ~99% bar has no empty track to sample
  const all=bars(o,1200,2796),hue=b=>px(o,b.x1-48<32?51:80,b.y+12)[0]>150,sameHue=b=>all.filter(c=>hue(c)===hue(b)).reduce((a,c)=>c.x1>a.x1?c:a);
  const empty=ob.reduce((a,c)=>c.x1<a.x1?c:a);
  // first row of a bar's track (rows are 134 or 135 px apart, so measure rather than assume)
  const rowTop=b=>{const x=b.x1<900?1000:300;for(let y=b.y-8;y<b.y+8;y++){const c=px(o,x,y);if(c[0]+c[1]+c[2]>85)return y}throw new Error('no track at '+b.y)};
  const emptyY=rowTop(empty);
  ob.forEach((bar,i)=>{
    const y0=rowTop(bar), t=targets[i]==='keep'?(bar.x1-48)/10.14:targets[i], x1n=Math.round(48+t*10.14);
    const opct=(bar.x1-48)/10.14;
    const src=(bar.x1-48>=100)?bar:sameHue(bar);
    const keep=targets[i]==='keep'||(t<3&&opct<3&&Math.abs(t-opct)<=0.5);
    const srcY=rowTop(src);
    for(let r=-4;r<28;r++){const y=y0+r,sy=srcY+r,ty=emptyY+r;
      for(let x=40;x<1076;x++){let c;
        if(keep)c=px(o,x,y);
        else if(x1n-48<32)c=x<=48+((x1n-48)>>1)?px(o,x,sy):x<=x1n?px(o,src.x1-(x1n-x),sy):x<=1040?px(o,1000,ty):px(o,x,ty);
        else if(x<64)c=px(o,x,sy);
        else if(x<=x1n-16)c=px(o,Math.round((64+src.x1-16)/2),sy);
        else if(x<=x1n)c=px(o,src.x1-(x1n-x),sy);
        else if(x<=1040)c=px(o,1000,ty);
        else c=px(o,x,ty);
        const k=(y*W+x)*3;e[k]=c[0];e[k+1]=c[1];e[k+2]=c[2];}}
    console.log('   bar',y0,'orig',opct.toFixed(1),'->',t,keep?'(kept original)':'');
  });
}
const crop=(b,y0,y1,off)=>{const o=Buffer.alloc(W*(y1-y0)*3);for(let i=0;i<o.length;i++)o[i]=Math.max(0,Math.min(255,b[y0*W*3+i]+off[i%3]));return o};
const save=(parts,f)=>{const buf=Buffer.concat(parts);const h=buf.length/(W*3);console.log(' ',f,h);return sharp(buf,{raw:{width:W,height:h,channels:3}}).png({compressionLevel:9}).toFile(V+f+'.png')};
const WHO={1:[4.2,95.8],2:[2.9,97.1],3:[3.4,96.6],4:[3.8,96.2],5:[2.6,97.4]};
const CTY={1:[39.6,15.8,5.9,4.6,2.4],2:[43.2,17.4,4.8,3.7,3.1],3:[40.7,16.2,5.5,4.3,2.9],4:[41.1,15.9,5.2,4.5,2.6],5:[40.3,16.6,5.7,4.1,3.1]},GEN={1:[78.3,21.7],2:[84.2,15.8],4:[78.7,21.3],5:[77.9,22.1]},AGE={2:[5.6,1.9,1.2],4:[7.1,34.6,35.4,14.0,6.4,1.4,1.1],5:[6.4,33.8,36.3,14.7,5.9,1.7,1.2]};
(async()=>{
 for(const n of [1,2,3,4,5]){console.log('reel',n);
  const ov=await raw(V+`reel${n}_ov.png`);const bgO=px(ov,20,520);
  const piece=async(key,fix)=>{const b=await raw(latest(ids[n+key]));if(fix){const o=await raw(D+ids[n+key]+'/original.png');fix(b,o)}
    const lb=bars(b,1200,2700),last=lb[lb.length-1];const bg=px(b,20,last.y+80);return {b,off:bgO.map((v,i)=>v-bg[i]),end:last.y+last.h+150}};
  const top=await piece('top',(b,o)=>fixBars(b,o,1480,1680,WHO[n]));
  console.log('  tone offsets top',top.off.join(','));
  await save([ov.subarray(0,750*W*3),crop(top.b,1100,1870,top.off)],`reel${n}_aud_top`);
  const shift=n===1?497:499;
  const age=await piece('scr',AGE[n]?(b,o)=>fixBars(b,o,AGE[n].length===7?1600:2150,2600,AGE[n]):null);
  await save([crop(age.b,1870-shift,age.end,age.off)],`reel${n}_aud_age`);
  const cty=await piece('cty',CTY[n]?(b,o)=>fixBars(b,o,1850,2600,CTY[n]):null);
  await save([crop(cty.b,1641,cty.end,cty.off)],`reel${n}_aud_cty`);
  const gen=await piece('gen',GEN[n]?(b,o)=>fixBars(b,o,2100,2600,GEN[n]):null);
  await save([crop(gen.b,1870,gen.end,gen.off)],`reel${n}_aud_gen`);
 }
 // dashboard dates
 const home=await raw(D+'b695254d17ee/round14_locked.png');
 await save([home.subarray(473*W*3,(473+2323)*W*3)],'dash_b_home');
 const aud=await raw(V+'dash_b_aud.png'),a24=await raw(D+'3656dc4b6ef9/round31_locked.png');
 a24.copy(aud,0,473*W*3,(473+2111)*W*3);
 // follower growth: 30 days on a 186K..190K axis, ending at today's count
 const P=[[0,186.58],[5,186.8],[10,187.08],[14,187.5],[18,188.35],[21,188.9],[25,188.7],[29,188.412]];
 const growth=t=>{const d=t*29;let i=0;while(i<P.length-2&&d>P[i+1][0])i++;
   const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)],h=p2[0]-p1[0],u=(d-p1[0])/h;
   const m1=(p2[1]-p0[1])/(p2[0]-p0[0])*h,m2=(p3[1]-p1[1])/(p3[0]-p1[0])*h;
   const v=(2*u*u*u-3*u*u+1)*p1[1]+(u*u*u-2*u*u+u)*m1+(-2*u*u*u+3*u*u)*p2[1]+(u*u*u-u*u)*m2;return (v-186)/4};
 console.log(' growth',JSON.stringify(await require('/workspace/tools/graph_line.js').redrawLine(aud,W,560,1000,growth)));
 await save([aud],'dash_b_aud');
})();
