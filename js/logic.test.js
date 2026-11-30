import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterProjects,
  filterBlogPosts,
  estimateReadTimeMinutes,
  validateContactForm,
  validateNewBlogPost,
  validateNewProject,
  buildResumePdfContent,
  measureTextPoints,
  wrapJustifiedParagraph,
  mergeCertificationsList,
  escapeHtml,
  isSafeUrl,
} from './logic.js';
import { INITIAL_BLOG_POSTS, INITIAL_CV_DATA, INITIAL_PROJECTS } from './data.js';

test('filterProjects filters by category and search query accurately', () => {
  const all = filterProjects(INITIAL_PROJECTS, 'Semua', '');
  assert.equal(all.length, INITIAL_PROJECTS.length);

  const fullStackApps = filterProjects(INITIAL_PROJECTS, 'Full-Stack Web', '');
  assert.equal(fullStackApps.length, 3);
  assert.ok(fullStackApps.every((p) => p.category === 'Full-Stack Web'));

  const byKeyword = filterProjects(INITIAL_PROJECTS, 'Semua', 'JTIMerch');
  assert.equal(byKeyword.length, 1);
  assert.equal(byKeyword[0].id, 'proj-jtimerch-cdc');
});

test('filterBlogPosts filters by category and search query accurately', () => {
  const all = filterBlogPosts(INITIAL_BLOG_POSTS, 'Semua', '');
  assert.equal(all.length, INITIAL_BLOG_POSTS.length);

  const uiuxPosts = filterBlogPosts(INITIAL_BLOG_POSTS, 'UI/UX & Desain', '');
  assert.equal(uiuxPosts.length, 1);

  const searchResult = filterBlogPosts(INITIAL_BLOG_POSTS, 'Semua', 'Random Forest');
  assert.equal(searchResult.length, 1);
  assert.equal(searchResult[0].id, 'blog-1');
});

test('estimateReadTimeMinutes returns at least 1 minute and scales with words', () => {
  assert.equal(estimateReadTimeMinutes('Halo dunia'), 1);
  const fourHundredWords = new Array(400).fill('kata').join(' ');
  assert.equal(estimateReadTimeMinutes(fourHundredWords), 3);
});

test('validateContactForm rejects empty or invalid fields and accepts valid input', () => {
  const emptyResult = validateContactForm({
    name: '',
    email: 'bukan-email',
    subject: '',
    message: 'pendek',
  });
  assert.equal(emptyResult.valid, false);
  assert.ok(emptyResult.errors.name);
  assert.ok(emptyResult.errors.email);
  assert.ok(emptyResult.errors.subject);
  assert.ok(emptyResult.errors.message);

  const validResult = validateContactForm({
    name: 'Budi Santoso',
    email: 'budi@perusahaan.id',
    subject: 'Tawaran Kolaborasi Proyek Web',
    message: 'Halo Roihan, kami tertarik mendiskusikan pengembangan sistem web internal kami.',
  });
  assert.equal(validResult.valid, true);
  assert.deepEqual(validResult.errors, {});
});

test('validateNewBlogPost and validateNewProject enforce required fields', () => {
  const invalidBlog = validateNewBlogPost({
    title: 'Abc',
    category: 'UI/UX & Desain',
    excerpt: '',
    bodyText: 'Terlalu pendek',
  });
  assert.equal(invalidBlog.valid, false);

  const validBlog = validateNewBlogPost({
    title: 'Catatan Arsitektur Frontend Modern 2026',
    category: 'Rekayasa Perangkat Lunak',
    excerpt: 'Ringkasan singkat mengenai komponen modular.',
    bodyText:
      'Ini adalah isi pemikiran yang cukup panjang dan memenuhi batas minimum karakter untuk diterbitkan di halaman blog.',
  });
  assert.equal(validBlog.valid, true);

  const validProject = validateNewProject({
    title: 'Sistem Monitoring Akademik',
    subtitle: 'Dasbor responsif real-time',
    category: 'Full-Stack Web',
    role: 'Full-Stack Developer',
    year: '2026',
    summary: 'Aplikasi pemantauan data akademik kampus.',
    techStackText: 'Laravel, MySQL, Figma',
  });
  assert.equal(validProject.valid, true);
});

test('escapeHtml and isSafeUrl prevent XSS injection', () => {
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
  assert.equal(isSafeUrl('https://github.com/rhanarnt'), true);
  assert.equal(isSafeUrl('/assets/aistudio/image.png'), true);
  assert.equal(isSafeUrl('javascript:alert(1)'), false);
});

test('buildResumePdfContent generates valid PDF 1.4 structure with exact AFM justified Tw operators', () => {
  const maxWidth = 499;
  const fontSize = 8.9;
  const wrapped = wrapJustifiedParagraph(INITIAL_CV_DATA.aboutBio, fontSize, maxWidth, false);
  assert.ok(wrapped.length >= 3);
  for (const line of wrapped) {
    if (!line.isLastLine) {
      const spaces = line.text.split(' ').length - 1;
      const totalLinePts = measureTextPoints(line.text, fontSize, false) + spaces * line.wordGapTw;
      assert.ok(
        Math.abs(totalLinePts - maxWidth) < 0.05,
        `Expected justified line width ${totalLinePts} to match ${maxWidth} within 0.05pt`
      );
    }
  }

  const pdf = buildResumePdfContent(INITIAL_CV_DATA, INITIAL_PROJECTS);
  assert.ok(pdf.startsWith('%PDF-1.4'));
  assert.ok(pdf.includes('Roihan Jaya Arianto'));
  assert.ok(pdf.includes('roihanarianto35@gmail.com'));
  assert.ok(pdf.includes('Politeknik Negeri Jember'));
  assert.ok(pdf.includes('Lulusan D3 Manajemen Informatika'));
  assert.ok(pdf.includes('Pengembangan & Pengujian Web JTIMerch:'));
  assert.ok(pdf.includes('Pengembangan Web CDC:'));
  assert.ok(pdf.includes('Instruktur & Dokumentasi Pelatihan:'));
  assert.ok(pdf.includes('SD Dukuhmencek 03'));
  assert.ok(pdf.includes('CERTIFICATIONS & TRAINING'));
  assert.ok(pdf.includes('Junior Mobile Programmer'));
  assert.ok(/ [0-9]+\.[0-9]+ Tw /.test(pdf));
  assert.ok(pdf.endsWith('%%EOF'));

  const trainingProject = INITIAL_PROJECTS.find((p) => p.id === 'proj-pelatihan-sukorambi');
  assert.ok(trainingProject);
  assert.ok(trainingProject.title.includes('SD Dukuhmencek 03'));
  assert.equal(trainingProject.images?.length, 2);
});

test('mergeCertificationsList permanently preserves built-in certificate images and bio invariants', () => {
  assert.equal(INITIAL_CV_DATA.certifications.length, 3);
  const mergedWithOldState = mergeCertificationsList(
    INITIAL_CV_DATA.certifications,
    [INITIAL_CV_DATA.certifications.map((c) => ({ ...c, imageUrl: undefined }))],
    []
  );
  assert.equal(mergedWithOldState[0].imageUrl, '/assets/aistudio/sertifikasi_LPK_8a576937.jpeg');
  assert.equal(mergedWithOldState[1].imageUrl, '/assets/aistudio/SRTF_CYBERSCRTY_page-0001_b99010a1.jpg');
  assert.equal(
    mergedWithOldState[2].imageUrl,
    '/assets/aistudio/Sertifikat-Roihan_jaya_arianto__1__page-0001_562518ec.jpg'
  );
  assert.equal(INITIAL_CV_DATA.aboutBio.includes('PT Pasopati Putra Nusantara'), true);
});
