// Replace the magenta line of a chart with a smooth one drawn from a function.
// buf: raw RGB, W wide. [ya,yb]: rows to search for the chart. f(t) in 0..1 -> 0..1 of the
// height between the bottom and top gridlines, t running left edge -> right edge.
const sharp=require('/agent/repos/screen-edit-lab/node_modules/sharp');
const isMag=(r,g,b)=>r-g>14&&b-g>14;
async function redrawLine(buf,W,ya,yb,f,opt={}){
  const H=buf.length/(W*3),px=(x,y)=>{const k=(y*W+x)*3;return [buf[k],buf[k+1],buf[k+2]]};
  const med=a=>a.sort((p,q)=>p-q)[a.length>>1];
  // gridlines: rows whose non-line pixels are brighter than the rows around them
  const lum=y=>{const v=[];for(let x=300;x<1100;x+=3){const [r,g,b]=px(x,y);if(!isMag(r,g,b))v.push(r+g+b)}return v.length>50?med(v):0};
  const grid=[];for(let y=ya;y<=yb;y++){const l=lum(y);if(l&&l>lum(y-4)+12&&l>lum(y+4)+12&&(!grid.length||y-grid[grid.length-1]>20))grid.push(y)}
  if(grid.length<2)throw new Error('gridlines not found: '+grid);
  const top=grid[0],zero=grid[grid.length-1];
  // line extent and colour
  let x0=W,x1=0;const R=[],G=[],B=[];
  for(let y=top-40;y<=zero+16;y++)for(let x=60;x<W-10;x++){const [r,g,b]=px(x,y);if(r>190&&g<100&&b>160){x0=Math.min(x0,x);x1=Math.max(x1,x);R.push(r);G.push(g);B.push(b)}}
  const col=[med(R),med(G),med(B)];
  // stroke width = the line's thickness where it runs flattest
  const th=[];for(let x=x0+20;x<x1-20;x+=5){let n=0;for(let y=top-40;y<=zero+16;y++){const [r,g,bb]=px(x,y);if(r>150&&g<120&&bb>130)n++}if(n)th.push(n)}
  const thick=th.sort((p,q)=>p-q)[Math.floor(th.length*0.1)]||9;
  const bgRow=y=>{const r=[],g=[],b=[];for(let x=x0+40;x<x1-40;x+=2){const c=px(x,y);if(!isMag(...c)){r.push(c[0]);g.push(c[1]);b.push(c[2])}}return r.length>20?[med(r),med(g),med(b)]:null};
  // wipe the chart area row by row to that row's own colour (gridline rows keep their line)
  let G0=W,G1=0;
  for(const gy of grid)for(let x=x0-14;x<Math.min(W-10,x1+40);x++){const q=px(x,gy+1);if(!isMag(...q)&&q[0]+q[1]+q[2]>90){G0=Math.min(G0,x);G1=Math.max(G1,x)}}
  let plain=px(x0+60,top-45);
  for(let y=top-44;y<=zero+20;y++){
    const c=bgRow(y)||plain,isGrid=c[0]+c[1]+c[2]>plain[0]+plain[1]+plain[2]+30;
    if(!isGrid)plain=c;
    let g0=W,g1=0;
    if(isGrid)for(let x=x0-14;x<Math.min(W-10,x1+40);x++){const q=px(x,y);if(!isMag(...q)&&q[0]+q[1]+q[2]>c[0]+c[1]+c[2]-20){g0=Math.min(g0,x);g1=Math.max(g1,x)}}
    for(let x=x0-14;x<=Math.min(W-1,x1+14);x++){const u=isGrid?(x>=Math.min(g0,G0,x0+8)&&x<=Math.max(g1,G1,x1-8)?c:plain):c;const k=(y*W+x)*3;buf[k]=u[0];buf[k+1]=u[1];buf[k+2]=u[2];}
  }
  const sw=opt.width||thick,xa=opt.x0||x0+sw/2,xb=opt.x1||x1-sw/2,N=400;let d='';
  for(let i=0;i<=N;i++){const t=i/N,v=f(t);d+=(i?'L':'M')+(xa+(xb-xa)*t).toFixed(2)+' '+(zero-v*(zero-top)-(opt.lift||0)).toFixed(2)}
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><path d="${d}" fill="none" stroke="rgb(${col})" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const out=await sharp(buf,{raw:{width:W,height:H,channels:3}}).composite([{input:Buffer.from(svg),top:0,left:0}]).removeAlpha().raw().toBuffer();
  if(out.length!==buf.length)throw new Error('size changed');
  out.copy(buf);
  return {grid,x0,x1,col,sw};
}
module.exports={redrawLine};
