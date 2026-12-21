'use strict';

const psoDefaults = {size: 32, iterations: 100};
const psoState = {run: null, ...psoDefaults};

function optimizationPanel() {
  return `<div id="optimization" hidden>
    <div class="pso-heading">
      <h3>${t('粒子群优化', 'Particle swarm optimization')} <span>PSO</span></h3>
      <div class="pso-actions">
        <button id="restart-swarm" type="button">${t('回到初始解','Restore initial')}</button>
        <button id="step-swarm" type="button">${t('单步','Step')}</button>
        <button id="run-swarm" type="button">${t('运行 PSO','Run PSO')}</button>
      </div>
    </div>
    <div class="pso-setup">
      <span>${t('联合优化 17 个单元的幅度和相位', 'Joint amplitude and phase optimization across 17 elements')}</span>
      <div class="pso-settings">
        <label>${t('粒子数','Particles')}
          <select id="population">${[16,32,48,64].map(n => `<option>${n}</option>`).join('')}</select>
        </label>
        <label>${t('迭代次数','Iterations')}
          <select id="iterations">${[50,100,200,400].map(n => `<option>${n}</option>`).join('')}</select>
        </label>
      </div>
    </div>
  </div>`;
}

function optimizationResults() {
  return `<div class="pso-body" id="swarm-results" hidden>
      <div class="convergence">
        <div class="pso-row">
          <span>${t('历史最优目标值', 'Best objective')}</span>
          <strong id="pso-cost"></strong>
        </div>
        <canvas id="cost-chart" role="img" aria-label="${t('每次迭代的历史最优目标值','Best objective by iteration')}"></canvas>
        <div class="pso-row">
          <span id="pso-progress"></span>
          <span id="pso-state" role="status"></span>
        </div>
      </div>
      <table class="pso-table">
        <thead><tr><th>${t('性能指标','Metric')}</th><th>${t('初始解','Initial')}</th><th>PSO</th></tr></thead>
        <tbody>
          <tr><th>${t('带内起伏','Ripple')}</th><td id="pre-ripple"></td><td id="post-ripple"></td></tr>
          <tr><th>${t('阻带峰值','Stopband peak')}</th><td id="pre-stop"></td><td id="post-stop"></td></tr>
          <tr><th>${t('目标值','Objective')}</th><td id="pre-cost"></td><td id="post-cost"></td></tr>
        </tbody>
      </table>
    </div>`;
}

function plotConvergence(run) {
  const canvas = $('cost-chart');
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  const scale = 2;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  const styles = getComputedStyle(canvas);
  const color = name => styles.getPropertyValue(name).trim();
  const values = run.history.map(entry => entry.cost);
  const max = values[0];
  const min = Math.max(0, Math.min(values.at(-1), max * .85));
  const x = i => 49 + (width - 57) * i / run.iterations;
  const y = cost => 11 + (max - cost) * (height - 22) / Math.max(max - min, 1e-8);
  ctx.font = '12px "Segoe UI", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = color('--sub');
  ctx.strokeStyle = color('--line');
  for (let i = 0; i <= 2; i++) {
    const level = max - i * (max - min) / 2;
    ctx.beginPath();
    ctx.moveTo(x(0), y(level));
    ctx.lineTo(width - 8, y(level));
    ctx.stroke();
    ctx.fillText(level.toFixed(3), x(0) - 8, y(level) + 4);
  }
  ctx.beginPath();
  ctx.moveTo(x(0), y(max));
  values.forEach((value, i) => {
    ctx.lineTo(x(i), y(i ? values[i-1] : value));
    ctx.lineTo(x(i), y(value));
  });
  ctx.lineWidth = 2;
  ctx.strokeStyle = color('--accent');
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x(values.length-1), y(values.at(-1)), 3.5, 0, 2*Math.PI);
  ctx.fillStyle = color('--accent');
  ctx.fill();
}
function mountOptimizer(refresh) {
  let frame = null;
  let sector;
  let reference;
  const runButton = $('run-swarm');
  const stepButton = $('step-swarm');
  const restoreButton = $('restart-swarm');
  const stats = $('af-stats');

  function render() {
    const {run} = psoState;
    const active = frame !== null;
    const finished = run && run.history.length > run.iterations;
    stats.setAttribute('aria-live', active ? 'off' : 'polite');
    stepButton.disabled = active || Boolean(finished);
    restoreButton.disabled = !run;
    let label = t('运行 PSO', 'Run PSO');
    if (active) label = t('暂停', 'Pause');
    else if (finished) label = t('重新运行', 'Run again');
    else if (run) label = t('继续', 'Resume');
    runButton.textContent = label;
    $('swarm-results').hidden = !run || !experiment.flat;
    if (!run || !experiment.flat) return;

    const best = run.history.at(-1);
    $('pso-cost').textContent = best.cost.toFixed(3);
    $('pso-progress').textContent = t('迭代 ', 'Iteration ') + (run.history.length - 1) + ' / ' + run.iterations;
    const state = finished ? t('已完成', 'Complete') : active ? t('优化中', 'Running') : t('已暂停', 'Paused');
    if ($('pso-state').textContent !== state) $('pso-state').textContent = state;
    const before = run.baseline;
    $('pre-ripple').textContent = before.ripple.toFixed(2) + ' dB';
    $('pre-stop').textContent = fixedLabel(before.stopPeak, ' dB');
    $('pre-cost').textContent = beamCost(before).toFixed(3);
    $('post-ripple').textContent = best.stats.ripple.toFixed(2) + ' dB';
    $('post-stop').textContent = fixedLabel(best.stats.stopPeak, ' dB');
    $('post-cost').textContent = best.cost.toFixed(3);
    plotConvergence(run);
  }

  function stop() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
  }
  function clear() {
    stop();
    psoState.run = null;
  }
  function start() {
    const run = optimizeFlatTop(sector, psoState.size, psoState.iterations);
    run.baseline = reference.stats;
    psoState.run = run;
  }
  function advance() {
    const {run} = psoState;
    run.step();
    frame = run.history.length <= run.iterations ? requestAnimationFrame(advance) : null;
    refresh();
  }

  runButton.onclick = () => {
    if (frame !== null) {
      stop();
      render();
      return;
    }
    if (!psoState.run || psoState.run.history.length > psoState.iterations) start();
    advance();
  };
  stepButton.onclick = () => {
    if (!psoState.run) start();
    psoState.run.step();
    refresh();
  };
  restoreButton.onclick = () => {
    clear();
    refresh();
  };
  function syncSettings() {
    $('population').value = psoState.size;
    $('iterations').value = psoState.iterations;
  }
  syncSettings();
  for (const [id, key] of [['population','size'], ['iterations','iterations']]) {
    $(id).onchange = event => {
      clear();
      psoState[key] = Number(event.target.value);
      refresh();
    };
  }
  const observer = new ResizeObserver(() => {
    if (psoState.run && experiment.flat) plotConvergence(psoState.run);
  });
  observer.observe($('cost-chart'));

  return {
    render,
    clear,
    resetSettings() {
      clear();
      Object.assign(psoState, psoDefaults);
      syncSettings();
    },
    setInput(initialSector, initialPattern) {
      sector = initialSector;
      reference = initialPattern;
    },
    disconnect() {
      stop();
      observer.disconnect();
    }
  };
}
