const LIGHT = 'rgba(255, 255, 255, 0.5)'
const DARK = 'rgba(255, 255, 255, 0.05)'

export const THEMES = {
  honey: {
    name: 'Honey & Dusk',
    petalTip: '#F4B7A0',
    petalInner: '#F9D6C8',
    green: { bg1: '#eef4f0', bg2: '#d3e5dd', accent: '#3a8574', onAccent: '#ffffff', ink: '#1b2825', line: 'rgba(27, 40, 37, 0.14)', disc: LIGHT },
    yellow: { bg1: '#fbf1d8', bg2: '#f2d895', accent: '#c98508', onAccent: '#2a200c', ink: '#2a200c', line: 'rgba(42, 32, 12, 0.16)', disc: LIGHT },
    red: { bg1: '#f6ddc4', bg2: '#e2a877', accent: '#a8461a', onAccent: '#ffffff', ink: '#33170a', line: 'rgba(51, 23, 10, 0.18)', disc: LIGHT },
    calm: { bg1: '#3a261b', bg2: '#17100c', accent: '#f2b544', onAccent: '#25160c', ink: '#f7e9d4', line: 'rgba(247, 233, 212, 0.16)', disc: DARK },
  },
  lavender: {
    name: 'Lavender Twilight',
    petalTip: '#D9B3E6',
    petalInner: '#EBD3F2',
    green: { bg1: '#eeeaf8', bg2: '#ddd6f0', accent: '#6b55a8', onAccent: '#ffffff', ink: '#231b3a', line: 'rgba(35, 27, 58, 0.14)', disc: LIGHT },
    yellow: { bg1: '#f8ebdd', bg2: '#f0d0b0', accent: '#b8642f', onAccent: '#ffffff', ink: '#3a2113', line: 'rgba(58, 33, 19, 0.16)', disc: LIGHT },
    red: { bg1: '#f1dad0', bg2: '#dda58e', accent: '#9c3f2b', onAccent: '#ffffff', ink: '#3a1710', line: 'rgba(58, 23, 16, 0.18)', disc: LIGHT },
    calm: { bg1: '#2a2036', bg2: '#14101c', accent: '#f2b544', onAccent: '#25160c', ink: '#f3eaf7', line: 'rgba(243, 234, 247, 0.16)', disc: DARK },
  },
  blush: {
    name: 'Blush Garden',
    petalTip: '#F2A0AE',
    petalInner: '#F8C9D1',
    green: { bg1: '#faeeee', bg2: '#f2dcdc', accent: '#b24f63', onAccent: '#ffffff', ink: '#3a1f25', line: 'rgba(58, 31, 37, 0.14)', disc: LIGHT },
    yellow: { bg1: '#fbebd3', bg2: '#f3cf9a', accent: '#a85f17', onAccent: '#ffffff', ink: '#3a2410', line: 'rgba(58, 36, 16, 0.16)', disc: LIGHT },
    red: { bg1: '#f3d8d0', bg2: '#d99a86', accent: '#98402f', onAccent: '#ffffff', ink: '#3a1812', line: 'rgba(58, 24, 18, 0.18)', disc: LIGHT },
    calm: { bg1: '#2b1a1f', bg2: '#150c0f', accent: '#e9a98f', onAccent: '#2a150f', ink: '#f8e6e0', line: 'rgba(248, 230, 224, 0.16)', disc: DARK },
  },
  ocean: {
    name: 'Ocean Sunrise',
    petalTip: '#F5B49A',
    petalInner: '#FAD3C2',
    green: { bg1: '#e3f2f4', bg2: '#cbe5ea', accent: '#2b7a8c', onAccent: '#ffffff', ink: '#14323a', line: 'rgba(20, 50, 58, 0.14)', disc: LIGHT },
    yellow: { bg1: '#f8ebc8', bg2: '#f0d48f', accent: '#d79a1e', onAccent: '#2a200c', ink: '#2f2410', line: 'rgba(47, 36, 16, 0.16)', disc: LIGHT },
    red: { bg1: '#f5d8c3', bg2: '#e6a57a', accent: '#b0502a', onAccent: '#ffffff', ink: '#3a1a0d', line: 'rgba(58, 26, 13, 0.18)', disc: LIGHT },
    calm: { bg1: '#1d2528', bg2: '#0f1315', accent: '#f0b54a', onAccent: '#231809', ink: '#eaf1f2', line: 'rgba(234, 241, 242, 0.16)', disc: DARK },
  },
}

// Turns a theme + strain level + calm state into CSS variables
export function themeVars(themeKey, level, calm) {
  const t = THEMES[themeKey]
  const s = calm ? t.calm : t[level]
  return {
    '--bg1': s.bg1,
    '--bg2': s.bg2,
    '--accent': s.accent,
    '--on-accent': s.onAccent,
    '--ink': s.ink,
    '--line': s.line,
    '--disc': s.disc,
    '--petal-base': '#FFF6E6',
    '--petal-tip': t.petalTip,
    '--petal-inner': t.petalInner,
    '--stamen': '#E8A317',
  }
}