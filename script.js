/**
 * Portofolio Roihan Jaya Arianto — Pure Vanilla JavaScript Application
 * Mengelola seluruh state, rendering DOM, filter, modal, unggah gambar permanen, & generator PDF.
 */

import {
  BLOG_CATEGORIES,
  INITIAL_BLOG_POSTS,
  INITIAL_CV_DATA,
  INITIAL_PROJECTS,
  PROJECT_CATEGORIES,
} from './js/data.js';
import {
  buildResumePdfContent,
  escapeHtml,
  estimateReadTimeMinutes,
  filterBlogPosts,
  filterProjects,
  isSafeUrl,
  validateContactForm,
  validateNewBlogPost,
  validateNewProject,
} from './js/logic.js';
import {
  buildMergedCvData,
  compressCertificateImage,
  extractCertImageMap,
  fetchServerPortfolioBundle,
  loadBundleFromIndexedDb,
  PERMANENT_CERT_IMAGE_MAP_KEY,
  persistBundleToServer,
  saveBundleToIndexedDb,
  saveCertImageMapToLocal,
} from './js/storage.js';
import { renderIcon, renderProjectArtwork } from './js/artwork.js';

const STORAGE_KEYS = {
  CV: 'roihan_portfolio_cv_v10',
  PROJECTS: 'roihan_portfolio_projects_v6',
  BLOG: 'roihan_portfolio_blog_v6',
  SUBMISSIONS: 'roihan_portfolio_submissions_v4',
};

function readLocalJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocalJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Abaikan kuota penuh; IndexedDB & server tetap menyimpan cadangan
  }
}

const initialLocalCv = readLocalJson(STORAGE_KEYS.CV, null);

const state = {
  activeSection: 'proyek',
  mobileMenuOpen: false,
  monochromeMode: false,
  photoError: false,

  cvData: buildMergedCvData(INITIAL_CV_DATA, initialLocalCv, null, null),
  projects: readLocalJson(STORAGE_KEYS.PROJECTS, INITIAL_PROJECTS),
  blogPosts: readLocalJson(STORAGE_KEYS.BLOG, INITIAL_BLOG_POSTS),
  submissions: readLocalJson(STORAGE_KEYS.SUBMISSIONS, []),

  // Project gallery UI state
  projectCategory: 'Semua',
  projectSearch: '',
  activeProjectId: null,
  isAddProjectOpen: false,
  projectFormErrors: {},

  // Resume UI state
  isEditingCv: false,
  isAddingCert: false,
  newCertCategory: 'Pelatihan & Kursus',
  newCertImageUrl: '',
  newCertError: '',
  activeCertId: null,
  isCvPreviewOpen: false,
  isSyncingPermanent: false,
  lastPermanentSyncAt: null,
  resumeNotice: null,

  // Blog UI state
  blogCategory: 'Semua',
  blogSearch: '',
  isWriteBlogOpen: false,
  blogDraftBody: '',
  blogFormErrors: {},
  blogPublishedTitle: null,
  activeBlogId: null,

  // Contact UI state
  copiedEmail: false,
  contactNotice: false,
  contactErrors: {},
  contactDraft: { name: '', email: '', subject: '', message: '' },

  // Global toast
  toastMessage: null,
  toastTimer: null,
  resumeNoticeTimer: null,
};

// ============================================================================
// Helpers & Notifications
// ============================================================================

function showToast(message, durationMs = 4000) {
  state.toastMessage = message;
  const el = document.getElementById('global-toast');
  if (el) {
    el.innerHTML = `${renderIcon('check-circle', 'icon text-accent')}<span>${escapeHtml(message)}</span>`;
    el.classList.remove('hidden');
  }
  if (state.toastTimer) clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => {
    state.toastMessage = null;
    if (el) el.classList.add('hidden');
  }, durationMs);
}

function showResumeNotice(message) {
  state.resumeNotice = message;
  renderResumeNotice();
  if (state.resumeNoticeTimer) clearTimeout(state.resumeNoticeTimer);
  state.resumeNoticeTimer = setTimeout(() => {
    state.resumeNotice = null;
    renderResumeNotice();
  }, 4000);
}

function renderBoldPrefixText(text) {
  const colonIdx = text.indexOf(':');
  if (colonIdx > 0 && colonIdx < 48) {
    return `<strong style="font-weight:700;color:#141413">${escapeHtml(text.slice(0, colonIdx + 1))}</strong>${escapeHtml(text.slice(colonIdx + 1))}`;
  }
  return escapeHtml(text);
}

function handleDownloadPdf() {
  const pdfString = buildResumePdfContent(state.cvData, state.projects);
  const blob = new Blob([pdfString], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Roihan_Jaya_Arianto_CV_Resume.pdf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 5000);

  showToast('Berkas Roihan_Jaya_Arianto_CV_Resume.pdf berhasil dibuat dan diunduh.');
}

async function processUploadedImage(file) {
  try {
    return await compressCertificateImage(file);
  } catch {
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') resolve(reader.result);
        else reject(new Error('Gagal membaca gambar.'));
      };
      reader.onerror = () => reject(new Error('Gagal membaca gambar.'));
      reader.readAsDataURL(file);
    });
  }
}

// ============================================================================
// Permanent Storage Hydration & Sync
// ============================================================================

async function syncAllToPermanentStorage(nextCv, showConfirmationToast = false) {
  state.isSyncingPermanent = true;
  renderResumeContent();

  const certImageMap = extractCertImageMap(nextCv.certifications);
  writeLocalJson(PERMANENT_CERT_IMAGE_MAP_KEY, certImageMap);
  writeLocalJson(STORAGE_KEYS.CV, nextCv);

  const bundle = {
    cvData: nextCv,
    projects: state.projects,
    blogPosts: state.blogPosts,
    submissions: state.submissions,
    certImageMap,
  };

  await saveBundleToIndexedDb(bundle);
  const serverResp = await persistBundleToServer(bundle);

  if (serverResp?.cvData?.certifications) {
    const updatedWithDiskUrls = {
      ...nextCv,
      certifications: serverResp.cvData.certifications,
    };
    state.cvData = updatedWithDiskUrls;
    saveCertImageMapToLocal(updatedWithDiskUrls.certifications);
    writeLocalJson(STORAGE_KEYS.CV, updatedWithDiskUrls);
    await saveBundleToIndexedDb({
      ...bundle,
      cvData: updatedWithDiskUrls,
      certImageMap: extractCertImageMap(updatedWithDiskUrls.certifications),
    });
    state.lastPermanentSyncAt = serverResp.updatedAt || new Date().toISOString();
  } else {
    state.lastPermanentSyncAt = new Date().toISOString();
  }

  state.isSyncingPermanent = false;
  renderHero();
  renderResumeHeader();
  renderResumeContent();
  renderContact();
  renderModals();

  if (showConfirmationToast) {
    showToast(
      'Seluruh gambar sertifikat & pelatihan berhasil dikunci dan disimpan permanen di server.',
      4500
    );
  }
}

async function hydratePermanentStorage() {
  const [idbBundle, serverBundle] = await Promise.all([
    loadBundleFromIndexedDb(),
    fetchServerPortfolioBundle(),
  ]);

  const localCv = readLocalJson(STORAGE_KEYS.CV, null);
  const mergedCv = buildMergedCvData(INITIAL_CV_DATA, localCv, idbBundle, serverBundle);
  const certImageMap = extractCertImageMap(mergedCv.certifications);

  saveCertImageMapToLocal(mergedCv.certifications);
  writeLocalJson(STORAGE_KEYS.CV, mergedCv);

  const bundleToSave = {
    cvData: mergedCv,
    projects: state.projects,
    blogPosts: state.blogPosts,
    submissions: state.submissions,
    certImageMap,
  };
  await saveBundleToIndexedDb(bundleToSave);

  const savedOnServer = await persistBundleToServer(bundleToSave);
  if (savedOnServer?.cvData) {
    const finalCv = buildMergedCvData(INITIAL_CV_DATA, mergedCv, idbBundle, savedOnServer);
    state.cvData = finalCv;
    saveCertImageMapToLocal(finalCv.certifications);
    writeLocalJson(STORAGE_KEYS.CV, finalCv);
    await saveBundleToIndexedDb({
      ...bundleToSave,
      cvData: finalCv,
      certImageMap: extractCertImageMap(finalCv.certifications),
    });
    state.lastPermanentSyncAt = savedOnServer.updatedAt || new Date().toISOString();
  } else {
    state.cvData = mergedCv;
  }

  renderHero();
  renderResumeHeader();
  renderResumeContent();
  renderContact();
}

// ============================================================================
// Renderers
// ============================================================================

function updateNavbarActiveState() {
  document.querySelectorAll('.nav-link').forEach((link) => {
    const id = link.getAttribute('data-nav');
    link.classList.toggle('is-active', id === state.activeSection);
  });
}

function setMobileMenu(open) {
  state.mobileMenuOpen = open;
  const drawer = document.getElementById('mobile-nav-drawer');
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const openIcon = document.getElementById('mobile-menu-icon-open');
  const closeIcon = document.getElementById('mobile-menu-icon-close');
  if (!drawer || !toggleBtn) return;

  drawer.classList.toggle('hidden', !open);
  toggleBtn.setAttribute('aria-expanded', String(open));
  toggleBtn.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
  if (openIcon) openIcon.classList.toggle('hidden', open);
  if (closeIcon) closeIcon.classList.toggle('hidden', !open);
}

function renderHero() {
  const container = document.getElementById('hero-container');
  if (!container) return;
  const cv = state.cvData;
  const footerName = document.getElementById('footer-name');
  if (footerName) footerName.textContent = cv.fullName;

  const portraitHtml = !state.photoError
    ? `<img id="hero-portrait-img" src="${escapeHtml(cv.photoUrl)}" alt="Potret Resmi ${escapeHtml(cv.fullName)}" referrerpolicy="no-referrer" class="portrait-img ${state.monochromeMode ? 'is-monochrome' : ''}" />`
    : `<div class="portrait-fallback">RJA</div>`;

  const metricsHtml = cv.keyMetrics
    .map(
      (m) => `
      <div class="metric-card">
        <div class="metric-value">${escapeHtml(m.value)}</div>
        <div class="metric-label">${escapeHtml(m.label)}</div>
        <p class="metric-context">${escapeHtml(m.context)}</p>
      </div>
    `
    )
    .join('');

  container.innerHTML = `
    <div class="hero-grid">
      <div class="hero-left">
        <div>
          <h1 class="hero-title">${escapeHtml(cv.fullName)}</h1>
          <p class="hero-subtitle">${escapeHtml(cv.headline)}</p>
          <p class="hero-bio text-justify">${escapeHtml(cv.aboutBio)}</p>
        </div>

        <div class="hero-actions-wrap">
          <div class="hero-btn-row">
            <button type="button" id="hero-explore-btn" class="btn btn-primary">
              <span>Lihat Galeri Proyek</span>
              ${renderIcon('arrow-down-right', 'icon')}
            </button>

            <button type="button" id="hero-download-btn" class="btn btn-secondary">
              ${renderIcon('download', 'icon text-accent')}
              <span>Unduh Resume (PDF)</span>
            </button>

            <button type="button" id="hero-preview-cv-btn" class="btn btn-ghost">
              ${renderIcon('file-text', 'icon')}
              <span>Pratinjau Dokumen CV</span>
            </button>
          </div>

          <div class="hero-social-bar">
            <span class="hero-social-label">Jejaring &amp; Kode Sumber:</span>
            <div class="hero-social-links">
              <a href="https://github.com/rhanarnt" target="_blank" rel="noopener noreferrer" class="hero-social-link">
                <span>GitHub (rhanarnt)</span>
                ${renderIcon('external-link', 'icon icon-xs')}
              </a>
              <span class="divider-slash" aria-hidden="true">/</span>
              <a href="https://www.linkedin.com/in/roihan-jaya-arianto-2453b0357/" target="_blank" rel="noopener noreferrer" class="hero-social-link">
                <span>LinkedIn</span>
                ${renderIcon('external-link', 'icon icon-xs')}
              </a>
              <span class="divider-slash" aria-hidden="true">/</span>
              <a href="mailto:${escapeHtml(cv.email)}" class="hero-social-link">
                ${escapeHtml(cv.email)}
              </a>
            </div>
          </div>
        </div>
      </div>

      <div class="hero-right">
        <div class="profile-card">
          <div class="hero-card-backdrop">
            <div class="profile-card-top">
              <div class="portrait-frame">${portraitHtml}</div>
              <div class="profile-identity">
                <h2 class="profile-name">${escapeHtml(cv.fullName)}</h2>
                <p class="profile-degree">A.Md.Kom. — Manajemen Informatika Politeknik Negeri Jember</p>
                <button type="button" id="toggle-photo-mode-btn" class="photo-mode-btn">
                  ${state.monochromeMode ? 'Mode Foto: Monokrom' : 'Mode Foto: Studio Asli'}
                </button>
              </div>
            </div>
          </div>

          <div class="profile-card-body">
            <div class="credential-list">
              <div class="credential-item">
                ${renderIcon('graduation-cap', 'icon credential-icon')}
                <div>
                  <div class="credential-title">Politeknik Negeri Jember (IPK 3.45 / 4.00)</div>
                  <div class="credential-sub">D3 Manajemen Informatika · Nilai Tugas Akhir 3.5/4.0</div>
                </div>
              </div>

              <div class="credential-item">
                ${renderIcon('briefcase', 'icon credential-icon')}
                <div>
                  <div class="credential-title">Software Engineer Intern — PT Pasopati Putra Nusantara (TEFA JTI Innovation)</div>
                  <div class="credential-sub">Web JTIMerch, Web CDC, NCHmerdeka, UI/UX, QA &amp; Instruktur Pelatihan (Agu–Des 2025)</div>
                </div>
              </div>

              <div class="credential-item">
                ${renderIcon('award', 'icon credential-icon')}
                <div>
                  <div class="credential-title">Sertifikasi: Junior Mobile Programmer (LSP POLIJE)</div>
                  <div class="credential-sub">
                    <strong style="color:#141413;font-weight:500">Pelatihan:</strong> Secure Programming (luarsekolah) · Designing Mobile UI/UX (LPK GeTI Incubator)
                  </div>
                </div>
              </div>
            </div>

            <div class="profile-card-footer">
              <span class="location-pill">
                ${renderIcon('map-pin', 'icon icon-sm text-accent')}
                <span>${escapeHtml(cv.location)}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="metrics-grid">${metricsHtml}</div>
  `;

  const portraitImg = document.getElementById('hero-portrait-img');
  if (portraitImg) {
    portraitImg.addEventListener('error', () => {
      state.photoError = true;
      renderHero();
    });
  }

  document.getElementById('hero-explore-btn')?.addEventListener('click', () => {
    state.activeSection = 'proyek';
    updateNavbarActiveState();
    document.getElementById('proyek')?.scrollIntoView({ behavior: 'smooth' });
  });
  document.getElementById('hero-download-btn')?.addEventListener('click', handleDownloadPdf);
  document.getElementById('hero-preview-cv-btn')?.addEventListener('click', () => {
    state.isCvPreviewOpen = true;
    renderModals();
  });
  document.getElementById('toggle-photo-mode-btn')?.addEventListener('click', () => {
    state.monochromeMode = !state.monochromeMode;
    renderHero();
  });
}

function renderProjectsSection() {
  const tabsEl = document.getElementById('project-category-tabs');
  const gridContainer = document.getElementById('projects-grid-container');
  if (!tabsEl || !gridContainer) return;

  tabsEl.innerHTML = PROJECT_CATEGORIES.map((cat) => {
    const active = state.projectCategory === cat;
    return `
      <button
        type="button"
        role="tab"
        aria-selected="${active}"
        class="tab-btn ${active ? 'is-active' : ''}"
        data-project-cat="${escapeHtml(cat)}"
      >
        ${escapeHtml(cat)}
      </button>
    `;
  }).join('');

  tabsEl.querySelectorAll('[data-project-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.projectCategory = btn.getAttribute('data-project-cat') || 'Semua';
      renderProjectsSection();
    });
  });

  const filtered = filterProjects(state.projects, state.projectCategory, state.projectSearch);

  if (filtered.length === 0) {
    gridContainer.innerHTML = `
      <div class="empty-state">
        <p class="empty-state-title">Tidak ada proyek yang cocok dengan kriteria pencarian.</p>
        <p class="empty-state-sub">Coba pilih kategori &ldquo;Semua&rdquo; atau hapus kata kunci pencarian.</p>
        <button type="button" id="reset-project-filter-btn" class="btn btn-primary-sm">
          Reset Filter Proyek
        </button>
      </div>
    `;
    document.getElementById('reset-project-filter-btn')?.addEventListener('click', () => {
      state.projectCategory = 'Semua';
      state.projectSearch = '';
      const searchEl = document.getElementById('project-search');
      if (searchEl) searchEl.value = '';
      renderProjectsSection();
    });
    return;
  }

  const cardsHtml = filtered
    .map((project) => {
      const isFeaturedLayout =
        project.featured && state.projectCategory === 'Semua' && !state.projectSearch.trim();
      return `
        <article class="project-card ${isFeaturedLayout ? 'project-card--featured' : ''}">
          <div class="project-card-media">
            ${renderProjectArtwork(project)}
          </div>

          <div class="project-card-body">
            <div>
              <div class="meta-line">
                <span class="meta-index">${escapeHtml(project.indexNumber)}</span>
                <span aria-hidden="true">·</span>
                <span>${escapeHtml(project.category)}</span>
                <span aria-hidden="true">·</span>
                <span class="font-mono tabular-nums">${escapeHtml(project.year)}</span>
              </div>

              <h3 class="project-title">${escapeHtml(project.title)}</h3>
              <p class="project-summary text-justify">${escapeHtml(project.summary)}</p>
            </div>

            <div class="project-card-footer">
              <div class="tech-line">
                <strong>Stack: </strong>${escapeHtml(project.techStack.join(' · '))}
              </div>

              <div>
                <button
                  type="button"
                  class="btn-link"
                  data-open-project="${escapeHtml(project.id)}"
                >
                  <span>Baca Studi Kasus Lengkap</span>
                  ${renderIcon('arrow-up-right', 'icon icon-sm')}
                </button>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  gridContainer.innerHTML = `<div class="projects-grid">${cardsHtml}</div>`;

  gridContainer.querySelectorAll('[data-open-project]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeProjectId = btn.getAttribute('data-open-project');
      renderModals();
    });
  });
}

function renderResumeHeader() {
  const introEl = document.getElementById('resume-intro-desc');
  if (introEl) {
    introEl.textContent = `Ringkasan terstruktur dari CV resmi ${state.cvData.fullName}. Anda juga dapat mengunggah dan menampilkan foto bukti sertifikat maupun pelatihan untuk dilihat oleh HR.`;
  }
  const toggleLabel = document.getElementById('toggle-cv-editor-label');
  if (toggleLabel) {
    toggleLabel.textContent = state.isEditingCv ? 'Tutup Editor CV' : 'Sesuaikan Ringkasan CV';
  }
}

function renderResumeNotice() {
  const el = document.getElementById('resume-notice');
  if (!el) return;
  if (!state.resumeNotice) {
    el.classList.add('hidden');
    el.innerHTML = '';
    return;
  }
  el.classList.remove('hidden');
  el.innerHTML = `<div class="notice-banner-left">${renderIcon('check', 'icon text-accent')}<span>${escapeHtml(state.resumeNotice)}</span></div>`;
}

function renderCvEditor() {
  const container = document.getElementById('cv-editor-container');
  if (!container) return;
  if (!state.isEditingCv) {
    container.classList.add('hidden');
    container.innerHTML = '';
    return;
  }

  const cv = state.cvData;
  container.classList.remove('hidden');
  container.innerHTML = `
    <form id="cv-edit-form" class="editor-panel form-stack" novalidate>
      <h3 style="font-size:16px;font-weight:700;color:#141413">Sesuaikan Informasi Utama Resume</h3>
      <div class="form-grid-3">
        <div>
          <label for="cv-headline-input" class="form-label">Peran Utama / Headline</label>
          <input id="cv-headline-input" type="text" value="${escapeHtml(cv.headline)}" class="form-control" />
        </div>
        <div>
          <label for="cv-phone-input" class="form-label">Nomor Telepon / WhatsApp</label>
          <input id="cv-phone-input" type="text" value="${escapeHtml(cv.phone)}" class="form-control" />
        </div>
        <div>
          <label for="cv-location-input" class="form-label">Domisili</label>
          <input id="cv-location-input" type="text" value="${escapeHtml(cv.location)}" class="form-control" />
        </div>
      </div>
      <div>
        <label for="cv-bio-input" class="form-label">Ringkasan Profesional (Professional Summary)</label>
        <textarea id="cv-bio-input" rows="3" class="form-control">${escapeHtml(cv.aboutBio)}</textarea>
      </div>
      <div class="form-footer">
        <button type="button" id="cancel-cv-edit-btn" class="btn btn-ghost-sm">Batal</button>
        <button type="submit" class="btn btn-primary-sm">Simpan Perubahan CV</button>
      </div>
    </form>
  `;

  document.getElementById('cancel-cv-edit-btn')?.addEventListener('click', () => {
    state.isEditingCv = false;
    renderResumeHeader();
    renderCvEditor();
  });

  document.getElementById('cv-edit-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const headline = document.getElementById('cv-headline-input')?.value.trim() || '';
    const phone = document.getElementById('cv-phone-input')?.value.trim() || '';
    const location = document.getElementById('cv-location-input')?.value.trim() || '';
    const bio = document.getElementById('cv-bio-input')?.value.trim() || '';
    if (!headline || !bio) return;

    const updated = {
      ...state.cvData,
      headline,
      phone: phone || state.cvData.phone,
      location: location || state.cvData.location,
      aboutBio: bio,
    };
    state.cvData = updated;
    state.isEditingCv = false;
    renderResumeHeader();
    renderCvEditor();
    syncAllToPermanentStorage(updated, false);
    showResumeNotice('Data profil CV berhasil diperbarui dan disinkronkan ke generator PDF.');
  });
}

function renderCertCard(cert, isTraining) {
  const safeImg = cert.imageUrl && isSafeUrl(cert.imageUrl) ? escapeHtml(cert.imageUrl) : '';
  const thumbBtnClass = isTraining ? 'cert-thumb-btn cert-thumb-btn--training' : 'cert-thumb-btn';
  const zoomLabel = isTraining ? 'Perbesar Bukti Pelatihan' : 'Perbesar Sertifikat';
  const altLabel = isTraining
    ? `Sertifikat Pelatihan ${escapeHtml(cert.title)}`
    : `Sertifikat ${escapeHtml(cert.title)}`;

  const metaHtml = isTraining
    ? `<p class="cert-issuer" style="color:#575653;font-weight:400">Penyelenggara: <strong style="color:#141413">${escapeHtml(cert.issuer)}</strong> · <span class="font-mono">${escapeHtml(cert.credentialCode)}</span></p>`
    : `<p class="cert-issuer">${escapeHtml(cert.issuer)}</p><p class="cert-code">${escapeHtml(cert.credentialCode)}</p>`;

  return `
    <div class="cert-card">
      <div class="cert-card-top">
        <div>
          <h4 class="cert-title">${escapeHtml(cert.title)}</h4>
          ${metaHtml}
        </div>
        <span class="cert-year">${escapeHtml(cert.year)}</span>
      </div>

      ${
        safeImg
          ? `
        <button type="button" class="${thumbBtnClass}" data-open-cert="${escapeHtml(cert.id)}">
          <img src="${safeImg}" alt="${altLabel}" class="cert-thumb-img" loading="lazy" />
          <span class="cert-badge-perm">
            ${renderIcon('check', 'icon icon-xs text-accent')}
            <span>Tersimpan Permanen</span>
          </span>
          <span class="cert-badge-zoom">${zoomLabel}</span>
        </button>
      `
          : ''
      }

      <div class="cert-actions">
        <button type="button" class="btn-link" data-open-cert="${escapeHtml(cert.id)}">
          ${renderIcon('eye', 'icon icon-sm text-accent')}
          <span>${safeImg ? 'Lihat Gambar Penuh' : 'Pratinjau & Unggah Bukti'}</span>
        </button>

        <label class="upload-label">
          ${renderIcon('upload', 'icon icon-xs')}
          <span>${safeImg ? 'Ganti Gambar' : 'Unggah Foto'}</span>
          <input type="file" accept="image/*" class="sr-only" data-upload-cert="${escapeHtml(cert.id)}" />
        </label>
      </div>
    </div>
  `;
}

function renderResumeContent() {
  const container = document.getElementById('resume-content-container');
  if (!container) return;
  const cv = state.cvData;

  const experiencesHtml = cv.experiences
    .map(
      (exp) => `
      <div class="exp-item">
        <div class="exp-header">
          <h4 class="exp-role">${escapeHtml(exp.role)}</h4>
          <span class="exp-period">${escapeHtml(exp.period)}</span>
        </div>
        <div class="exp-org">
          <strong>${escapeHtml(exp.organization)}</strong> · ${escapeHtml(exp.location)} · ${escapeHtml(exp.type)}
        </div>
        <ul class="exp-highlights">
          ${exp.highlights
            .map(
              (item, idx) => `
            <li class="exp-highlight-item">
              <span class="highlight-num">0${idx + 1}.</span>
              <span class="highlight-text text-justify">${renderBoldPrefixText(item)}</span>
            </li>
          `
            )
            .join('')}
        </ul>
      </div>
    `
    )
    .join('');

  const educationHtml = cv.education
    .map(
      (edu) => `
      <div class="edu-item">
        <div class="exp-header">
          <h4 class="exp-role">${escapeHtml(edu.institution)}</h4>
          <span class="exp-period">${escapeHtml(edu.period)}</span>
        </div>
        <p class="edu-degree">
          ${escapeHtml(edu.degree)} · <span class="font-mono tabular-nums">${escapeHtml(edu.gpaOrHonor)}</span>
        </p>
        <p class="edu-focus text-justify">${escapeHtml(edu.focus)}</p>
      </div>
    `
    )
    .join('');

  const skillsHtml = cv.skills
    .map(
      (group) => `
      <div class="skill-group">
        <h4 class="skill-group-title">${escapeHtml(group.group)}</h4>
        <p class="skill-group-items">${escapeHtml(group.items.join(' · '))}</p>
      </div>
    `
    )
    .join('');

  const syncStatusText = state.isSyncingPermanent
    ? 'Menyimpan permanen gambar ke server...'
    : state.lastPermanentSyncAt
      ? 'Gambar sertifikat & pelatihan tersimpan permanen di server.'
      : 'Unggah foto sertifikat/pelatihan untuk disimpan permanen.';

  const addCertFormHtml = state.isAddingCert
    ? `
      <form id="add-cert-form" class="editor-panel editor-panel--compact form-stack form-stack--sm" novalidate>
        <div style="font-size:12px;font-weight:700;color:#141413">
          Tambah Sertifikasi atau Pelatihan Baru (+ Gambar Permanen)
        </div>
        <div class="form-grid-2">
          <div>
            <label for="cert-cat-select" class="form-label form-label--sm">Kategori</label>
            <select id="cert-cat-select" class="form-control form-control--sm">
              <option value="Sertifikasi Profesi" ${state.newCertCategory === 'Sertifikasi Profesi' ? 'selected' : ''}>Sertifikasi Profesi</option>
              <option value="Pelatihan & Kursus" ${state.newCertCategory === 'Pelatihan & Kursus' ? 'selected' : ''}>Pelatihan &amp; Kursus</option>
            </select>
          </div>
          <div>
            <label for="cert-year-input" class="form-label form-label--sm">Tahun</label>
            <input id="cert-year-input" type="text" value="2026" class="form-control form-control--sm" />
          </div>
        </div>
        <div>
          <label for="cert-title-input" class="form-label form-label--sm">Nama Sertifikasi / Pelatihan</label>
          <input id="cert-title-input" type="text" placeholder="Mis. Junior Mobile Programmer" class="form-control form-control--sm" />
        </div>
        <div>
          <label for="cert-issuer-input" class="form-label form-label--sm">Lembaga Penyelenggara</label>
          <input id="cert-issuer-input" type="text" placeholder="Mis. LSP POLIJE / luarsekolah / LPK GeTI" class="form-control form-control--sm" />
        </div>
        <div>
          <label for="cert-image-upload" class="form-label form-label--sm">
            Unggah Gambar Sertifikat / Piagam (Otomatis Disimpan Permanen · JPG/PNG)
          </label>
          <input id="cert-image-upload" type="file" accept="image/*" class="file-input" />
          ${
            state.newCertImageUrl
              ? `<div class="cert-upload-preview"><img src="${escapeHtml(state.newCertImageUrl)}" alt="Pratinjau unggahan sertifikat" /></div>`
              : ''
          }
        </div>
        ${state.newCertError ? `<p class="form-error">${escapeHtml(state.newCertError)}</p>` : ''}
        <div class="form-footer">
          <button type="button" id="cancel-add-cert-btn" class="btn btn-ghost-sm">Batal</button>
          <button type="submit" class="btn btn-primary-sm">Simpan Permanen</button>
        </div>
      </form>
    `
    : '';

  const professionalCerts = cv.certifications.filter((c) => c.category !== 'Pelatihan & Kursus');
  const trainingCerts = cv.certifications.filter((c) => c.category === 'Pelatihan & Kursus');

  container.innerHTML = `
    <div class="resume-grid">
      <div class="resume-col-main">
        <div>
          <h3 class="subsection-heading">Pengalaman Kerja &amp; Kepanitiaan</h3>
          <div class="exp-list">${experiencesHtml}</div>
        </div>

        <div>
          <h3 class="subsection-heading">Pendidikan Akademik</h3>
          ${educationHtml}
        </div>
      </div>

      <div class="resume-col-side">
        <div>
          <h3 class="subsection-heading">Keahlian Teknis &amp; Perkakas</h3>
          <div class="skills-list">${skillsHtml}</div>
        </div>

        <div class="certs-wrapper">
          <div class="sync-card">
            <div class="sync-info">
              ${renderIcon('shield-check', 'icon text-accent')}
              <span>${escapeHtml(syncStatusText)}</span>
            </div>
            <button type="button" id="lock-permanent-images-btn" class="sync-btn" ${state.isSyncingPermanent ? 'disabled' : ''}>
              ${state.isSyncingPermanent ? 'Menyimpan...' : 'Simpan Permanen Gambar'}
            </button>
          </div>

          <div>
            <div class="subsection-heading-row">
              <h3>Sertifikasi Profesi</h3>
              <button type="button" id="toggle-add-cert-btn" class="btn btn-secondary-sm" style="padding:4px 10px">
                ${state.isAddingCert ? 'Tutup Form' : '+ Tambah Data / Gambar'}
              </button>
            </div>
            ${addCertFormHtml}
            <div class="cert-list">
              ${professionalCerts.map((c) => renderCertCard(c, false)).join('')}
            </div>
          </div>

          <div>
            <h3 class="subsection-heading">Pelatihan &amp; Kursus Intensif (Training)</h3>
            <div class="cert-list">
              ${trainingCerts.map((c) => renderCertCard(c, true)).join('')}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('lock-permanent-images-btn')?.addEventListener('click', () => {
    syncAllToPermanentStorage(state.cvData, true);
  });

  document.getElementById('toggle-add-cert-btn')?.addEventListener('click', () => {
    state.newCertCategory = 'Sertifikasi Profesi';
    state.isAddingCert = !state.isAddingCert;
    state.newCertError = '';
    renderResumeContent();
  });

  document.getElementById('cancel-add-cert-btn')?.addEventListener('click', () => {
    state.isAddingCert = false;
    state.newCertImageUrl = '';
    state.newCertError = '';
    renderResumeContent();
  });

  document.getElementById('cert-image-upload')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    state.newCertImageUrl = await processUploadedImage(file);
    renderResumeContent();
  });

  document.getElementById('add-cert-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const cat = document.getElementById('cert-cat-select')?.value || 'Pelatihan & Kursus';
    const year = document.getElementById('cert-year-input')?.value.trim() || '2026';
    const title = document.getElementById('cert-title-input')?.value.trim() || '';
    const issuer = document.getElementById('cert-issuer-input')?.value.trim() || '';

    if (!title || !issuer) {
      state.newCertError = 'Nama sertifikasi/pelatihan dan penyelenggara wajib diisi.';
      renderResumeContent();
      return;
    }

    const newItem = {
      id: `cert-${Date.now()}`,
      year,
      category: cat,
      title,
      issuer,
      credentialCode:
        cat === 'Sertifikasi Profesi'
          ? `Sertifikasi Kompetensi · ${year}`
          : `Pelatihan & Kursus · ${year}`,
      imageUrl: state.newCertImageUrl || undefined,
    };

    const updatedCv = {
      ...state.cvData,
      certifications: [...state.cvData.certifications, newItem],
    };
    state.cvData = updatedCv;
    state.isAddingCert = false;
    state.newCertImageUrl = '';
    state.newCertError = '';
    syncAllToPermanentStorage(updatedCv, false);
    showResumeNotice(`"${newItem.title}" berhasil ditambahkan.`);
  });

  container.querySelectorAll('[data-open-cert]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeCertId = btn.getAttribute('data-open-cert');
      renderModals();
    });
  });

  container.querySelectorAll('[data-upload-cert]').forEach((input) => {
    input.addEventListener('change', async (e) => {
      const certId = input.getAttribute('data-upload-cert');
      const file = e.target.files?.[0];
      if (!certId || !file) return;
      const dataUrl = await processUploadedImage(file);
      updateExistingCertImage(certId, dataUrl);
      input.value = '';
    });
  });
}

function updateExistingCertImage(certId, dataUrl) {
  const updatedCerts = state.cvData.certifications.map((c) =>
    c.id === certId ? { ...c, imageUrl: dataUrl } : c
  );
  const updatedCv = { ...state.cvData, certifications: updatedCerts };
  state.cvData = updatedCv;
  syncAllToPermanentStorage(updatedCv, false);
  showResumeNotice(
    'Gambar sertifikat/pelatihan berhasil dikunci dan disimpan permanen di server & browser.'
  );
}

function removeCertImage(certId) {
  const updatedCerts = state.cvData.certifications.map((c) =>
    c.id === certId ? { ...c, imageUrl: undefined } : c
  );
  const updatedCv = { ...state.cvData, certifications: updatedCerts };
  state.cvData = updatedCv;
  syncAllToPermanentStorage(updatedCv, false);
  showResumeNotice('Gambar sertifikat telah dihapus.');
}

// ============================================================================
// Blog Section
// ============================================================================

function renderBlogBanner() {
  const el = document.getElementById('blog-published-banner');
  if (!el) return;
  if (!state.blogPublishedTitle) {
    el.classList.add('hidden');
    el.innerHTML = '';
    return;
  }
  el.classList.remove('hidden');
  el.innerHTML = `
    <div class="notice-banner-left">
      ${renderIcon('check-circle', 'icon text-accent')}
      <span>Tulisan baru <strong>&ldquo;${escapeHtml(state.blogPublishedTitle)}&rdquo;</strong> berhasil diterbitkan ke halaman blog.</span>
    </div>
    <button type="button" id="close-blog-banner-btn" class="btn btn-ghost-sm">Tutup</button>
  `;
  document.getElementById('close-blog-banner-btn')?.addEventListener('click', () => {
    state.blogPublishedTitle = null;
    renderBlogBanner();
  });
}

function renderBlogWriter() {
  const container = document.getElementById('blog-writer-container');
  const label = document.getElementById('toggle-blog-writer-label');
  if (label) {
    label.textContent = state.isWriteBlogOpen ? 'Tutup Editor Tulisan' : 'Tulis Pemikiran Baru';
  }
  if (!container) return;

  if (!state.isWriteBlogOpen) {
    container.classList.add('hidden');
    container.innerHTML = '';
    return;
  }

  const readMins = estimateReadTimeMinutes(state.blogDraftBody);
  container.classList.remove('hidden');
  container.innerHTML = `
    <div class="editor-panel">
      <div class="editor-header">
        <div>
          <h3 style="font-size:18px;font-weight:700;color:#141413">Tulis Pemikiran atau Artikel Baru</h3>
          <p style="font-size:12px;color:#575653;margin-top:2px">
            Estimasi waktu baca otomatis:
            <span id="live-read-minutes" class="font-mono" style="font-weight:600;color:#141413">${readMins} menit baca</span>
          </p>
        </div>
        <button type="button" id="close-blog-writer-x" class="icon-close-btn" aria-label="Tutup panel tulis pemikiran">
          ${renderIcon('x', 'icon')}
        </button>
      </div>

      <form id="blog-write-form" class="form-stack" novalidate>
        <div class="form-grid-3">
          <div class="form-span-2">
            <label for="blog-title-input" class="form-label">Judul Pemikiran / Artikel</label>
            <input id="blog-title-input" type="text" placeholder="Mis. Pengalaman Mengoptimalkan Kueri MySQL pada Aplikasi Sekolah" class="form-control" />
            <p id="blog-err-title" class="form-error ${state.blogFormErrors.title ? '' : 'hidden'}">${escapeHtml(state.blogFormErrors.title || '')}</p>
          </div>
          <div>
            <label for="blog-category-input" class="form-label">Topik Pembahasan</label>
            <select id="blog-category-input" class="form-control">
              <option value="Rekayasa Perangkat Lunak">Rekayasa Perangkat Lunak</option>
              <option value="Data Mining & AI">Data Mining &amp; AI</option>
              <option value="UI/UX & Desain">UI/UX &amp; Desain</option>
              <option value="Catatan Karier">Catatan Karier</option>
            </select>
          </div>
        </div>

        <div>
          <label for="blog-excerpt-input" class="form-label">Ringkasan Singkat (Kutipan Pembuka)</label>
          <input id="blog-excerpt-input" type="text" placeholder="Satu kalimat pengantar yang merangkum inti gagasan Anda..." class="form-control" />
          <p id="blog-err-excerpt" class="form-error ${state.blogFormErrors.excerpt ? '' : 'hidden'}">${escapeHtml(state.blogFormErrors.excerpt || '')}</p>
        </div>

        <div>
          <label for="blog-body-input" class="form-label">Isi Pemikiran Lengkap (Pisahkan paragraf dengan baris baru)</label>
          <textarea id="blog-body-input" rows="5" placeholder="Tuliskan gagasan, analisis teknis, atau refleksi pengalaman Anda di sini..." class="form-control">${escapeHtml(state.blogDraftBody)}</textarea>
          <p id="blog-err-bodyText" class="form-error ${state.blogFormErrors.bodyText ? '' : 'hidden'}">${escapeHtml(state.blogFormErrors.bodyText || '')}</p>
        </div>

        <div class="form-footer">
          <button type="button" id="cancel-blog-write-btn" class="btn btn-ghost-sm">Batal</button>
          <button type="submit" class="btn btn-primary-sm" style="padding:10px 20px">Terbitkan Tulisan</button>
        </div>
      </form>
    </div>
  `;

  const closeWriter = () => {
    state.isWriteBlogOpen = false;
    state.blogFormErrors = {};
    renderBlogWriter();
  };

  document.getElementById('close-blog-writer-x')?.addEventListener('click', closeWriter);
  document.getElementById('cancel-blog-write-btn')?.addEventListener('click', closeWriter);

  document.getElementById('blog-body-input')?.addEventListener('input', (e) => {
    state.blogDraftBody = e.target.value;
    const badge = document.getElementById('live-read-minutes');
    if (badge) {
      badge.textContent = `${estimateReadTimeMinutes(state.blogDraftBody)} menit baca`;
    }
  });

  document.getElementById('blog-write-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('blog-title-input')?.value || '';
    const category = document.getElementById('blog-category-input')?.value || 'Rekayasa Perangkat Lunak';
    const excerpt = document.getElementById('blog-excerpt-input')?.value || '';
    const bodyText = document.getElementById('blog-body-input')?.value || '';

    const validation = validateNewBlogPost({ title, category, excerpt, bodyText });
    if (!validation.valid) {
      state.blogFormErrors = validation.errors;
      ['title', 'excerpt', 'bodyText'].forEach((field) => {
        const errEl = document.getElementById(`blog-err-${field}`);
        if (errEl) {
          errEl.textContent = validation.errors[field] || '';
          errEl.classList.toggle('hidden', !validation.errors[field]);
        }
      });
      return;
    }

    const paragraphs = bodyText
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);

    const today = new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });

    const newPost = {
      id: `blog-${Date.now()}`,
      title: title.trim(),
      slug: title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      category,
      publishedAt: today,
      readTimeMinutes: estimateReadTimeMinutes(bodyText),
      excerpt: excerpt.trim(),
      content: paragraphs,
      featured: false,
    };

    state.blogPosts = [newPost, ...state.blogPosts];
    writeLocalJson(STORAGE_KEYS.BLOG, state.blogPosts);
    state.blogPublishedTitle = newPost.title;
    state.blogDraftBody = '';
    state.blogFormErrors = {};
    state.isWriteBlogOpen = false;
    renderBlogBanner();
    renderBlogWriter();
    renderBlogSection();
  });
}

function renderBlogSection() {
  const tabsEl = document.getElementById('blog-category-tabs');
  const gridContainer = document.getElementById('blog-grid-container');
  if (!tabsEl || !gridContainer) return;

  tabsEl.innerHTML = BLOG_CATEGORIES.map((cat) => {
    const active = state.blogCategory === cat;
    return `
      <button
        type="button"
        role="tab"
        aria-selected="${active}"
        class="tab-btn ${active ? 'is-active' : ''}"
        data-blog-cat="${escapeHtml(cat)}"
      >
        ${escapeHtml(cat)}
      </button>
    `;
  }).join('');

  tabsEl.querySelectorAll('[data-blog-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.blogCategory = btn.getAttribute('data-blog-cat') || 'Semua';
      renderBlogSection();
    });
  });

  const filtered = filterBlogPosts(state.blogPosts, state.blogCategory, state.blogSearch);

  if (filtered.length === 0) {
    gridContainer.innerHTML = `
      <div class="empty-state">
        <p class="empty-state-title">Tidak ada tulisan yang sesuai dengan pencarian Anda.</p>
        <button type="button" id="reset-blog-filter-btn" class="btn btn-primary-sm" style="margin-top:8px">
          Tampilkan Semua Tulisan
        </button>
      </div>
    `;
    document.getElementById('reset-blog-filter-btn')?.addEventListener('click', () => {
      state.blogCategory = 'Semua';
      state.blogSearch = '';
      const searchEl = document.getElementById('blog-search');
      if (searchEl) searchEl.value = '';
      renderBlogSection();
    });
    return;
  }

  const cardsHtml = filtered
    .map(
      (post, idx) => `
      <article class="blog-card">
        <div>
          <div class="meta-line">
            <span class="meta-index">0${idx + 1}</span>
            <span aria-hidden="true">·</span>
            <span>${escapeHtml(post.category)}</span>
            <span aria-hidden="true">·</span>
            <span>${escapeHtml(post.publishedAt)}</span>
            <span aria-hidden="true">·</span>
            <span class="font-mono tabular-nums">${escapeHtml(post.readTimeMinutes)} mnt baca</span>
          </div>

          <h3 class="blog-title">${escapeHtml(post.title)}</h3>
          <p class="blog-excerpt text-justify">${escapeHtml(post.excerpt)}</p>
        </div>

        <div class="blog-card-footer">
          <button type="button" class="btn-link" data-open-blog="${escapeHtml(post.id)}">
            ${renderIcon('book-open', 'icon icon-sm')}
            <span>Baca Selengkapnya</span>
            ${renderIcon('arrow-up-right', 'icon icon-sm')}
          </button>
        </div>
      </article>
    `
    )
    .join('');

  gridContainer.innerHTML = `<div class="blog-grid">${cardsHtml}</div>`;

  gridContainer.querySelectorAll('[data-open-blog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeBlogId = btn.getAttribute('data-open-blog');
      renderModals();
    });
  });
}

// ============================================================================
// Contact Section
// ============================================================================

function renderContact() {
  const container = document.getElementById('contact-container');
  if (!container) return;
  const cv = state.cvData;

  const socialsHtml = cv.socials
    .map((soc) => {
      const safeUrl = isSafeUrl(soc.url) ? escapeHtml(soc.url) : '#';
      return `
        <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="social-card">
          <div>
            <div class="social-card-title">
              ${escapeHtml(soc.platform)}
              <span class="social-card-handle">· ${escapeHtml(soc.handle)}</span>
            </div>
            <p class="social-card-desc text-justify">${escapeHtml(soc.description)}</p>
          </div>
          ${renderIcon('external-link', 'icon')}
        </a>
      `;
    })
    .join('');

  const submissionsHtml =
    state.submissions.length > 0
      ? `
        <div class="surface-card">
          <h4 class="font-mono" style="font-size:12px;font-weight:600;color:#141413">
            RIWAYAT PESAN TERKIRIM (${state.submissions.length})
          </h4>
          <div class="submissions-list">
            ${state.submissions
              .map(
                (item) => `
              <div class="submission-item">
                <div class="submission-head">
                  <span>${escapeHtml(item.subject)}</span>
                  <span class="font-mono" style="color:#575653">${escapeHtml(item.createdAt)}</span>
                </div>
                <p class="submission-meta">Dari: ${escapeHtml(item.name)} (${escapeHtml(item.email)})</p>
                <p class="submission-body">${escapeHtml(item.message)}</p>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `
      : '';

  const noticeHtml = state.contactNotice
    ? `
      <div role="status" class="notice-banner notice-banner--soft">
        <span>Terima kasih! Pesan Anda telah tercatat dan siap ditindaklanjuti melalui <strong>${escapeHtml(cv.email)}</strong>.</span>
        <button type="button" id="close-contact-notice-btn" class="btn btn-ghost-sm">Tutup</button>
      </div>
    `
    : '';

  container.innerHTML = `
    <div class="contact-grid">
      <div class="contact-left">
        <div class="surface-card">
          <h3 style="font-size:16px;font-weight:700;color:#141413">Saluran Komunikasi Langsung</h3>
          <div class="direct-contact-list">
            <div class="direct-contact-row">
              <div class="direct-contact-val">
                ${renderIcon('mail', 'icon text-accent')}
                <a href="mailto:${escapeHtml(cv.email)}">${escapeHtml(cv.email)}</a>
              </div>
              <button type="button" id="copy-email-btn" class="copy-btn">
                ${
                  state.copiedEmail
                    ? `${renderIcon('check', 'icon icon-xs')}<span>Tersalin</span>`
                    : `${renderIcon('copy', 'icon icon-xs')}<span>Salin</span>`
                }
              </button>
            </div>

            <div class="direct-contact-row">
              <div class="direct-contact-val">
                ${renderIcon('phone', 'icon text-accent')}
                <a href="https://wa.me/6281259556172" target="_blank" rel="noopener noreferrer" class="font-mono tabular-nums">
                  ${escapeHtml(cv.phone)} (WhatsApp)
                </a>
              </div>
            </div>

            <div class="direct-contact-row">
              <div class="direct-contact-val">
                ${renderIcon('map-pin', 'icon text-accent')}
                <span>${escapeHtml(cv.location)}</span>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3 class="social-dir-heading">INTEGRASI MEDIA SOSIAL &amp; PROFIL KODE</h3>
          <div class="social-dir-grid">${socialsHtml}</div>
        </div>
      </div>

      <div class="contact-right">
        <div class="surface-card surface-card--lg">
          <h3 style="font-size:18px;font-weight:700;color:#141413;margin-bottom:4px">Kirim Pesan kepada Roihan</h3>
          <p style="font-size:12px;color:#575653;margin-bottom:24px">
            Isi formulir di bawah ini untuk mendiskusikan tawaran pekerjaan, proyek kolaborasi, atau pertanyaan teknis.
          </p>

          ${noticeHtml}

          <form id="contact-form" class="form-stack" novalidate>
            <div class="form-grid-2">
              <div>
                <label for="contact-name" class="form-label">Nama Lengkap</label>
                <input id="contact-name" type="text" value="${escapeHtml(state.contactDraft.name)}" placeholder="Nama Anda atau Perusahaan" class="form-control" />
                ${state.contactErrors.name ? `<p class="form-error">${escapeHtml(state.contactErrors.name)}</p>` : ''}
              </div>

              <div>
                <label for="contact-email" class="form-label">Alamat Email</label>
                <input id="contact-email" type="email" value="${escapeHtml(state.contactDraft.email)}" placeholder="nama@perusahaan.com" class="form-control" />
                ${state.contactErrors.email ? `<p class="form-error">${escapeHtml(state.contactErrors.email)}</p>` : ''}
              </div>
            </div>

            <div>
              <label for="contact-subject" class="form-label">Subjek Diskusi</label>
              <input id="contact-subject" type="text" value="${escapeHtml(state.contactDraft.subject)}" placeholder="Mis. Rekrutmen Full-Stack Developer / Proyek Aplikasi Mobile" class="form-control" />
              ${state.contactErrors.subject ? `<p class="form-error">${escapeHtml(state.contactErrors.subject)}</p>` : ''}
            </div>

            <div>
              <label for="contact-message" class="form-label">Pesan Lengkap</label>
              <textarea id="contact-message" rows="4" placeholder="Tuliskan detail kebutuhan proyek atau jadwal diskusi..." class="form-control">${escapeHtml(state.contactDraft.message)}</textarea>
              ${state.contactErrors.message ? `<p class="form-error">${escapeHtml(state.contactErrors.message)}</p>` : ''}
            </div>

            <div class="form-footer form-footer--between">
              <span style="font-size:12px;color:#575653">Waktu respons rata-rata: &lt; 24 jam kerja</span>
              <button type="submit" class="btn btn-primary-sm" style="padding:12px 24px">
                ${renderIcon('send', 'icon icon-sm')}
                <span>Kirim Pesan Sekarang</span>
              </button>
            </div>
          </form>
        </div>

        ${submissionsHtml}
      </div>
    </div>
  `;

  document.getElementById('copy-email-btn')?.addEventListener('click', () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(state.cvData.email).catch(() => {});
    }
    state.copiedEmail = true;
    renderContact();
    setTimeout(() => {
      state.copiedEmail = false;
      renderContact();
    }, 2500);
  });

  document.getElementById('close-contact-notice-btn')?.addEventListener('click', () => {
    state.contactNotice = false;
    renderContact();
  });

  document.getElementById('contact-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('contact-name')?.value || '';
    const email = document.getElementById('contact-email')?.value || '';
    const subject = document.getElementById('contact-subject')?.value || '';
    const message = document.getElementById('contact-message')?.value || '';

    state.contactDraft = { name, email, subject, message };
    const validation = validateContactForm(state.contactDraft);

    if (!validation.valid) {
      state.contactErrors = validation.errors;
      renderContact();
      return;
    }

    const newItem = {
      id: `msg-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
      createdAt: new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    state.submissions = [newItem, ...state.submissions];
    writeLocalJson(STORAGE_KEYS.SUBMISSIONS, state.submissions);
    state.contactDraft = { name: '', email: '', subject: '', message: '' };
    state.contactErrors = {};
    state.contactNotice = true;
    renderContact();
  });
}

// ============================================================================
// Modals Renderer (Case Study, Add Project, Cert Lightbox, CV Preview, Blog Reader)
// ============================================================================

function closeAllModals() {
  state.activeProjectId = null;
  state.isAddProjectOpen = false;
  state.projectFormErrors = {};
  state.activeCertId = null;
  state.isCvPreviewOpen = false;
  state.activeBlogId = null;
  renderModals();
}

function renderModals() {
  const root = document.getElementById('modal-root');
  if (!root) return;

  // 1. Project Case Study Lightbox
  if (state.activeProjectId) {
    const proj = state.projects.find((p) => p.id === state.activeProjectId);
    if (proj) {
      const photosHtml =
        Array.isArray(proj.images) && proj.images.length > 0
          ? `
          <div style="padding-top:16px;border-top:1px solid #E5E4DF">
            <h4 class="modal-sub-label text-accent">DOKUMENTASI KEGIATAN PELATIHAN (${proj.images.length} FOTO)</h4>
            <div class="modal-gallery-grid">
              ${proj.images
                .map(
                  (img) => `
                <figure class="modal-figure">
                  <div class="modal-figure-img-wrap">
                    <img src="${escapeHtml(img.url)}" alt="${escapeHtml(img.caption)}" />
                  </div>
                  <figcaption class="modal-figcaption">
                    ${img.date ? `<div class="modal-figcaption-date">${escapeHtml(img.date)}</div>` : ''}
                    <p class="modal-figcaption-text">${escapeHtml(img.caption)}</p>
                  </figcaption>
                </figure>
              `
                )
                .join('')}
            </div>
          </div>
        `
          : '';

      root.innerHTML = `
        <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-project-title" data-modal-backdrop>
          <div class="modal-panel">
            <div class="modal-sticky-header">
              <div class="meta-line" style="margin:0">
                <span class="meta-index" style="font-weight:600">Proyek ${escapeHtml(proj.indexNumber)}</span>
                <span aria-hidden="true">·</span>
                <span>${escapeHtml(proj.category)}</span>
                <span aria-hidden="true">·</span>
                <span>${escapeHtml(proj.year)}</span>
              </div>
              <button type="button" class="btn btn-muted-sm" data-close-modal aria-label="Tutup detail proyek">
                <span>Tutup</span>
                ${renderIcon('x', 'icon icon-sm')}
              </button>
            </div>

            <div class="modal-body modal-stack">
              <div class="modal-artwork-wrap">${renderProjectArtwork(proj)}</div>

              <div>
                <h3 id="modal-project-title" style="font-size:24px;font-weight:700;color:#141413;margin-bottom:8px">
                  ${escapeHtml(proj.title)}
                </h3>
                <p style="font-size:14px;color:#575653">
                  Peran: <strong style="color:#141413">${escapeHtml(proj.role)}</strong> · Konteks: <strong style="color:#141413">${escapeHtml(proj.clientOrContext)}</strong>
                </p>
              </div>

              <div class="modal-section-split">
                <div>
                  <h4 class="modal-sub-label text-accent">TANTANGAN &amp; MASALAH</h4>
                  <p class="text-justify" style="font-size:14px;color:#33322F;line-height:1.65">${escapeHtml(proj.challenge)}</p>
                </div>
                <div>
                  <h4 class="modal-sub-label" style="color:#141413">SOLUSI &amp; IMPLEMENTASI</h4>
                  <p class="text-justify" style="font-size:14px;color:#33322F;line-height:1.65">${escapeHtml(proj.solution)}</p>
                </div>
              </div>

              <div style="padding-top:16px;border-top:1px solid #E5E4DF">
                <h4 class="modal-sub-label" style="color:#141413;margin-bottom:12px">HASIL &amp; METRIK KEBERHASILAN</h4>
                <ul class="exp-highlights">
                  ${proj.impactMetrics
                    .map(
                      (m, i) => `
                    <li class="exp-highlight-item">
                      <span class="highlight-num text-accent">0${i + 1}.</span>
                      <span>${escapeHtml(m)}</span>
                    </li>
                  `
                    )
                    .join('')}
                </ul>
              </div>

              ${photosHtml}

              <div style="padding-top:16px;border-top:1px solid #E5E4DF" class="tech-line">
                <strong>Teknologi: </strong>${escapeHtml(proj.techStack.join(' · '))}
              </div>
            </div>
          </div>
        </div>
      `;
      bindModalCloseHandlers(root);
      return;
    }
  }

  // 2. Add Project Modal
  if (state.isAddProjectOpen) {
    root.innerHTML = `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="add-project-modal-title" data-modal-backdrop>
        <div class="modal-panel modal-panel--sm modal-body">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:24px">
            <h3 id="add-project-modal-title" style="font-size:18px;font-weight:700;color:#141413">Tambah Proyek ke Galeri</h3>
            <button type="button" class="icon-close-btn" data-close-modal aria-label="Tutup formulir tambah proyek">
              ${renderIcon('x', 'icon')}
            </button>
          </div>

          <form id="add-project-form" class="form-stack" novalidate>
            <div>
              <label for="new-proj-title" class="form-label">Judul Proyek</label>
              <input id="new-proj-title" type="text" placeholder="Mis. Sistem Informasi Perpustakaan Kampus" class="form-control form-control--white" />
              <p id="proj-err-title" class="form-error hidden"></p>
            </div>

            <div class="form-grid-2">
              <div>
                <label for="new-proj-category" class="form-label">Kategori</label>
                <select id="new-proj-category" class="form-control form-control--white">
                  <option value="Full-Stack Web">Full-Stack Web</option>
                  <option value="Mobile & AI Forecasting">Mobile &amp; AI Forecasting</option>
                  <option value="UI/UX & Prototyping">UI/UX &amp; Prototyping</option>
                  <option value="Media & Videografi">Media &amp; Videografi</option>
                </select>
              </div>
              <div>
                <label for="new-proj-year" class="form-label">Tahun</label>
                <input id="new-proj-year" type="text" value="2026" class="form-control form-control--white" />
              </div>
            </div>

            <div>
              <label for="new-proj-subtitle" class="form-label">Subjudul Singkat</label>
              <input id="new-proj-subtitle" type="text" placeholder="Mis. Aplikasi web manajemen peminjaman buku terintegrasi" class="form-control form-control--white" />
              <p id="proj-err-subtitle" class="form-error hidden"></p>
            </div>

            <div>
              <label for="new-proj-summary" class="form-label">Ringkasan Solusi &amp; Fitur</label>
              <textarea id="new-proj-summary" rows="3" placeholder="Jelaskan fitur utama yang Anda bangun..." class="form-control form-control--white"></textarea>
              <p id="proj-err-summary" class="form-error hidden"></p>
            </div>

            <div>
              <label for="new-proj-tech" class="form-label">Teknologi (pisahkan dengan koma)</label>
              <input id="new-proj-tech" type="text" placeholder="Laravel, MySQL, Figma, CSS" class="form-control form-control--white" />
              <p id="proj-err-techStackText" class="form-error hidden"></p>
            </div>

            <div>
              <label for="new-proj-repo" class="form-label">Tautan GitHub / Demo</label>
              <input id="new-proj-repo" type="url" value="https://github.com/rhanarnt" class="form-control form-control--white" />
            </div>

            <div class="form-footer form-footer--bordered">
              <button type="button" class="btn btn-ghost-sm" data-close-modal>Batal</button>
              <button type="submit" class="btn btn-primary-sm">Simpan Proyek</button>
            </div>
          </form>
        </div>
      </div>
    `;

    bindModalCloseHandlers(root);
    document.getElementById('add-project-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('new-proj-title')?.value || '';
      const subtitle = document.getElementById('new-proj-subtitle')?.value || '';
      const category = document.getElementById('new-proj-category')?.value || 'Full-Stack Web';
      const year = document.getElementById('new-proj-year')?.value || '2026';
      const summary = document.getElementById('new-proj-summary')?.value || '';
      const techStackText = document.getElementById('new-proj-tech')?.value || '';
      const repoUrl = document.getElementById('new-proj-repo')?.value || '';

      const validation = validateNewProject({
        title,
        subtitle,
        category,
        role: 'Full-Stack Developer',
        year,
        summary,
        techStackText,
      });

      if (!validation.valid) {
        ['title', 'subtitle', 'summary', 'techStackText'].forEach((field) => {
          const errEl = document.getElementById(`proj-err-${field}`);
          if (errEl) {
            errEl.textContent = validation.errors[field] || '';
            errEl.classList.toggle('hidden', !validation.errors[field]);
          }
        });
        return;
      }

      const nextIndex = String(state.projects.length + 1).padStart(2, '0');
      const newProj = {
        id: `proj-custom-${Date.now()}`,
        indexNumber: nextIndex,
        title: title.trim(),
        subtitle: subtitle.trim(),
        category,
        year: year.trim() || '2026',
        role: 'Full-Stack Developer',
        clientOrContext: 'Proyek Portofolio Tambahan',
        featured: false,
        summary: summary.trim(),
        challenge:
          'Memastikan kebutuhan fungsional pengguna terpenuhi dengan tata letak yang bersih dan struktur data yang akurat.',
        solution: summary.trim(),
        impactMetrics: [
          'Arsitektur teruji dengan validasi input menyeluruh',
          'Desain antarmuka responsif di layar desktop dan seluler',
        ],
        techStack: techStackText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        liveUrl: repoUrl.trim() || 'https://github.com/rhanarnt',
        repoUrl: repoUrl.trim() || 'https://github.com/rhanarnt',
        visualTheme:
          category === 'Mobile & AI Forecasting'
            ? 'forecasting'
            : category === 'UI/UX & Prototyping'
              ? 'uiux-figma'
              : category === 'Media & Videografi'
                ? 'media-production'
                : 'gov-webapp',
      };

      state.projects = [newProj, ...state.projects];
      writeLocalJson(STORAGE_KEYS.PROJECTS, state.projects);
      state.isAddProjectOpen = false;
      renderProjectsSection();
      renderModals();
    });
    return;
  }

  // 3. Certificate Lightbox Modal
  if (state.activeCertId) {
    const cert = state.cvData.certifications.find((c) => c.id === state.activeCertId);
    if (cert) {
      const safeImg = cert.imageUrl && isSafeUrl(cert.imageUrl) ? escapeHtml(cert.imageUrl) : '';
      root.innerHTML = `
        <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="cert-lightbox-title" data-modal-backdrop>
          <div class="modal-panel modal-panel--md">
            <div class="modal-sticky-header" style="background:#fff">
              <div>
                <span class="font-mono text-accent" style="font-size:11px;font-weight:600">
                  ${escapeHtml(cert.category.toUpperCase())} · ${escapeHtml(cert.year)}
                </span>
                <h3 id="cert-lightbox-title" style="font-size:16px;font-weight:700;color:#141413">
                  ${escapeHtml(cert.title)}
                </h3>
              </div>
              <button type="button" class="icon-close-btn" data-close-modal aria-label="Tutup pratinjau sertifikat">
                ${renderIcon('x', 'icon')}
              </button>
            </div>

            <div class="modal-body modal-stack">
              ${
                safeImg
                  ? `<div class="cert-lightbox-stage"><img src="${safeImg}" alt="${escapeHtml(cert.title)}" /></div>`
                  : `
                <div class="cert-digital-card">
                  <div class="cert-digital-icon">${renderIcon('award', 'icon icon-lg')}</div>
                  <div class="font-mono" style="font-size:12px;letter-spacing:0.1em;color:#575653">BUKTI KOMPETENSI &amp; KREDENSIAL RESMI</div>
                  <h4 class="font-serif" style="font-size:28px;font-weight:600;color:#141413">${escapeHtml(cert.title)}</h4>
                  <p style="font-size:12px;color:#575653">Diberikan kepada <strong style="color:#141413">${escapeHtml(state.cvData.fullName)}</strong></p>
                  <div style="padding-top:14px;border-top:1px solid #EFECE6;font-size:12px;color:#33322F">
                    Penerbit: <strong>${escapeHtml(cert.issuer)}</strong> · Tahun: <strong class="font-mono">${escapeHtml(cert.year)}</strong>
                  </div>
                </div>
              `
              }

              <div class="form-footer form-footer--between">
                <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
                  <label class="btn btn-primary-sm" style="cursor:pointer">
                    ${renderIcon('image', 'icon icon-sm')}
                    <span>${safeImg ? 'Ganti Foto Sertifikat (.JPG/.PNG)' : 'Unggah Foto Sertifikat Asli (.JPG/.PNG)'}</span>
                    <input type="file" accept="image/*" class="sr-only" id="modal-cert-upload-input" />
                  </label>
                  ${
                    safeImg
                      ? `<button type="button" id="modal-cert-remove-btn" class="btn-link text-accent">Hapus Gambar</button>`
                      : ''
                  }
                </div>

                <button type="button" class="btn btn-muted-sm" style="padding:8px 16px" data-close-modal>
                  Selesai
                </button>
              </div>
            </div>
          </div>
        </div>
      `;

      bindModalCloseHandlers(root);
      document.getElementById('modal-cert-upload-input')?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const dataUrl = await processUploadedImage(file);
        updateExistingCertImage(cert.id, dataUrl);
      });
      document.getElementById('modal-cert-remove-btn')?.addEventListener('click', () => {
        removeCertImage(cert.id);
      });
      return;
    }
  }

  // 4. CV Document Preview Modal
  if (state.isCvPreviewOpen) {
    const cv = state.cvData;
    const featuredProjects = state.projects.slice(0, 3);
    root.innerHTML = `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="cv-preview-modal-title" data-modal-backdrop>
        <div class="modal-panel modal-panel--white">
          <div class="modal-sticky-header">
            <h3 id="cv-preview-modal-title" style="font-size:14px;font-weight:700;color:#141413">
              Pratinjau Resume Resmi — ${escapeHtml(cv.fullName)}
            </h3>
            <div style="display:flex;align-items:center;gap:8px">
              <button type="button" id="modal-cv-download-btn" class="btn btn-primary-sm">
                ${renderIcon('download', 'icon icon-sm')}
                <span>Unduh Berkas .PDF</span>
              </button>
              <button type="button" class="icon-close-btn" data-close-modal aria-label="Tutup pratinjau CV">
                ${renderIcon('x', 'icon')}
              </button>
            </div>
          </div>

          <div class="modal-body modal-body--doc cv-doc">
            <div class="cv-doc-header">
              <div>
                <h4 style="font-size:24px;font-weight:700;letter-spacing:-0.02em;color:#141413">${escapeHtml(cv.fullName)}</h4>
                <p style="font-size:12px;color:#33322F;margin-top:4px">
                  ${escapeHtml(cv.location)} &nbsp;|&nbsp; ${escapeHtml(cv.phone)} &nbsp;|&nbsp; ${escapeHtml(cv.email)}
                </p>
                <p style="font-size:12px;color:#575653;margin-top:2px">
                  linkedin.com/in/roihan-jaya-arianto-2453b0357 &nbsp;|&nbsp; GitHub: ${escapeHtml(cv.website)}
                </p>
              </div>
              <img src="${escapeHtml(cv.photoUrl)}" alt="${escapeHtml(cv.fullName)}" referrerpolicy="no-referrer" class="cv-doc-photo" />
            </div>

            <div>
              <h5 class="cv-doc-heading">Professional Summary</h5>
              <p class="text-justify" style="font-size:13px;color:#222220;line-height:1.65">${escapeHtml(cv.aboutBio)}</p>
            </div>

            <div>
              <h5 class="cv-doc-heading">Work Experience</h5>
              <div style="display:flex;flex-direction:column;gap:16px">
                ${cv.experiences
                  .map(
                    (exp) => `
                  <div>
                    <div class="cv-doc-row">
                      <span style="font-weight:700;font-size:13px">${escapeHtml(exp.organization)}</span>
                      <span style="font-size:12px;color:#575653">${escapeHtml(exp.location)}</span>
                    </div>
                    <div class="cv-doc-row" style="margin-top:2px">
                      <span style="font-weight:600;font-size:12px;color:#33322F">${escapeHtml(exp.role)} — ${escapeHtml(exp.type)}</span>
                      <span style="font-weight:600;font-size:12px">${escapeHtml(exp.period)}</span>
                    </div>
                    <ul class="cv-doc-bullets">
                      ${exp.highlights
                        .map(
                          (h) => `
                        <li class="cv-doc-bullet">
                          <span style="font-weight:700">•</span>
                          <span class="text-justify" style="flex:1">${renderBoldPrefixText(h)}</span>
                        </li>
                      `
                        )
                        .join('')}
                    </ul>
                  </div>
                `
                  )
                  .join('')}
              </div>
            </div>

            <div>
              <h5 class="cv-doc-heading">Project Experience</h5>
              <div style="display:flex;flex-direction:column;gap:14px">
                ${featuredProjects
                  .map(
                    (proj, idx) => `
                  <div>
                    <div class="cv-doc-row">
                      <span style="font-weight:700;font-size:13px">${escapeHtml(proj.title)}</span>
                      <span style="font-weight:600;font-size:12px">${escapeHtml(proj.category)} &nbsp;|&nbsp; ${escapeHtml(proj.year)}</span>
                    </div>
                    <div style="font-size:12px;color:#33322F;margin-top:2px">
                      <strong style="color:#141413">Teknologi:</strong> ${escapeHtml(proj.techStack.join(', '))}
                    </div>
                    <ul class="cv-doc-bullets">
                      <li class="cv-doc-bullet">
                        <span style="font-weight:700">•</span>
                        <span class="text-justify" style="flex:1">${escapeHtml(proj.summary)}</span>
                      </li>
                      ${
                        idx === 0 && proj.solution
                          ? `
                        <li class="cv-doc-bullet">
                          <span style="font-weight:700">•</span>
                          <span class="text-justify" style="flex:1">${escapeHtml(proj.solution)}</span>
                        </li>
                      `
                          : ''
                      }
                    </ul>
                  </div>
                `
                  )
                  .join('')}
              </div>
            </div>

            <div>
              <h5 class="cv-doc-heading">Education</h5>
              ${cv.education
                .map(
                  (edu) => `
                <div>
                  <div class="cv-doc-row">
                    <span style="font-weight:700;font-size:13px">${escapeHtml(edu.institution)}</span>
                    <span style="font-size:12px;color:#575653">${escapeHtml(edu.location)}</span>
                  </div>
                  <div class="cv-doc-row" style="margin-top:2px">
                    <span style="font-weight:600;font-size:12px;color:#33322F">${escapeHtml(edu.degree)} &nbsp;|&nbsp; ${escapeHtml(edu.gpaOrHonor)}</span>
                    <span style="font-weight:600;font-size:12px">${escapeHtml(edu.period)}</span>
                  </div>
                  <div class="cv-doc-bullet" style="margin-top:4px;font-size:13px;color:#222220">
                    <span style="font-weight:700">•</span>
                    <span class="text-justify" style="flex:1">${escapeHtml(edu.focus)}</span>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>

            <div>
              <h5 class="cv-doc-heading">Technical Skills</h5>
              <ul style="display:flex;flex-direction:column;gap:6px">
                ${cv.skills
                  .slice(0, 3)
                  .map(
                    (sg) => `
                  <li class="cv-doc-skill-row">
                    <div style="font-weight:700;color:#141413;display:flex;gap:8px">
                      <span>•</span><span>${escapeHtml(sg.group)}:</span>
                    </div>
                    <div class="text-justify" style="line-height:1.55">${escapeHtml(sg.items.join(', '))}.</div>
                  </li>
                `
                  )
                  .join('')}
              </ul>
            </div>

            <div>
              <h5 class="cv-doc-heading">Certifications &amp; Training</h5>
              <ul style="display:flex;flex-direction:column;gap:6px;font-size:13px;color:#222220">
                ${cv.certifications
                  .map(
                    (c) => `
                  <li class="cv-doc-row">
                    <div style="display:flex;gap:10px;align-items:flex-start">
                      <span style="font-weight:700">•</span>
                      <span><strong style="color:#141413">${escapeHtml(c.title)}</strong> — ${escapeHtml(c.issuer)}</span>
                    </div>
                    <span style="font-size:12px;font-weight:600;color:#141413">
                      ${c.category === 'Pelatihan & Kursus' ? 'Pelatihan Intensif' : 'Sertifikasi Profesi'} (${escapeHtml(c.year)})
                    </span>
                  </li>
                `
                  )
                  .join('')}
              </ul>
            </div>
          </div>
        </div>
      </div>
    `;

    bindModalCloseHandlers(root);
    document.getElementById('modal-cv-download-btn')?.addEventListener('click', handleDownloadPdf);
    return;
  }

  // 5. Blog Article Reader Modal
  if (state.activeBlogId) {
    const post = state.blogPosts.find((p) => p.id === state.activeBlogId);
    if (post) {
      root.innerHTML = `
        <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="reader-modal-title" data-modal-backdrop>
          <div class="modal-panel modal-panel--md">
            <div class="modal-sticky-header">
              <div class="meta-line" style="margin:0">
                <span>${escapeHtml(post.category)}</span>
                <span aria-hidden="true">·</span>
                <span>${escapeHtml(post.publishedAt)}</span>
                <span aria-hidden="true">·</span>
                <span class="font-mono tabular-nums">${escapeHtml(post.readTimeMinutes)} menit baca</span>
              </div>
              <button type="button" class="btn btn-muted-sm" data-close-modal aria-label="Tutup artikel">
                <span>Tutup</span>
                ${renderIcon('x', 'icon icon-sm')}
              </button>
            </div>

            <div class="modal-body modal-body--doc">
              <h3 id="reader-modal-title" style="font-size:28px;font-weight:700;color:#141413;line-height:1.22;margin-bottom:16px">
                ${escapeHtml(post.title)}
              </h3>
              <div style="font-size:12px;color:#575653;padding-bottom:24px;margin-bottom:24px;border-bottom:1px solid #E5E4DF">
                Ditulis oleh <strong style="color:#141413">${escapeHtml(state.cvData.fullName)}</strong> · Jember, Jawa Timur
              </div>
              <div class="reader-prose text-justify">
                ${post.content.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
              </div>
            </div>
          </div>
        </div>
      `;
      bindModalCloseHandlers(root);
      return;
    }
  }

  root.innerHTML = '';
}

function bindModalCloseHandlers(root) {
  root.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeAllModals);
  });
  const backdrop = root.querySelector('[data-modal-backdrop]');
  if (backdrop) {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        closeAllModals();
      }
    });
  }
}

// ============================================================================
// Bootstrap & Global Event Wiring
// ============================================================================

function initApp() {
  // Static shell event listeners
  document.querySelectorAll('[data-nav]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const id = link.getAttribute('data-nav') || 'top';
      if (id !== 'top') {
        state.activeSection = id;
        updateNavbarActiveState();
      }
      setMobileMenu(false);
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  document.getElementById('mobile-menu-toggle')?.addEventListener('click', () => {
    setMobileMenu(!state.mobileMenuOpen);
  });

  document.getElementById('nav-download-pdf')?.addEventListener('click', handleDownloadPdf);
  document.getElementById('resume-download-pdf')?.addEventListener('click', handleDownloadPdf);
  document.getElementById('footer-download-pdf')?.addEventListener('click', handleDownloadPdf);

  document.getElementById('open-add-project-btn')?.addEventListener('click', () => {
    state.isAddProjectOpen = true;
    renderModals();
  });

  document.getElementById('project-search')?.addEventListener('input', (e) => {
    state.projectSearch = e.target.value;
    renderProjectsSection();
  });

  document.getElementById('toggle-cv-editor-btn')?.addEventListener('click', () => {
    state.isEditingCv = !state.isEditingCv;
    renderResumeHeader();
    renderCvEditor();
  });

  document.getElementById('toggle-blog-writer-btn')?.addEventListener('click', () => {
    state.isWriteBlogOpen = !state.isWriteBlogOpen;
    renderBlogWriter();
  });

  document.getElementById('blog-search')?.addEventListener('input', (e) => {
    state.blogSearch = e.target.value;
    renderBlogSection();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllModals();
      setMobileMenu(false);
    }
  });

  // Active section scroll spy
  const sectionIds = ['proyek', 'resume', 'blog', 'kontak'];
  if (typeof IntersectionObserver !== 'undefined') {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            state.activeSection = entry.target.id;
            updateNavbarActiveState();
          }
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0 }
    );
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }

  // Initial render
  renderHero();
  renderProjectsSection();
  renderResumeHeader();
  renderResumeNotice();
  renderCvEditor();
  renderResumeContent();
  renderBlogBanner();
  renderBlogWriter();
  renderBlogSection();
  renderContact();
  updateNavbarActiveState();

  // Hydrate and sync with IndexedDB & server disk
  hydratePermanentStorage();
}

document.addEventListener('DOMContentLoaded', initApp);
