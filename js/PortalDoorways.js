class PortalDoorways {
  static _injectStyles() {
    if (typeof applyCss !== 'function') return;
    applyCss(`
      .pt-doorways-wrap {
        background-color: var(--pt-surface);
        border: 1px solid var(--pt-border);
        border-radius: var(--pt-radius, 12px);
        padding: 16px 18px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        box-shadow: 0 12px 32px rgba(0,0,0,0.45);
      }
      .pt-doorways-pills {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
        gap: 8px;
      }
      .pt-doorway-pill {
        background-color: var(--pt-card);
        border: 1.5px solid var(--pt-border);
        border-radius: 10px;
        padding: 10px 12px;
        text-align: left;
        cursor: pointer;
        color: var(--pt-text);
        font-family: var(--pt-sans);
        transition: all 0.16s ease;
        display: flex;
        flex-direction: column;
        gap: 3px;
      }
      .pt-doorway-pill:hover {
        transform: translateY(-1px);
        background-color: var(--pt-card-hover);
      }
      .pt-doorway-spotlight {
        background: rgba(6, 10, 19, 0.65);
        border: 1px solid var(--pt-border);
        border-radius: 10px;
        padding: 14px 16px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      body.pt-theme-daylight .pt-doorway-spotlight {
        background: #f8fafc !important;
      }
    `, 'PortalDoorwaysStyles');
  }

  static getDoorways() {
    return [
      {
        id: 'stella',
        pillTitle: '💛 For Stella (My Daughter)',
        pillSub: 'Warm note, music & 3D toys',
        accent: '#fbbf24',
        headline: 'Hi Stella — Your Dad Made This Page So You Can Always Find Him',
        body: 'If you ever stumble across this site, I am safe and settled in Chico, I love you very much, and I would love to hear from you anytime. You can leave me a private or public note below, play around with the 3D cars or falling-note piano visualizer, or ask an AI any questions about what your dad has been building.',
        aiPreset: 'overview',
        aiQuestion: 'Give a warm, clear overview of who Rob Brown is, what he invented, and what he has been building lately—written clearly for his 12-year-old daughter Stella.',
        actions: [
          { label: '✉️ Leave a Note for Dad', cls: 'pt-btn pt-btn-amber', kind: 'contact' },
          { label: '🎹 Open GlowTunes Piano', cls: 'pt-btn pt-btn-purple', kind: 'url', url: PortalData.resolveAppUrl('AardvarkPlaylist') },
          { label: '🚗 Play With .GLB 3D Cars', cls: 'pt-btn pt-btn-cyan', kind: 'arcade', appId: 'glb_showroom' },
          { label: '🤖 Ask AI About Dad', cls: 'pt-btn pt-btn-emerald', kind: 'ai_cart' }
        ]
      },
      {
        id: 'family',
        pillTitle: '🤝 For Family & Counsel (Jack, Ex-Wife, Attorneys)',
        pillSub: 'Stabilized record, custody & blind checks',
        accent: '#f43f5e',
        headline: 'Transparent Situation Record, Accountability & Blind Verification',
        body: 'As of November 2026, housing and Social Security in Chico are stabilized, and I am actively addressing every legal and personal responsibility—no longer avoiding mail. Most of my record is completely open here (with sensitive family/POA conflict details thoughtfully tucked behind the optional lock so they do not overwhelm general readers). You can read the Situation document in-place or export a single prompt to ChatGPT, Claude, or Gemini to ask questions directly.',
        aiPreset: 'situation',
        aiQuestion: 'Summarize Rob Brown\'s current Chico stability (Nov 2026), SF custody / San Mateo support modification facts, executive-dysfunction context, and next constructive steps.',
        actions: [
          { label: '📖 Open Situation In-Place', cls: 'pt-btn pt-btn-amber', kind: 'project', proj: 'situation' },
          { label: '📊 Open Valuation Record', cls: 'pt-btn', kind: 'project', proj: 'ValuationOfAccudraw' },
          { label: '🔎 Copy Blind Verification Test', cls: 'pt-btn pt-btn-cyan', kind: 'blind' },
          { label: '🤖 Ask AI About Situation', cls: 'pt-btn pt-btn-emerald', kind: 'ai_cart' },
          { label: '✉️ Contact & Accountability', cls: 'pt-btn', kind: 'contact' }
        ]
      },
      {
        id: 'cad',
        pillTitle: '📐 For CAD & Engineering Visitors',
        pillSub: 'AccuDraw slices, .GLB & CadPlan',
        accent: '#00f2fe',
        headline: 'AccuDraw (US Patent #5,754,182) & Modular 3D Spatial Drafting',
        body: 'Built on my 30-year AccuDraw & SmartLine heritage at Bentley Systems, this archive now includes modular AccuCad slices (Square ↔ Squircle ↔ Circle compass, axis locks, and direction-cosine kinematics) usable inside any ThreeJSLoader app, the full 13-chapter CadPlan specification for Rust/Wasm CAD clones, and live .GLB 3D models.',
        aiPreset: 'cad',
        aiQuestion: 'Explain Rob Brown\'s AccuDraw & SmartLine inventions, their modular Three.js slice architecture, and how an AI agent can integrate CompassDraw into open-source CAD.',
        actions: [
          { label: '🚗 Launch .GLB + AccuDraw 3D', cls: 'pt-btn pt-btn-cyan', kind: 'arcade', appId: 'glb_showroom' },
          { label: '📖 Open CadPlan Spec + 3D', cls: 'pt-btn pt-btn-emerald', kind: 'project', proj: 'CadPlan' },
          { label: '📜 AccuDraw Patent Archive', cls: 'pt-btn', kind: 'project', proj: 'accudraw' },
          { label: '🤖 Copy CAD AI Prompt', cls: 'pt-btn pt-btn-purple', kind: 'ai_cart' }
        ]
      },
      {
        id: 'world',
        pillTitle: '🌐 For Everyone & AI Visitors',
        pillSub: 'Essays, curve app, music & build-your-own',
        accent: '#10b981',
        headline: 'Front End to Everything: Read, Play, Comment, or Ask an AI',
        body: 'Whether you arrived from YouTube, social media, or curiosity, Portal is built to be approachable from any angle: read plain-English essays on the Economics of Automation, sketch images with Kinetic Curve Studio, explore the interactive spatial map, or pick exact slices in the AI Prompt Cart to query any chatbot.',
        aiPreset: 'all_l2',
        aiQuestion: 'Give me a complete tour of Rob Brown\'s Portal—connecting his career inventions, his economic writing, his Luno AI workspace, and how anyone can use this living-document pattern.',
        actions: [
          { label: '🤖 Economics of Automation', cls: 'pt-btn pt-btn-emerald', kind: 'project', proj: 'EconomicsOfAutomation' },
          { label: '〰️ Kinetic Curve Studio', cls: 'pt-btn pt-btn-purple', kind: 'project', proj: 'QuoraToys' },
          { label: '🕸️ Pop Out Spatial Map', cls: 'pt-btn pt-btn-cyan', kind: 'map' },
          { label: '🛒 Open AI Prompt Cart', cls: 'pt-btn pt-btn-amber', kind: 'ai_cart' }
        ]
      }
    ];
  }

  static renderSection(portalApp) {
    this._injectStyles();
    const doorways = this.getDoorways();
    let activeId = 'world';
    try {
      const saved = localStorage.getItem('pt_active_doorway');
      if (saved && doorways.some(d => d.id === saved)) activeId = saved;
    } catch (e) {}

    const wrap = makeElement('section', {
      className: 'pt-doorways-wrap',
      'data-block-id': 'portal_doorways'
    });

    const header = makeElement('div', {
      style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }
    }, [
      makeElement('div', {}, [
        makeElement('strong', { style: { fontFamily: 'var(--pt-mono)', fontSize: '12px', color: 'var(--pt-cyan)', letterSpacing: '0.06em' } },
          '🧭 CHOOSE YOUR DOORWAY — SAME OPEN ARCHIVE, TAILORED STARTING POINTS'
        ),
        makeElement('div', { style: { fontSize: '12px', color: 'var(--pt-muted)', marginTop: '2px' } },
          'Arrive from any direction—family, daughter, counsel, CAD collaborator, or the wider world—and ask an AI anything.'
        )
      ]),
      makeElement('span', { style: { fontFamily: 'var(--pt-mono)', fontSize: '10px', color: 'var(--pt-subtle)' } },
        'Click any perspective below'
      )
    ]);

    const pillsRow = makeElement('div', { className: 'pt-doorways-pills' });
    const spotlight = makeElement('div', { className: 'pt-doorway-spotlight' });

    const runAction = (act, doorway) => {
      if (act.kind === 'contact') {
        PortalModals.openContactDialog(portalApp);
      } else if (act.kind === 'project') {
        portalApp.openProjectInPlace(act.proj);
      } else if (act.kind === 'url') {
        window.open(act.url, '_blank', 'noopener,noreferrer');
      } else if (act.kind === 'arcade') {
        const btn = document.getElementById(`pt-arcade-launch-${act.appId}`);
        if (btn) btn.click();
      } else if (act.kind === 'map') {
        if (typeof PortalConstellationStage !== 'undefined') {
          PortalConstellationStage.openExpandedStage(portalApp, { originEl: document.getElementById('pt-hero-constellation-box') });
        }
      } else if (act.kind === 'blind') {
        navigator.clipboard?.writeText(PortalData.getUnprimedVerificationPrompt()).then(() => {
          alert('✓ Copied blind verification prompt! Paste into an incognito search or AI chat.');
        });
      } else if (act.kind === 'ai_cart') {
        if (typeof PortalPromptCart !== 'undefined') {
          PortalPromptCart.applyPreset(doorway.aiPreset || 'overview');
          const cur = PortalPromptCart.getState();
          cur.customQuestion = doorway.aiQuestion || '';
          PortalPromptCart.saveState(cur);
          PortalPromptCart.openModal(portalApp);
        }
      }
    };

    const renderView = () => {
      pillsRow.innerHTML = '';
      spotlight.innerHTML = '';
      const active = doorways.find(d => d.id === activeId) || doorways[0];

      doorways.forEach(d => {
        const isSel = d.id === active.id;
        pillsRow.appendChild(makeElement('button', {
          className: 'pt-doorway-pill',
          style: {
            borderColor: isSel ? d.accent : 'var(--pt-border)',
            boxShadow: isSel ? `0 0 18px ${d.accent}28` : 'none',
            borderTop: `3px solid ${d.accent}`
          },
          onclick: () => {
            activeId = d.id;
            try { localStorage.setItem('pt_active_doorway', d.id); } catch (e) {}
            renderView();
          }
        }, [
          makeElement('strong', { style: { fontSize: '12.5px', color: isSel ? d.accent : 'var(--pt-text)' } }, d.pillTitle),
          makeElement('span', { style: { fontSize: '11px', color: 'var(--pt-muted)' } }, d.pillSub)
        ]));
      });

      spotlight.style.borderLeft = `4px solid ${active.accent}`;
      spotlight.append(
        makeElement('strong', { style: { fontSize: '14.5px', color: active.accent } }, active.headline),
        makeElement('p', { style: { fontSize: '13px', lineHeight: '1.6', color: 'var(--pt-text)', margin: 0 } }, active.body),
        makeElement('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '8px', paddingTop: '4px' } },
          active.actions.map(act => makeElement('button', {
            className: act.cls || 'pt-btn',
            style: { fontSize: '11px', padding: '5px 11px' },
            onclick: () => runAction(act, active)
          }, act.label))
        )
      );
    };

    renderView();
    wrap.append(header, pillsRow, spotlight);
    return wrap;
  }
}

globalThis.PortalDoorways = PortalDoorways;
if (typeof module !== 'undefined' && module.exports) module.exports = PortalDoorways;