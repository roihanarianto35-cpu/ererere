/**
 * Modul ikon SVG murni dan ilustrasi arsitektur proyek (tanpa dependensi library ikon).
 */

import { escapeHtml, isSafeUrl } from './logic.js';

export function renderIcon(name, className = 'icon') {
  const attrs = `class="${escapeHtml(className)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;

  switch (name) {
    case 'download':
      return `<svg ${attrs}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;
    case 'menu':
      return `<svg ${attrs}><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="18" x2="20" y2="18"/></svg>`;
    case 'x':
      return `<svg ${attrs}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
    case 'arrow-down-right':
      return `<svg ${attrs}><line x1="7" y1="7" x2="17" y2="17"/><polyline points="17 7 17 17 7 17"/></svg>`;
    case 'arrow-up-right':
      return `<svg ${attrs}><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>`;
    case 'external-link':
      return `<svg ${attrs}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`;
    case 'file-text':
      return `<svg ${attrs}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>`;
    case 'graduation-cap':
      return `<svg ${attrs}><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`;
    case 'briefcase':
      return `<svg ${attrs}><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`;
    case 'award':
      return `<svg ${attrs}><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`;
    case 'map-pin':
      return `<svg ${attrs}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`;
    case 'plus':
      return `<svg ${attrs}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`;
    case 'search':
      return `<svg ${attrs}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`;
    case 'layers':
      return `<svg ${attrs}><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`;
    case 'edit':
      return `<svg ${attrs}><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`;
    case 'check':
      return `<svg ${attrs}><polyline points="20 6 9 17 4 12"/></svg>`;
    case 'check-circle':
      return `<svg ${attrs}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
    case 'image':
      return `<svg ${attrs}><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`;
    case 'upload':
      return `<svg ${attrs}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`;
    case 'eye':
      return `<svg ${attrs}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
    case 'shield-check':
      return `<svg ${attrs}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`;
    case 'book-open':
      return `<svg ${attrs}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`;
    case 'pen-tool':
      return `<svg ${attrs}><path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="m2 2 7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>`;
    case 'copy':
      return `<svg ${attrs}><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
    case 'send':
      return `<svg ${attrs}><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`;
    case 'mail':
      return `<svg ${attrs}><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`;
    case 'phone':
      return `<svg ${attrs}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`;
    default:
      return '';
  }
}

export function renderProjectArtwork(project) {
  const { visualTheme: theme, indexNumber, title, images } = project;
  const safeTitle = escapeHtml(title);
  const safeIndex = escapeHtml(indexNumber);

  if (Array.isArray(images) && images.length > 0) {
    const gridClass = images.length >= 2 ? 'artwork-photo-grid--two' : 'artwork-photo-grid--one';
    const itemsHtml = images
      .slice(0, 2)
      .map((img) => {
        const safeUrl = isSafeUrl(img.url) ? escapeHtml(img.url) : '';
        const safeCaption = escapeHtml(img.caption);
        const safeDate = img.date ? `<span class="artwork-photo-date">${escapeHtml(img.date)}</span>` : '';
        return `
          <div class="artwork-photo-cell">
            <img src="${safeUrl}" alt="${safeCaption}" class="artwork-photo-img" loading="lazy" />
            <div class="artwork-photo-gradient"></div>
            ${safeDate}
            <p class="artwork-photo-caption">${safeCaption}</p>
          </div>
        `;
      })
      .join('');

    return `
      <div class="project-artwork" aria-label="Dokumentasi kegiatan proyek ${safeTitle}">
        <div class="artwork-photo-grid ${gridClass}">${itemsHtml}</div>
        <div class="artwork-badge-top">No. ${safeIndex}</div>
      </div>
    `;
  }

  let themeSvg = '';

  if (theme === 'forecasting') {
    themeSvg = `
      <g>
        <rect x="44" y="34" width="176" height="292" rx="18" fill="#1C1B1A" stroke="#3A3935" stroke-width="1.5" />
        <rect x="98" y="46" width="68" height="6" rx="3" fill="#2E2D2A" />
        <text x="64" y="78" fill="#A6A49E" font-size="9.5" font-family="monospace">FLUTTER INVENTORY</text>
        <rect x="64" y="92" width="136" height="54" rx="6" fill="#242321" stroke="#C83E2B" stroke-opacity="0.7" />
        <text x="76" y="112" fill="#E08B7E" font-size="9" font-family="monospace">STOK TEPUNG TERIGU</text>
        <text x="76" y="133" fill="#FAF9F6" font-size="16" font-weight="bold" font-family="monospace">Auto-Deduct</text>
        <rect x="64" y="158" width="136" height="68" rx="6" fill="#201F1D" stroke="#33322F" />
        <text x="76" y="178" fill="#8E8D87" font-size="9" font-family="monospace">PREDIKSI MINGGU DEPAN</text>
        <text x="76" y="204" fill="#FAF9F6" font-size="18" font-weight="bold" font-family="monospace">+145 Kg</text>
        <rect x="64" y="240" width="136" height="62" rx="6" fill="#181716" stroke="#2D2C29" />
        <text x="74" y="264" fill="#A6A49E" font-size="8.5" font-family="monospace">Nilai Thesis: 3.5 / 4.0</text>
        <text x="74" y="284" fill="#C83E2B" font-size="8.5" font-family="monospace">github.com/rhanarnt</text>

        <rect x="244" y="34" width="352" height="292" rx="12" fill="#1C1B1A" stroke="#363532" />
        <text x="268" y="68" fill="#8E8D87" font-size="9.5" font-family="monospace">FLASK ML ENGINE · RANDOM FOREST VS LINEAR REGRESSION</text>
        <line x1="244" y1="84" x2="596" y2="84" stroke="#2D2C29" />

        <rect x="268" y="102" width="146" height="64" rx="6" fill="#232220" stroke="#33322F" />
        <text x="280" y="124" fill="#8E8D87" font-size="9" font-family="monospace">EVALUASI METRIK</text>
        <text x="280" y="148" fill="#FAF9F6" font-size="12.5" font-weight="bold" font-family="monospace">R² · MAE · RMSE</text>

        <rect x="428" y="102" width="144" height="64" rx="6" fill="#232220" stroke="#C83E2B" stroke-opacity="0.6" />
        <text x="440" y="124" fill="#E08B7E" font-size="9" font-family="monospace">BASIS DATA</text>
        <text x="440" y="148" fill="#FAF9F6" font-size="13" font-weight="bold" font-family="monospace">MySQL + Flask</text>

        <rect x="268" y="182" width="304" height="120" rx="8" fill="#161514" stroke="#2D2C29" />
        <polyline fill="none" stroke="#575653" stroke-width="1.5" stroke-dasharray="4 4" points="288,274 340,256 392,248 444,232 496,220 548,205" />
        <polyline fill="none" stroke="#C83E2B" stroke-width="2.5" points="288,278 340,252 392,260 444,224 496,230 548,198" />
        <circle cx="548" cy="198" r="4.5" fill="#C83E2B" />
        <text x="288" y="206" fill="#A6A49E" font-size="9.5" font-family="monospace">Toko Bahan Kue Sulastri — Demand Forecasting</text>
      </g>
    `;
  } else if (theme === 'gov-webapp') {
    themeSvg = `
      <g>
        <rect x="48" y="36" width="544" height="288" rx="12" fill="#1C1B1A" stroke="#363532" />
        <line x1="48" y1="76" x2="592" y2="76" stroke="#2E2D2A" />
        <circle cx="72" cy="56" r="4.5" fill="#C83E2B" />
        <circle cx="88" cy="56" r="4.5" fill="#474642" />
        <text x="112" y="60" fill="#A6A49E" font-size="10.5" font-family="monospace">NCHmerdeka — Proyek Pemkab Jember (SMP Islam)</text>

        <rect x="72" y="98" width="236" height="198" rx="8" fill="#161514" stroke="#2E2D2A" />
        <text x="92" y="126" fill="#C83E2B" font-size="10" font-family="monospace">MODUL FULL-STACK</text>
        <text x="92" y="152" fill="#FAF9F6" font-size="15" font-weight="bold" font-family="sans-serif">Front-End &amp; Back-End</text>
        <rect x="92" y="170" width="196" height="10" rx="3" fill="#2E2D2A" />
        <rect x="92" y="190" width="164" height="10" rx="3" fill="#252422" />
        <rect x="92" y="220" width="196" height="54" rx="6" fill="#22211F" stroke="#363532" />
        <text x="106" y="244" fill="#D6D5CE" font-size="10" font-family="monospace">DBMS: MySQL · PostgreSQL</text>
        <text x="106" y="262" fill="#8E8D87" font-size="9.5" font-family="monospace">Integritas Data Terjaga</text>

        <rect x="328" y="98" width="240" height="92" rx="8" fill="#232220" stroke="#C83E2B" stroke-opacity="0.6" />
        <text x="348" y="124" fill="#E08B7E" font-size="10" font-family="monospace">QA &amp; BUG RESOLUTION</text>
        <text x="348" y="152" fill="#FAF9F6" font-size="17" font-weight="bold" font-family="monospace">5–10 Bug / Siklus</text>
        <text x="348" y="174" fill="#A6A49E" font-size="9.5" font-family="monospace">Manual, Functional &amp; API Testing</text>

        <rect x="328" y="204" width="240" height="92" rx="8" fill="#232220" stroke="#33322F" />
        <text x="348" y="230" fill="#8E8D87" font-size="10" font-family="monospace">KOLABORASI TIM AGILE</text>
        <text x="348" y="256" fill="#FAF9F6" font-size="13.5" font-weight="bold" font-family="monospace">5 Anggota Tim · Mingguan</text>
        <text x="348" y="278" fill="#A6A49E" font-size="9.5" font-family="monospace">PT Pasopati Putra Nusantara</text>
      </g>
    `;
  } else if (theme === 'uiux-figma') {
    themeSvg = `
      <g>
        <rect x="48" y="42" width="348" height="236" rx="10" fill="#1C1B1A" stroke="#363532" />
        <line x1="48" y1="74" x2="396" y2="74" stroke="#2E2D2A" />
        <text x="68" y="62" fill="#8E8D87" font-size="10" font-family="monospace">DESKTOP VIEWPORT · 1440 × 900 PX</text>
        <rect x="68" y="92" width="96" height="164" rx="6" fill="#232220" stroke="#33322F" />
        <rect x="178" y="92" width="198" height="76" rx="6" fill="#232220" stroke="#C83E2B" stroke-opacity="0.6" />
        <text x="194" y="126" fill="#FAF9F6" font-size="13" font-family="serif">Figma Interactive Prototype</text>
        <text x="194" y="148" fill="#A6A49E" font-size="10" font-family="monospace">User Flows &amp; Wireframes</text>
        <rect x="178" y="180" width="94" height="76" rx="6" fill="#181716" stroke="#2D2C29" />
        <rect x="282" y="180" width="94" height="76" rx="6" fill="#181716" stroke="#2D2C29" />

        <rect x="424" y="42" width="164" height="276" rx="16" fill="#1C1B1A" stroke="#C83E2B" stroke-width="1.5" />
        <text x="444" y="72" fill="#E08B7E" font-size="9.5" font-family="monospace">MOBILE · 360 × 800 PX</text>
        <rect x="444" y="88" width="124" height="48" rx="6" fill="#252422" />
        <rect x="444" y="148" width="124" height="84" rx="6" fill="#232220" stroke="#363532" />
        <rect x="444" y="244" width="124" height="28" rx="6" fill="#C83E2B" />
        <text x="468" y="262" fill="#FFFFFF" font-size="10" font-weight="bold" font-family="sans-serif">LPK GeTI UI/UX</text>
      </g>
    `;
  } else if (theme === 'security-api') {
    themeSvg = `
      <g>
        <rect x="52" y="42" width="536" height="276" rx="10" fill="#161514" stroke="#363532" />
        <line x1="52" y1="80" x2="588" y2="80" stroke="#2D2C29" />
        <text x="76" y="65" fill="#A6A49E" font-size="10.5" font-family="monospace">SECURE PROGRAMMING FOR FULL-STACK ENGINEERS (LUARSEKOLAH)</text>
        <text x="76" y="116" fill="#C83E2B" font-size="12.5" font-family="monospace">[PASS] Validasi Input &amp; Parameterized SQL Queries</text>
        <text x="76" y="146" fill="#D6D5CE" font-size="12" font-family="monospace">[PASS] Fungsional &amp; Endpoint REST API Verification</text>
        <text x="76" y="176" fill="#D6D5CE" font-size="12" font-family="monospace">[PASS] Root Cause Analysis &amp; Regression Guard</text>
        <rect x="76" y="206" width="488" height="82" rx="8" fill="#1F1E1C" stroke="#33322F" />
        <text x="96" y="236" fill="#FAF9F6" font-size="11.5" font-weight="bold" font-family="monospace">Stack: TypeScript · Laravel · Node.js · PostgreSQL · MySQL</text>
        <text x="96" y="262" fill="#8E8D87" font-size="11" font-family="monospace">Zero Unhandled Defect Before Production Handoff</text>
      </g>
    `;
  } else {
    themeSvg = `
      <g>
        <rect x="52" y="42" width="536" height="276" rx="10" fill="#1C1B1A" stroke="#363532" />
        <text x="78" y="78" fill="#8E8D87" font-size="10" font-family="monospace">DIVISI VIDEOGRAFI &amp; FOTOGRAFI · HUT BABINKUM TNI</text>
        <rect x="78" y="96" width="232" height="142" rx="8" fill="#141413" stroke="#363532" />
        <circle cx="194" cy="167" r="28" fill="#C83E2B" fill-opacity="0.2" stroke="#C83E2B" stroke-width="1.5" />
        <polygon points="188,155 188,179 208,167" fill="#FAF9F6" />
        <text x="94" y="224" fill="#A6A49E" font-size="10" font-family="monospace">15:00 Recap Documentary</text>

        <rect x="330" y="96" width="232" height="64" rx="8" fill="#232220" stroke="#33322F" />
        <text x="350" y="120" fill="#8E8D87" font-size="9.5" font-family="monospace">ASET FOTOGRAFI</text>
        <text x="350" y="144" fill="#FAF9F6" font-size="20" font-weight="bold" font-family="monospace">250 Foto</text>

        <rect x="330" y="174" width="232" height="64" rx="8" fill="#232220" stroke="#33322F" />
        <text x="350" y="198" fill="#8E8D87" font-size="9.5" font-family="monospace">ASET VIDEOGRAFI &amp; AUDIENS</text>
        <text x="350" y="220" fill="#FAF9F6" font-size="14" font-weight="bold" font-family="monospace">30 Klip · 100+ Penonton</text>

        <text x="78" y="278" fill="#D6D5CE" font-size="12" font-family="serif">Surabaya – Sidoarjo, Jawa Timur · Oktober – November 2024</text>
      </g>
    `;
  }

  return `
    <div class="project-artwork" aria-label="Ilustrasi arsitektur proyek ${safeTitle}">
      <svg class="artwork-svg" viewBox="0 0 640 360" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="640" height="360" fill="#141413" />
        <g stroke="#242321" stroke-width="1">
          <line x1="0" y1="60" x2="640" y2="60" />
          <line x1="0" y1="180" x2="640" y2="180" />
          <line x1="0" y1="300" x2="640" y2="300" />
          <line x1="128" y1="0" x2="128" y2="360" />
          <line x1="320" y1="0" x2="320" y2="360" />
          <line x1="512" y1="0" x2="512" y2="360" />
        </g>
        ${themeSvg}
      </svg>
      <div class="artwork-badge-bottom">No. ${safeIndex}</div>
    </div>
  `;
}
