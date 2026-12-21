/* Decorative spherical pattern. Points are projected onto a tilted coordinate frame. */
function drawPattern(canvas) {
  const ctx = canvas.getContext('2d');
  const dark = document.documentElement.dataset.theme === 'dark';
  const ink = dark ? '145,229,204' : '0,112,101';
  const faint = dark ? '152,185,177' : '71,113,112';
  const {sin, cos, PI} = Math;
  const scale = canvas.width / 440;
  ctx.setTransform(scale,0,0,scale,0,0);
  ctx.clearRect(0,0,440,240);
  ctx.translate(222,126);
  function project(x,y,z) {
    const u = x*.866 - y*.5, v = x*.5 + y*.866;
    return [u, -.41*v - .912*z, .912*v - .41*z];
  }
  function path(points, color, width, fill) {
    ctx.beginPath();
    points.forEach(([x,y]) => ctx.lineTo(x,y));
    if(fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.lineWidth = width;
    if (!color) return;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  const ring = radius => Array.from({length:161}, (_,i) =>
    project(radius*cos(i*PI/80),radius*sin(i*PI/80),0));
  for (const r of [40,80,120,160,200]) path(ring(r), 'rgba('+faint+',.19)', .6);
  for(let i=0;i<24;i++) {
    const a = i*PI/12;
    const tick = r => project(r*cos(a),r*sin(a),0);
    path([tick(0),tick(200)], 'rgba('+faint+',.15)', .55);
    path([tick(197),tick(203)], 'rgba('+faint+',.5)', .8);
  }
  ctx.setLineDash([4,3]);
  const axes = [[226,0,0],[0,225,0],[0,0,126]];
  axes.forEach(axis => path([project(...axis.map(n=>-n*.94)),project(...axis)],'rgba('+faint+',.68)',.8));
  ctx.setLineDash([]);
  ctx.font = 'italic 14px Georgia';
  ctx.fillStyle = 'rgba('+faint+',.94)';
  axes.forEach((axis,i) => {
    const [x,y]=project(...axis);
    ctx.fillText('xyz'[i],x+(i===1?-12:5),y+2);
  });
  const patches = [];
  // Rotate a lobed profile around the x axis.
  const bands = [[0,1,193],[1,2,65],[2,3,46],[3,4,35]];
  for (const sign of [-1,1]) for (const [start,end,size] of bands) {
    const steps = start === 0 ? 25 : 14;
    const slices = 40;
    const point = (i,j) => {
      const t = i/steps;
      const angle = (start+(end-start)*t)*PI/8;
      const envelope = Math.pow(start===0?cos(t*PI/2):sin(PI*t),.72);
      const length = size*envelope;
      const x = sign*length*cos(angle);
      const r = length*sin(angle)*(start===0 ? 1.66 : 1.1);
      const phi = j*2*PI/slices;
      return project(x,r*cos(phi),r*sin(phi));
    };
    for(let i=0;i<steps;i++) for(let j=0;j<slices;j++) {
      const quad = [point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)];
      const depth = quad.reduce((sum,p)=>sum+p[2],0)/4;
      const shade = .04+.18*(i/steps)+.09*cos(j*2*PI/slices+.6);
      patches.push({quad,depth,shade});
    }
  }
  patches.sort((a,b)=>a.depth-b.depth);
  for(const {quad,shade} of patches) {
    const fill = dark ? [17,31,34] : [255,255,255];
    const rgb = ink.split(',').map((c,i)=>Math.round(fill[i]+(c-fill[i])*shade));
    path(quad,null,0,'rgb('+rgb+')');
    path([...quad,quad[0]],'rgba('+ink+',.65)',1);
  }
}



