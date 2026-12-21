'use strict';

const notePath = 'blog/beam-shaping';

function noteOverview() {
  return `<div class="note topics" id="topics">
    <h1>${t('研究笔记', 'Research Notes')}</h1>
    <p class="topics-sub">${t('圆极化漏波天线、波束赋形与粒子群优化。', 'Circularly polarized leaky-wave antennas, beam shaping and particle swarm optimization.')}</p>
    <a class="topic-card" href="${href(notePath)}" aria-labelledby="note-name" aria-describedby="note-description">
      <div class="topic-figure" aria-hidden="true">
        <canvas id="guide-preview" width="1200" height="672"></canvas>
        <canvas id="pencil-preview" width="900" height="450"></canvas>
        <canvas id="flat-preview" width="1020" height="450"></canvas>
      </div>
      <div class="topic-copy">
        <p class="topic-meta"><b>${t('漏波天线', 'Leaky-wave antennas')}</b> <span>/</span> ${t('交互式研究笔记', 'Interactive note')}</p>
        <h2 id="note-name">${noteTitle()}</h2>
        <p id="note-description">${t(
          '从圆极化贴片的直接相位补偿出发，调节 17 单元阵列的波束指向与副瓣，再用粒子群优化（PSO）合成平顶波束。',
          'Explore direct phase compensation, steer a 17-element array and control its sidelobes, then use particle swarm optimization (PSO) to shape a flat-top beam.'
        )}</p>
        <div class="topic-foot"><span>UCMMT 2025 → IEEE TAP 2026</span>
          <span>${t('阅读笔记', 'Read note')}${icon('external')}</span>
        </div>
      </div>
    </a>
  </div>`;
}

function topicsLink() {
  return `<a class="topics-link" href="${href('blog')}">← ${t('返回研究笔记', 'Back to Research Notes')}</a>`;
}

// Draw the overview from the same array model as the interactive experiments.
function drawTopicFigures() {
  drawWaveguide($('guide-preview'), 0, 9);
  const styles = getComputedStyle($('topics'));
  const color = key => styles.getPropertyValue('--' + key).trim();
  const ink = color('accent'), line = color('line'), ref = color('ref');
  const {count, angles, pattern, aperture, flatTop} = arrayModel;
  const offsets = Array(count).fill(0);
  const chart = id => {
    const canvas = $(id);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(3, 0, 0, 3, 0, 0);
    ctx.clearRect(0, 0, canvas.width / 3, 150);
    ctx.lineJoin = 'round';
    ctx.font = '11px "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = color('sub');
    ctx.textAlign = 'center';
    return ctx;
  };
  function stroke(ctx, points, paint, width = 1, dash = []) {
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(x,y);
    ctx.strokeStyle = paint;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  const polar = chart('pencil-preview');
  function point(a, r) {
    const theta = a * Math.PI / 180;
    return [150 + r * Math.sin(theta), 133 - r * Math.cos(theta)];
  }
  for (const r of [28,56,84,112]) {
    polar.beginPath();
    polar.arc(150,133,r,Math.PI,2*Math.PI);
    polar.strokeStyle = line;
    polar.stroke();
  }
  for (let a = -90; a <= 90; a += 15) {
    stroke(polar,[point(0,0),point(a,112)],line);
    if (a % 30 === 0) polar.fillText(a + '°', ...point(a,127).map((v,i)=>i ? v+4 : v));
  }
  for (const [edge, paint, dash] of [[1,ref,[3,2]],[.35,ink,[]]]) {
    const {db} = pattern(aperture(20,edge,offsets));
    const curve = angles.map((a,i)=>point(a,112 * Math.max(0, 1 + db[i]/40)));
    stroke(polar,curve,paint,edge===1 ? 1.25 : 1.8,dash);
    if (edge !== 1) {
      polar.fillStyle = ink + '20';
      polar.fill();
    }
  }

  const flat = chart('flat-preview');
  const sector = flatTop(20,30,offsets);
  const {db} = pattern(sector.weights,sector);
  const x = angle => 36 + (angle+90) * 291/180;
  const y = level => 23 - Math.max(-60,level) * 1.75;
  flat.fillStyle = ink + '12';
  flat.fillRect(x(5),y(0),x(35)-x(5),y(-60)-y(0));
  flat.fillStyle = color('sub');
  flat.textAlign = 'right';
  for (let level = -60; level <= 0; level+=15) {
    stroke(flat,[[36,y(level)],[327,y(level)]],line);
    flat.fillText(level || '0 dB',31,y(level)+3);
  }
  flat.textAlign = 'center';
  for (let a = -90; a <= 90; a+=30) {
    stroke(flat,[[x(a),23],[x(a),128]],line);
    flat.fillText(a + '°', x(a),143);
  }
  for (const a of [5,35]) stroke(flat,[[x(a),23],[x(a),128]],ref,1.1,[3,3]);
  flat.fillStyle = ink;
  flat.fillText('5° – 35°',x(20),14);
  stroke(flat,angles.map((a,i)=>[x(a),y(db[i])]),ink,1.8);
  flat.lineTo(327,128);
  flat.lineTo(36,128);
  const wash = flat.createLinearGradient(0,23,0,128);
  wash.addColorStop(0,ink+'44');
  wash.addColorStop(1,ink+'04');
  flat.fillStyle = wash;
  flat.fill();
}
