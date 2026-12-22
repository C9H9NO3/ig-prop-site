// Content list pictures (30 / 180 days, menu closed / open) from the lab edit of the 180-day shot.
// The menu pictures are re-shaded from the current pair, so run this once per new lab edit.
const sharp = require('/agent/repos/screen-edit-lab/node_modules/sharp');
const V='/workspace/v2/', D='/agent/repos/screen-edit-lab/data/', W=1290, H=2323;
const raw = async f => sharp(f).removeAlpha().raw().toBuffer();
const save = (buf,f,h=H) => sharp(buf,{raw:{width:W,height:h,channels:3}}).png({compressionLevel:9}).toFile(f);
const remenu = (base, menu, nb) => {
  const o = Buffer.from(nb);
  let px0=W,px1=0,py0=H,py1=0;
  for (let y=127;y<=1016;y++) for (let x=690;x<W;x++){const k=(y*W+x)*3; if(menu[k]===24&&menu[k+1]===28&&menu[k+2]===31){px0=Math.min(px0,x);px1=Math.max(px1,x);py0=Math.min(py0,y);py1=Math.max(py1,y);}}
  console.log('  panel',px0,py0,px1,py1);
  let worst=0;
  for (let y=127;y<=1016;y++) for (let x=690;x<W;x++){
    const k=(y*W+x)*3; const sb=base[k]+base[k+1]+base[k+2], sm=menu[k]+menu[k+1]+menu[k+2]; const t=sm/sb;
    const inPanel=x>=px0&&x<=px1&&y>=py0&&y<=py1;
    const shadow=!inPanel&&t<=1.0001&&t>=0.8&&Math.abs(menu[k]-base[k]*t)<3&&Math.abs(menu[k+2]-base[k+2]*t)<3;
    for(let c=0;c<3;c++){o[k+c]=shadow?Math.round(nb[k+c]*t):menu[k+c]; worst=Math.max(worst,Math.abs((shadow?Math.round(base[k+c]*t):menu[k+c])-menu[k+c]));}
  }
  console.log('  self-check worst',worst);
  return o;
};
(async()=>{
  const pid='1665dd298e19';
  const full=await raw(D+pid+'/round2_locked.png');
  const nb180=full.subarray(473*W*3);
  const b180=await raw(V+'dash_b_content180.png'), b30=await raw(V+'dash_b_content.png');
  let ys=[W*9,0],n=0;
  for(let p=0;p<W*H;p++){if(nb180[p*3]!==b180[p*3]||nb180[p*3+1]!==b180[p*3+1]||nb180[p*3+2]!==b180[p*3+2]){n++;const y=Math.floor(p/W);ys[0]=Math.min(ys[0],y);ys[1]=Math.max(ys[1],y);}}
  console.log('180 changed px',n,'body rows',ys);
  const nb30=Buffer.from(b30);
  // row 1 stats band (body y 460..570) is pixel-identical between 30 and 180
  nb180.copy(nb30,460*W*3,460*W*3,570*W*3);
  const m180=await raw(V+'dash_b_content180_menu.png'), m30=await raw(V+'dash_b_content_menu.png');
  const nm180=remenu(b180,m180,Buffer.from(nb180)), nm30=remenu(b30,m30,nb30);
  await save(Buffer.from(nb180),V+'dash_b_content180.png'); await save(nb30,V+'dash_b_content.png');
  await save(nm180,V+'dash_b_content180_menu.png'); await save(nm30,V+'dash_b_content_menu.png');
})();
