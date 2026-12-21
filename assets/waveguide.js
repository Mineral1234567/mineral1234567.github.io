// Illustrative section of the guide. Dimensions and rotations are schematic.
function drawWaveguide(canvas, angle, span) {
  const ctx = canvas.getContext('2d');
  const dark = document.documentElement.dataset.theme === 'dark';
  ctx.setTransform(3, 0, 0, 3, 0, 0);
  ctx.clearRect(0, 0, 400, 224);
  ctx.lineJoin = 'round';
  function shape(points, color) {
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(x,y);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  const corner = (x, y, z) => [200 + x + 0.66*y, 130 - 0.248*x + 0.56*y + z];
  const a = z => corner(-164, -38, z);
  const b = z => corner(164, -38, z);
  const c = z => corner(164, 38, z);
  const d = z => corner(-164, 38, z);
  ctx.save();
  ctx.shadowBlur = 38;
  ctx.shadowOffsetY = 21;
  ctx.shadowColor = dark ? '#000a' : '#17413947';
  shape([a(13),b(13),c(13),d(13)], '#245457');
  ctx.restore();
  for (const [z1,z2,face,edge] of [
    [11,14,'#b47a3e','#825025'],
    [5,11,'#1d5154','#153637'],
    [4,5,'#eec675','#97672f'],
    [0,4,'#38736d','#235952']
  ]) {
    shape([d(z1),c(z1),c(z2),d(z2)],face);
    shape([a(z1),d(z1),d(z2),a(z2)],edge);
  }
  const top = ctx.createLinearGradient(45, 95, 344, 201);
  top.addColorStop(0, '#286e66');
  top.addColorStop(0.55, '#074e4d');
  top.addColorStop(1, '#27786e');
  shape([a(0),b(0),c(0),d(0)], top);
  ctx.save();
  ctx.transform(1,-.248,.66,.56,200,130);
  const circle = (x,y,r,fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x,y,r,0,2*Math.PI);
    ctx.fill();
  };
  for (let sign of [-1,1]) {
    ctx.fillStyle = '#9dbab070';
    ctx.fillRect(-163, sign*37, 326, .7);
    for (let x=-159; x<=159; x+=8) {
      circle(x,sign*32,2.1,'#eac87c');
      circle(x,sign*32,1.25,'#12282b');
    }
  }
  for (let i=-2; i<=2; i++) {
    ctx.save();
    ctx.translate(i*64,0);
    ctx.rotate(i*.92 - .25);
    ctx.beginPath();
    ctx.rect(-26,-22.5,52,45);
    ctx.clip();
    const metal = ctx.createLinearGradient(-17,-18,21,19);
    metal.addColorStop(0,'#ebaf59');
    metal.addColorStop(.4,'#ffe3a3');
    metal.addColorStop(1,'#d49a46');
    circle(0,0,25,'#fce9bc');
    circle(0,0,24,metal);
    for (const r of [11,17]) {
      ctx.beginPath();
      ctx.arc(0,0,r,.58,Math.PI*2-.58);
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = '#154b4b';
      ctx.stroke();
    }
    circle(5,0,2.5,'#ab6933');
    circle(5,0,1.6,'#fff1b5');
    ctx.restore();
  }
  ctx.restore();

  // Radiated wavefronts above the illustrated section.
  const teal = dark ? '129,226,204' : '8,124,111';
  ctx.save();
  ctx.translate(200,130);
  // Project a ray from broadside onto the same plane as the guide.
  function project(degrees) {
    const radians = degrees * Math.PI / 180;
    return Math.atan2(Math.sin(radians), Math.cos(radians) + .248 * Math.sin(radians));
  }
  const projection = project(angle);
  const start = -Math.PI/2 + project(angle - span/2) - projection;
  const end = -Math.PI/2 + project(angle + span/2) - projection;
  ctx.rotate(projection);
  ctx.translate(0, -9);
  // Faint wavefronts frame the highlighted beam sector.
  for (let radius = 53; radius <= 113; radius += 10) {
    ctx.beginPath();
    ctx.arc(0,0,radius,-Math.PI/2-.66,-Math.PI/2+.66);
    ctx.strokeStyle = 'rgba('+teal+',.18)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
  const radiance = ctx.createLinearGradient(0,0,0,-119);
  radiance.addColorStop(0,'rgba('+teal+',0)');
  radiance.addColorStop(.65,'rgba('+teal+',.23)');
  radiance.addColorStop(1,'rgba('+teal+',0)');
  ctx.beginPath();
  ctx.moveTo(0,0);
  ctx.arc(0,0,120,start,end);
  ctx.closePath();
  ctx.fillStyle = radiance;
  ctx.fill();
  for (let i=0;i<7;i++) {
    const radius = 53 + 10*i;
    ctx.beginPath();
    ctx.arc(0,0,radius,start,end);
    ctx.strokeStyle='rgba('+teal+','+(.9-.1*i)+')';
    ctx.lineWidth=1.6;
    ctx.stroke();
  }
  ctx.restore();
}
