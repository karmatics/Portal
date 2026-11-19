class PortalAppArcade {

  static getApps() {
      const u = (proj, hash = '') => PortalData.resolveAppUrl(proj, hash);
      const sub = (rel) => PortalData.resolveSubPath(rel);

      return [
        {
          id: 'glb_showroom',
          category: 'cad',
          featured: true,
          directMount: true,
          icon: '🚗',
          name: '.GLB 3D Showroom + AccuDraw (Ferrari & Dremel)',
          badge: 'DIRECT IN-PAGE 3D • REAL ACCUDRAW SLICES',
          accent: '#00f2fe',
          desc: 'Features your live Ferrari (.glb), Dremel (.glb) & Architectural Pad—move with AccuDraw constraints OR draw Rectangles, SmartLines, Curves & Circles snapped right onto the 3D models.',
          url: u('accuCad')
        },
        {
          id: 'glowtunes',
          category: 'music',
          featured: true,
          icon: '🎹',
          name: 'GlowTunes (AardvarkPlaylist)',
          badge: 'FALLING-NOTE PIANO & ROB\'S MIXTAPE',
          accent: '#f472b6',
          desc: 'YouTube playlist player & glowing falling-note piano-roll visualizer with Piano Songs (Billie Eilish, Taylor Swift, Sting) & Rob\'s MixTape.',
          url: u('AardvarkPlaylist')
        },
        {
          id: 'curvestudio',
          category: 'creative',
          icon: '〰️',
          name: 'Kinetic Curve & Markup Studio',
          badge: 'EVERYDAY SOCIAL MARKUP',
          accent: '#c084fc',
          desc: 'Drop or Ctrl+V paste any image, sketch with 32px kinetic smoothing, bend curves directly & copy PNG back.',
          url: u('QuoraToys')
        },
        {
          id: 'accucad_app',
          category: 'cad',
          icon: '🚀',
          name: 'AccuCAD 3D Workstation',
          badge: 'LIVE WEBGL DRAFTING',
          accent: '#38bdf8',
          desc: 'Interactive Three.js 3D CAD workspace with AccuDraw floating squircle compass, axis locks & tentative snapping.',
          url: u('accuCad')
        },
        {
          id: 'compass_lab',
          category: 'cad',
          icon: '🧭',
          name: 'AccuDraw Squircle Compass Lab',
          badge: 'STANDALONE 3D INSTRUMENT',
          accent: '#00f2fe',
          desc: 'Real-time 8-arc Square ↔ Squircle ↔ Circle morphing compass and X/Y axis lock pulse sandbox.',
          url: sub('Luno/CompassApp/index.html')
        },
        {
          id: 'cadplan_app',
          category: 'cad',
          icon: '📐',
          name: 'CadPlan Living Spec + 3D',
          badge: 'AGENT-READY BLUEPRINT',
          accent: '#0ea5e9',
          desc: '13-chapter architectural specification with live embedded 3D viewports & Rust/Wasm CAD integration guide.',
          url: u('CadPlan')
        },
        {
          id: 'econ_sim',
          category: 'writing',
          icon: '🤖',
          name: 'Economics of Automation',
          badge: 'INTERACTIVE SIMULATOR',
          accent: '#34d399',
          desc: 'Colony of 100,000 visual essay & live tax/Robot Dividend macroeconomic simulator.',
          url: u('EconomicsOfAutomation')
        },
        {
          id: 'luno_app',
          category: 'tools',
          icon: '🌙',
          name: 'Luno AI Workspace',
          badge: 'LIFE ORG & CODE ENGINE',
          accent: '#00f2fe',
          desc: 'Prompt compiler, Acorn AST surgical patcher, multi-repo Git sync & living document editor.',
          url: u('Luno')
        },
        {
          id: 'triblob_app',
          category: '3d',
          icon: '🫧',
          name: 'TriBlob 3D HDR Lab',
          badge: '3D PHYSICS & REFLECTIONS',
          accent: '#a78bfa',
          desc: 'Glossy Three.js simulation with HDR Venice Sunset environment reflections & organic physics.',
          url: u('TriBlob')
        },
        {
          id: 'teacup_app',
          category: '3d',
          icon: '☕',
          name: 'Utah Teacup 3D',
          badge: 'THREEJS LOADER SHOWCASE',
          accent: '#fbbf24',
          desc: 'Classic computer graphics Utah Teacup with real-time HDR lighting & reflection toggles.',
          url: u('teacup')
        },
        {
          id: 'lego_app',
          category: '3d',
          icon: '🧱',
          name: 'LegoDetective 3D',
          badge: '3D BRICK GAME',
          accent: '#f87171',
          desc: 'Saturated procedural 3D LEGO brick construction and interactive detective challenge.',
          url: u('LegoDetective')
        },
        {
          id: 'keycmd_app',
          category: 'tools',
          icon: '⌨️',
          name: 'KeyCommand Engine Lab',
          badge: 'SINGLE-STROKE DISPATCHER',
          accent: '#22d3ee',
          desc: 'Hierarchical single-key CAD command harness without needing the Enter key.',
          url: sub('Luno/KeyCommandApp/index.html')
        },
        {
          id: 'note_game',
          category: 'music',
          icon: '🎵',
          name: 'Guess The Note',
          badge: 'EAR TRAINING & PIANO',
          accent: '#fb7185',
          desc: 'Interactive musical ear-training challenge and browser piano keyboard.',
          url: u('guessTheNoteGame')
        }
      ];
    }
  static renderSection(portalApp) {
      const apps = this.getApps();
      let activeFilter = 'all';
      let activeEmbedApp = null;

      const wrap = makeElement('section', {
        className: 'pt-highlights-wrap pt-arcade-wrap',
        'data-block-id': 'portal_apps_wonderland'
      });

      const theaterHost = makeElement('div', { style: { display: 'none', marginBottom: '14px' } });
      const gridHost = makeElement('div', {
        style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }
      });

      const closeTheater = () => {
        if (typeof PortalGlbShowroom !== 'undefined') PortalGlbShowroom.destroyActive();
        activeEmbedApp = null;
        theaterHost.style.display = 'none';
        theaterHost.innerHTML = '';
      };

      const renderTheater = () => {
        if (typeof PortalGlbShowroom !== 'undefined') PortalGlbShowroom.destroyActive();
        if (!activeEmbedApp) {
          theaterHost.style.display = 'none';
          theaterHost.innerHTML = '';
          return;
        }
        theaterHost.style.display = 'block';
        theaterHost.innerHTML = '';

        const stageBody = activeEmbedApp.directMount
          ? makeElement('div', { style: { width: '100%', minHeight: '500px' } })
          : makeElement('iframe', {
              src: activeEmbedApp.url,
              title: activeEmbedApp.name,
              style: { width: '100%', height: '540px', border: 'none', background: '#050810', display: 'block' }
            });

        const theaterCard = makeElement('div', {
          style: {
            border: `1.5px solid ${activeEmbedApp.accent}`,
            borderRadius: '12px',
            overflow: 'hidden',
            background: '#050810',
            boxShadow: `0 16px 42px rgba(0,0,0,0.65), 0 0 24px ${activeEmbedApp.accent}24`
          }
        }, [
          makeElement('div', {
            style: {
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '8px 14px', background: '#0b101d', borderBottom: '1px solid #1e293b', flexWrap: 'wrap', gap: '8px'
            }
          }, [
            makeElement('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } }, [
              makeElement('strong', { style: { color: activeEmbedApp.accent, fontSize: '13px', fontFamily: 'var(--pt-mono)' } },
                `${activeEmbedApp.icon} ${activeEmbedApp.directMount ? 'DIRECT IN-PAGE 3D STAGE' : 'LIVE EMBED'}: ${activeEmbedApp.name}`
              )
            ]),
            makeElement('div', { style: { display: 'flex', gap: '6px' } }, [
              !activeEmbedApp.directMount ? makeElement('button', { className: 'pt-btn', style: { fontSize: '10.5px', padding: '4px 9px' }, onclick: () => { stageBody.src = activeEmbedApp.url; } }, '↻ Reload') : null,
              makeElement('a', { href: activeEmbedApp.url, target: '_blank', rel: 'noopener noreferrer', className: 'pt-btn pt-btn-cyan', style: { fontSize: '10.5px', padding: '4px 9px' } }, '↗ Pop Out Tab'),
              makeElement('button', { className: 'pt-btn', style: { fontSize: '10.5px', padding: '4px 9px', color: '#f87171' }, onclick: closeTheater }, '✕ Close Stage')
            ].filter(Boolean))
          ]),
          stageBody
        ]);
        theaterHost.appendChild(theaterCard);

        if (activeEmbedApp.id === 'glb_showroom' && typeof PortalGlbShowroom !== 'undefined') {
          PortalGlbShowroom.mount(stageBody);
        }

        theaterCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };

      const cats = [
        { id: 'all', label: `All Apps (${apps.length})` },
        { id: 'cad', label: '📐 .GLB & CAD' },
        { id: 'music', label: '🎹 GlowTunes & Music' },
        { id: '3d', label: '🎲 3D & Games' },
        { id: 'creative', label: '〰️ Drawing & Writing' },
        { id: 'tools', label: '🌙 Luno & Dev' }
      ];

      const filterBtns = {};
      const renderGrid = () => {
        gridHost.innerHTML = '';
        const filtered = apps.filter(a => activeFilter === 'all' || a.category === activeFilter);
        filtered.forEach(app => {
          const card = makeElement('div', {
            className: 'pt-highlight-card',
            style: {
              borderTop: `3px solid ${app.accent}`,
              background: app.featured ? 'linear-gradient(145deg, rgba(20, 26, 56, 0.45), var(--pt-surface))' : undefined
            }
          }, [
            makeElement('div', {}, [
              makeElement('span', { style: { fontFamily: 'var(--pt-mono)', fontSize: '9.5px', fontWeight: '800', color: app.accent, display: 'block', marginBottom: '3px' } }, app.badge),
              makeElement('strong', { style: { fontSize: '13.5px', color: '#f8fafc', display: 'block', marginBottom: '4px' } }, `${app.icon} ${app.name}`),
              makeElement('div', { style: { fontSize: '12px', color: '#cbd5e1', lineHeight: '1.45' } }, app.desc)
            ]),
            makeElement('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap', paddingTop: '8px', borderTop: '1px solid #1a2333' } }, [
              makeElement('button', {
                id: `pt-arcade-launch-${app.id}`,
                className: 'pt-btn pt-btn-cyan',
                style: { fontSize: '10.5px', padding: '4px 10px', borderColor: `${app.accent}88`, color: app.accent },
                onclick: () => {
                  activeEmbedApp = app;
                  renderTheater();
                }
              }, app.directMount ? '▶ Launch 3D Stage Here' : '▶ Run Right Here'),
              makeElement('a', {
                href: app.url, target: '_blank', rel: 'noopener noreferrer',
                className: 'pt-btn', style: { fontSize: '10.5px', padding: '4px 9px' }
              }, '↗ New Tab')
            ])
          ]);
          gridHost.appendChild(card);
        });
      };

      const header = makeElement('div', {
        style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }
      }, [
        makeElement('div', {}, [
          makeElement('strong', { style: { fontFamily: 'var(--pt-mono)', fontSize: '12.5px', color: '#f472b6', letterSpacing: '0.05em' } }, '🎡 INTERACTIVE APPS WONDERLAND — .GLB ACCUDRAW, GLOWTUNES, 3D & TOOLS'),
          makeElement('div', { style: { fontSize: '11.5px', color: '#94a3b8', marginTop: '2px' } }, 'Launch the .GLB + AccuDraw 3D stage directly in-page or run any app inline without leaving Portal.')
        ]),
        makeElement('div', { className: 'pt-filter-chips' },
          cats.map(c => {
            const b = makeElement('button', {
              className: `pt-chip ${activeFilter === c.id ? 'active' : ''}`,
              onclick: () => {
                activeFilter = c.id;
                Object.entries(filterBtns).forEach(([k, btn]) => btn.classList.toggle('active', k === c.id));
                renderGrid();
              }
            }, c.label);
            filterBtns[c.id] = b;
            return b;
          })
        )
      ]);

      renderGrid();
      wrap.append(header, theaterHost, gridHost);
      return wrap;
    }
}

globalThis.PortalAppArcade = PortalAppArcade;
if (typeof module !== 'undefined' && module.exports) module.exports = PortalAppArcade;