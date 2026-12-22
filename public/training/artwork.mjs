// Original dial illustrations share the 400 × 400 instrument grid.
function chip() {
  let pins = "";
  for (let k = 0; k < 4; k++)
    for (let i = -4; i <= 4; i++) {
      const x = 200 + 13 * i;
      pins +=
        '<path transform="rotate(' +
        90 * k +
        ' 200 200)" d="M' +
        x +
        " 125v-13l" +
        i * 1.35 +
        ' -12v-16" stroke="#baf77d" stroke-opacity=".58" stroke-width="2"/>';
    }
  return (
    '<g fill="none">' +
    pins +
    '</g><rect x="125" y="125" width="150" height="150" rx="14" fill="#162d23" stroke="#b5f478" stroke-width="2"/><rect x="134" y="134" width="132" height="132" rx="9" stroke="#a1ee6880" fill="#142620"/><text x="200" y="212" fill="#c5fb8e" font-weight="bold" letter-spacing="-2" font-size="39">NVDA</text><circle cx="144" cy="144" r="3" fill="#c4ff80"/>'
  );
}

const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join("");

function fed() {
  const columns = repeat(6, (i) => `
    <g transform="translate(${112 + 32 * i} 0)">
      <path fill="url(#marble)" d="M0 176h16l1 78H-1z"/>
      <path d="M4 181v68m4-68v68m4-68v68" stroke="#10364e" opacity=".55"/>
      <path fill="#95d5f3" d="M-4 169h24v5H-4zm3 6h18v3H-1zm0 77h18v4H-1zm-3 5h24v4H-4z"/>
    </g>`);
  return `
    <defs>
      <linearGradient id="marble">
        <stop stop-color="#5894b3"/><stop offset=".22" stop-color="#d2f3ff"/>
        <stop offset=".6" stop-color="#91cde7"/><stop offset="1" stop-color="#346886"/>
      </linearGradient>
    </defs>
    <g fill="#102838" stroke="#9cddff" stroke-linejoin="round" stroke-width="2">
      <path d="M94 151l106-49 106 49v6H94z"/>
      <path d="M114 149l86-40 86 40z" stroke-width="1"/>
      <path d="M100 157h200v11H100zM108 168h184v94H108z"/>
      <path d="M100 263h200v6H100zm-5 6h210v6H95zm-5 6h220v6H90z"/>
    </g>
    <g fill="#b0e5ff">
      ${repeat(24, i => `<path d="M${105+i*8} 159h5v5h-5z"/>`)}
      <circle cx="200" cy="133" r="11"/>
      <path fill="#194263" d="m200 124 2.2 6 6.5.3-5 4 1.6 6.3-5.3-3.6-5.3 3.6 1.6-6.3-5-4 6.5-.3z"/>
      <path d="M149 139h29v2h-29zm73 0h29v2h-29z"/>
    </g>
    ${columns}
    <path fill="#669bb5" d="M193 209q7-9 14 0v52h-14z"/>
    <path stroke="#143648" d="M200 207v54M193 218h14"/> `;
}

function oil() {
  return `
    <defs>
      <linearGradient id="steel">
        <stop stop-color="#3e305f"/><stop offset=".17" stop-color="#9781cd"/>
        <stop offset=".25" stop-color="#63518d"/><stop offset=".5" stop-color="#372d5c"/>
        <stop offset=".9" stop-color="#1a1931"/><stop offset="1" stop-color="#584577"/>
      </linearGradient>
    </defs>
    <g transform="rotate(10 200 200)" stroke="#c9baff" stroke-width="2">
      <path fill="url(#steel)" d="M130 114h140v170a70 18 0 0 1-140 0z"/>
      <ellipse fill="#75649d" cx="200" cy="114" rx="70" ry="18"/>
      <ellipse fill="#423961" cx="200" cy="114" rx="62" ry="13" stroke-width="1"/>
      <ellipse fill="#1c1931" cx="163" cy="113" rx="11" ry="4"/>
      ${[119,160,241,281].map(y => `<path fill="url(#steel)" d="M128 ${y}q72 31 144 0v7q-72 31-144 0z"/>`).join("")}
      <path d="M200 185c-5 14-21 27-21 40a21 21 0 0 0 42 0c0-13-16-26-21-40z" fill="#dcd1ff" stroke="none"/>
      <path d="M187 225q1 12 13 13" stroke="#3d305b" stroke-width="4" stroke-linecap="round" fill="none"/>
      <path d="M145 138v22m0 18v63m0 18v22M253 136v23m0 18v63m0 19v22" stroke-width="1" opacity=".55"/>
    </g>`;
}

function bitcoin() {
  return `
    <defs>
      <linearGradient id="gold" x2=".8" y2="1">
        <stop stop-color="#fff0b0"/><stop offset=".4" stop-color="#ffb84e"/>
        <stop offset=".8" stop-color="#b66110"/><stop offset="1" stop-color="#f9bd65"/>
      </linearGradient>
    </defs>
    <g transform="rotate(13 200 200)">
      <circle cx="200" cy="200" r="104" fill="#42260e" stroke="url(#gold)" stroke-width="6"/>
      <circle cx="200" cy="200" r="94" fill="none" stroke="#f9b85b" stroke-width="9" stroke-dasharray="2.15 4"/>
      <circle cx="200" cy="200" r="85" fill="#251a14" stroke="#f9b85b" stroke-width="2"/>
      <path stroke="#89541e" stroke-width="2" d="M123 190h18l9-9h9m-35 26h27l10 10h8m106-27h-20l-10-10h-8m39 28h-21l-10 10h-5" fill="none"/>
      <path fill="url(#gold)" fill-rule="evenodd" d="M154 152h26v-17h11v17h10v-17h11v18c36 3 44 30 22 44 30 11 22 51-22 51v17h-11v-17h-10v17h-11v-17h-26l3-14h13v-68h-16zm36 16v24h12c29 0 29-24 0-24zm0 38v26h15c33 0 33-26 0-26z"/>
    </g>`;
}

function mars() {
  return `
    <defs>
      <clipPath id="globe"><circle cx="200" cy="200" r="109"/></clipPath>
      <radialGradient id="rust" cx=".31" cy=".25" r=".78">
        <stop stop-color="#ffd5a1"/><stop offset=".53" stop-color="#f47f4f"/>
        <stop offset="1" stop-color="#9b3222"/>
      </radialGradient>
      <radialGradient id="dusk" cx=".22" cy=".24" r=".84">
        <stop offset=".32" stop-color="#1e0c12" stop-opacity="0"/>
        <stop offset=".65" stop-color="#390e12" stop-opacity=".35"/>
        <stop offset=".87" stop-color="#150b14" stop-opacity=".94"/>
        <stop offset="1" stop-color="#100e16"/>
      </radialGradient>
      <filter id="terrain" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency=".043 .094" numOctaves="4" seed="31" result="rock"/>
        <feDisplacementMap in="SourceGraphic" in2="rock" scale="31" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <filter id="dust" color-interpolation-filters="sRGB">
        <feTurbulence baseFrequency=".22" numOctaves="3" seed="12"/>
        <feColorMatrix values="1 0 0 0 0.08  1 0 0 0 -0.18  1 0 0 0 -0.29  0 0 0 0 1"/>
      </filter>
    </defs>
    <g clip-path="url(#globe)">
      <circle cx="200" cy="200" r="109" fill="url(#rust)"/>
      <g transform="rotate(-23 200 200)" filter="url(#terrain)">
        <path fill="#b94c30" d="M68 148q89 44 134 2t113 4l22 32-61-2-17 16-56-24-45 9-32-15-35 7zM77 240l53-29 41 20 28-13 67 7 68-39-11 91-89-17-39 26-63-35z"/>
        <path fill="#802c20" d="M95 184l40 9 50 2 36 19-37-9-18 1-7-6-43-2zM184 160l30-23 31 4-46 40zM246 219l57-21-14 56-27-4z"/>
        <path fill="#fbe7ce" d="M93 67h195v30l-53 3-32 10-22-3-17 8-34-8zM156 299l60-15 54 21-48 16z"/>
        <path d="M92 196l59 9 15 6 26-1 25 7M104 144q22-10 59 2m-27 96 41 12" fill="none" stroke="#ffc78b" stroke-width="3"/>
      </g>
      <rect x="84" y="84" width="232" height="232" filter="url(#dust)" opacity=".36" style="mix-blend-mode:overlay"/>
      <circle cx="200" cy="200" r="109" fill="url(#dusk)"/>
      <circle cx="200" cy="200" r="108" fill="none" stroke="#ffbe8c" stroke-opacity=".55" stroke-width="2"/>
    </g>
    <g fill="none" stroke="#bcefff">
      <path d="M154 155l34-31h52"/>
      <circle cx="146" cy="162" r="11"/>
      <circle cx="146" cy="162" r="17" opacity=".6" stroke-dasharray="2 3"/>
      <circle cx="146" cy="162" r="4" fill="#d5ffff"/>
    </g>
    <rect x="188" y="111" width="52" height="25" rx="3" fill="#142634"/>
    <text x="214" y="129" font-size="16" font-family="monospace" font-weight="bold" fill="#cbf7ff">H₂O</text>`;
}

export const artwork = { spx: fed(), btc: bitcoin(), nvda: chip(), wti: oil(), mars: mars() };
