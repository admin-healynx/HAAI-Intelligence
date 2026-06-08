// Generate SVG favicon matching the HAAI logo
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#7B5EA7"/>
      <stop offset="50%" stop-color="#6C63FF"/>
      <stop offset="100%" stop-color="#EC4899"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="115" fill="url(#g)"/>
  <rect x="130" y="140" width="80" height="232" rx="16" fill="white"/>
  <rect x="302" y="140" width="80" height="232" rx="16" fill="white"/>
  <rect x="130" y="226" width="252" height="60" rx="14" fill="white"/>
</svg>`;
require('fs').writeFileSync('/home/claude/haai/public/favicon.svg', svg);
console.log('favicon.svg created');
