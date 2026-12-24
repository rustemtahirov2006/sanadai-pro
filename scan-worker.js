/* Perspective correction and cleanup for scanned pages. Runs in a Web Worker,
   and can also be loaded as a normal script if workers are not available. */
function scanProcess(s,SW,SH,T,W,H,mode,br){
  var o=new Uint8ClampedArray(W*H*4);
  /* homography: unit square -> the four corners chosen by the user */
  var x0=T[0][0],y0=T[0][1],x1=T[1][0],y1=T[1][1],x2=T[2][0],y2=T[2][1],x3=T[3][0],y3=T[3][1];
  var dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3,g=0,h=0,den=dx1*dy2-dx2*dy1;
  if((dx3||dy3)&&den){g=(dx3*dy2-dx2*dy3)/den;h=(dx1*dy3-dx3*dy1)/den}
  var a=x1-x0+g*x1,b=x3-x0+h*x3,d=y1-y0+g*y1,e=y3-y0+h*y3;
  for(var y=0;y<H;y++){
    var v=y/(H-1);
    for(var x=0;x<W;x++){
      var u=x/(W-1),w=g*u+h*v+1,px=(a*u+b*v+x0)/w,py=(d*u+e*v+y0)/w;
      var ix=Math.max(0,Math.min(SW-2,Math.floor(px))),iy=Math.max(0,Math.min(SH-2,Math.floor(py)));
      var fx=Math.max(0,Math.min(1,px-ix)),fy=Math.max(0,Math.min(1,py-iy));
      var i0=(iy*SW+ix)*4,i2=i0+SW*4,j=(y*W+x)*4;
      for(var c=0;c<3;c++)o[j+c]=(s[i0+c]*(1-fx)+s[i0+4+c]*fx)*(1-fy)+(s[i2+c]*(1-fx)+s[i2+4+c]*fx)*fy;
      o[j+3]=255;
    }
  }
  var i,n=o.length;
  if(mode==='color'){
    for(i=0;i<n;i+=4)for(var k=0;k<3;k++)o[i+k]=(o[i+k]-128)*1.08+128+br;
    return o;
  }
  var bg=null,bw=0,bh=0,cell=24;
  if(mode==='clean'||mode==='bw'){
    /* paper brightness, estimated on a coarse grid */
    bw=Math.max(2,Math.ceil(W/cell));bh=Math.max(2,Math.ceil(H/cell));
    var sum=new Float32Array(bw*bh),cnt=new Float32Array(bw*bh);
    for(y=0;y<H;y++)for(x=0;x<W;x++){
      i=(y*W+x)*4;var t=Math.min(bh-1,(y/cell)|0)*bw+Math.min(bw-1,(x/cell)|0);
      sum[t]+=.299*o[i]+.587*o[i+1]+.114*o[i+2];cnt[t]++;
    }
    bg=new Float32Array(bw*bh);
    for(i=0;i<bg.length;i++)bg[i]=Math.max(1,sum[i]/(cnt[i]||1));
  }
  for(y=0;y<H;y++)for(x=0;x<W;x++){
    i=(y*W+x)*4;
    var gr=.299*o[i]+.587*o[i+1]+.114*o[i+2];
    if(bg){
      var gx=Math.max(0,Math.min(bw-1,x/cell-.5)),gy=Math.max(0,Math.min(bh-1,y/cell-.5));
      var cx=Math.min(bw-2,gx|0),cy=Math.min(bh-2,gy|0),qx=gx-cx,qy=gy-cy,p=cy*bw+cx;
      var B=(bg[p]*(1-qx)+bg[p+1]*qx)*(1-qy)+(bg[p+bw]*(1-qx)+bg[p+bw+1]*qx)*qy;
      gr=Math.min(255,gr/B*255);
      gr=gr>232?255:Math.max(0,(gr-105)*255/127);
      if(mode==='bw')gr=gr>170?255:0;
    }else gr=(gr-128)*1.2+128;
    o[i]=o[i+1]=o[i+2]=gr+br;
  }
  return o;
}
/* Find the paper: largest bright area, then its four extreme points. */
function scanCorners(d,W,H){
  var n=W*H,g=new Uint8Array(n),hist=new Array(256).fill(0),i,sum=0;
  for(i=0;i<n;i++){g[i]=Math.round(.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2]);hist[g[i]]++}
  for(i=0;i<256;i++)sum+=i*hist[i];
  var sb=0,wb=0,mx=0,th=128;
  for(i=0;i<256;i++){wb+=hist[i];if(!wb)continue;var wf=n-wb;if(!wf)break;sb+=i*hist[i];var mb=sb/wb,mf=(sum-sb)/wf,v=wb*wf*(mb-mf)*(mb-mf);if(v>mx){mx=v;th=i}}
  var seen=new Uint8Array(n),stack=new Int32Array(n),best=null,bestN=0;
  for(var s=0;s<n;s++){
    if(seen[s]||g[s]<=th)continue;
    var top=0,count=0,pts=[[1e9,0,0],[-1e9,0,0],[-1e9,0,0],[1e9,0,0]];
    stack[top++]=s;seen[s]=1;
    while(top){
      var p=stack[--top],x=p%W,y=(p/W)|0;count++;
      if(x+y<pts[0][0])pts[0]=[x+y,x,y];
      if(x-y>pts[1][0])pts[1]=[x-y,x+1,y];
      if(x+y>pts[2][0])pts[2]=[x+y,x+1,y+1];
      if(x-y<pts[3][0])pts[3]=[x-y,x,y+1];
      if(x>0&&!seen[p-1]&&g[p-1]>th){seen[p-1]=1;stack[top++]=p-1}
      if(x<W-1&&!seen[p+1]&&g[p+1]>th){seen[p+1]=1;stack[top++]=p+1}
      if(y>0&&!seen[p-W]&&g[p-W]>th){seen[p-W]=1;stack[top++]=p-W}
      if(y<H-1&&!seen[p+W]&&g[p+W]>th){seen[p+W]=1;stack[top++]=p+W}
    }
    if(count>bestN){bestN=count;best=pts.map(function(q){return[q[1],q[2]]})}
  }
  if(!best||bestN<n*.15)return[[W*.06,H*.06],[W*.94,H*.06],[W*.94,H*.94],[W*.06,H*.94]];
  /* pull the corners in slightly so no dark background shows at the edges */
  var mx2=0,my=0;best.forEach(function(q){mx2+=q[0]/4;my+=q[1]/4});
  return best.map(function(q){return[q[0]+(mx2-q[0])*.012,q[1]+(my-q[1])*.012]});
}
if(typeof document==='undefined')onmessage=function(e){
  var m=e.data;
  try{var o=scanProcess(new Uint8ClampedArray(m.s),m.SW,m.SH,m.T,m.W,m.H,m.mode,m.br);postMessage({o:o.buffer},[o.buffer])}
  catch(x){postMessage({err:String(x)})}
};
