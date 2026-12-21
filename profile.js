// 双语内容按 [中文, English] 填写。单个字符串会在两种语言下共用。
const profile = {
  name: ['许卢骁', 'Luxiao Xu'],
  github: 'Mineral1234567',
  email: 'luxiaoxu67@gmail.com',
  institution: ['香港城市大学', 'City University of Hong Kong'],
  lab: ['太赫兹与毫米波国家重点实验室', 'State Key Laboratory of Terahertz and Millimeter Waves'],
  labUrl: 'https://www.cityu.edu.hk/skltmw/',
  intro: [
    '我于 2024 年在电子科技大学获得学士学位，同年加入香港城市大学太赫兹与毫米波国家重点实验室，预计于 2028 年毕业。',
    'I earned my bachelor’s degree from the University of Electronic Science and Technology of China in 2024. That year, I joined the State Key Laboratory of Terahertz and Millimeter Waves at City University of Hong Kong. I expect to graduate in 2028.'
  ],
  interests: [
    ['周期结构', 'Periodic structures'],
    ['天线与电路设计', 'Antenna and circuit design'],
    ['像素化天线', 'Pixelated antennas'],
    ['人工智能与射频设计', 'AI for RF design']
  ],
  education: [
    {
      title: ['香港城市大学 · 博士研究生', 'City University of Hong Kong · PhD student'],
      date: ['2024 – 至今', '2024 – Present'],
      detail: ['太赫兹与毫米波国家重点实验室，预计 2028 年毕业', 'State Key Laboratory of Terahertz and Millimeter Waves. Expected graduation in 2028.']
    },
    {
      title: ['电子科技大学', 'University of Electronic Science and Technology of China'],
      date: '2020 – 2024',
      detail: ['学士学位', 'Bachelor’s degree']
    }
  ],
  projects: [
    {
      title: ['圆极化漏波天线的直接相位补偿', 'Direct phase compensation for circularly polarized leaky-wave antennas'],
      detail: ['通过直接补偿辐射单元的相位来控制波束形状和副瓣。研究设计了三款 K 波段右旋圆极化漏波天线样机，并通过实验验证了这一方法。', 'Direct phase compensation controls beam shape and sidelobes. Three K-band prototypes with right-hand circular polarization were built and tested to evaluate the method.'],
      url: 'https://ieeexplore.ieee.org/document/11733535',
      date: '2026'
    },
    {
      title: ['基于相位调制的 K 波段圆极化漏波天线', 'Phase modulation for a K-band circularly polarized leaky-wave antenna'],
      detail: ['通过旋转圆极化辐射单元，分别控制各单元的辐射相位。在基片集成波导上布置 17 个辐射单元，实现了天线的法向辐射。', 'Rotating each of the 17 circularly polarized elements on a substrate-integrated waveguide sets its radiation phase independently, enabling broadside radiation.'],
      url: 'https://ieeexplore.ieee.org/document/11286789',
      date: '2025'
    }
  ],
  repositories: [{
    title: 'Antenna-design',
    detail: ['天线设计项目', 'Antenna design project'],
    url: 'https://github.com/Mineral1234567/Antenna-design'
  }],
  // 添加论文后自动显示论文导航。填写示例见 README.md。
  papers: [
    {
      title: 'Direct Phase Compensation for Flexible Circularly Polarized Leaky-Wave Antenna Design',
      authors: 'Luxiao Xu, Yiqing Sun, Geng-Bo Wu',
      detail: 'IEEE Transactions on Antennas and Propagation',
      date: '2026',
      doi: '10.1109/TAP.2026.3740967',
      url: 'https://ieeexplore.ieee.org/document/11733535'
    },
    {
      title: 'A K-Band Circularly Polarized Leaky-Wave Antenna with Phase Modulation',
      authors: 'Lu-Xiao Xu, Geng-Bo Wu',
      detail: '18th IEEE United Conference on Millimeter Waves and Terahertz Technologies (UCMMT)',
      date: '2025',
      doi: '10.1109/UCMMT67044.2025.11286789',
      url: 'https://ieeexplore.ieee.org/document/11286789'
    }
  ],
  awards: [
    '2026 ICEICT Best Paper Award',
    ['2026 年中国研究生电子设计竞赛全国三等奖', 'National Third Prize, 2026 China Graduate Electronics Design Contest'],
    ['国家奖学金', 'National Scholarship'],
    ['电子科技大学优秀学生一等奖学金', 'First-Class Scholarship for Outstanding Students, UESTC']
  ],
  skills: [
    ['机器学习', 'Machine learning'],
    ['电磁仿真', 'Electromagnetic simulation'],
    ['电路设计', 'Circuit design'],
    ['通信仿真', 'Communication systems simulation']
  ],
  languages: ['英语流利', 'Fluent in English']
};
