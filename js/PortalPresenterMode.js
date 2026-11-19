class PortalPresenterMode {
  static _active = false;
  static _stepIdx = 0;
  static _keyHandler = null;

  static getBeats() {
    return [
      {
        id: 'hero',
        title: '1. Situation & Living Story',
        caption: 'Everything in one calm front door: Nov 2026 Chico stability, Stella custody context & career record.',
        run: () => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      },
      {
        id: 'svg_map',
        title: '2. Interactive Spatial SVG',
        caption: 'Hover to trace cross-links, expand [+] sub-items inline, or pop out the full Workspace Stage.',
        run: (portalApp) => {
          const box = document.getElementById('pt-hero-constellation-box');
          box?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      },
      {
        id: 'prompt_cart',
        title: '3. AI Prompt Cart & Token Budget',
        caption: 'Visitors pick L1/L2/L3 depth per topic and watch live estimated tokens before pasting into any AI.',
        run: (portalApp) => {
          if (typeof PortalPromptCart !== 'undefined') PortalPromptCart.openModal(portalApp);
        }
      },
      {
        id: 'glowtunes',
        title: '4. Apps Wonderland & GlowTunes',
        caption: 'Run GlowTunes (AardvarkPlaylist) and interactive apps right inside Portal without losing your place.',
        run: () => {
          document.getElementById('pt-prompt-cart-modal')?.remove();
          const sec = document.querySelector('[data-block-id="portal_apps_wonderland"]');
          sec?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      },
      {
        id: 'glb_accudraw',
        title: '5. .GLB 3D Showroom + AccuDraw',
        caption: 'Import .glb cars & 3D objects right inside the document and move/snap them with the AccuDraw compass.',
        run: () => {
          const btn = document.getElementById('pt-arcade-launch-glb_showroom');
          if (btn) btn.click();
        }
      },
      {
        id: 'comments',
        title: '6. Comment on Anything',
        caption: 'Click 💬 Comment on any card, SVG node, or page element to post discussion notes or AI directives.',
        run: (portalApp) => {
          portalApp.startCommentOnAnythingMode();
        }
      },
      {
        id: 'clone',
        title: '7. Build Your Own Living Portal',
        caption: 'Show viewers how anyone can organize their story, live apps, and AI context in one place.',
        run: (portalApp) => {
          if (portalApp.aardvark?.isActive) portalApp.startCommentOnAnythingMode();
          document.getElementById('pt-clone-pattern-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    ];
  }

  static toggle(portalApp) {
    if (this._active) this.stop();
    else this.start(portalApp);
  }

  static start(portalApp) {
    this._active = true;
    this._stepIdx = 0;
    const beats = this.getBeats();

    document.getElementById('pt-presenter-rail')?.remove();
    const rail = makeElement('div', {
      id: 'pt-presenter-rail',
      'data-aardvark-ignore': 'true',
      style: {
        position: 'fixed', bottom: '18px', left: '18px', zIndex: '9850',
        background: 'rgba(6, 10, 19, 0.96)', border: '1.5px solid #c084fc',
        borderRadius: '14px', padding: '10px 14px', maxWidth: 'min(440px, 92vw)',
        boxShadow: '0 20px 54px rgba(0,0,0,0.88), 0 0 26px rgba(192, 132, 252, 0.25)',
        backdropFilter: 'blur(16px)', display: 'flex', flexDirection: 'column', gap: '6px',
        fontFamily: 'var(--pt-sans, system-ui, sans-serif)', color: '#f1f5f9'
      }
    });

    const titleEl = makeElement('strong', { style: { fontFamily: 'var(--pt-mono)', fontSize: '11.5px', color: '#c084fc' } });
    const capEl = makeElement('div', { style: { fontSize: '12px', color: '#cbd5e1', lineHeight: '1.45' } });

    const syncBeat = (idx) => {
      this._stepIdx = Math.max(0, Math.min(beats.length - 1, idx));
      const b = beats[this._stepIdx];
      titleEl.textContent = `🎬 PRESENTER • ${b.title}`;
      capEl.textContent = b.caption;
      b.run(portalApp);
    };

    rail.append(
      makeElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' } }, [
        titleEl,
        makeElement('div', { style: { display: 'flex', gap: '4px' } }, [
          makeElement('button', { className: 'pt-btn', style: { padding: '3px 8px', fontSize: '10.5px' }, onclick: () => syncBeat(this._stepIdx - 1) }, '◀'),
          makeElement('button', { className: 'pt-btn pt-btn-purple', style: { padding: '3px 8px', fontSize: '10.5px' }, onclick: () => syncBeat(this._stepIdx + 1) }, '▶'),
          makeElement('button', { className: 'pt-btn', style: { padding: '3px 8px', fontSize: '10.5px', color: '#f87171' }, onclick: () => this.stop() }, '✕')
        ])
      ]),
      capEl
    );

    document.body.appendChild(rail);
    syncBeat(0);

    this._keyHandler = (e) => {
      if (!this._active || e.target?.tagName === 'INPUT' || e.target?.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') { e.preventDefault(); syncBeat(this._stepIdx + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); syncBeat(this._stepIdx - 1); }
      else if (e.key === 'Escape') this.stop();
    };
    window.addEventListener('keydown', this._keyHandler);
  }

  static stop() {
    this._active = false;
    document.getElementById('pt-presenter-rail')?.remove();
    if (this._keyHandler) {
      window.removeEventListener('keydown', this._keyHandler);
      this._keyHandler = null;
    }
  }

  static renderCloneSection(portalApp) {
    const steps = [
      { n: '01', col: '#00f2fe', title: 'Organize Your Story & Privacy', desc: 'Structure personal, career, or project chapters in clean JS/Markdown with SensitiveContextGate.' },
      { n: '02', col: '#c084fc', title: 'Map It in an Expandable SVG', desc: 'Turn scattered links into a clickable visual constellation where everything connects.' },
      { n: '03', col: '#34d399', title: 'Embed Live Apps & .GLB 3D', desc: 'Feature your actual music, drawing tools, or 3D models right inside the living page.' },
      { n: '04', col: '#fbbf24', title: 'Export with a Token Cart', desc: 'Let family, reviewers, or AIs pick exact chunks with live token budgets in seconds.' }
    ];

    return makeElement('section', {
      id: 'pt-clone-pattern-section',
      className: 'pt-highlights-wrap',
      'data-block-id': 'portal_build_your_own',
      style: { borderColor: 'rgba(192, 132, 252, 0.35)' }
    }, [
      makeElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' } }, [
        makeElement('div', {}, [
          makeElement('strong', { style: { fontFamily: 'var(--pt-mono)', fontSize: '12.5px', color: '#c084fc', letterSpacing: '0.05em' } }, '🪞 BUILD YOUR OWN LIVING PORTAL — WHY THIS PATTERN WORKS FOR ANYONE'),
          makeElement('div', { style: { fontSize: '12px', color: '#94a3b8', marginTop: '2px' } }, 'No proprietary SaaS lock-in: plain HTML, ES6 modules, GitHub Pages, and Luno AI editing.')
        ]),
        makeElement('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } }, [
          makeElement('button', {
            className: 'pt-btn pt-btn-purple',
            onclick: () => this.toggle(portalApp)
          }, '🎬 Start Presenter Tour'),
          makeElement('a', {
            href: PortalData.resolveAppUrl('Luno'), target: '_blank', rel: 'noopener noreferrer', className: 'pt-btn pt-btn-cyan'
          }, '🌙 Open Luno Workspace ↗')
        ])
      ]),
      makeElement('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' } },
        steps.map(s => makeElement('div', {
          className: 'pt-highlight-card',
          style: { borderTop: `3px solid ${s.col}` }
        }, [
          makeElement('div', {}, [
            makeElement('span', { style: { fontFamily: 'var(--pt-mono)', fontSize: '11px', fontWeight: '800', color: s.col } }, `STEP ${s.n}`),
            makeElement('strong', { style: { display: 'block', fontSize: '13.5px', color: '#f8fafc', margin: '4px 0' } }, s.title),
            makeElement('div', { style: { fontSize: '12px', color: '#cbd5e1', lineHeight: '1.48' } }, s.desc)
          ])
        ]))
      )
    ]);
  }
}

globalThis.PortalPresenterMode = PortalPresenterMode;
if (typeof module !== 'undefined' && module.exports) module.exports = PortalPresenterMode;