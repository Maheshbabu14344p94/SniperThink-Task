/**
 * Strategy steps data source.
 * All content is defined here — no hardcoding in JSX.
 * Scalable: add/remove/reorder steps without touching component logic.
 */

export const strategySteps = [
  {
    id: 'step-01',
    number: '01',
    title: 'Precision Discovery',
    subtitle: 'Understand Before You Act',
    description:
      'We begin with deep-dive research into your market landscape. Through data mining, competitor analysis, and audience mapping, we identify the exact pressure points where your strategy will have maximum impact.',
    icon: '🎯',
    color: '#00d4ff',
    gradient: 'linear-gradient(135deg, #00d4ff22, #00d4ff05)',
    highlights: ['Market Analysis', 'Audience Mapping', 'Competitor Intelligence'],
    animationType: 'slideLeft',
  },
  {
    id: 'step-02',
    number: '02',
    title: 'Strategic Blueprint',
    subtitle: 'Design With Intent',
    description:
      'Our strategists architect a custom roadmap tailored to your unique business goals. Every element is deliberately chosen — no templates, no guesswork — just laser-focused strategy built on real data and proven frameworks.',
    icon: '🗺️',
    color: '#7c3aed',
    gradient: 'linear-gradient(135deg, #7c3aed22, #7c3aed05)',
    highlights: ['Custom Roadmaps', 'Goal Alignment', 'Framework Design'],
    animationType: 'slideRight',
  },
  {
    id: 'step-03',
    number: '03',
    title: 'Precision Execution',
    subtitle: 'Move Fast. Hit Hard.',
    description:
      'With the blueprint locked in, our execution teams deploy with military precision. Cross-functional pods work in synchronized sprints — marketing, product, and tech teams operating as one unified force.',
    icon: '⚡',
    color: '#f59e0b',
    gradient: 'linear-gradient(135deg, #f59e0b22, #f59e0b05)',
    highlights: ['Sprint Execution', 'Cross-functional Teams', 'Real-time Deployment'],
    animationType: 'scaleUp',
  },
  {
    id: 'step-04',
    number: '04',
    title: 'Adaptive Intelligence',
    subtitle: 'Learn. Iterate. Dominate.',
    description:
      'Real-time performance data feeds our adaptive loop. We continuously monitor KPIs, run A/B experiments, and recalibrate tactics to compound growth — ensuring your strategy stays ahead of every market shift.',
    icon: '🧠',
    color: '#10b981',
    gradient: 'linear-gradient(135deg, #10b98122, #10b98105)',
    highlights: ['Live KPI Tracking', 'A/B Testing', 'Continuous Optimization'],
    animationType: 'rotateIn',
  },
  {
    id: 'step-05',
    number: '05',
    title: 'Scale & Amplify',
    subtitle: 'Turn Traction Into Dominance',
    description:
      'Once the formula is proven, we scale aggressively. Leveraging automation, partnerships, and compounding growth loops to transform initial wins into sustainable market leadership.',
    icon: '🚀',
    color: '#ec4899',
    gradient: 'linear-gradient(135deg, #ec489922, #ec489905)',
    highlights: ['Growth Automation', 'Strategic Partnerships', 'Market Expansion'],
    animationType: 'slideUp',
  },
];
