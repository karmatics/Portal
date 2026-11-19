class PortalThemeStudio {
  static STORAGE_KEY = 'pt_theme_studio_v1';

  static THEMES = [
    {
      id: 'obsidian',
      name: '🌌 Obsidian Telemetry',
      isLight: false,
      drTheme: 'dark',
      bg: '#060911',
      surface: '#0b101b',
      card: '#0f1624',
      cardHover: '#131c2e',
      border: '#1e293b',
      text: '#f1f5f9',
      muted: '#94a3b8',
      subtle: '#64748b',
      accent: '#00f2fe',
      sky: '#38bdf8',
      emerald: '#10b981',
      amber: '#f59e0b',
      purple: '#c084fc',
      rose: '#f43f5e'
    },
    {
      id: 'blueprint',
      name: '📐 Drafting Blueprint',
      isLight: false,
      drTheme: 'blueprint',
      bg: '#08172e',
      surface: '#0d2140',
      card: '#112a52',
      cardHover: '#163464',
      border: '#244b82',
      text: '#eef6ff',
      muted: '#b2cef0',
      subtle: '#77a0d4',
      accent: '#38bdf8',
      sky: '#7dd3fc',
      emerald: '#34d399',
      amber: '#fbbf24',
      purple: '#c4b5fd',
      rose: '#fb7185'
    },
    {
      id: 'daylight',
      name: '☀️ Archival Daylight',
      isLight: true,
      drTheme: 'dark',
      bg: '#f5f1e8',
      surface: '#ffffff',
      card: '#fcfaf5',
      cardHover: '#f3ede0',
      border: '#d6ccba',
      text: '#111827',
      muted: '#475569',
      subtle: '#64748b',
      accent: '#0284c7',
      sky: '#0369a1',
      emerald: '#059669',
      amber: '#d97706',
      purple: '#7c3aed',
      rose: '#e11d48'
    },
    {
      id: 'glowtunes',
      name: '🎹 GlowTunes Synth',
      isLight: false,
      drTheme: 'dark',
      bg: '#080412',
      surface: '#110924',
      card: '#170d30',
      cardHover: '#201342',
      border: '#341e66',
      text: '#faf5ff',
      muted: '#c4b5fd',
      subtle: '#8b5cf6',
      accent: '#f472b6',
      sky: '#22d3ee',
      emerald: '#34d399',
      amber: '#fbbf24',
      purple: '#c084fc',
      rose: '#fb7185'
    },
    {
      id: 'phosphor',
      name: '📟 Phosphor CRT',
      isLight: false,
      drTheme: 'phosphor',
      bg: '#030b05',
      surface: '#061409',
      card: '#081b0c',
      cardHover: '#0c2612',
      border: '#154722',
      text: '#d8ffe2',
      muted: '#86efac',
      subtle: '#4ade80',
      accent: '#34d399',
      sky: '#2dd4bf',
      emerald: '#10b981',
      amber: '#fbbf24',
      purple: '#a78bfa',
      rose: '#fb7185'
    }
  ];

  static DEFAULT_STATE = {
    themeId: 'obsidian',
    fontScale: 100,
    glowLevel: 70,
    radius: 12,
    showGrid: true
  };

  static getState() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (raw) return { ...this.DEFAULT_STATE, ...JSON.parse(raw) };
    } catch (e) {}
    return { ...this.DEFAULT_STATE };
  }

  static saveState(partial) {
    const next = { ...this.getState(), ...(partial || {}) };
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(next));
    } catch (e) {}
    this.applySavedTheme(next);
    window.dispatchEvent(new CustomEvent('portal-theme-updated', { detail: next }));
    return next;
  }

  static getThemeById(id) {
    return this.THEMES.find(t => t.id === id) || this.THEMES[0];
  }

  static applySavedTheme(overrideState = null) {
    const st = overrideState || this.getState();
    const t = this.getThemeById(st.themeId);
    const glowAlpha = (Math.max(0, Math.min(120, Number(st.glowLevel) || 0)) / 100) * 0.28;
    const rad = Math.max(4, Math.min(22, Number(st.radius) || 12));
    const scale = Math.max(88, Math.min(122, Number(st.fontScale) || 100));

    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.remove('pt-theme-obsidian', 'pt-theme-blueprint', 'pt-theme-daylight', 'pt-theme-glowtunes', 'pt-theme-phosphor');
      document.body.classList.add(`pt-theme-${t.id}`);
      if (!t.isLight && t.drTheme) {
        try { localStorage.setItem('dr_theme', t.drTheme); } catch (e) {}
      }
    }

    const gridCss = st.showGrid
      ? (t.isLight
          ? 'background-image: radial-gradient(rgba(15, 23, 42, 0.08) 1px, transparent 1px); background-size: 24px 24px;'
          : 'background-image: radial-gradient(rgba(148, 163, 184, 0.1) 1px, transparent 1px); background-size: 26px 26px;')
      : 'background-image: none;';

    const daylightOverrides = t.isLight ? `
      body.pt-theme-daylight,
      body.pt-theme-daylight .pt-root {
        background-color: ${t.bg} !important;
        color: ${t.text} !important;
      }
      body.pt-theme-daylight .pt-topbar {
        background-color: rgba(255, 255, 255, 0.94) !important;
        border-bottom-color: ${t.border} !important;
      }
      body.pt-theme-daylight .pt-brand-title,
      body.pt-theme-daylight .pt-hero-h1,
      body.pt-theme-daylight .pt-card-title,
      body.pt-theme-daylight .pt-highlight-card strong {
        color: #0f172a !important;
      }
      body.pt-theme-daylight .pt-hero-p,
      body.pt-theme-daylight .pt-card-summary,
      body.pt-theme-daylight .pt-eco-pill span,
      body.pt-theme-daylight .pt-highlight-card div {
        color: #334155 !important;
      }
      body.pt-theme-daylight .pt-hero-subnote {
        background-color: #eef6ff !important;
        border-color: #bae6fd !important;
        color: #1e293b !important;
      }
      body.pt-theme-daylight .pt-hero,
      body.pt-theme-daylight .pt-card,
      body.pt-theme-daylight .pt-highlight-card,
      body.pt-theme-daylight .pt-eco-pill,
      body.pt-theme-daylight .pt-chapter-strip,
      body.pt-theme-daylight .pt-toolbar,
      body.pt-theme-daylight .pt-keys-panel,
      body.pt-theme-daylight .pt-highlights-wrap {
        background-color: ${t.surface} !important;
        border-color: ${t.border} !important;
        box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08) !important;
      }
      body.pt-theme-daylight .pt-chapter-pill,
      body.pt-theme-daylight .pt-btn,
      body.pt-theme-daylight .pt-tag,
      body.pt-theme-daylight .pt-chip {
        background-color: #f8fafc !important;
        color: #1e293b !important;
        border-color: #cbd5e1 !important;
      }
      body.pt-theme-daylight .pt-btn-cyan {
        background-color: #e0f2fe !important;
        color: #0369a1 !important;
        border-color: #38bdf8 !important;
      }
      body.pt-theme-daylight .pt-btn-emerald {
        background-color: #dcfce7 !important;
        color: #047857 !important;
        border-color: #34d399 !important;
      }
      body.pt-theme-daylight .pt-btn-amber {
        background-color: #fef3c7 !important;
        color: #b45309 !important;
        border-color: #f59e0b !important;
      }
      body.pt-theme-daylight .pt-btn-purple {
        background-color: #f3e8ff !important;
        color: #6d28d9 !important;
        border-color: #a855f7 !important;
      }
      body.pt-theme-daylight .pt-search {
        background-color: #ffffff !important;
        color: #0f172a !important;
        border-color: #cbd5e1 !important;
      }
      /* Keep embedded SVG & App Theater dark & razor-sharp inside Daylight paper */
      body.pt-theme-daylight .pt-hero-svg-shell,
      body.pt-theme-daylight .pt-hero-svg-shell * {
        color: #f1f5f9;
      }
      body.pt-theme-daylight .pt-hero-svg-shell .pt-btn {
        background-color: #0f172a !important;
        color: #e2e8f0 !important;
        border-color: #334155 !important;
      }
    ` : '';

    const css = `
      :root {
        --pt-bg: ${t.bg};
        --pt-surface: ${t.surface};
        --pt-card: ${t.card};
        --pt-card-hover: ${t.cardHover};
        --pt-border: ${t.border};
        --pt-text: ${t.text};
        --pt-muted: ${t.muted};
        --pt-subtle: ${t.subtle};
        --pt-cyan: ${t.accent};
        --pt-sky: ${t.sky};
        --pt-emerald: ${t.emerald};
        --pt-amber: ${t.amber};
        --pt-purple: ${t.purple};
        --pt-rose: ${t.rose};
        --pt-radius: ${rad}px;
        --pt-glow-alpha: ${glowAlpha.toFixed(3)};
      }
      .pt-root {
        background-color: var(--pt-bg) !important;
        color: var(--pt-text) !important;
        font-size: ${scale}%;
        ${gridCss}
      }
      .pt-hero, .pt-card, .pt-highlight-card, .pt-chapter-strip, .pt-toolbar, .pt-keys-panel, .pt-arcade-wrap {
        border-radius: var(--pt-radius) !important;
      }
      .pt-hero, .pt-hero-svg-shell {
        box-shadow: 0 18px 42px rgba(0,0,0,0.45), 0 0 28px rgba(0, 242, 254, var(--pt-glow-alpha)) !important;
      }
      ${daylightOverrides}
    `;

    if (typeof applyCss === 'function') {
      applyCss(css, 'PortalThemeStudioVars');
    }
  }

  static openPopover(portalApp, anchorBtn = null) {
    const existing = document.getElementById('pt-theme-popover');
    if (existing) {
      existing.remove();
      return;
    }

    const st = this.getState();
    const rect = anchorBtn ? anchorBtn.getBoundingClientRect() : { right: window.innerWidth - 20, bottom: 54 };

    const pop = makeElement('div', {
      id: 'pt-theme-popover',
      'data-aardvark-ignore': 'true',
      style: {
        position: 'fixed',
        top: `${Math.min(window.innerHeight - 420, Math.max(52, rect.bottom + 8))}px`,
        right: `${Math.max(12, Math.min(window.innerWidth - 340, window.innerWidth - rect.right))}px`,
        width: '328px',
        maxWidth: 'calc(100vw - 24px)',
        background: 'rgba(8, 13, 24, 0.98)',
        color: '#f1f5f9',
        border: '1.5px solid #00f2fe',
        borderRadius: '14px',
        padding: '14px',
        zIndex: '9800',
        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.88), 0 0 28px rgba(0, 242, 254, 0.22)',
        backdropFilter: 'blur(16px)',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        fontFamily: 'var(--pt-sans, system-ui, sans-serif)'
      }
    });

    const header = makeElement('div', {
      style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1e293b', paddingBottom: '8px' }
    }, [
      makeElement('strong', { style: { fontFamily: 'var(--pt-mono)', fontSize: '12px', color: '#00f2fe' } }, '🎨 PORTAL THEME & TWEAKS'),
      makeElement('button', {
        className: 'pt-btn',
        style: { padding: '2px 8px', fontSize: '10.5px' },
        onclick: () => pop.remove()
      }, '✕')
    ]);

    const presetGrid = makeElement('div', {
      style: { display: 'flex', flexDirection: 'column', gap: '6px' }
    },
      this.THEMES.map(theme => {
        const active = st.themeId === theme.id;
        return makeElement('button', {
          style: {
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '8px 10px', borderRadius: '8px', cursor: 'pointer',
            background: active ? 'rgba(0, 242, 254, 0.14)' : '#0b111f',
            border: `1.5px solid ${active ? theme.accent : '#1e293b'}`,
            color: '#f8fafc', fontFamily: 'var(--pt-mono)', fontSize: '11px', fontWeight: '700',
            textAlign: 'left'
          },
          onclick: () => {
            this.saveState({ themeId: theme.id });
            pop.remove();
            this.openPopover(portalApp, anchorBtn);
          }
        }, [
          makeElement('span', {}, theme.name),
          makeElement('span', { style: { display: 'inline-flex', gap: '4px', alignItems: 'center' } }, [
            makeElement('span', { style: { width: '10px', height: '10px', borderRadius: '50%', background: theme.bg, border: '1px solid #64748b' } }),
            makeElement('span', { style: { width: '10px', height: '10px', borderRadius: '50%', background: theme.accent } }),
            active ? makeElement('span', { style: { color: theme.accent, marginLeft: '4px' } }, '✓') : null
          ].filter(Boolean))
        ]);
      })
    );

    const makeSlider = (label, min, max, val, unit, onChange) => {
      const valLabel = makeElement('span', { style: { color: '#00f2fe', fontWeight: '800' } }, `${val}${unit}`);
      const input = makeElement('input', {
        type: 'range', min: String(min), max: String(max), value: String(val),
        style: { width: '100%', accentColor: '#00f2fe', cursor: 'pointer' },
        oninput: (e) => {
          const v = parseInt(e.target.value, 10);
          valLabel.textContent = `${v}${unit}`;
          onChange(v);
        }
      });
      return makeElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '3px' } }, [
        makeElement('div', { style: { display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--pt-mono)', fontSize: '10.5px', color: '#cbd5e1' } }, [
          makeElement('span', {}, label),
          valLabel
        ]),
        input
      ]);
    };

    const gridCheck = makeElement('input', {
      type: 'checkbox', checked: Boolean(st.showGrid),
      style: { accentColor: '#00f2fe', cursor: 'pointer' },
      onchange: (e) => this.saveState({ showGrid: e.target.checked })
    });

    const tweaksBox = makeElement('div', {
      style: { background: '#050810', border: '1px solid #1e293b', borderRadius: '8px', padding: '10px', display: 'flex', flexDirection: 'column', gap: '9px' }
    }, [
      makeSlider('Text Scale', 90, 118, st.fontScale, '%', v => this.saveState({ fontScale: v })),
      makeSlider('Glow Intensity', 0, 120, st.glowLevel, '%', v => this.saveState({ glowLevel: v })),
      makeSlider('Corner Radius', 4, 20, st.radius, 'px', v => this.saveState({ radius: v })),
      makeElement('label', { style: { display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--pt-mono)', fontSize: '10.5px', color: '#cbd5e1', cursor: 'pointer' } }, [
        gridCheck,
        makeElement('span', {}, 'Show Subtle Coordinate Grid')
      ])
    ]);

    const footer = makeElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } }, [
      makeElement('span', { style: { fontSize: '10px', color: '#64748b', fontFamily: 'var(--pt-mono)' } }, 'Saved in localStorage'),
      makeElement('button', {
        className: 'pt-btn',
        style: { padding: '4px 9px', fontSize: '10.5px' },
        onclick: () => {
          this.saveState({ ...this.DEFAULT_STATE });
          pop.remove();
          this.openPopover(portalApp, anchorBtn);
        }
      }, '↺ Reset')
    ]);

    pop.append(header, presetGrid, tweaksBox, footer);
    document.body.appendChild(pop);

    const onOutside = (e) => {
      if (!pop.contains(e.target) && e.target !== anchorBtn && !anchorBtn?.contains(e.target)) {
        pop.remove();
        document.removeEventListener('mousedown', onOutside);
      }
    };
    setTimeout(() => document.addEventListener('mousedown', onOutside), 60);
  }
}

globalThis.PortalThemeStudio = PortalThemeStudio;
if (typeof module !== 'undefined' && module.exports) module.exports = PortalThemeStudio;