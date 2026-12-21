'use strict';

function noteOverview() {
  const cards = [
    {
      action: 'id="read-note" aria-controls="phase-compensation"',
      figure: 'guide-preview', width: 1200, height: 672,
      area: t('漏波天线', 'Leaky-wave antennas'),
      type: t('论文笔记', 'Paper note'),
      title: t('用直接相位补偿实现法向辐射', 'Direct phase compensation for broadside radiation'),
      summary: t('旋转圆极化贴片，补偿导波沿馈线传播产生的相位延迟。', 'How patch rotation compensates for phase delay along the feed.'),
      label: 'UCMMT 2025 → IEEE TAP 2026'
    },
    {
      action: 'data-example="taper" aria-controls="beam"',
      figure: 'pencil-preview', width: 900, height: 450,
      area: t('阵列天线', 'Antenna arrays'),
      type: t('交互演示', 'Interactive demo'),
      title: t('窄波束扫描与副瓣控制', 'Beam steering and sidelobe control'),
      summary: t('调整指向角、边缘幅度和单元相位，观察主瓣与副瓣的变化。', 'Vary the steering angle, edge amplitude and phase of each element.'),
      label: t('17 单元线阵', '17-element linear array')
    },
    {
      action: 'data-example="optimize" aria-controls="beam"',
      figure: 'flat-preview', width: 1020, height: 450,
      area: t('粒子群优化', 'Particle swarm optimization'),
      type: t('交互演示', 'Interactive demo'),
      title: t('用 PSO 合成平顶波束', 'Flat-top beam synthesis with PSO'),
      summary: t('联合优化各单元的幅度与相位，减小带内起伏和阻带峰值。', 'Tune amplitude and phase together to reduce ripple and stopband peaks.'),
      label: t('32 个粒子 · 100 次迭代', '32 particles · 100 iterations')
    }
  ];
  return `<header class="topics" id="topics">
    <h1>${t('研究笔记', 'Research Notes')}</h1>
    <p class="topics-sub">${t('圆极化漏波天线、波束赋形与粒子群优化。', 'Circularly polarized leaky-wave antennas, beam shaping and particle swarm optimization.')}</p>
    <p class="topics-lead">${t('从法向辐射到平顶波束，探索 17 个单元的幅度和相位如何塑造方向图。', 'How do the amplitudes and phases of 17 elements shape a beam?')}</p>
    <div class="topic-grid">
      ${cards.map(card => `<button type="button" class="topic-card" ${card.action}>
        <span class="topic-figure"><canvas id="${card.figure}" width="${card.width}" height="${card.height}" aria-hidden="true"></canvas></span>
        <span class="topic-copy">
          <span class="topic-meta"><b>${card.area}</b> <span>/</span> ${card.type}</span>
          <span class="topic-name">${card.title}</span>
          <span class="topic-desc">${card.summary}</span>
          <span class="topic-foot">${card.label} ${icon('external')}</span>
        </span>
      </button>`).join('')}
    </div>
  </header>`;
}

function topicsLink() {
  return `<button type="button" class="topics-link" data-topics>↑ ${t('返回研究笔记目录', 'Back to Research Notes')}</button>`;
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
