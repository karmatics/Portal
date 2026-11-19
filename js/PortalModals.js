class PortalModals {
  static _makeDialogBox(title, w, h, innerEl, onClose = null) {
    const outer = makeElement('div', {
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        height: '100%',
        color: '#e2e8f0',
        fontFamily: 'var(--pt-sans, system-ui, sans-serif)',
        boxSizing: 'border-box'
      }
    });
    outer.appendChild(innerEl);

    const dlgW = Math.min(w, window.innerWidth - 24);
    const dlgH = Math.min(h, window.innerHeight - 36);
    const dlg = UITools.makeDialog({
      title,
      size: [dlgW, dlgH],
      position: [Math.max(12, Math.floor((window.innerWidth - dlgW) / 2)), Math.max(18, Math.floor((window.innerHeight - dlgH) / 2))],
      contentElement: outer,
      appendTo: document.body,
      onClose
    });

    if (dlg && dlg.element) {
      dlg.element.style.backgroundColor = '#080c16';
      dlg.element.style.border = '1.5px solid #00f2fe';
      dlg.element.style.boxShadow = '0 24px 60px rgba(0,0,0,0.85), 0 0 28px rgba(0, 242, 254, 0.22)';
    }
    return dlg;
  }

  static openPillarDialog(pillar, portalApp) {
      const isUnlocked = typeof SensitiveContextGate !== 'undefined' && SensitiveContextGate.isUnlocked();
      const body = makeElement('div', {
        style: { display: 'flex', flexDirection: 'column', gap: '14px', padding: '4px' }
      });

      const head = makeElement('div', {
        style: { borderLeft: `4px solid ${pillar.accent}`, paddingLeft: '14px', display: 'flex', flexDirection: 'column', gap: '4px' }
      }, [
        makeElement('span', { style: { fontFamily: 'var(--pt-mono)', fontSize: '10.5px', fontWeight: '800', color: pillar.accent } }, pillar.badge),
        makeElement('h2', { style: { fontSize: '1.3rem', fontWeight: '800', color: '#f8fafc', margin: 0 } }, `${pillar.icon} ${pillar.name}`),
        makeElement('div', { style: { fontSize: '12.5px', color: '#94a3b8' } }, pillar.subtitle)
      ]);

      const summaryBox = makeElement('div', {
        style: { backgroundColor: '#0c1322', border: '1px solid #1e293b', borderRadius: '8px', padding: '14px 16px', fontSize: '13.5px', lineHeight: '1.65', color: '#e2e8f0' }
      }, pillar.publicSummary);

      const calmBanner = makeElement('div', {
        style: { backgroundColor: '#07121c', border: '1px solid rgba(56, 189, 248, 0.28)', borderRadius: '8px', padding: '10px 14px', fontSize: '12px', color: '#94a3b8', lineHeight: '1.5' }
      }, `💡 ${pillar.calmNote}`);

      body.append(head, summaryBox, calmBanner);

      let dlg = null;

      if (pillar.sensitiveSummary) {
        if (isUnlocked) {
          body.appendChild(makeElement('div', {
            style: { backgroundColor: '#130e24', border: '1px solid rgba(192, 132, 252, 0.45)', borderRadius: '8px', padding: '12px 14px', fontSize: '12.5px', lineHeight: '1.6', color: '#e9d5ff' }
          }, [
            makeElement('strong', { style: { display: 'block', color: '#d8b4fe', marginBottom: '4px', fontSize: '11px', fontFamily: 'var(--pt-mono)' } }, '🔓 ADDITIONAL PERSONAL & FAMILY CONTEXT (UNLOCKED):'),
            pillar.sensitiveSummary
          ]));
        } else if (typeof SensitiveContextGate !== 'undefined') {
          body.appendChild(SensitiveContextGate.renderLockedBlock(
            { id: 'modal_sensitive_family', sensitiveLabel: 'Additional Family & Legal Context', sensitiveSummary: 'Protected layer containing sensitive family, caregiving, and dispute records.' },
            () => { if (dlg) dlg.close(); PortalModals.openPillarDialog(pillar, portalApp); if (portalApp) portalApp.refresh(); }
          ));
        }
      }

      const metaGrid = makeElement('div', {
        style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }
      });

      const filesCard = makeElement('div', {
        style: { backgroundColor: '#05080f', border: '1px solid #1e293b', borderRadius: '8px', padding: '10px 12px' }
      }, [
        makeElement('div', { style: { fontSize: '10.5px', fontFamily: 'var(--pt-mono)', color: '#38bdf8', fontWeight: 'bold', marginBottom: '6px' } }, '📁 PRIMARY SOURCE FILES:'),
        ...pillar.targetFiles.map(f => makeElement('div', { style: { fontSize: '11px', fontFamily: 'var(--pt-mono)', color: '#cbd5e1', padding: '2px 0' } }, `• ${f}`))
      ]);

      const linksCard = makeElement('div', {
        style: { backgroundColor: '#05080f', border: '1px solid #1e293b', borderRadius: '8px', padding: '10px 12px' }
      }, [
        makeElement('div', { style: { fontSize: '10.5px', fontFamily: 'var(--pt-mono)', color: '#10b981', fontWeight: 'bold', marginBottom: '6px' } }, '🔗 CONNECTED DOCUMENTS & APPS:'),
        makeElement('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px' } },
          (pillar.crossLinks || []).map(cl => makeElement('button', {
            className: 'pt-btn',
            style: { fontSize: '10.5px', padding: '4px 8px' },
            onclick: () => {
              const target = PortalData.getPillars().find(p => p.id === cl.targetId);
              if (target) { if (dlg) dlg.close(); PortalModals.openPillarDialog(target, portalApp); }
            }
          }, `→ ${cl.label}`))
        )
      ]);

      metaGrid.append(filesCard, linksCard);
      body.appendChild(metaGrid);

      const footer = makeElement('div', {
        style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', paddingTop: '10px', borderTop: '1px solid #1e293b' }
      }, [
        makeElement('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } }, [
          pillar.projectName && portalApp ? makeElement('button', {
            className: 'pt-btn pt-btn-cyan',
            onclick: () => { if (dlg) dlg.close(); portalApp.openProjectInPlace(pillar.projectName); }
          }, `📖 Open ${pillar.projectName} In-Place`) : null,
          makeElement('a', { href: pillar.url, target: '_blank', rel: 'noopener noreferrer', className: 'pt-btn' }, '↗ New Tab')
        ].filter(Boolean)),
        makeElement('div', { style: { display: 'flex', gap: '6px' } }, [
          makeElement('button', {
            className: 'pt-btn pt-btn-emerald',
            onclick: () => { if (portalApp) { if (dlg) dlg.close(); portalApp.openInDocumentReader(pillar.docPageId); } }
          }, '📄 Portal Chapter'),
          makeElement('button', {
            className: 'pt-btn',
            onclick: () => {
              const md = PortalSummaryEngine.buildVisitorAiBriefing(null, { selectedIds: [pillar.id] });
              navigator.clipboard?.writeText(md).then(() => alert(`✓ Copied AI Briefing for [${pillar.name}] to clipboard!`));
            }
          }, '📋 Copy AI Summary')
        ])
      ]);
      body.appendChild(footer);

      dlg = this._makeDialogBox(`${pillar.icon} ${pillar.name} — Deep-Dive Inspector`, 700, 560, body);
      return dlg;
    }
  static openVisitorKeysDialog(portalApp) {
      const body = makeElement('div', {
        style: { display: 'flex', flexDirection: 'column', gap: '14px', padding: '4px' }
      });

      body.appendChild(makeElement('div', {
        style: { backgroundColor: '#0c1322', border: '1px solid rgba(0, 242, 254, 0.35)', borderRadius: '8px', padding: '14px 16px' }
      }, [
        makeElement('strong', { style: { color: '#00f2fe', fontSize: '13.5px', display: 'block', marginBottom: '6px' } }, '🔑 Giving Every Visitor the Keys to This Documentation'),
        makeElement('p', { style: { fontSize: '13px', lineHeight: '1.6', color: '#cbd5e1', margin: 0 } },
          'Whether you are a friend, technical collaborator, journalist, or legal counsel reviewing my record, you can export clean Markdown directly into ChatGPT, Claude, or Gemini to ask questions, verify claims, or help organize next steps.'
        )
      ]));

      let dlg = null;

      const steps = [
        {
          title: '1. Copy Complete Multi-Domain AI Briefing',
          desc: 'Compiles calm, factual summaries of Luno, HomeSetup, Career/AccuDraw, Financial Valuation, Family Status, and Economics into a single clipboard prompt.',
          btnText: '📋 Copy Complete AI Briefing',
          btnCls: 'pt-btn pt-btn-cyan',
          action: async () => {
            const sumJson = await PortalSummaryEngine.generateSummaries(null, {
              includeSensitive: typeof SensitiveContextGate !== 'undefined' && SensitiveContextGate.isUnlocked()
            });
            const md = PortalSummaryEngine.buildVisitorAiBriefing(sumJson);
            await navigator.clipboard.writeText(md);
            alert('✓ Copied complete AI briefing to clipboard! Paste it into any AI assistant.');
          }
        },
        {
          title: '2. Run the Blind Unprimed Google Search Verification',
          desc: 'Copies a neutral search prompt that never mentions Rob Brown\'s name, letting you verify the US Patent #5,754,182 attribution and Bentley Systems valuation independently.',
          btnText: '🔎 Copy Unprimed Search Prompt',
          btnCls: 'pt-btn pt-btn-amber',
          action: async () => {
            await navigator.clipboard.writeText(PortalData.getUnprimedVerificationPrompt());
            alert('✓ Copied unprimed search prompt! Open an incognito window on Google or Gemini and paste it.');
          }
        },
        {
          title: '3. Open Integrated Document Reader & Export MD',
          desc: 'Switches into full DocumentReader mode with SidePanel chapters, in-situ Aardvark element inspection, note attachment, and full Markdown export.',
          btnText: '📖 Enter Document Mode',
          btnCls: 'pt-btn pt-btn-emerald',
          action: () => {
            if (dlg) dlg.close();
            if (portalApp) portalApp.openInDocumentReader('visitor_keys');
          }
        }
      ];

      steps.forEach(s => {
        body.appendChild(makeElement('div', {
          style: {
            backgroundColor: '#070b14',
            border: '1px solid #1e293b',
            borderRadius: '8px',
            padding: '12px 14px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap'
          }
        }, [
          makeElement('div', { style: { flex: '1 1 280px' } }, [
            makeElement('strong', { style: { color: '#f8fafc', fontSize: '13px', display: 'block', marginBottom: '3px' } }, s.title),
            makeElement('div', { style: { color: '#94a3b8', fontSize: '12px', lineHeight: '1.45' } }, s.desc)
          ]),
          makeElement('button', { className: s.btnCls, onclick: s.action }, s.btnText)
        ]));
      });

      dlg = this._makeDialogBox('🔑 Keys to the System — Visitor & AI Export Guide', 680, 520, body);
      return dlg;
    }

  static async openSummaryJsonDialog() {
      const body = makeElement('div', {
        style: { display: 'flex', flexDirection: 'column', gap: '10px', height: '100%' }
      });

      const statusBar = makeElement('div', {
        style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11.5px', fontFamily: 'var(--pt-mono)', color: '#00f2fe', flexWrap: 'wrap', gap: '8px' }
      }, [
        makeElement('span', {}, '⚡ Scanning workspace manifests & summary modules...'),
        makeElement('span', { style: { color: '#10b981' } }, 'JSON + llms.txt Active')
      ]);

      const jsonBox = makeElement('textarea', {
        spellcheck: 'false',
        style: {
          flex: '1',
          minHeight: '320px',
          width: '100%',
          backgroundColor: '#04070d',
          color: '#7ee787',
          border: '1px solid #1e293b',
          borderRadius: '8px',
          padding: '12px',
          fontFamily: 'var(--pt-mono)',
          fontSize: '11.5px',
          lineHeight: '1.5',
          resize: 'vertical',
          outline: 'none'
        }
      });
      jsonBox.value = '// Scanning target files...';

      const btnSaveDisk = makeElement('button', { className: 'pt-btn pt-btn-emerald' }, '💾 Save summaries.json');
      const btnSaveLlms = makeElement('button', { className: 'pt-btn pt-btn-purple' }, '🤖 Save Portal/llms.txt');
      const btnDownload = makeElement('button', { className: 'pt-btn' }, '⬇️ Download .json');
      const btnCopy = makeElement('button', { className: 'pt-btn pt-btn-cyan' }, '📋 Copy JSON');

      const footer = makeElement('div', {
        style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }
      }, [
        makeElement('span', { style: { fontSize: '11px', color: '#94a3b8' } }, 'Generates summaries.json & future-proof llms.txt index.'),
        makeElement('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } }, [btnSaveDisk, btnSaveLlms, btnDownload, btnCopy])
      ]);

      body.append(statusBar, jsonBox, footer);
      this._makeDialogBox('⚙️ Live Summary JSON & llms.txt Generator', 780, 560, body);

      const includeSensitive = typeof SensitiveContextGate !== 'undefined' && SensitiveContextGate.isUnlocked();
      const result = await PortalSummaryEngine.generateSummaries(null, { includeSensitive });
      const formatted = JSON.stringify(result, null, 2);
      jsonBox.value = formatted;

      const okCount = result.scannedFiles.filter(f => f.fetched).length;
      statusBar.firstChild.textContent = `✓ Scanned ${result.scannedFileCount} target files (${okCount} live reads across ${result.projectCount} projects)`;

      btnCopy.onclick = () => {
        navigator.clipboard?.writeText(jsonBox.value).then(() => {
          btnCopy.textContent = '✓ Copied!';
          setTimeout(() => { btnCopy.textContent = '📋 Copy JSON'; }, 1800);
        });
      };

      btnDownload.onclick = () => {
        const blob = new Blob([jsonBox.value], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = makeElement('a', { href: url, download: 'summaries.json' });
        a.click();
        URL.revokeObjectURL(url);
      };

      btnSaveDisk.onclick = async () => {
        const r = await PortalSummaryEngine.saveSummariesToWorkspace(jsonBox.value);
        if (r && r.success) alert('✓ Saved live output to Portal/state/summaries.json!');
        else alert(`Notice: Could not write to local server (${r?.error || 'static mode'}). Use Download .json or Copy JSON instead.`);
      };

      btnSaveLlms.onclick = async () => {
        if (typeof PortalPromptCart === 'undefined') return;
        const llms = PortalPromptCart.buildLlmsTxt();
        const r = await PortalSummaryEngine.saveLlmsTxtToWorkspace(llms);
        if (r && r.success) alert('✓ Saved live machine index to Portal/llms.txt!');
        else {
          navigator.clipboard?.writeText(llms);
          alert('✓ Copied llms.txt to clipboard (static mode).');
        }
      };
    }
  static openGuidedTourDialog(portalApp) {
      let step = 0;
      const steps = [
        {
          title: '1. Family Situation, Financial Record & Life\'s Work',
          accent: '#f43f5e',
          body: 'Portal is the front door to Rob\'s entire record—starting with his November 2026 stability in Chico while out of contact (not by choice) with his 94-year-old mother, his sister, and his 12-year-old daughter Stella in San Francisco, paired with his career/valuation record and active software work.',
          actions: [
            { label: '⚖️ Open Situation Document ↗', cls: 'pt-btn pt-btn-amber', url: PortalData.resolveAppUrl('situation') },
            { label: '📊 Open Valuation Document ↗', cls: 'pt-btn pt-btn-emerald', url: PortalData.resolveAppUrl('ValuationOfAccudraw') }
          ]
        },
        {
          title: '2. For Visitors vs. For Rob (Why This System Exists)',
          accent: '#00f2fe',
          body: 'Visitors can read any document in the browser or copy a complete Markdown prompt into ChatGPT, Claude, or Gemini to ask questions. For Rob, keeping everything structured here helps counter executive dysfunction and paperwork avoidance (part of his Social Security disability context)—letting him load his full history into an AI without re-typing it so it can tell him the next concrete step, while using Luno to edit documents and code.',
          actions: [
            { label: '🔑 Open Keys & AI Export', cls: 'pt-btn pt-btn-cyan', fn: () => { dlg.close(); PortalModals.openVisitorKeysDialog(portalApp); } },
            { label: '🌙 Open Luno Tool ↗', cls: 'pt-btn', url: PortalData.resolveAppUrl('Luno') }
          ]
        },
        {
          title: '3. CadPlan Document + Built-In 3D App & Curve App',
          accent: '#38bdf8',
          body: 'Built on Rob\'s US Patent #5,754,182 AccuDraw & SmartLine background, CadPlan pairs an executable CAD specification document with a live 3D WebGL app embedded inside so AI agents can insert AccuDraw into open-source AutoCAD & MicroStation clones. Alongside it, Kinetic Curve Studio is an easy social-media markup web app modifiable via Luno.',
          actions: [
            { label: '📐 Open CadPlan (Spec + 3D App) ↗', cls: 'pt-btn pt-btn-cyan', url: PortalData.resolveAppUrl('CadPlan') },
            { label: '〰️ Open Curve App ↗', cls: 'pt-btn pt-btn-purple', url: PortalData.resolveAppUrl('QuoraToys') }
          ]
        },
        {
          title: '4. Master Opus Deep Archive & Blind Verification',
          accent: '#a78bfa',
          body: 'Master Opus unites all four quadrants (CAD inventions, personal/legal valuation, post-labor economics, and home fleet) with Tier 0–3 context routing and a 4-turn blind search verification stepper—plus every claim can be tested independently with an unprimed Google Search prompt.',
          actions: [
            { label: '🏛️ Open Master Opus Document ↗', cls: 'pt-btn pt-btn-purple', url: PortalData.resolveAppUrl('Opus') },
            { label: '⚙️ Generate Live summaries.json', cls: 'pt-btn pt-btn-emerald', fn: () => PortalModals.openSummaryJsonDialog() }
          ]
        }
      ];

      const wrap = makeElement('div', {
        style: { display: 'flex', flexDirection: 'column', gap: '14px', padding: '4px', height: '100%' }
      });
      const stepHost = makeElement('div', { style: { flex: '1', display: 'flex', flexDirection: 'column', gap: '12px' } });
      const navFooter = makeElement('div', {
        style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid #1e293b' }
      });

      const renderStep = () => {
        const s = steps[step];
        stepHost.innerHTML = '';
        stepHost.appendChild(makeElement('div', {
          style: { borderLeft: `4px solid ${s.accent}`, paddingLeft: '12px' }
        }, [
          makeElement('div', { style: { fontFamily: 'var(--pt-mono)', fontSize: '10.5px', color: s.accent, fontWeight: 'bold' } }, `OVERVIEW ${step + 1} OF ${steps.length}`),
          makeElement('h3', { style: { fontSize: '1.2rem', fontWeight: '800', color: '#f8fafc', margin: '4px 0 0 0' } }, s.title)
        ]));

        stepHost.appendChild(makeElement('div', {
          style: { backgroundColor: '#0c1322', border: '1px solid #1e293b', borderRadius: '8px', padding: '14px 16px', fontSize: '13.5px', lineHeight: '1.65', color: '#cbd5e1' }
        }, s.body));

        stepHost.appendChild(makeElement('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
          s.actions.map(a => a.url
            ? makeElement('a', { href: a.url, target: '_blank', rel: 'noopener noreferrer', className: a.cls }, a.label)
            : makeElement('button', { className: a.cls, onclick: a.fn }, a.label)
          )
        ));

        navFooter.innerHTML = '';
        navFooter.append(
          makeElement('button', {
            className: 'pt-btn',
            disabled: step === 0,
            style: { opacity: step === 0 ? '0.45' : '1' },
            onclick: () => { if (step > 0) { step--; renderStep(); } }
          }, '◀ Previous'),
          makeElement('div', { style: { display: 'flex', gap: '6px' } },
            steps.map((_, i) => makeElement('span', {
              style: {
                width: '8px', height: '8px', borderRadius: '50%', cursor: 'pointer',
                backgroundColor: i === step ? '#00f2fe' : '#334155',
                boxShadow: i === step ? '0 0 8px #00f2fe' : 'none'
              },
              onclick: () => { step = i; renderStep(); }
            }))
          ),
          step < steps.length - 1
            ? makeElement('button', { className: 'pt-btn pt-btn-cyan', onclick: () => { step++; renderStep(); } }, 'Next ▶')
            : makeElement('button', { className: 'pt-btn pt-btn-emerald', onclick: () => dlg.close() }, '✓ Close Tour')
        );
      };

      wrap.append(stepHost, navFooter);
      const dlg = this._makeDialogBox('✨ System Overview — Rob Brown’s Living Portal', 660, 430, wrap);
      renderStep();
      return dlg;
    }

  static async openContactDialog(portalApp) {
      const adapter = typeof SupabaseCommentsAdapter !== 'undefined' ? new SupabaseCommentsAdapter() : null;
      const threadId = 'thread_Portal_contact_inbox';
      const savedEmail = (() => {
        try { return localStorage.getItem('pt_public_email') || ''; } catch (e) { return ''; }
      })();

      const wrap = makeElement('div', {
        style: { display: 'flex', flexDirection: 'column', gap: '12px', padding: '4px', height: '100%' }
      });

      const accountabilityCard = makeElement('div', {
        style: {
          background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.4)',
          borderLeft: '4px solid #10b981', borderRadius: '8px', padding: '12px 14px'
        }
      }, [
        makeElement('strong', { style: { color: '#34d399', fontSize: '13px', display: 'block', marginBottom: '4px' } }, '✉️ Open Door: Available & Responding (Nov 2026)'),
        makeElement('div', { style: { fontSize: '12.5px', color: '#e2e8f0', lineHeight: '1.55' } },
          'I avoided overwhelming mail and paperwork during an acute breakdown in the past—I am stabilized in Chico now and will not let that happen again. Counsel, family, collaborators, and anyone needing to reach me can message me right here or via the details below.'
        )
      ]);

      const stellaCard = makeElement('div', {
        style: {
          background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.4)',
          borderLeft: '4px solid #f59e0b', borderRadius: '8px', padding: '11px 14px'
        }
      }, [
        makeElement('strong', { style: { color: '#fbbf24', fontSize: '12.5px', display: 'block', marginBottom: '3px' } }, '💛 Note for Stella'),
        makeElement('div', { style: { fontSize: '12.5px', color: '#fef3c7', lineHeight: '1.5' } },
          'Stella — if you ever come across this page, your dad loves you, is safe and settled in Chico, and wants to hear from you anytime. You can leave a message right below.'
        )
      ]);

      const emailDisplay = makeElement('span', { style: { color: '#00f2fe', fontFamily: 'var(--pt-mono)', fontSize: '11.5px' } },
        savedEmail ? savedEmail : 'Not set yet (click Configure to set your public contact email)'
      );

      const channelsRow = makeElement('div', {
        style: {
          background: '#070b14', border: '1px solid #1e293b', borderRadius: '8px',
          padding: '9px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px'
        }
      }, [
        makeElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '2px' } }, [
          makeElement('span', { style: { fontFamily: 'var(--pt-mono)', fontSize: '10px', color: '#94a3b8' } }, 'PUBLIC CONTACT / GITHUB'),
          makeElement('div', { style: { display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' } }, [
            emailDisplay,
            makeElement('a', { href: 'https://github.com/karmatics', target: '_blank', rel: 'noopener noreferrer', style: { color: '#38bdf8', fontFamily: 'var(--pt-mono)', fontSize: '11px' } }, 'github.com/karmatics ↗')
          ])
        ]),
        makeElement('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } }, [
          makeElement('button', {
            className: 'pt-btn',
            style: { fontSize: '10.5px', padding: '4px 9px' },
            onclick: () => {
              const val = prompt('Enter public email or preferred contact text for visitors/counsel:', savedEmail);
              if (val !== null) {
                try { localStorage.setItem('pt_public_email', val.trim()); } catch (e) {}
                emailDisplay.textContent = val.trim() || 'Not set yet';
              }
            }
          }, '⚙️ Set Email'),
          makeElement('button', {
            className: 'pt-btn pt-btn-cyan',
            style: { fontSize: '10.5px', padding: '4px 9px' },
            onclick: () => PortalModals.openCloudSyncDialog(() => loadMsgs())
          }, adapter && !adapter.isLocalFallback ? '☁️ Cloud Active' : '☁️ Setup Cloud DB')
        ])
      ]);

      const msgList = makeElement('div', {
        style: { flex: '1', minHeight: '110px', maxHeight: '170px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }
      });

      const loadMsgs = async () => {
        msgList.innerHTML = '';
        const activeAdapter = typeof SupabaseCommentsAdapter !== 'undefined' ? new SupabaseCommentsAdapter() : null;
        const posts = activeAdapter ? await activeAdapter.fetchComments(threadId) : [];
        if (!posts.length) {
          msgList.appendChild(makeElement('div', { style: { color: '#64748b', fontSize: '11.5px', fontStyle: 'italic', padding: '12px', textAlign: 'center', border: '1px dashed #1e293b', borderRadius: '6px' } },
            'No messages in inbox yet. Leave a note below (stored via Supabase / local fallback).'
          ));
          return;
        }
        posts.forEach(m => {
          msgList.appendChild(makeElement('div', {
            style: { background: '#070b14', border: '1px solid #1e293b', borderLeft: '3px solid #00f2fe', borderRadius: '6px', padding: '7px 10px' }
          }, [
            makeElement('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#94a3b8', marginBottom: '2px' } }, [
              makeElement('strong', { style: { color: '#00f2fe' } }, m.author_name || 'Visitor'),
              makeElement('span', {}, m.created_at ? new Date(m.created_at).toLocaleString() : '')
            ]),
            makeElement('div', { style: { fontSize: '12px', color: '#f1f5f9', lineHeight: '1.45' } }, m.text)
          ]));
        });
      };

      const nameIn = makeElement('input', {
        type: 'text', placeholder: 'Your name (e.g. Stella, Counsel, Family, Visitor)...',
        style: { background: '#050810', color: '#f8fafc', border: '1px solid #1e293b', borderRadius: '6px', padding: '6px 10px', fontSize: '12px', outline: 'none' }
      });
      const textIn = makeElement('textarea', {
        placeholder: 'Write a message for Rob...',
        style: { minHeight: '64px', background: '#050810', color: '#f8fafc', border: '1px solid #1e293b', borderRadius: '6px', padding: '8px 10px', fontSize: '12px', resize: 'vertical', outline: 'none' }
      });
      const sendBtn = makeElement('button', {
        className: 'pt-btn pt-btn-emerald',
        style: { alignSelf: 'flex-end', padding: '6px 14px' },
        onclick: async () => {
          const txt = textIn.value.trim();
          if (!txt) return;
          const who = nameIn.value.trim() || 'Visitor';
          const activeAdapter = typeof SupabaseCommentsAdapter !== 'undefined' ? new SupabaseCommentsAdapter() : null;
          if (activeAdapter) await activeAdapter.postComment({ threadId, authorName: who, text: txt });
          textIn.value = '';
          await loadMsgs();
          window.dispatchEvent(new CustomEvent('portal-comments-updated'));
        }
      }, '📨 Send Message');

      wrap.append(accountabilityCard, stellaCard, channelsRow, msgList, nameIn, textIn, sendBtn);
      this._makeDialogBox('✉️ Reach Rob • Open Contact & Note for Stella', 680, 620, wrap);
      await loadMsgs();
    }
  static openCloudSyncDialog(onSaved = null) {
      const adapter = typeof SupabaseCommentsAdapter !== 'undefined' ? new SupabaseCommentsAdapter() : null;
      const curUrl = adapter?.supabaseUrl || '';
      const curKey = adapter?.anonKey || '';

      const wrap = makeElement('div', {
        style: { display: 'flex', flexDirection: 'column', gap: '12px', padding: '4px', height: '100%' }
      });

      wrap.appendChild(makeElement('div', {
        style: {
          background: 'rgba(0, 242, 254, 0.08)', border: '1px solid rgba(0, 242, 254, 0.35)',
          borderRadius: '8px', padding: '10px 12px', fontSize: '12px', color: '#cbd5e1', lineHeight: '1.5'
        }
      }, [
        makeElement('strong', { style: { color: '#00f2fe', display: 'block', marginBottom: '3px' } }, '☁️ Free Cloud Comments & Contact Inbox (Supabase)'),
        'Paste a free Supabase Project URL & public Anon Key to make Portal comments, Contact/Stella messages, and DocumentReader threads persist live across visitors on GitHub Pages.'
      ]));

      const urlInput = makeElement('input', {
        type: 'text',
        value: curUrl,
        placeholder: 'https://your-project.supabase.co',
        style: {
          width: '100%', padding: '8px 10px', background: '#050810', color: '#00f2fe',
          border: '1px solid #1e293b', borderRadius: '6px', fontFamily: 'var(--pt-mono)', fontSize: '11.5px', outline: 'none'
        }
      });

      const keyInput = makeElement('input', {
        type: 'password',
        value: curKey,
        placeholder: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        style: {
          width: '100%', padding: '8px 10px', background: '#050810', color: '#7ee787',
          border: '1px solid #1e293b', borderRadius: '6px', fontFamily: 'var(--pt-mono)', fontSize: '11.5px', outline: 'none'
        }
      });

      const statusLine = makeElement('div', {
        style: {
          padding: '8px 10px', background: '#050810', border: '1px solid #1e293b',
          borderRadius: '6px', fontFamily: 'var(--pt-mono)', fontSize: '11px',
          color: curUrl && curKey ? '#10b981' : '#f59e0b'
        }
      }, curUrl && curKey ? '● Cloud credentials configured.' : '○ Local browser storage mode active (works offline, local to this browser).');

      let dlg = null;

      const actionsRow = makeElement('div', {
        style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', paddingTop: '6px' }
      }, [
        makeElement('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } }, [
          makeElement('button', {
            className: 'pt-btn',
            onclick: () => {
              if (typeof SupabaseCommentsAdapter !== 'undefined' && typeof SupabaseCommentsAdapter.getSqlSchema === 'function') {
                navigator.clipboard?.writeText(SupabaseCommentsAdapter.getSqlSchema()).then(() => {
                  statusLine.textContent = '✓ Copied PostgreSQL + RLS SQL schema to clipboard! Run it in your Supabase SQL Editor.';
                  statusLine.style.color = '#00f2fe';
                });
              }
            }
          }, '📋 Copy SQL Schema'),
          makeElement('button', {
            className: 'pt-btn',
            onclick: async () => {
              const u = urlInput.value.trim().replace(/\/+$/, '');
              const k = keyInput.value.trim();
              if (!u || !k) {
                statusLine.textContent = '❌ Enter both Supabase URL and Anon Key first.';
                statusLine.style.color = '#f87171';
                return;
              }
              statusLine.textContent = '⚡ Testing Supabase REST connection...';
              statusLine.style.color = '#00f2fe';
              try {
                const res = await fetch(`${u}/rest/v1/comments?limit=1`, {
                  headers: { 'apikey': k, 'Authorization': `Bearer ${k}` }
                });
                if (res.ok) {
                  statusLine.textContent = '✅ Connected! comments table is online and readable.';
                  statusLine.style.color = '#10b981';
                } else {
                  statusLine.textContent = `⚠️ Server responded HTTP ${res.status}. Verify table schema & anon key.`;
                  statusLine.style.color = '#f59e0b';
                }
              } catch (e) {
                statusLine.textContent = `❌ Network error: ${e.message}`;
                statusLine.style.color = '#f87171';
              }
            }
          }, '🔍 Test Ping')
        ]),
        makeElement('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } }, [
          makeElement('button', {
            className: 'pt-btn',
            style: { color: '#f87171' },
            onclick: () => {
              if (typeof SupabaseCommentsAdapter !== 'undefined' && typeof SupabaseCommentsAdapter.configure === 'function') {
                SupabaseCommentsAdapter.configure('', '');
              }
              urlInput.value = '';
              keyInput.value = '';
              statusLine.textContent = '○ Cleared cloud credentials (reverted to local mode).';
              statusLine.style.color = '#94a3b8';
              if (typeof onSaved === 'function') onSaved();
            }
          }, 'Clear'),
          makeElement('button', {
            className: 'pt-btn pt-btn-emerald',
            onclick: () => {
              if (typeof SupabaseCommentsAdapter !== 'undefined' && typeof SupabaseCommentsAdapter.configure === 'function') {
                SupabaseCommentsAdapter.configure(urlInput.value, keyInput.value);
              }
              if (typeof onSaved === 'function') onSaved();
              if (dlg) dlg.close();
            }
          }, '💾 Save & Activate')
        ])
      ]);

      wrap.append(
        makeElement('div', {}, [
          makeElement('label', { style: { display: 'block', fontSize: '11px', color: '#94a3b8', fontWeight: 'bold', marginBottom: '4px' } }, '1. Supabase Project URL'),
          urlInput
        ]),
        makeElement('div', {}, [
          makeElement('label', { style: { display: 'block', fontSize: '11px', color: '#94a3b8', fontWeight: 'bold', marginBottom: '4px' } }, '2. Public Anon Key'),
          keyInput
        ]),
        statusLine,
        actionsRow
      );

      dlg = this._makeDialogBox('☁️ Cloud Comments & Inbox Setup (Supabase)', 620, 440, wrap);
      return dlg;
    }
}

globalThis.PortalModals = PortalModals;
if (typeof module !== 'undefined' && module.exports) module.exports = PortalModals;