class PortalPromptCart {
  static STORAGE_KEY = 'pt_prompt_cart_v1';
  static _sourceCache = {};

  static getState() {
      try {
        const raw = localStorage.getItem(this.STORAGE_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          return {
            items: (p && typeof p.items === 'object' && p.items) ? p.items : { family: 'L2', financial: 'L1', cadplan_spec: 'L1', luno: 'L1' },
            customQuestion: (p && p.customQuestion) || '',
            includeComments: p && p.includeComments !== undefined ? Boolean(p.includeComments) : true
          };
        }
      } catch (e) {}
      return {
        items: { family: 'L2', financial: 'L1', cadplan_spec: 'L1', luno: 'L1' },
        customQuestion: '',
        includeComments: true
      };
    }
  static saveState(next) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(next));
    } catch (e) {}
    window.dispatchEvent(new CustomEvent('portal-cart-updated', { detail: next }));
    return next;
  }

  static toggleItem(pillarId, defaultLevel = 'L2') {
    const st = this.getState();
    if (st.items[pillarId]) {
      delete st.items[pillarId];
    } else {
      st.items[pillarId] = defaultLevel;
    }
    return this.saveState(st);
  }

  static setItemLevel(pillarId, level) {
    const st = this.getState();
    if (!level || level === 'OFF') {
      delete st.items[pillarId];
    } else {
      st.items[pillarId] = level;
    }
    return this.saveState(st);
  }

  static applyPreset(presetId) {
    const pillars = PortalData.getPillars();
    const items = {};
    if (presetId === 'overview') {
      pillars.forEach(p => { items[p.id] = 'L1'; });
    } else if (presetId === 'situation') {
      items.family = 'L2';
      items.financial = 'L2';
      items.luno = 'L1';
      items.economics = 'L1';
    } else if (presetId === 'cad') {
      items.cadplan_spec = 'L2';
      items.accucad_live = 'L2';
      items.career = 'L2';
      items.financial = 'L1';
    } else if (presetId === 'all_l2') {
      pillars.forEach(p => { items[p.id] = 'L2'; });
    } else if (presetId === 'clear') {
      // leave empty
    }
    const st = this.getState();
    st.items = items;
    return this.saveState(st);
  }

  static getL1Text(pillar) {
    if (!pillar) return '';
    return `## ${pillar.icon} ${pillar.name} (${pillar.subtitle})\n${pillar.publicSummary}\n*Context:* ${pillar.calmNote}\n*Key Facts:* ${(pillar.facts || []).join(' • ')}`;
  }

  static getL2Text(pillar) {
    if (!pillar) return this.getL1Text(pillar);
    const parts = [this.getL1Text(pillar)];
    const docPageId = pillar.docPageId;
    if (docPageId && typeof PortalDocContent !== 'undefined' && typeof PortalDocContent.manifest === 'function') {
      const unlocked = typeof SensitiveContextGate !== 'undefined' && SensitiveContextGate.isUnlocked();
      const secs = PortalDocContent.manifest().filter(s => s.section === docPageId);
      secs.forEach(sec => {
        (sec.blocks || []).forEach(b => {
          if (b.sensitive && !unlocked) {
            parts.push(`> 🔒 [${b.sensitiveLabel || 'Protected Family Context'} — Locked in public export]`);
            return;
          }
          if (typeof PortalDocContent[b.id] === 'function') {
            const val = PortalDocContent[b.id]();
            const arr = Array.isArray(val) ? val : [val];
            parts.push(arr.join('\n\n'));
          }
        });
      });
    }
    const subs = PortalData.getSubNodes(pillar.id);
    if (subs.length > 0) {
      parts.push(`**Subcategories & Links:** ${subs.map(s => `${s.label} (${s.sub || s.kind})`).join(' | ')}`);
    }
    return parts.join('\n\n');
  }

  static estimateTokens(pillar, level) {
    if (!pillar || !level || level === 'OFF') return 0;
    if (level === 'L1') {
      return Math.max(80, Math.ceil(this.getL1Text(pillar).length / 4));
    }
    const l2Len = this.getL2Text(pillar).length;
    if (level === 'L2') {
      return Math.max(150, Math.ceil(l2Len / 4));
    }
    // L3 includes targetFiles (use cached bytes if fetched, else smart estimate per file)
    let codeChars = 0;
    (pillar.targetFiles || []).forEach(fp => {
      if (this._sourceCache[fp] !== undefined) codeChars += this._sourceCache[fp].length;
      else codeChars += 8500;
    });
    return Math.ceil((l2Len + codeChars) / 4);
  }

  static getTotalSummary() {
    const st = this.getState();
    const pillars = PortalData.getPillars();
    let count = 0;
    let tokens = 0;
    const breakdown = [];
    pillars.forEach(p => {
      const lvl = st.items[p.id];
      if (lvl) {
        const t = this.estimateTokens(p, lvl);
        count++;
        tokens += t;
        breakdown.push({ pillar: p, level: lvl, tokens: t });
      }
    });
    if (st.customQuestion && st.customQuestion.trim()) {
      tokens += Math.ceil(st.customQuestion.trim().length / 4);
    }
    return { count, tokens, breakdown, state: st };
  }

  static async compilePromptText(onProgress = null) {
      const st = this.getState();
      const pillars = PortalData.getPillars();
      const unlocked = typeof SensitiveContextGate !== 'undefined' && SensitiveContextGate.isUnlocked();
      const sections = [];

      sections.push('# Rob Brown — Custom Selected Archive Briefing');
      sections.push(`Generated: ${new Date().toISOString()} • Sensitive Layer: ${unlocked ? 'Included (Unlocked)' : 'Protected / Excluded'}`);

      if (st.customQuestion && st.customQuestion.trim()) {
        sections.push(`\n## Visitor Question / Focus\n> ${st.customQuestion.trim()}`);
      }

      for (const p of pillars) {
        const lvl = st.items[p.id];
        if (!lvl) continue;
        if (lvl === 'L1') {
          sections.push(this.getL1Text(p));
        } else if (lvl === 'L2') {
          sections.push(this.getL2Text(p));
        } else if (lvl === 'L3') {
          let block = this.getL2Text(p);
          const filesText = [];
          for (const fp of (p.targetFiles || [])) {
            if (this._sourceCache[fp] === undefined && typeof PortalSummaryEngine !== 'undefined') {
              if (onProgress) onProgress(`Fetching ${fp}...`);
              const res = await PortalSummaryEngine._fetchText(fp);
              this._sourceCache[fp] = res.ok ? res.text : '// (Unavailable in static preview)';
            }
            const code = this._sourceCache[fp] || '';
            if (code) {
              filesText.push(`### File: \`${fp}\`\n\`\`\`\n${code.slice(0, 28000)}\n\`\`\``);
            }
          }
          if (filesText.length > 0) block += '\n\n' + filesText.join('\n\n');
          sections.push(block);
        }
      }

      if (st.includeComments !== false) {
        const commentLines = [];
        if (typeof SupabaseCommentsAdapter !== 'undefined' && typeof SupabaseCommentsAdapter.getAllLocalThreads === 'function') {
          const localThreads = SupabaseCommentsAdapter.getAllLocalThreads();
          Object.entries(localThreads).forEach(([tId, posts]) => {
            commentLines.push(`### Thread: \`${tId}\``);
            posts.forEach(c => {
              commentLines.push(`- **${c.author_name || 'Guest'}:** ${c.text}`);
            });
            commentLines.push('');
          });
        }
        if (typeof CadPlanItemNotes !== 'undefined' && typeof CadPlanItemNotes.getAllNotes === 'function') {
          try {
            const allNotes = await CadPlanItemNotes.getAllNotes();
            const activeNotes = (allNotes || []).filter(n => n && n.status !== 'resolved');
            if (activeNotes.length > 0) {
              commentLines.push('### Active Living Document Notes & Directives');
              activeNotes.slice(0, 40).forEach(n => {
                commentLines.push(`- **[${n.dossierId || 'Doc'} / ${n.pageId} / ${n.blockId}]** (${n.author || 'Author'}): ${n.text}`);
              });
            }
          } catch (e) {}
        }
        if (commentLines.length > 0) {
          sections.push('## 💬 Active Comments & Reader Notes\n\n' + commentLines.join('\n').trim());
        }
      }

      const body = sections.join('\n\n---\n\n');
      return {
        text: body,
        estTokens: Math.ceil(body.length / 4)
      };
    }
  static buildLlmsTxt() {
    const pillars = PortalData.getPillars();
    const lines = [
      '# Rob Brown — Living Portal & Archive (llms.txt)',
      '> Structured index of living documents, interactive 3D CAD tools, and creative software.',
      ''
    ];
    pillars.forEach(p => {
      const l1 = this.estimateTokens(p, 'L1');
      const l2 = this.estimateTokens(p, 'L2');
      lines.push(`- [${p.name}](${p.url}) (~${l1}–${l2} tokens): ${p.subtitle}`);
      PortalData.getSubNodes(p.id).forEach(sub => {
        if (sub.url) lines.push(`  - [${sub.label}](${sub.url}): ${sub.sub || ''}`);
      });
    });
    return lines.join('\n');
  }

  static openModal(portalApp = null) {
      const existing = document.getElementById('pt-prompt-cart-modal');
      if (existing) existing.remove();

      const backdrop = makeElement('div', {
        id: 'pt-prompt-cart-modal',
        className: 'pt-stage-backdrop open',
        'data-aardvark-ignore': 'true',
        style: { display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', zIndex: '9750' },
        onclick: (e) => { if (e.target === backdrop) backdrop.remove(); }
      });

      const card = makeElement('div', {
        style: {
          width: 'min(960px, 95vw)',
          maxHeight: '90vh',
          background: 'rgba(8, 13, 25, 0.99)',
          border: '1.5px solid #00f2fe',
          borderRadius: '16px',
          boxShadow: '0 28px 80px rgba(0, 0, 0, 0.9), 0 0 36px rgba(0, 242, 254, 0.22)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          color: '#f1f5f9',
          fontFamily: 'var(--pt-sans, system-ui, sans-serif)'
        }
      });

      const meterBar = makeElement('div', { style: { display: 'flex', height: '8px', width: '100%', background: '#050810', borderRadius: '6px', overflow: 'hidden', border: '1px solid #1e293b' } });
      const meterText = makeElement('div', { style: { fontFamily: 'var(--pt-mono)', fontSize: '11.5px', fontWeight: '800', color: '#00f2fe' } });
      const listWrap = makeElement('div', { style: { flex: '1', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', paddingRight: '4px' } });

      const st = this.getState();
      const qInput = makeElement('textarea', {
        placeholder: 'Optional: Add your question or context for the AI (e.g., "Summarize Rob\'s situation and next legal steps" or "Verify AccuDraw\'s patent & valuation")...',
        style: {
          width: '100%', minHeight: '54px', background: '#050810', color: '#f8fafc',
          border: '1px solid #1e293b', borderRadius: '8px', padding: '8px 10px',
          fontSize: '12px', resize: 'vertical', outline: 'none'
        },
        oninput: (e) => {
          const cur = this.getState();
          cur.customQuestion = e.target.value;
          this.saveState(cur);
          renderCartContents(false);
        }
      });
      qInput.value = st.customQuestion || '';

      const commentsChk = makeElement('input', {
        type: 'checkbox',
        checked: st.includeComments !== false,
        style: { accentColor: '#10b981', cursor: 'pointer' },
        onchange: (e) => {
          const cur = this.getState();
          cur.includeComments = Boolean(e.target.checked);
          this.saveState(cur);
        }
      });

      const renderCartContents = (rebuildList = true) => {
        const sum = this.getTotalSummary();
        const fitLabel = sum.tokens === 0
          ? 'Empty Cart'
          : (sum.tokens <= 32000 ? '✓ Fits Free Tier (32k)' : (sum.tokens <= 128000 ? '✓ Fits Standard AI (128k)' : '✓ Deep Context Mode (1M+)'));

        meterText.textContent = `${sum.count} topic(s) selected • ~${sum.tokens.toLocaleString()} estimated tokens (${fitLabel})`;

        meterBar.innerHTML = '';
        if (sum.tokens > 0) {
          const denom = Math.max(sum.tokens, 32000);
          sum.breakdown.forEach(b => {
            const pct = Math.max(1.5, (b.tokens / denom) * 100);
            meterBar.appendChild(makeElement('div', {
              title: `${b.pillar.name} (${b.level}): ~${b.tokens.toLocaleString()} tokens`,
              style: { width: `${pct.toFixed(1)}%`, height: '100%', background: b.pillar.accent, transition: 'width 0.2s ease' }
            }));
          });
        }

        if (!rebuildList) return;
        listWrap.innerHTML = '';
        const curItems = this.getState().items;

        PortalData.getPillars().forEach(p => {
          const activeLvl = curItems[p.id] || 'OFF';
          const isOn = activeLvl !== 'OFF';
          const tkn = isOn ? this.estimateTokens(p, activeLvl) : this.estimateTokens(p, 'L1');

          const makeLvlBtn = (lvl, label) => {
            const active = activeLvl === lvl;
            return makeElement('button', {
              className: 'pt-stage-filter-btn',
              style: {
                padding: '3px 8px',
                fontSize: '10px',
                background: active ? p.accent : '#050810',
                color: active ? '#060911' : '#94a3b8',
                borderColor: active ? p.accent : '#1e293b'
              },
              onclick: () => {
                this.setItemLevel(p.id, active ? 'OFF' : lvl);
                renderCartContents(true);
              }
            }, label);
          };

          const row = makeElement('div', {
            style: {
              background: isOn ? 'rgba(15, 23, 42, 0.92)' : '#070b14',
              border: `1px solid ${isOn ? p.accent + '88' : '#1e293b'}`,
              borderLeft: `4px solid ${isOn ? p.accent : '#1e293b'}`,
              borderRadius: '8px',
              padding: '8px 12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '10px',
              flexWrap: 'wrap'
            }
          }, [
            makeElement('div', {
              style: { flex: '1 1 260px', cursor: 'pointer' },
              onclick: () => {
                this.toggleItem(p.id, 'L2');
                renderCartContents(true);
              }
            }, [
              makeElement('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } }, [
                makeElement('span', { style: { fontSize: '13px' } }, isOn ? '☑️' : '⬜'),
                makeElement('strong', { style: { fontSize: '12.5px', color: isOn ? '#f8fafc' : '#94a3b8' } }, `${p.icon} ${p.name}`),
                makeElement('span', { style: { fontFamily: 'var(--pt-mono)', fontSize: '10px', color: isOn ? '#34d399' : '#64748b' } },
                  isOn ? `~${tkn.toLocaleString()} tkn (${activeLvl})` : `(L1 ~${tkn.toLocaleString()} tkn)`
                )
              ]),
              makeElement('div', { style: { fontSize: '11px', color: '#94a3b8', marginTop: '2px', paddingLeft: '24px' } }, p.subtitle)
            ]),
            makeElement('div', { style: { display: 'flex', gap: '4px', alignItems: 'center' } }, [
              makeLvlBtn('L1', 'L1 Summary'),
              makeLvlBtn('L2', 'L2 Chapter'),
              makeLvlBtn('L3', 'L3 + Code')
            ])
          ]);
          listWrap.appendChild(row);
        });
      };

      const presetsBar = makeElement('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' } }, [
        makeElement('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' } }, [
          makeElement('span', { style: { fontFamily: 'var(--pt-mono)', fontSize: '10.5px', color: '#94a3b8', fontWeight: '700' } }, 'Presets:'),
          makeElement('button', { className: 'pt-btn pt-btn-cyan', style: { fontSize: '10.5px', padding: '4px 9px' }, onclick: () => { this.applyPreset('overview'); renderCartContents(true); } }, '⚡ 5-Min Intro (All L1)'),
          makeElement('button', { className: 'pt-btn pt-btn-amber', style: { fontSize: '10.5px', padding: '4px 9px' }, onclick: () => { this.applyPreset('situation'); renderCartContents(true); } }, '⚖️ Situation & Valuation'),
          makeElement('button', { className: 'pt-btn', style: { fontSize: '10.5px', padding: '4px 9px' }, onclick: () => { this.applyPreset('cad'); renderCartContents(true); } }, '📐 CAD & Patents'),
          makeElement('button', { className: 'pt-btn pt-btn-emerald', style: { fontSize: '10.5px', padding: '4px 9px' }, onclick: () => { this.applyPreset('all_l2'); renderCartContents(true); } }, '🌐 Select All Chapters'),
          makeElement('button', { className: 'pt-btn', style: { fontSize: '10.5px', padding: '4px 9px', color: '#f87171' }, onclick: () => { this.applyPreset('clear'); renderCartContents(true); } }, '🧹 Clear')
        ]),
        makeElement('label', { style: { display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11px', fontFamily: 'var(--pt-mono)', color: '#34d399', cursor: 'pointer' } }, [
          commentsChk, '💬 Include Comments'
        ])
      ]);

      const starterQuestions = [
        'Summarize Rob\'s current stability, family contact & Stella court priorities.',
        'Explain and stress-test the AccuDraw $1.2B–$5.54B valuation claims.',
        'How can an AI agent integrate AccuDraw into an open-source CAD app?'
      ];
      const qChips = makeElement('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } },
        starterQuestions.map(q => makeElement('button', {
          className: 'pt-chip',
          style: { fontSize: '10px', padding: '3px 9px' },
          onclick: () => {
            qInput.value = q;
            const cur = this.getState();
            cur.customQuestion = q;
            this.saveState(cur);
            renderCartContents(false);
          }
        }, `+ "${q.slice(0, 44)}…"`))
      );

      const statusLine = makeElement('span', { style: { fontFamily: 'var(--pt-mono)', fontSize: '10.5px', color: '#34d399' } }, 'Ready to copy into ChatGPT, Claude, or Gemini');

      const footer = makeElement('div', {
        style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', padding: '10px 16px', background: '#090e1a', borderTop: '1px solid #1e293b' }
      }, [
        statusLine,
        makeElement('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } }, [
          portalApp && typeof PortalPromptBuilder !== 'undefined' ? makeElement('button', {
            className: 'pt-btn pt-btn-amber',
            onclick: () => { backdrop.remove(); portalApp.openDeepTreeBuilder(); }
          }, '🌳 Deep Block Tree') : null,
          portalApp && typeof PartialDocumentEngine !== 'undefined' ? makeElement('button', {
            className: 'pt-btn pt-btn-emerald',
            onclick: () => { backdrop.remove(); portalApp.openComposedPage(true); }
          }, '🧩 Composed Page') : null,
          makeElement('button', {
            className: 'pt-btn',
            onclick: () => {
              navigator.clipboard?.writeText(this.buildLlmsTxt()).then(() => {
                statusLine.textContent = '✓ Copied llms.txt machine index to clipboard!';
              });
            }
          }, '🤖 Copy llms.txt'),
          makeElement('button', {
            className: 'pt-btn pt-btn-purple',
            onclick: async () => {
              const compiled = await this.compilePromptText(m => { statusLine.textContent = m; });
              if (typeof CadPlanItemNotes !== 'undefined' && CadPlanItemNotes.dispatchToOutbox) {
                CadPlanItemNotes.dispatchToOutbox(`Portal Custom Prompt (~${compiled.estTokens.toLocaleString()} tkn)`, compiled.text);
                statusLine.textContent = `✓ Pushed ~${compiled.estTokens.toLocaleString()} tokens to Luno Outbox!`;
              } else {
                navigator.clipboard?.writeText(compiled.text);
                statusLine.textContent = `✓ Copied ~${compiled.estTokens.toLocaleString()} tokens!`;
              }
            }
          }, '📤 Send to Luno Outbox'),
          makeElement('button', {
            className: 'pt-btn',
            onclick: async () => {
              const compiled = await this.compilePromptText(m => { statusLine.textContent = m; });
              const blob = new Blob([compiled.text], { type: 'text/markdown' });
              const url = URL.createObjectURL(blob);
              const a = makeElement('a', { href: url, download: 'RobBrown_CustomBriefing.md' });
              a.click();
              URL.revokeObjectURL(url);
            }
          }, '⬇️ Download .md'),
          makeElement('button', {
            className: 'pt-btn pt-btn-cyan',
            onclick: async () => {
              const compiled = await this.compilePromptText(m => { statusLine.textContent = m; });
              await navigator.clipboard?.writeText(compiled.text);
              statusLine.textContent = `✓ Copied ${compiled.estTokens.toLocaleString()} tokens to clipboard!`;
              renderCartContents(true);
            }
          }, '📋 Copy Custom Prompt')
        ].filter(Boolean))
      ]);

      const body = makeElement('div', {
        style: { padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '10px', flex: '1', minHeight: 0 }
      }, [
        makeElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '5px', background: '#050810', padding: '10px 12px', borderRadius: '8px', border: '1px solid #1e293b' } }, [
          meterText,
          meterBar
        ]),
        presetsBar,
        listWrap,
        makeElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '5px' } }, [qChips, qInput])
      ]);

      const header = makeElement('div', {
        style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: '#0b111f', borderBottom: '1px solid #1e293b' }
      }, [
        makeElement('div', {}, [
          makeElement('strong', { style: { color: '#00f2fe', fontFamily: 'var(--pt-mono)', fontSize: '13px' } }, '🛒 AI PROMPT CART & TOKEN ESTIMATOR'),
          makeElement('div', { style: { fontSize: '11.5px', color: '#94a3b8', marginTop: '2px' } }, 'Pick the whole archive or break it into exact topics, depth levels & comments before pasting into an AI.')
        ]),
        makeElement('button', { className: 'pt-btn', onclick: () => backdrop.remove() }, '✕ Close')
      ]);

      card.append(header, body, footer);
      backdrop.appendChild(card);
      document.body.appendChild(backdrop);
      renderCartContents(true);
    }
}

globalThis.PortalPromptCart = PortalPromptCart;
if (typeof module !== 'undefined' && module.exports) module.exports = PortalPromptCart;