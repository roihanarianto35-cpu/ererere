/**
 * Pure decoupled JavaScript logic: filtering, validation, HTML escaping,
 * certification merging, and exact AFM-justified PDF 1.4 CV generator.
 */

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isSafeUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/')
  );
}

export function mergeCertificationsList(baseCerts, sources, imageMaps) {
  const combinedImageMap = {};
  for (const map of imageMaps || []) {
    if (!map) continue;
    for (const [k, v] of Object.entries(map)) {
      if (typeof v === 'string' && v.trim()) {
        combinedImageMap[k] = v;
      }
    }
  }

  for (const src of sources || []) {
    if (!Array.isArray(src)) continue;
    for (const item of src) {
      if (item && item.id && typeof item.imageUrl === 'string' && item.imageUrl.trim()) {
        combinedImageMap[item.id] = item.imageUrl;
      }
    }
  }

  const byId = new Map();
  for (const base of baseCerts) {
    byId.set(base.id, {
      ...base,
      imageUrl: combinedImageMap[base.id] || base.imageUrl,
    });
  }

  for (const src of sources || []) {
    if (!Array.isArray(src)) continue;
    for (const item of src) {
      if (!item || !item.id) continue;
      const existing = byId.get(item.id);
      if (existing) {
        const isBaseItem = baseCerts.some((b) => b.id === item.id);
        byId.set(item.id, {
          ...item,
          ...(isBaseItem
            ? {
                title: existing.title,
                issuer: existing.issuer,
                credentialCode: existing.credentialCode,
                category: existing.category,
                year: existing.year,
              }
            : {}),
          imageUrl: combinedImageMap[item.id] || item.imageUrl || existing.imageUrl,
        });
      } else {
        byId.set(item.id, {
          ...item,
          imageUrl: combinedImageMap[item.id] || item.imageUrl,
        });
      }
    }
  }

  return Array.from(byId.values());
}

export function filterProjects(projects, category, searchQuery) {
  const q = String(searchQuery || '').trim().toLowerCase();
  return projects.filter((project) => {
    const matchesCategory = category === 'Semua' || project.category === category;
    if (!matchesCategory) return false;
    if (!q) return true;
    const haystack = [
      project.title,
      project.subtitle,
      project.summary,
      project.role,
      project.clientOrContext,
      ...(project.techStack || []),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function filterBlogPosts(posts, category, searchQuery) {
  const q = String(searchQuery || '').trim().toLowerCase();
  return posts.filter((post) => {
    const matchesCategory = category === 'Semua' || post.category === category;
    if (!matchesCategory) return false;
    if (!q) return true;
    const haystack = [
      post.title,
      post.excerpt,
      post.category,
      ...(post.content || []),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function estimateReadTimeMinutes(text) {
  const words = String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}

export function validateContactForm(input) {
  const errors = {};
  const name = String(input.name || '').trim();
  const email = String(input.email || '').trim();
  const subject = String(input.subject || '').trim();
  const message = String(input.message || '').trim();

  if (!name) {
    errors.name = 'Nama lengkap wajib diisi.';
  } else if (name.length < 2) {
    errors.name = 'Nama minimal terdiri dari 2 karakter.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) {
    errors.email = 'Alamat email wajib diisi.';
  } else if (!emailRegex.test(email)) {
    errors.email = 'Masukkan format alamat email yang valid.';
  }

  if (!subject) {
    errors.subject = 'Subjek pesan wajib diisi.';
  }

  if (!message) {
    errors.message = 'Isi pesan tidak boleh kosong.';
  } else if (message.length < 10) {
    errors.message = 'Pesan minimal terdiri dari 10 karakter agar jelas.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateNewBlogPost(input) {
  const errors = {};
  const title = String(input.title || '').trim();
  const excerpt = String(input.excerpt || '').trim();
  const bodyText = String(input.bodyText || '').trim();

  if (!title) {
    errors.title = 'Judul tulisan wajib diisi.';
  } else if (title.length < 5) {
    errors.title = 'Judul tulisan minimal 5 karakter.';
  }

  if (!excerpt) {
    errors.excerpt = 'Ringkasan singkat wajib diisi.';
  }

  if (!bodyText) {
    errors.bodyText = 'Isi pemikiran / artikel tidak boleh kosong.';
  } else if (bodyText.length < 25) {
    errors.bodyText = 'Isi artikel minimal 25 karakter.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateNewProject(input) {
  const errors = {};
  if (!String(input.title || '').trim()) {
    errors.title = 'Nama proyek wajib diisi.';
  }
  if (!String(input.subtitle || '').trim()) {
    errors.subtitle = 'Subjudul proyek wajib diisi.';
  }
  if (!String(input.summary || '').trim()) {
    errors.summary = 'Deskripsi proyek wajib diisi.';
  }
  if (!String(input.techStackText || '').trim()) {
    errors.techStackText = 'Minimal satu teknologi wajib dicantumkan.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

function normalizeAsciiText(str) {
  return String(str || '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00B2/g, '2')
    .replace(/\u00D7/g, 'x')
    .replace(/\u2022/g, '-')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function escapePdfText(str) {
  return normalizeAsciiText(str)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

const HELVETICA_WIDTHS = {
  ' ': 278, '!': 278, '"': 355, '#': 556, '$': 556, '%': 889, '&': 667, "'": 191,
  '(': 333, ')': 333, '*': 389, '+': 584, ',': 278, '-': 333, '.': 278, '/': 278,
  '0': 556, '1': 556, '2': 556, '3': 556, '4': 556, '5': 556, '6': 556, '7': 556,
  '8': 556, '9': 556, ':': 278, ';': 278, '<': 584, '=': 584, '>': 584, '?': 556,
  '@': 1015, A: 667, B: 667, C: 722, D: 722, E: 667, F: 611, G: 778,
  H: 722, I: 278, J: 500, K: 667, L: 556, M: 833, N: 722, O: 778,
  P: 667, Q: 778, R: 722, S: 667, T: 611, U: 722, V: 667, W: 944,
  X: 667, Y: 667, Z: 611, '[': 278, '\\': 278, ']': 278, '^': 469, _: 556,
  '`': 333, a: 556, b: 556, c: 500, d: 556, e: 556, f: 278, g: 556,
  h: 556, i: 222, j: 222, k: 500, l: 222, m: 833, n: 556, o: 556,
  p: 556, q: 556, r: 333, s: 500, t: 278, u: 556, v: 500, w: 722,
  x: 500, y: 500, z: 500, '{': 334, '|': 260, '}': 334, '~': 584,
};

const HELVETICA_BOLD_WIDTHS = {
  ' ': 278, '!': 333, '"': 474, '#': 556, '$': 556, '%': 889, '&': 722, "'": 238,
  '(': 333, ')': 333, '*': 389, '+': 584, ',': 278, '-': 333, '.': 278, '/': 278,
  '0': 556, '1': 556, '2': 556, '3': 556, '4': 556, '5': 556, '6': 556, '7': 556,
  '8': 556, '9': 556, ':': 333, ';': 333, '<': 584, '=': 584, '>': 584, '?': 611,
  '@': 975, A: 722, B: 722, C: 722, D: 722, E: 667, F: 611, G: 778,
  H: 722, I: 278, J: 556, K: 722, L: 611, M: 833, N: 722, O: 778,
  P: 667, Q: 778, R: 722, S: 667, T: 611, U: 722, V: 667, W: 944,
  X: 667, Y: 667, Z: 611, '[': 333, '\\': 278, ']': 333, '^': 584, _: 556,
  '`': 333, a: 556, b: 611, c: 556, d: 611, e: 556, f: 333, g: 611,
  h: 611, i: 278, j: 278, k: 556, l: 278, m: 889, n: 611, o: 611,
  p: 611, q: 611, r: 389, s: 556, t: 333, u: 611, v: 556, w: 778,
  x: 556, y: 556, z: 500, '{': 389, '|': 280, '}': 389, '~': 584,
};

function charWidthUnits(ch, isBold = false) {
  const table = isBold ? HELVETICA_BOLD_WIDTHS : HELVETICA_WIDTHS;
  return table[ch] ?? 556;
}

export function measureTextPoints(text, fontSize, isBold = false) {
  const clean = normalizeAsciiText(text);
  let totalUnits = 0;
  for (let i = 0; i < clean.length; i++) {
    totalUnits += charWidthUnits(clean[i], isBold);
  }
  return (totalUnits / 1000) * fontSize;
}

export function wrapJustifiedParagraph(text, fontSize, maxWidthPts, isBold = false) {
  const words = normalizeAsciiText(text).trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const rawLines = [];
  let currentWords = [];

  for (const word of words) {
    const candidate = currentWords.length === 0 ? word : `${currentWords.join(' ')} ${word}`;
    const width = measureTextPoints(candidate, fontSize, isBold);
    if (currentWords.length > 0 && width > maxWidthPts) {
      rawLines.push(currentWords);
      currentWords = [word];
    } else {
      currentWords.push(word);
    }
  }
  if (currentWords.length > 0) {
    rawLines.push(currentWords);
  }

  return rawLines.map((lineWords, index) => {
    const lineText = lineWords.join(' ');
    const isLastLine = index === rawLines.length - 1;
    const numSpaces = lineWords.length - 1;
    if (isLastLine || numSpaces <= 0) {
      return { text: lineText, isLastLine: true, wordGapTw: 0 };
    }
    const naturalWidth = measureTextPoints(lineText, fontSize, isBold);
    const extraSpace = Math.max(0, maxWidthPts - naturalWidth);
    const tw = Number((extraSpace / numSpaces).toFixed(4));
    return { text: lineText, isLastLine: false, wordGapTw: tw };
  });
}

/**
 * Menghasilkan dokumen PDF 1.4 standar yang valid berisi CV Roihan Jaya Arianto
 * lengkap dengan rata kanan-kiri presisi (AFM Helvetica Tw).
 */
export function buildResumePdfContent(cv, projects) {
  const pages = [[]];
  let commands = pages[0];
  const LEFT_MARGIN = 48;
  const RIGHT_MARGIN = 547;
  const TOP_Y = 796;
  const BOTTOM_MARGIN = 46;
  const LINE_SPACING = 1.5;
  let y = 800;

  const startNewPage = () => {
    commands = [];
    pages.push(commands);
    y = TOP_Y;
  };

  const ensureSpace = (neededHeight) => {
    if (y - neededHeight < BOTTOM_MARGIN) {
      startNewPage();
    }
  };

  const addText = (text, font, size, x, yPos, tw = 0) => {
    const twOperator = tw > 0 ? `${tw.toFixed(4)} Tw ` : '0 Tw ';
    commands.push(
      `BT /${font} ${size} Tf ${twOperator}1 0 0 1 ${x.toFixed(2)} ${yPos.toFixed(2)} Tm (${escapePdfText(text)}) Tj 0 Tw ET`
    );
  };

  const addCenteredText = (text, font, size, yPos) => {
    const isBold = font === 'F2';
    const textWidth = measureTextPoints(text, size, isBold);
    const x = Math.max(LEFT_MARGIN, (595 - textWidth) / 2);
    addText(text, font, size, x, yPos, 0);
  };

  const addLeftRightRow = (
    leftText,
    leftFont,
    leftSize,
    rightText,
    rightFont,
    rightSize,
    yPos,
    leftX = LEFT_MARGIN
  ) => {
    addText(leftText, leftFont, leftSize, leftX, yPos, 0);
    if (rightText) {
      const rightWidth = measureTextPoints(rightText, rightSize, rightFont === 'F2');
      const rightX = Math.max(leftX + 120, RIGHT_MARGIN - rightWidth);
      addText(rightText, rightFont, rightSize, rightX, yPos, 0);
    }
  };

  const addJustifiedBlock = (text, font, size, x, lineHeight, justifyLines = true) => {
    const availWidth = RIGHT_MARGIN - x;
    const isBold = font === 'F2';
    const lines = wrapJustifiedParagraph(text, size, availWidth, isBold);
    for (const ln of lines) {
      if (y < BOTTOM_MARGIN) {
        startNewPage();
      }
      addText(ln.text, font, size, x, y, justifyLines ? ln.wordGapTw : 0);
      y -= lineHeight;
    }
  };

  const drawBulletDot = (x, yPos) => {
    const dotY = yPos + 2.3;
    commands.push(`q 0.15 g ${x.toFixed(2)} ${dotY.toFixed(2)} 2.1 2.1 re f Q`);
  };

  const addBulletJustified = (text, size, bulletX, textX, lineHeight) => {
    ensureSpace(lineHeight);
    drawBulletDot(bulletX, y);
    addJustifiedBlock(text, 'F1', size, textX, lineHeight, true);
    y -= 2.2;
  };

  const addSectionHeader = (title) => {
    ensureSpace(44);
    y -= 8;
    addText(title.toUpperCase(), 'F2', 9.4, LEFT_MARGIN, y, 0);
    y -= 4.5;
    commands.push(
      `0.15 G 0.75 w ${LEFT_MARGIN} ${y.toFixed(2)} m ${RIGHT_MARGIN} ${y.toFixed(2)} l S 0 G`
    );
    y -= 14;
  };

  // 0. Header
  addCenteredText(cv.fullName, 'F2', 16.5, y);
  y -= 18;
  addCenteredText(`${cv.location}  |  ${cv.phone}  |  ${cv.email}`, 'F1', 8.6, y);
  y -= 8.6 * LINE_SPACING;
  addCenteredText(
    `linkedin.com/in/roihan-jaya-arianto-2453b0357  |  GitHub: ${cv.website}`,
    'F1',
    8.6,
    y
  );
  y -= 8;

  // 1. Professional Summary
  addSectionHeader('PROFESSIONAL SUMMARY');
  addJustifiedBlock(cv.aboutBio, 'F1', 8.6, LEFT_MARGIN, 8.6 * LINE_SPACING, true);

  // 2. Work Experience
  addSectionHeader('WORK EXPERIENCE');
  for (let i = 0; i < cv.experiences.length; i++) {
    const exp = cv.experiences[i];
    ensureSpace(36);
    addLeftRightRow(exp.organization, 'F2', 9.0, exp.location, 'F1', 8.4, y);
    y -= 9.0 * LINE_SPACING;
    addLeftRightRow(`${exp.role}  —  ${exp.type}`, 'F2', 8.6, exp.period, 'F2', 8.4, y);
    y -= 8.6 * LINE_SPACING;
    for (const hl of exp.highlights) {
      addBulletJustified(hl, 8.5, LEFT_MARGIN + 4, LEFT_MARGIN + 13, 8.5 * LINE_SPACING);
    }
    if (i < cv.experiences.length - 1) {
      y -= 5;
    }
  }

  // 3. Project Experience
  addSectionHeader('PROJECT EXPERIENCE');
  const featuredProjects = (projects || []).slice(0, 3);
  for (let i = 0; i < featuredProjects.length; i++) {
    const proj = featuredProjects[i];
    ensureSpace(36);
    addLeftRightRow(proj.title, 'F2', 8.9, `${proj.category}  |  ${proj.year}`, 'F2', 8.4, y);
    y -= 8.9 * LINE_SPACING;

    const stackPrefix = 'Teknologi: ';
    const stackPrefixW = measureTextPoints(stackPrefix, 8.3, true);
    addText(stackPrefix, 'F2', 8.3, LEFT_MARGIN + 13, y, 0);
    addText(proj.techStack.join(', '), 'F1', 8.3, LEFT_MARGIN + 13 + stackPrefixW, y, 0);
    y -= 8.3 * LINE_SPACING;

    addBulletJustified(proj.summary, 8.5, LEFT_MARGIN + 4, LEFT_MARGIN + 13, 8.5 * LINE_SPACING);
    if (i < featuredProjects.length - 1) {
      y -= 5;
    }
  }

  // 4. Education
  addSectionHeader('EDUCATION');
  for (const edu of cv.education) {
    ensureSpace(36);
    addLeftRightRow(edu.institution, 'F2', 9.0, edu.location, 'F1', 8.4, y);
    y -= 9.0 * LINE_SPACING;
    addLeftRightRow(`${edu.degree}  |  ${edu.gpaOrHonor}`, 'F2', 8.6, edu.period, 'F2', 8.4, y);
    y -= 8.6 * LINE_SPACING;
    addBulletJustified(edu.focus, 8.5, LEFT_MARGIN + 4, LEFT_MARGIN + 13, 8.5 * LINE_SPACING);
  }

  // 5. Technical Skills
  addSectionHeader('TECHNICAL SKILLS');
  const VALUE_COL_X = LEFT_MARGIN + 162;
  for (const skillGroup of cv.skills.slice(0, 4)) {
    ensureSpace(8.4 * LINE_SPACING);
    drawBulletDot(LEFT_MARGIN + 4, y);
    addText(`${skillGroup.group}:`, 'F2', 8.4, LEFT_MARGIN + 13, y, 0);
    addJustifiedBlock(`${skillGroup.items.join(', ')}.`, 'F1', 8.4, VALUE_COL_X, 8.4 * LINE_SPACING, true);
    y -= 2.5;
  }

  // 6. Certifications & Training
  addSectionHeader('CERTIFICATIONS & TRAINING');
  for (const cert of cv.certifications) {
    ensureSpace(8.4 * LINE_SPACING);
    drawBulletDot(LEFT_MARGIN + 4, y);
    const tag =
      cert.category === 'Pelatihan & Kursus' ? 'Pelatihan Intensif' : 'Sertifikasi Profesi';
    const rightLabel = `${tag} (${cert.year})`;
    const rightW = measureTextPoints(rightLabel, 8.3, true);
    const maxLeftW = RIGHT_MARGIN - LEFT_MARGIN - 13 - rightW - 16;

    let displayTitle = cert.title.trim();
    let displayIssuer = cert.issuer.replace(/·/g, '/').replace(/\s+/g, ' ').trim();

    const fitsLeft = (t, iss) =>
      measureTextPoints(`${t} `, 8.4, true) + measureTextPoints(`- ${iss}`, 8.4, false) <=
      maxLeftW;

    if (!fitsLeft(displayTitle, displayIssuer)) {
      displayIssuer = displayIssuer
        .replace(/LSP Politeknik Negeri Jember\s*\(LSP POLIJE\)/i, 'LSP POLIJE')
        .replace(/\s*\([^)]*\)/g, '')
        .trim();
    }
    if (!fitsLeft(displayTitle, displayIssuer)) {
      displayTitle = displayTitle.replace(/\s*\([^)]*\)/g, '').trim();
    }

    const titleText = `${displayTitle} `;
    const titleW = measureTextPoints(titleText, 8.4, true);
    addText(titleText, 'F2', 8.4, LEFT_MARGIN + 13, y, 0);
    addText(`- ${displayIssuer}`, 'F1', 8.4, LEFT_MARGIN + 13 + titleW, y, 0);
    addText(rightLabel, 'F2', 8.3, RIGHT_MARGIN - rightW, y, 0);
    y -= 8.4 * LINE_SPACING + 1.5;
  }

  const pageObjectIds = pages.map((_, idx) => 5 + idx * 2);
  const kidsRef = pageObjectIds.map((id) => `${id} 0 R`).join(' ');

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    `2 0 obj\n<< /Type /Pages /Kids [${kidsRef}] /Count ${pages.length} >>\nendobj\n`,
    '3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  ];

  pages.forEach((pageCommands, idx) => {
    const pageObjId = 5 + idx * 2;
    const contentObjId = pageObjId + 1;
    const streamContent = pageCommands.join('\n');
    objects.push(
      `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /MediaBox [0 0 595 842] /Contents ${contentObjId} 0 R >>\nendobj\n`
    );
    objects.push(
      `${contentObjId} 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`
    );
  });

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return pdf;
}
