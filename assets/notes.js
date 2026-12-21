'use strict';

// Keep the experiment when switching languages.
const experiment = {
  flat: false,
  span: 30,
  zoom: false,
  target: 20,
  edge: 35,
  selected: 12,
  offsets: Array(arrayModel.count).fill(0),
  compare: true
};
const noteTitle = () => t('从法向辐射到波束赋形', 'From broadside radiation to beam shaping');

function noteHeader() {
  return `<header class="note-intro">
    <div>
      <p class="note-byline">${t('研究笔记', 'Research notes')} <span>·</span> UCMMT 2025 <span>→</span> IEEE TAP 2026</p>
      <h2>${noteTitle()}</h2>
      <p class="standfirst">${t(
        '圆极化漏波天线如何控制波束？旋转贴片可以补偿导波传播带来的相位差，改变波束指向。调节各单元泄漏的功率，则能控制副瓣。',
        'In a circularly polarized leaky-wave antenna, rotating each patch compensates for phase delay along the guide. The power radiated by each patch shapes the sidelobes.'
      )}</p>
      <button type="button" class="pso-link" data-example="optimize">${t('演示粒子群优化（PSO）','Explore particle swarm optimization (PSO)')} ↓</button>
    </div>
    <figure class="guide-figure"><canvas id="waveguide" width="1200" height="672" role="img" aria-label="${t('基片集成波导上的旋转贴片单元，局部示意图','Schematic detail of rotated patches on a substrate-integrated waveguide')}"></canvas>
      <figcaption>${t('波导局部示意 · 波前随主瓣方向转动','Waveguide detail · wavefronts follow the main beam')}</figcaption>
    </figure>
  </header>`;
}

function noteControl(id, label, min, max, step, initial, unit) {
  return `<div class="range-row">
    <div><label for="${id}">${label}</label><output for="${id}" id="${id}-out">${initial}${unit}</output></div>
    <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${initial}">
  </div>`;
}

function simulator() {
  const {target, edge, selected, offsets, compare} = experiment;
  return `<section id="beam" class="beam">
    <div class="beam-top">
      <h2>${t('交互式方向图', 'Interactive radiation pattern')}</h2>
      <div class="beam-mode" role="group" aria-label="${t('波束类型', 'Beam shape')}">
        <button type="button" id="pencil-beam" aria-pressed="${!experiment.flat}">
          <svg viewBox="0 0 24 16" aria-hidden="true"><path d="M1 14 C9 14 8 2 12 2 S15 14 23 14"/></svg>
          ${t('窄波束', 'Pencil beam')}
        </button>
        <button type="button" id="flat-beam" aria-pressed="${experiment.flat}">
          <svg viewBox="0 0 24 16" aria-hidden="true"><path d="M1 14 C5 14 4 2 8 2 H16 C20 2 19 14 23 14"/></svg>
          ${t('平顶波束', 'Flat-top beam')}
        </button>
      </div>
      <button id="reset-beam" type="button">${t('重置', 'Reset')}</button>
    </div>
    <div class="beam-box">
      ${optimizationPanel()}
      <div class="beam-upper">
        <div class="beam-plot">
          <div class="beam-legend">
            <span id="beam-legend-current">${t('当前阵因子', 'Array factor')}</span>
            <label><input type="checkbox" id="compare" ${compare ? 'checked' : ''}><b id="beam-legend-reference">${t('均匀激励对照', 'Uniform reference')}</b></label>
            <button type="button" id="zoom-sector" hidden></button>
          </div>
          <canvas id="af-chart" role="img" aria-describedby="af-stats" aria-label="${t('随角度变化的归一化阵因子，单位为分贝','Normalized array factor in decibels versus angle from broadside')}"></canvas>
          <dl id="af-stats" aria-live="polite">
            <div><dt id="peak-label">${t('峰值方向', 'Peak angle')}</dt><dd id="peak"></dd></div>
            <div><dt>${t('半功率波束宽度', 'Half-power width')}</dt><dd id="width"></dd></div>
            <div><dt id="sll-label">${t('峰值副瓣电平', 'Peak sidelobe')}</dt><dd id="sll"></dd></div>
          </dl>
        </div>
        <div class="beam-controls">
          ${noteControl('target', t('目标指向角', 'Steering angle'), -45, 45, 1, target, '°')}
          ${noteControl('span', t('目标平顶宽度', 'Target flat-top width'), 10, 40, 1, experiment.span, '°')}
          ${noteControl('edge', t('边缘幅度', 'Edge amplitude'), 0, 100, 1, edge, '%')}
          ${noteControl('offset', t('第 ' + (selected+1) + ' 单元相位偏移', 'Element ' + (selected+1) + ' phase offset'), -180, 180, 5, offsets[selected], '°')}
          <p id="offset-tip"></p>
        </div>
      </div>
      ${optimizationResults()}
      <div class="aperture">
        <div class="aperture-title">
          <strong>${t('17 单元口径分布', '17-element aperture')}</strong>
          <span>${t('柱高表示幅度，指针表示相位', 'Bar height shows amplitude, dial shows phase')}</span>
        </div>
        <div id="elements" role="group" aria-label="${t('选择单元','Select an element')}">
          ${offsets.map((_,i) => `<button type="button" data-cell="${i}"><i></i><b></b><span>${i+1}</span></button>`).join('')}
        </div>
        <div id="cell-change" hidden>
          <strong id="cell-name"></strong>
          <span>${t('幅度', 'Amplitude')} <b id="cell-amplitude"></b></span>
          <span>${t('相位', 'Phase')} <b id="cell-phase"></b></span>
        </div>
      </div>
    </div>
    <p class="model-caption" id="sector-caption" hidden></p>
    <p class="model-caption">${t(
      '原理演示采用 17 个各向同性点源，间距为半波长。曲线按各自的峰值归一化。虚线默认表示均匀激励，运行 PSO 后表示优化前的初始解。图中数值均由模型计算。',
      'This teaching model uses 17 isotropic sources spaced half a wavelength apart. Each curve is normalized to its own peak. The dashed line shows uniform excitation before a run and the initial design during and after PSO.'
    )}</p>
    <div class="beam-return">${topicsLink()}</div>
  </section>`;
}

function phaseNotes() {
  const lead = t(
    '导波沿波导传播时，每经过一个单元就会多积累一段相位延迟。沿天线法向看，各单元到远场的路径差为零。怎样才能让它们在这个方向同相叠加？',
    'A guided wave accumulates phase delay as it travels from one radiator to the next. At broadside, all radiators have the same far-field path length. How can their fields arrive in phase?'
  );
  const conference = t(
    'UCMMT 2025 的 K 波段样机沿基片集成波导（SIW）布置了 17 个圆极化单元。每个单元由探针馈电，切边圆形贴片上开有两条同心 C 形槽。旋转贴片可改变圆极化分量的辐射相位，逐个抵消馈电相位延迟。实验观察到了法向辐射和较低的交叉极化。',
    'The K-band prototype presented at UCMMT 2025 used 17 circularly polarized elements fed by probes along a substrate-integrated waveguide (SIW). Each truncated circular patch has two concentric C-shaped slots. By rotating each patch, we adjusted the phase of its circularly polarized field to cancel the local feed delay. Measurements showed broadside radiation with low cross-polarization.'
  );
  const journal = t(
    '2026 年的 IEEE TAP 论文把这一思路推广到快波和慢波传输线。直接相位补偿（DPC）先确定目标口径相位，再用辐射部分的旋转来补足差值。传输部分的耦合结构则决定每个单元泄漏多少功率。论文用三款 K 波段右旋圆极化样机验证了这一方法。',
    'The 2026 IEEE TAP paper extends this idea to fast- and slow-wave lines. Direct phase compensation (DPC) starts with the desired aperture phase. Rotating the radiating section supplies the phase correction, while the coupling structure sets how much power leaks from the line. We tested the method on three K-band right-hand circularly polarized prototypes.'
  );
  const phase = t(
    '以阵列中心为原点，目标指向角 θ₀ 以阵列法向为 0°。若第 n 个单元位于 xₙ，馈电相位为 −βxₙ，则所需的辐射相位补偿为',
    'Measure θ₀ from broadside and place the origin at the array center. For a radiator at xₙ with feed phase −βxₙ, the required phase correction is'
  );
  const delta = t(
    'β 是导波相位常数，k₀ = 2π/λ₀。补偿后，相邻单元在半波长间距下的相位差为 −180° sin θ₀。指向 20° 时，每个单元比前一个滞后约 61.6°。这个相位差描述的是补偿后的口径场，实际旋转角还取决于单元结构与圆极化旋向。',
    'Here β is the guided phase constant and k₀ = 2π/λ₀. At half-wavelength spacing the corrected phase step is −180° sin θ₀. Steering to 20° therefore calls for a 61.6° lag per element. This phase step describes the aperture field. The physical rotation depends on the element and polarization handedness.'
  );
  return `<section id="broadside">
    <h2>${t('为什么旋转贴片能实现法向辐射？','How does patch rotation produce a broadside beam?')}</h2>
    <p>${lead}</p><p>${conference}</p>
    <button type="button" data-example="broadside">${t('试一试法向辐射', 'Try broadside radiation')} ↓</button>
  </section>
  <section id="dpc">
    <h2>${t('从导波相位到目标指向', 'From guided phase to beam direction')}</h2>
    <p>${journal}</p><p>${phase}</p>
    <div class="equation">φ<sub>n</sub> = (β − k<sub>0</sub> sin θ<sub>0</sub>) x<sub>n</sub> &nbsp; (mod 2π)</div>
    <p>${delta}</p>
    <p>${t('在默认的 20° 指向、35% 边缘幅度下，给第 13 个单元增加 90° 相位偏移。此时主瓣仅偏移约 0.3°，但原本相消的场无法完全抵消，峰值副瓣从 −24.6 dB 升至 −16.4 dB。','Start at 20° with 35% edge amplitude and add a 90° offset to element 13. The peak moves by just 0.3°, but the fields no longer cancel as effectively. The peak sidelobe rises from −24.6 to −16.4 dB.')}</p>
    <button type="button" data-example="phase">${t('查看单元相位误差', 'Try a single phase error')} ↓</button>
  </section>`;
}

function beamNotes() {
  const taper = t(
    '把阵列两端的幅度调低，通常能压低副瓣，代价是主瓣变宽。演示中边缘幅度 r 以中心单元为基准，从 100% 的均匀分布连续过渡到 0% 的 Hann 窗。实际行波馈线中，可用功率沿传播方向递减，因此相同辐射幅度可能需要不同的耦合强度。',
    'Reducing excitation near the ends of the array usually lowers sidelobes and broadens the main beam. The edge amplitude r is a fraction of the center amplitude, ranging from a uniform aperture at 100% to a Hann window at 0%. In a traveling-wave feed, the available power falls along the line, so two elements radiating equal power can require different coupling strengths.'
  );
  return `<section id="taper">
    <h2>${t('压低副瓣，主瓣会宽多少？', 'How much does sidelobe suppression widen the beam?')}</h2>
    <p>${taper}</p>
    <p>${t(
      '保持目标指向为 20°，各单元相位误差为零，把边缘幅度从 100% 调到 35%。模型的峰值副瓣从 −13.2 dB 降到 −24.6 dB，半功率波束宽度从 6.4° 增至 7.7°。两条曲线都在 0 dB 处达到峰值，因此不能由图中峰高推算绝对增益。',
      'With the beam at 20° and no phase errors, reducing the edge amplitude from 100% to 35% lowers the modeled peak sidelobe from −13.2 to −24.6 dB. The half-power width increases from 6.4° to 7.7°. Both curves peak at 0 dB by construction, so their heights cannot reveal absolute gain.'
    )}</p>
    <button type="button" data-example="taper">${t('对比这两种幅度分布', 'Compare both tapers')} ↑</button>
  </section>
  <section id="flat-top">
    <h2>${t('如何让一段角域内的电平接近一致？', 'How do we keep the beam flat across a sector?')}</h2>
    <p>${t(
      '窄波束把场集中在一个方向。如果接收端在 5° 到 35° 之间移动，可以把设计目标改成这段角域内的场幅度尽量一致。平顶波束需要同时调整幅度和相位。观察图中的口径分布，会看到部分单元在扫描相位之外还多了 180° 的相位反转。',
      'A pencil beam concentrates the field in one direction. For a receiver moving from 5° to 35°, we can instead aim for nearly equal field strength across that sector. The flat-top design changes both amplitude and phase. In the aperture diagram, some elements carry an extra 180° phase reversal on top of the steering phase.'
    )}</p>
    <p>${t(
      '以 20° 为中心、平顶宽度为 30° 时，17 单元模型的带内起伏约为 0.45 dB，半功率波束宽度约为 38.4°。平顶宽度指定要覆盖的范围，半功率宽度还包括两侧电平降到半功率之前的过渡区。打开“放大平顶”，再改变一个单元的相位，观察起伏如何变化。',
      'At a 20° center angle and a 30° target span, the 17-element model gives about 0.45 dB of ripple and a 38.4° half-power width. The latter includes the shoulders beyond the target sector, down to the half-power points. Zoom in on the plateau and perturb one element’s phase to see how the ripple changes.'
    )}</p>
    <button type="button" data-example="flat">${t('试一试 30° 平顶波束', 'Try a 30° flat-top beam')} ↑</button>
  </section>
  <section id="particle-swarm">
    <h2>${t('用粒子群优化平顶波束','Shaping a flat-top beam with particle swarm optimization')}</h2>
    <p>${t(
      '我用粒子群优化（PSO）同时调整各单元的激励幅度和相位。以这组 17 单元阵列为例，一个粒子代表一套完整的口径激励，包含 17 个幅度和 17 个相位。每次迭代都要把这 34 个变量代回阵因子，计算目标角域内的起伏和两侧阻带的最高电平。',
      'I use particle swarm optimization (PSO) to tune element amplitudes and phases together. In this 17-element example, one particle represents an entire aperture, with 17 amplitudes and 17 phases. Each iteration evaluates the array factor for every candidate and measures both ripple inside the sector and peak response in the stopbands.'
    )}</p>
    <p>${t(
      '演示先用加权最小二乘法生成初始解。保留这组激励作为第一个粒子，其余粒子在附近随机取值。每个粒子根据上一步的速度、自身找到的最好解和全群找到的最好解来更新位置。点击“单步”可以逐代查看，曲线下降表示找到了更低的目标值。',
      'The demo seeds one particle with the weighted least-squares design and scatters the others nearby. Each particle combines its previous velocity with guidance from its own best position and the swarm’s best position. Use Step to advance one generation at a time. The convergence curve drops when a new candidate improves the best objective.'
    )}</p>
    <div class="equation">J = R / 0.5 + 10<sup>(S + 25) / 20</sup></div>
    <p>${t(
      'R 是带内最大与最小电平之差，S 是归一化阻带峰值，单位均为 dB。演示选用 0.5 dB 和 −25 dB 作为两项的参考值。达到对应参考值时，该项对 J 的贡献为 1。优化以减小总和为目标，因此单项指标也可能暂时变差。',
      'R is the peak-to-peak ripple and S is the normalized stopband peak, both in dB. The demo uses 0.5 dB and −25 dB as reference levels. Each term contributes one at its reference level. PSO minimizes their sum, so one metric can worsen while the overall design improves.'
    )}</p>
    <p>${t(
      '网页算例将幅度限制在 0 到 1，相位相对初始值可调 ±180°。惯性权重由 0.9 线性降至 0.4，个体与群体学习因子均为 1.5。默认用 32 个粒子搜索 100 代，固定随机种子便于比较。这里的目标函数与参数用于说明算法，数值来自理想阵列模型。',
      'In this illustrative model, amplitudes range from 0 to 1 and phases can shift by ±180° from their initial values. Inertia decreases linearly from 0.9 to 0.4, with cognitive and social coefficients of 1.5. The default run uses 32 particles and 100 iterations with a fixed seed. The objective and settings are examples for this ideal array.'
    )}</p>
    <p>${t(
      '运行默认算例后，把光标移到 −45° 附近。这里的电平从 −56.6 dB 升到了 −31.5 dB，为什么优化仍然有效？因为阻带项只取最高电平。原来最高点在 50.7°，为 −25.5 dB。优化后最高点移到 56.1°，降至 −29.9 dB。同时，5° 到 35° 内的起伏从 0.45 dB 降至 0.32 dB。',
      'Run the default example and move the pointer to −45°. The response there rises from −56.6 to −31.5 dB. Why does the objective improve? The stopband term only counts the highest level. The peak moves from 50.7° to 56.1° and falls from −25.5 to −29.9 dB. Ripple across the 5° to 35° sector also drops from 0.45 to 0.32 dB.'
    )}</p>
    <button type="button" data-example="optimize">${t('运行默认 PSO 算例','Run the default PSO example')} ↑</button>
  </section>
  <section id="model">
    <details>
      <summary><h2>${t('阵因子公式与模型假设', 'Array factor and model assumptions')}</h2></summary>
      <p>${t(
        '单元序号 n 取 1 到 17，中心单元为 9。δₙ 是单独添加的相位偏移，计算时用弧度。用复数叠加各单元的场，得到阵因子。',
        'Number the elements from 1 to 17, with element 9 at the center. Each δₙ is an additional phase offset in radians. Summing the complex fields gives the array factor.'
      )}</p>
      <p>${t('窄波束采用余弦加权，r 为边缘幅度比。', 'For a pencil beam, the cosine taper has edge amplitude ratio r.')}</p>
      <div class="equation">w<sub>n</sub> = r + (1 − r) sin²[π(n − 1)/16]</div>
      <div class="equation">AF(θ) = ∑<sub>n</sub> w<sub>n</sub> exp{j[π(n − 9)(sin θ − sin θ<sub>0</sub>) + δ<sub>n</sub>]}</div>
      <p>${t(
        '平顶波束的初始解采用加权最小二乘法。在 u = sin θ 坐标下，取目标区间两端的 u 值均值为 u<sub>c</sub>。以 v = u − u<sub>c</sub> 为自变量，用 0 到 8 阶余弦级数拟合带内幅度 1 和阻带幅度 0。带内平方误差的权重为阻带的 5 倍。两侧各留出 Δu = 0.20 的过渡区，不参与拟合。',
        'To initialize the flat-top design, transform the sector endpoints to u = sin θ and let u<sub>c</sub> be their midpoint in u. Fit a cosine series of orders 0 through 8 in v = u − u<sub>c</sub> to unity in the sector and zero in the stopbands. Weighted least squares gives passband squared error five times the weight of stopband error. A transition of Δu = 0.20 on each side is excluded from the fit.'
      )}</p>
      <div class="equation">F(v) = a<sub>0</sub> + ∑<sub>m=1</sub><sup>8</sup> a<sub>m</sub> cos(πmv)</div>
      <p>${t(
        '中心单元的权重为 a₀，其余对称单元的权重为 aₘ/2。负系数对应 180° 相移。上式的阵因子计算中，以这些权重替代余弦窗，并用 u<sub>c</sub> 替代 sin θ₀。带内起伏等于目标角域内最大和最小电平之差。阻带峰值取两侧过渡区以外的最高电平。',
        'The center weight is a₀, and each symmetric pair receives aₘ/2. A negative coefficient adds 180° of phase. Use these weights in the array factor above, replacing sin θ₀ with u<sub>c</sub>. Ripple is the difference between the highest and lowest levels in the target sector. The stopband peak is the highest level beyond the transition regions.'
      )}</p>
      <p>${t(
        'PSO 搜索时，粒子位置 x 由 17 个幅度和 17 个相对于初始解的相位改变量组成。对每一维，p 是该粒子的历史最优位置，g 是全群历史最优位置。每次更新都独立抽取 0 到 1 的均匀随机数 r₁ 和 r₂。',
        'During PSO, the position x contains 17 amplitudes and 17 phase shifts relative to the initial design. For each coordinate, p and g denote the best positions found by this particle and by the full swarm, respectively. Each update draws independent uniform random numbers r₁ and r₂ between 0 and 1.'
      )}</p>
      <div class="equation">v′ = ωv + 1.5r₁(p − x) + 1.5r₂(g − x)<br>x′ = x + v′</div>
      <p>${t(
        'ω 为惯性权重。每一维的速度上限为该变量取值范围的 20%。越界时将位置截到边界，速度反向并减半。每一代先更新所有粒子，再计算各自的目标值。',
        'The inertia weight is ω. Each step is capped at 20% of the coordinate range. If a particle crosses a bound, it stops at that bound and its velocity reverses at half speed. The swarm moves together before the next evaluation.'
      )}</p>
      <p>${t(
        '以 0.05° 步长扫描 −90° 至 90°，半功率宽度取两侧半功率点之间的角宽。平顶模式要求整个目标角域都位于同一个半功率波束内，否则宽度显示为“—”。窄波束模式取峰值两侧最近局部极小值以外的最高电平作为峰值副瓣。模型忽略互耦、单元方向图、极化和馈线损耗，未使用样机的实测曲线或全波仿真数据。',
        'The model samples −90° to 90° every 0.05°. Width is the angle between the half-power crossings. For a flat-top beam, the width is shown only when the entire sector is within a connected half-power lobe. For a pencil beam, the highest level beyond the first local minimum on either side of the peak gives the peak sidelobe. The calculation omits mutual coupling, element patterns, polarization and feed losses. The curves are illustrative and use no measured or full-wave prototype data.'
      )}</p>
    </details>
  </section>`;
}

function researchNote() {
  const papers = ['11286789','11733535'].map(id =>
    profile.papers.find(paper => paper.url.endsWith('/' + id))
  ).filter(Boolean);
  return `<div class="note">${noteOverview()}
    <article>
    <div class="topic-anchor" id="phase-compensation" tabindex="-1">${topicsLink()}</div>
    ${noteHeader()}
    <div class="note-text">${phaseNotes()}</div>
    ${simulator()}
    <div class="note-text">${beamNotes()}
      ${section('note-sources', 'book', t('相关论文', 'Papers behind this note'), entries(papers))}
    </div>
    <div class="note-end">${topicsLink()}</div>
    </article>
  </div>`;
}
function fixedLabel(number, unit) {
  return number === null ? '—' : number.toFixed(1).replace('-', '−') + unit;
}

function plotBeam(current, reference, pointer) {
  const canvas = $('af-chart');
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  const scale = Math.max(2, window.devicePixelRatio);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  const style = getComputedStyle(canvas);
  const color = variable => style.getPropertyValue(variable).trim();
  const teal = color('--accent');
  const muted = color('--sub');
  const gold = color('--ref');
  const left = 34, right = width - 14, top = 24, bottom = height - 30;
  const {sector, stats} = current;
  const zoom = sector && experiment.zoom;
  const start = zoom ? sector.left : -90;
  const end = zoom ? sector.right : 90;
  const minLevel = zoom && experiment.compare && reference.stats
    ? Math.min(stats.min, reference.stats.min) : stats?.min;
  const floor = zoom ? -Math.max(1, Math.ceil(-minLevel * 1.08)) : (sector ? -60 : -40);
  const x = angle => left + (angle - start) * (right - left) / (end - start);
  const y = db => top + db * (bottom - top) / floor;
  function line(x1, y1, x2, y2, ink) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.font = '12px "Segoe UI", sans-serif';
  ctx.fillStyle = muted;
  ctx.textAlign = 'right';
  if (sector) {
    ctx.fillStyle = teal + '0e';
    ctx.fillRect(x(sector.left), top, x(sector.right) - x(sector.left), bottom - top);
    ctx.fillStyle = muted;
  }
  for (let d = 0; d >= floor; d += floor / 4) {
    line(left, y(d), right, y(d), color('--line'));
    ctx.fillText(d === 0 ? '0 dB' : '−' + -d, left - 6, y(d) + 4);
  }
  ctx.textAlign = 'center';
  const divisions = zoom ? (width < 430 ? 2 : 4) : 6;
  for (let i = 0; i <= divisions; i++) {
    const a = start + i * (end - start) / divisions;
    line(x(a), top, x(a), bottom, color('--line'));
    const label = a + '°';
    const margin = ctx.measureText(label).width / 2;
    ctx.fillText(label, Math.min(width - margin, x(a)), bottom + 19);
  }
  if (sector) {
    ctx.setLineDash([3, 4]);
    for (const edge of [sector.left, sector.right]) {
      line(x(edge), top, x(edge), bottom, teal);
    }
    ctx.setLineDash([]);
  }
  function trace(levels, ink, isReference) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top - 2, right - left, bottom - top + 2);
    ctx.clip();
    ctx.beginPath();
    const first = Math.round((start + 90) / arrayModel.step);
    const last = Math.round((end + 90) / arrayModel.step);
    for (let i = first; i <= last; i++) {
      ctx.lineTo(x(arrayModel.angles[i]), y(levels[i]));
    }
    ctx.lineWidth = isReference ? 1.45 : 2;
    ctx.strokeStyle = ink;
    ctx.lineJoin = 'round';
    if (isReference) ctx.setLineDash([5, 4]);
    ctx.stroke();
    if (!isReference) {
      ctx.lineTo(right, bottom);
      ctx.lineTo(left, bottom);
      const fill = ctx.createLinearGradient(0, top, 0, bottom);
      fill.addColorStop(0, teal + '45');
      fill.addColorStop(1, teal + '04');
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.restore();
  }
  if (experiment.compare) trace(reference.db, gold, true);
  trace(current.db, teal, false);

  const selected = pointer !== null && pointer >= left && pointer <= right;
  if (sector && !selected) {
    ctx.fillStyle = teal;
    ctx.font = '600 12px "Segoe UI", sans-serif';
    const text = sector.left + '° – ' + sector.right + '°';
    ctx.fillText(text, (x(sector.left) + x(sector.right)) / 2, top - 10);
    return;
  }
  const cursorAngle = selected ? start + (pointer - left) / (right - left) * (end - start) : current.angle;
  const index = Math.round((cursorAngle + 90) / arrayModel.step);
  const angle = arrayModel.angles[index];
  const db = current.db[index];
  const cursor = x(angle);
  ctx.setLineDash([2, 3]);
  line(cursor, top, cursor, bottom, teal);
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(cursor, y(Math.max(db, floor)), 4, 0, 2 * Math.PI);
  ctx.fillStyle = teal;
  ctx.fill();
  const readLevel = value => value.toFixed(zoom ? 2 : 1).replace('-', '−');
  const level = experiment.compare && reference.stats
    ? readLevel(reference.db[index]) + ' → ' + readLevel(db) + ' dB'
    : (db < floor ? '< ' + floor : readLevel(db)) + ' dB';
  const label = fixedLabel(angle, '°') + (selected ? '  ·  ' + level : '');
  ctx.font = '600 12px "Segoe UI", sans-serif';
  const half = ctx.measureText(label).width / 2;
  ctx.fillText(label, Math.min(right - half, Math.max(cursor, left + half)), top - 10);
}

function mountExperiment() {
  const {count, aperture, pattern} = arrayModel;
  const buttons = Array.from($('elements').children);
  const chart = $('af-chart');
  experiment.flat = location.hash.endsWith('/blog/flat-top');
  if (!experiment.flat) experiment.zoom = false;
  if (experiment.flat) document.querySelector('.lang').href = href('blog/flat-top', !en);
  let reference, current, pointer = null;
  let lastAngle;
  const optimizer = mountOptimizer(update);

  function renderChart() {
    plotBeam(current, reference, pointer);
  }
  function drawExperiment() {
    const sector = current.sector;
    const direction = sector ? (sector.left + sector.right) / 2 : current.angle;
    const span = sector ? sector.right - sector.left : (current.width ?? 8);
    drawWaveguide($('waveguide'), direction, span);
    optimizer.render();
    renderChart();
  }
  function syncControl(id, value, unit) {
    const slider = $(id);
    const progress = (value - Number(slider.min)) / (Number(slider.max) - Number(slider.min));
    slider.style.setProperty('--fill', (progress * 100) + '%');
    slider.value = value;
    slider.setAttribute('aria-valuetext', value + unit);
    $(id + '-out').value = value + unit;
  }
  function chooseCell(index) {
    experiment.selected = index;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', i === index));
    const name = t('单元 ' + (index + 1), 'Element ' + (index + 1));
    const best = experiment.flat && psoState.run?.history.at(-1);
    document.querySelector('label[for="offset"]').textContent = name + (best
      ? t(' 初始相位偏移', ' initial phase offset')
      : t(' 相位偏移', ' phase offset'));
    syncControl('offset', experiment.offsets[index], '°');
    $('cell-change').hidden = !best;
    if (!best) return;
    const initial = current.sector.weights[index];
    const final = best.weights[index];
    const phaseLabel = w => w.amplitude === 0 ? '—'
      : fixedLabel(Math.atan2(w.im, w.re) * 180 / Math.PI, '°');
    $('cell-name').textContent = name + t(' · 初始解 → PSO', ' · Initial → PSO');
    $('cell-amplitude').textContent = initial.amplitude.toFixed(4) + ' → ' + final.amplitude.toFixed(4);
    $('cell-phase').textContent = phaseLabel(initial) + ' → ' + phaseLabel(final);
  }
  function update() {
    const {flat, span, edge, offsets, selected} = experiment;
    const limit = flat ? 30 : 45;
    const target = Math.max(-limit, Math.min(limit, experiment.target));
    const sector = flat ? arrayModel.flatTop(target, span, offsets) : null;
    const optimized = flat && psoState.run?.history.at(-1);
    const weights = optimized ? optimized.weights : sector ? sector.weights : aperture(target, edge / 100, offsets);
    current = pattern(weights, sector);
    if (optimized) {
      reference = pattern(sector.weights, sector);
      lastAngle = undefined;
    } else if (lastAngle !== target) {
      reference = pattern(aperture(target, 1, Array(count).fill(0)));
      lastAngle = target;
    }
    $('optimization').hidden = !flat;
    if (flat) optimizer.setInput(sector, optimized ? reference : current);
    $('beam-legend-current').textContent = optimized ? t('PSO 最优解', 'PSO best') : t('当前阵因子', 'Array factor');
    $('beam-legend-reference').textContent = optimized ? t('初始解', 'Initial design') : t('均匀激励对照', 'Uniform reference');
    $('offset-tip').textContent = optimized
      ? t('修改指向、宽度或相位后，将重新生成初始解。', 'Changing the angle, width or phase restores the initial design.')
      : t('点击下方的单元，单独调整它的相位。','Choose an element below to adjust its phase individually.');
    $('target').min = -limit;
    $('target').max = limit;
    $('flat-beam').setAttribute('aria-pressed', flat);
    $('pencil-beam').setAttribute('aria-pressed', !flat);
    $('edge').closest('.range-row').hidden = flat;
    $('span').closest('.range-row').hidden = !flat;
    $('zoom-sector').hidden = !flat;
    $('sector-caption').hidden = !flat;
    document.querySelector('label[for="target"]').textContent = flat
      ? t('平顶中心角', 'Center angle') : t('目标指向角', 'Steering angle');
    syncControl('target', target, '°');
    syncControl('edge', edge, '%');
    syncControl('span', span, '°');
    chooseCell(selected);
    $('width').textContent = fixedLabel(current.width, '°');
    $('peak-label').textContent = flat ? t('带内起伏', 'In-band ripple') : t('峰值方向', 'Peak angle');
    $('sll-label').textContent = flat ? t('阻带峰值', 'Stopband peak') : t('峰值副瓣电平', 'Peak sidelobe');
    $('peak').textContent = flat ? current.stats.ripple.toFixed(2) + ' dB' : fixedLabel(current.angle, '°');
    $('sll').textContent = fixedLabel(flat ? current.stats.stopPeak : current.side, ' dB');
    if (flat) {
      const low = fixedLabel(Math.asin(sector.stopLow) * 180 / Math.PI, '°');
      const high = fixedLabel(Math.asin(sector.stopHigh) * 180 / Math.PI, '°');
      $('sector-caption').textContent = t(
        `阴影标出目标平顶区。阻带峰值在 ${low} 以下和 ${high} 以上的角域内计算。`,
        `Shading marks the target sector. The stopband peak is measured below ${low} and above ${high}.`
      );
      $('zoom-sector').textContent = experiment.zoom ? t('查看全图', 'Full pattern') : t('放大平顶', 'Zoom in');
      $('zoom-sector').setAttribute('aria-pressed', experiment.zoom);
    }
    buttons.forEach((button, i) => {
      const {phase, amplitude} = weights[i];
      const degrees = amplitude === 0 ? '—' : fixedLabel(Math.atan2(Math.sin(phase), Math.cos(phase)) * 180 / Math.PI, '°');
      const level = Math.round(amplitude * 100) + '%';
      button.style.setProperty('--level', level);
      button.style.setProperty('--phase', -phase + 'rad');
      button.title = t(
        '单元 ' + (i+1) + '，幅度 ' + amplitude.toFixed(4) + '，相位 ' + degrees,
        'Element ' + (i+1) + ', amplitude ' + amplitude.toFixed(4) + ', phase ' + degrees
      );
      button.setAttribute('aria-label', button.title);
    });
    drawExperiment();
  }
  function preset(id) {
    optimizer.resetSettings();
    experiment.offsets.fill(0);

    experiment.span = 30;
    experiment.target = id === 'broadside' ? 0 : 20;
    experiment.edge = id === 'broadside' ? 100 : 35;
    experiment.selected = 12;
    if (id === 'phase') experiment.offsets[12] = 90;
    $('compare').checked = experiment.compare = true;
    changeMode(id === 'flat' || id === 'optimize');
    if (id === 'optimize') $('run-swarm').click();
  }
  function changeMode(flat) {
    optimizer.clear();
    experiment.flat = flat;
    experiment.zoom = false;
    const path = flat ? 'blog/flat-top' : 'blog';
    history.replaceState(null, '', href(path));
    document.querySelector('.lang').href = href(path, !en);
    pointer = null;
    update();
  }
  $('pencil-beam').onclick = () => changeMode(false);
  $('flat-beam').onclick = () => changeMode(true);
  $('zoom-sector').onclick = () => {
    experiment.zoom = !experiment.zoom;
    pointer = null;
    update();
  };
  $('span').oninput = event => {
    optimizer.clear();
    experiment.span = event.target.valueAsNumber;
    update();
  };
  $('target').oninput = event => {
    optimizer.clear();
    experiment.target = event.target.valueAsNumber;
    update();
  };
  $('edge').oninput = event => {
    experiment.edge = event.target.valueAsNumber;
    update();
  };
  $('offset').oninput = event => {
    optimizer.clear();
    experiment.offsets[experiment.selected] = event.target.valueAsNumber;
    update();
  };
  buttons.forEach((button, i) => button.onclick = () => chooseCell(i));
  $('compare').onchange = event => {
    experiment.compare = event.target.checked;
    renderChart();
  };
  $('reset-beam').onclick = () => preset(experiment.flat ? 'flat' : 'taper');
  $('read-note').onclick = () => {
    $('phase-compensation').scrollIntoView({block:'start'});
    $('phase-compensation').focus({preventScroll:true});
  };
  document.querySelector('#nav [aria-current]').onclick = () => window.scrollTo(0,0);
  document.querySelectorAll('[data-topics]').forEach(button => {
    button.onclick = () => {
      window.scrollTo(0,0);
      $('read-note').focus({preventScroll:true});
    };
  });
  document.querySelectorAll('[data-example]').forEach(button => {
    button.onclick = () => {
      preset(button.dataset.example);
      $('beam').scrollIntoView({block: 'start'});
      $('target').focus({preventScroll:true});
    };
  });
  chart.onpointermove = event => {
    pointer = event.clientX - chart.getBoundingClientRect().left;
    renderChart();
  };
  chart.onpointerleave = () => {
    pointer = null;
    renderChart();
  };
  const observer = new ResizeObserver(renderChart);
  observer.observe(chart);
  update();
  return {
    redraw() {
      drawTopicFigures();
      drawExperiment();
    },
    disconnect() {
      optimizer.disconnect();
      observer.disconnect();
    }
  };
}
