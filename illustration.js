// 以投影网格和点描表现引力井。此图是概念插画，不表示测量结果。
(() => {
  const c = document.querySelector('#well').getContext('2d');
  const {sin, cos, exp, PI} = Math;
  c.scale(c.canvas.width / 640, c.canvas.height / 480);
  const tau = 2*PI;
  let seed = 314159;
  function rand() {
    seed = (Math.imul(seed, 1664525)+1013904223) >>> 0;
    return seed / 4294967296;
  }
  function stroke(color, width, dash=[]) {
    c.strokeStyle=color;
    c.lineWidth=width;
    c.setLineDash(dash);
    c.stroke();
  }
  function line(x,y,u,v,color,w,dash) {
    c.beginPath();
    c.moveTo(x,y);
    c.lineTo(u,v);
    stroke(color,w,dash);
  }
  function dot(x,y,r,color) {
    c.beginPath();
    c.arc(x,y,r,0,tau);
    c.fillStyle=color;
    c.fill();
  }
  function ring(x,y,a,b,angle,color,width,dash,start=0,end=tau) {
    c.beginPath();
    c.ellipse(x,y,a,b,angle,start,end);
    stroke(color,width,dash);
  }
  function star(x,y,r) {
    c.fillStyle='#b85c37';
    c.beginPath();
    c.moveTo(x,y-r);
    c.quadraticCurveTo(x,y,x+r*.8,y);
    c.quadraticCurveTo(x,y,x,y+r);
    c.quadraticCurveTo(x,y,x-r*.8,y);
    c.quadraticCurveTo(x,y,x,y-r);
    c.fill();
  }
  const faint='#9d775b85', ink='#6a584b', rust='#c5623e';
  const X=318,Y=203;
  // Construction lines around the orbit
  ring(X,Y,172,172,0,faint,.7,[3,5]);
  ring(X,Y,149,149,0,'#ad765634',.8);
  line(X,14,X,438,faint,.85,[5,5]);
  line(24,Y,610,Y,faint,.8,[4,6]);
  line(116,353,502,63,faint,.85,[5,5]);
  for(let i=0;i<80;i++){
    const t=i*tau/80, r=i%5===0?179:175;
    line(X+169*cos(t),Y+169*sin(t),X+r*cos(t),Y+r*sin(t),faint,.65);
  }
  // A rotated square lattice with a radial displacement
  function project(u,v) {
    const x=.872*u-.49*v, z=.49*u+.872*v;
    const k=1+z*.00053;
    const d=u*u+v*v;
    return [X+k*x,233+k*z*.392+139*exp(-d/12300)+21*exp(-d/49500)];
  }
  const steps=20;
  function grid(front) {
    for(let axis=0;axis<2;axis++) {
      for(let i=-steps;i<=steps;i++) {
        c.beginPath();
        let pen=false;
        for(let j=-100;j<=100;j++) {
          const a=i*10.35,b=j*2.07;
          const [x,y]=axis?project(a,b):project(b,a);
          if ((y>=Y+84)!==front){pen=false;continue}
          if (pen) c.lineTo(x,y);
          else c.moveTo(x,y);
          pen=true;
        }
        stroke(front?'#725547b0':'#8262508f',i%5===0?.95:.65);
      }
    }
  }
  grid(false);
  grid(true);
  ring(X,Y,246,78,-.43,'#774c35bb',1.1,[]);
  ring(X,Y,222,62,-.43,'#bb603caa',.85,[4,5]);
  // Warm light and stippling on the planet
  function planet(cx,cy,r) {
    const light=c.createRadialGradient(cx-.43*r,cy-.54*r,0,cx-.34*r,cy-.37*r,r*1.48);
    for(const [p,col] of [[0,'#ffce98'],[.35,'#f8a168'],[.66,'#e47645'],[.85,'#c4522c'],[1,'#8c341d']]) light.addColorStop(p,col);
    dot(cx,cy,r,light);
    c.save();
    c.clip();
    for(let i=0;i<r*r*6;i++){
      const u=2*rand()-1,v=2*rand()-1;
      if(u*u+v*v>1)continue;
      const dark=(1+.6*u+.8*v)/2;
      c.fillStyle=rand()<.68?'rgba(96,27,6,'+(.06+dark*.48)+')':'#fff5de66';
      const size=.35+rand()*.88;
      c.fillRect(cx+r*u,cy+r*v,size,size);
    }
    c.restore();
    ring(cx,cy,r,r,0,'#a54a2770',.7,[]);
  }
  planet(X,Y,94);
  ring(X,Y,246,78,-.43,'#fff3dae0',2,[],.72,2.47);
  ring(X,Y,246,78,-.43,'#835039',1,[],.72,2.47);
  ring(X,Y,222,62,-.43,'#fff1d2',1,[4,5],.95,2.35);
  planet(520,83,14);
  dot(116,324,6.3,rust);
  dot(318,31,3,rust);
  dot(490,203,3,ink);
  dot(146,203,3,ink);
  star(99,126,10);star(565,174,7);star(440,51,5);star(99,383,6);
  for(const [x,y] of [[65,171],[452,112],[580,131],[594,330],[172,407],[365,440],[537,356]]){
    dot(x,y,1.5,'#996346ae');
  }
  c.fillStyle=ink;
  c.font='italic 21px Cambria, Georgia, serif';
  c.fillText('M',332,106);
  c.fillText('m',539,74);
  c.fillText('r',425,112);
  c.fillText('φ',500,194);
})();
