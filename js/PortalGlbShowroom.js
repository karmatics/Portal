class PortalGlbShowroom {
  static _activeInstance = null;

  static async _loadScript(url, fallbackUrl = null) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = url;
      s.onload = () => resolve(true);
      s.onerror = () => {
        if (fallbackUrl) {
          const s2 = document.createElement('script');
          s2.src = fallbackUrl;
          s2.onload = () => resolve(true);
          s2.onerror = () => reject(new Error(`Failed to load ${url}`));
          document.head.appendChild(s2);
        } else {
          reject(new Error(`Failed to load ${url}`));
        }
      };
      document.head.appendChild(s);
    });
  }

  static _resolveLibUrl(fileName) {
    const isGh = typeof window !== 'undefined' && window.location.hostname.endsWith('.github.io');
    const ghUser = isGh ? window.location.hostname.split('.')[0] : 'karmatics';
    const ghUrl = `https://${ghUser}.github.io/Library/${fileName}`;
    return {
      primary: isGh ? ghUrl : `/Library/${fileName}`,
      fallback: `https://karmatics.github.io/Library/${fileName}`
    };
  }

  static async ensureThreeJSLoader() {
    if (typeof ThreeJSLoader !== 'undefined') return true;
    const urls = this._resolveLibUrl('ThreeJSLoader.js');
    await this._loadScript(urls.primary, urls.fallback);
    return typeof ThreeJSLoader !== 'undefined';
  }

  static destroyActive() {
    if (this._activeInstance) {
      this._activeInstance.destroy();
      this._activeInstance = null;
    }
  }

  static async mount(container) {
    this.destroyActive();
    const inst = new PortalGlbShowroom(container);
    this._activeInstance = inst;
    await inst.init();
    return inst;
  }

  constructor(container) {
      this.container = container;
      this.app = null;
      this.THREE = null;
      this.accuDrawSlice = null;
      this.objects = [];
      this.selectedObj = null;
      this.selectionBox = null;
      this.compassGroup = null;
      this.axisGuideLine = null;

      this.interactMode = 'move';
      this.activePlane = 'top';
      this.lockedAxis = null;
      this.polarMode = false;
      this.snapEnabled = true;

      this.originPoint = { x: 0, y: 0, z: 0 };
      this.isDraggingMove = false;
      this.dragStartObjPos = null;
      this.dragStartHitPos = null;
      this.lastDeltaVec = { x: 0, y: 0, z: 0 };

      this._keyHandler = null;
      this._pointerMoveHandler = null;
      this._pointerUpHandler = null;
      this._destroyed = false;
    }

  async init() {
      if (!this.container) return;
      this.container.innerHTML = '';

      const shell = makeElement('div', {
        style: {
          display: 'flex', flexDirection: 'column', background: '#050810',
          color: '#f1f5f9', fontFamily: 'var(--pt-sans, system-ui, sans-serif)',
          position: 'relative', width: '100%'
        }
      });

      const topTools = makeElement('div', {
        style: {
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          flexWrap: 'wrap', gap: '8px', padding: '10px 14px',
          background: '#0a101d', borderBottom: '1px solid #1e293b'
        }
      });

      const fileInput = makeElement('input', {
        type: 'file', accept: '.glb,.gltf',
        style: { display: 'none' },
        onchange: (e) => {
          const f = e.target.files?.[0];
          if (f) this._importLocalGlbFile(f);
          e.target.value = '';
        }
      });

      this.btnModeOrbit = makeElement('button', {
        className: 'pt-btn',
        style: { fontSize: '10.5px', padding: '4px 10px' },
        onclick: () => this._setInteractMode('orbit')
      }, '🎥 Orbit Only');

      this.btnModeMove = makeElement('button', {
        className: 'pt-btn pt-btn-cyan',
        style: { fontSize: '10.5px', padding: '4px 10px' },
        onclick: () => this._setInteractMode('move')
      }, '✋ Move .GLB');

      const btnImport = makeElement('button', {
        className: 'pt-btn pt-btn-emerald',
        style: { fontSize: '10.5px', padding: '4px 10px' },
        onclick: () => fileInput.click()
      }, '📂 Import .GLB');

      const sampleSelect = makeElement('select', {
        style: {
          background: '#050810', color: '#cbd5e1', border: '1px solid #334155',
          borderRadius: '8px', padding: '4px 8px', fontFamily: 'var(--pt-mono)', fontSize: '10.5px', outline: 'none'
        },
        onchange: (e) => {
          const val = e.target.value;
          if (!val) return;
          const label = e.target.options[e.target.selectedIndex]?.text || 'Sample.glb';
          this._importGlbFromUrl(val, label);
          e.target.value = '';
        }
      }, [
        makeElement('option', { value: '' }, '🌐 Sample .GLB...'),
        makeElement('option', { value: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/CesiumMilkTruck/glTF-Binary/CesiumMilkTruck.glb' }, '🚚 Milk Truck (.glb)'),
        makeElement('option', { value: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/ToyCar/glTF-Binary/ToyCar.glb' }, '🏎️ Toy Car (.glb)'),
        makeElement('option', { value: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/DamagedHelmet/glTF-Binary/DamagedHelmet.glb' }, '🪖 Sci-Fi Helmet (.glb)')
      ]);

      const btnUrlLoad = makeElement('button', {
        className: 'pt-btn',
        style: { fontSize: '10.5px', padding: '4px 8px' },
        onclick: () => {
          const url = prompt('Paste a CORS-enabled .glb URL (e.g. from GitHub Pages):');
          if (url && url.trim()) this._importGlbFromUrl(url.trim(), url.split('/').pop() || 'Remote.glb');
        }
      }, '🔗 URL');

      const camBar = makeElement('div', { style: { display: 'inline-flex', gap: '3px', alignItems: 'center' } }, [
        makeElement('button', { className: 'pt-btn', style: { padding: '3px 7px', fontSize: '10px' }, title: '3/4 Hero Camera', onclick: () => this._setCameraPreset('hero') }, '📷 3/4'),
        makeElement('button', { className: 'pt-btn', style: { padding: '3px 7px', fontSize: '10px' }, title: 'Top Plan Camera', onclick: () => this._setCameraPreset('top') }, 'Top'),
        makeElement('button', { className: 'pt-btn', style: { padding: '3px 7px', fontSize: '10px' }, title: 'Front Elevation Camera', onclick: () => this._setCameraPreset('front') }, 'Front'),
        makeElement('button', { className: 'pt-btn', style: { padding: '3px 7px', fontSize: '10px' }, title: 'Side Elevation Camera', onclick: () => this._setCameraPreset('side') }, 'Side')
      ]);

      const btnSpin = makeElement('button', {
        className: 'pt-btn',
        style: { fontSize: '10px', padding: '3px 8px' },
        title: 'Rotate selected object 45 degrees',
        onclick: () => {
          if (this.selectedObj) {
            this.selectedObj.rotation.y += Math.PI / 4;
            this._syncSelectionVisuals();
          }
        }
      }, '↻ 45°');

      const btnGround = makeElement('button', {
        className: 'pt-btn',
        style: { fontSize: '10px', padding: '3px 8px' },
        title: 'Drop selected object to floor / pad surface',
        onclick: () => this._dropToFloor()
      }, '⬇ Ground');

      const scaleInput = makeElement('input', {
        type: 'range', min: '25', max: '250', value: '100',
        title: 'Scale selected object',
        style: { width: '64px', accentColor: '#00f2fe', cursor: 'pointer' },
        oninput: (e) => {
          if (this.selectedObj) {
            if (!this.selectedObj.userData.baseScale) {
              this.selectedObj.userData.baseScale = this.selectedObj.scale.clone();
            }
            const factor = parseInt(e.target.value, 10) / 100;
            this.selectedObj.scale.copy(this.selectedObj.userData.baseScale).multiplyScalar(factor);
            this._syncSelectionVisuals();
          }
        }
      });

      const btnResetCam = makeElement('button', {
        className: 'pt-btn',
        style: { fontSize: '10px', padding: '3px 8px' },
        onclick: () => this._resetScene()
      }, '↺ Reset');

      topTools.append(
        makeElement('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' } }, [
          this.btnModeMove, this.btnModeOrbit, btnImport, sampleSelect, btnUrlLoad, fileInput
        ]),
        makeElement('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' } }, [
          camBar, btnSpin, btnGround,
          makeElement('span', { style: { fontSize: '10px', color: '#94a3b8', fontFamily: 'var(--pt-mono)' } }, 'Scale:'),
          scaleInput,
          btnResetCam
        ])
      );

      this.drawToolBtns = {};
      const drawToolsDef = [
        { id: 'rectangle', label: '▭ Rect' },
        { id: 'path', label: '〰️ SmartLine' },
        { id: 'curve', label: '⌒ Curve' },
        { id: 'circle', label: '◯ Circle' },
        { id: 'move', label: '✥ Move CAD' },
        { id: 'delete', label: '🗑 Delete CAD' }
      ];
      this.drawHintEl = makeElement('span', {
        style: { fontSize: '10.5px', color: '#94a3b8', marginLeft: 'auto' }
      }, 'Empty space = Orbit • Drag model = Move • Pick a tool to draw on .GLB');

      const cadDrawBar = makeElement('div', {
        style: {
          display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px',
          padding: '6px 14px', background: '#070d1a', borderBottom: '1px solid #1e293b',
          fontFamily: 'var(--pt-mono)', fontSize: '10.5px'
        }
      }, [
        makeElement('strong', { style: { color: '#38bdf8' } }, '📐 Draw w/ AccuDraw:'),
        ...drawToolsDef.map(t => {
          const b = makeElement('button', {
            className: 'pt-btn',
            style: { padding: '3px 8px', fontSize: '10px' },
            onclick: () => this._activateDrawTool(t.id)
          }, t.label);
          this.drawToolBtns[t.id] = b;
          return b;
        }),
        makeElement('button', {
          className: 'pt-btn',
          style: { padding: '3px 8px', fontSize: '10px', color: '#f87171' },
          onclick: () => {
            if (this.accuDrawSlice && typeof this.accuDrawSlice.clearElements === 'function') {
              this.accuDrawSlice.clearElements();
            }
          }
        }, '🧹 Clear CAD'),
        this.drawHintEl
      ]);

      this.localModelsBar = makeElement('div', {
        style: {
          display: 'none', padding: '6px 14px', background: '#070c17',
          borderBottom: '1px solid #1e293b', gap: '6px', flexWrap: 'wrap', alignItems: 'center',
          fontFamily: 'var(--pt-mono)', fontSize: '10.5px'
        }
      });

      this.canvasHost = makeElement('div', {
        style: {
          width: '100%', height: '490px', minHeight: '420px',
          position: 'relative', overflow: 'hidden', background: '#070b14', cursor: 'crosshair'
        }
      });

      this.loadingBadge = makeElement('div', {
        style: {
          position: 'absolute', inset: '0', display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(5, 8, 16, 0.88)', color: '#00f2fe', fontFamily: 'var(--pt-mono)',
          fontSize: '13px', fontWeight: 'bold', zIndex: '20'
        }
      }, '⚡ Initializing ThreeJS HDR Showroom & Authentic accuCad Slices...');
      this.canvasHost.appendChild(this.loadingBadge);

      this.statusBar = this._buildAccuDrawHud();

      shell.append(topTools, cadDrawBar, this.localModelsBar, this.canvasHost, this.statusBar);
      this.container.appendChild(shell);

      this._setupDragDropImport();

      try {
        await PortalGlbShowroom.ensureThreeJSLoader();
        if (this._destroyed) return;

        this.app = new ThreeJSLoader(null, {
          cameraPos: { x: 6.2, y: 4.4, z: 7.8 },
          enableControls: true,
          useThickLines: true,
          lighting: true,
          environment: true
        });
        await this.app.init(this.canvasHost);
        if (this._destroyed) return;

        this.THREE = this.app.THREE;
        this.app.scene.background = new this.THREE.Color(0x070b14);
        if (this.app.controls) {
          this.app.controls.target.set(0, 0.4, 0);
          this.app.controls.update();
        }

        this.loadingBadge.remove();
        this._buildStageEnvironment();
        this._populateStarterModels();
        await this._buildAccuDrawCompass();
        this._bindViewportEvents();
        this._setInteractMode('move');
        this._discoverWorkspaceGlbs();
      } catch (err) {
        this.loadingBadge.textContent = `⚠️ 3D Showroom init notice: ${err.message}`;
        this.loadingBadge.style.color = '#fbbf24';
      }
    }

  _buildAccuDrawHud() {
      this.hudObjName = makeElement('strong', { style: { color: '#00f2fe', fontSize: '11.5px' } }, 'Select an object');
      this.hudCoords = makeElement('span', { style: { color: '#7ee787', fontSize: '11.5px' } }, 'dX: 0.00m  dY: 0.00m');

      this.btnPlaneTop = makeElement('button', { className: 'pt-btn pt-btn-cyan', style: { padding: '3px 7px', fontSize: '10px' }, onclick: () => this._setPlane('top') }, 'T: Top');
      this.btnPlaneFront = makeElement('button', { className: 'pt-btn', style: { padding: '3px 7px', fontSize: '10px' }, onclick: () => this._setPlane('front') }, 'F: Front');
      this.btnPlaneSide = makeElement('button', { className: 'pt-btn', style: { padding: '3px 7px', fontSize: '10px' }, onclick: () => this._setPlane('side') }, 'S: Side');
      this.btnPlaneView = makeElement('button', { className: 'pt-btn', style: { padding: '3px 7px', fontSize: '10px' }, onclick: () => this._setPlane('view') }, 'V: View');

      this.btnLockX = makeElement('button', { className: 'pt-btn', style: { padding: '3px 7px', fontSize: '10px', color: '#f87171', borderColor: '#f8717155' }, onclick: () => this._toggleAxisLock('x') }, 'Lock X');
      this.btnLockY = makeElement('button', { className: 'pt-btn', style: { padding: '3px 7px', fontSize: '10px', color: '#34d399', borderColor: '#34d39955' }, onclick: () => this._toggleAxisLock('y') }, 'Lock Y');
      this.btnPolar = makeElement('button', {
        className: 'pt-btn',
        style: { padding: '3px 7px', fontSize: '10px' },
        onclick: () => {
          this.polarMode = !this.polarMode;
          this.btnPolar.classList.toggle('pt-btn-purple', this.polarMode);
          this.btnPolar.textContent = this.polarMode ? 'Polar (Space)' : 'Rect (Space)';
          if (this.accuDrawSlice) {
            this.accuDrawSlice.setMode(this.polarMode ? 'polar' : 'rectangular');
          }
          this._updateHudReadout(this.lastDeltaVec.x || 0, this.lastDeltaVec.y || 0, this.lastDeltaVec.z || 0);
        }
      }, 'Rect (Space)');
      this.btnSnap = makeElement('button', { className: 'pt-btn pt-btn-emerald', style: { padding: '3px 7px', fontSize: '10px' }, onclick: () => { this.snapEnabled = !this.snapEnabled; this.btnSnap.classList.toggle('pt-btn-emerald', this.snapEnabled); this.btnSnap.textContent = this.snapEnabled ? '🧲 Snap ON' : '🧲 Snap OFF'; } }, '🧲 Snap ON');

      this.hudUiVisible = false;
      this.btnToggleUi = makeElement('button', {
        className: 'pt-btn',
        style: { padding: '3px 7px', fontSize: '10px' },
        title: 'Show/hide floating AccuDraw coordinate HUD [Hotkey: H]',
        onclick: () => {
          this.hudUiVisible = !this.hudUiVisible;
          this.btnToggleUi.classList.toggle('pt-btn-cyan', this.hudUiVisible);
          if (this.accuDrawSlice && typeof this.accuDrawSlice.setUiVisible === 'function') {
            this.accuDrawSlice.setUiVisible(this.hudUiVisible);
          }
        }
      }, '🧭 HUD');

      const btnFocus = makeElement('button', {
        className: 'pt-btn',
        style: { padding: '3px 7px', fontSize: '10px' },
        title: 'Center camera on selected 3D model',
        onclick: () => this._setCameraPreset('hero')
      }, '🎯 Focus');

      const btnEmbedCode = makeElement('button', {
        className: 'pt-btn pt-btn-purple',
        style: { padding: '3px 7px', fontSize: '10px' },
        title: 'Copy the 5-line ThreeJSLoader.loadAccuDraw() embed snippet',
        onclick: (e) => {
          const btn = e.currentTarget;
          this._copyEmbedSnippet(btn);
        }
      }, '📋 Embed');

      const squircleSlider = makeElement('input', {
        type: 'range', min: '0', max: '100', value: '48',
        title: 'Morph AccuDraw Compass: Square ↔ Squircle ↔ Circle',
        style: { width: '58px', accentColor: '#00f2fe', cursor: 'pointer' },
        oninput: (e) => {
          const t = parseInt(e.target.value, 10) / 100;
          this._rebuildCompassRing(t);
        }
      });

      this.keyInDist = makeElement('input', {
        type: 'number', step: '0.25', placeholder: 'Dist (m)...',
        style: {
          width: '80px', background: '#050810', color: '#00f2fe', border: '1px solid #334155',
          borderRadius: '6px', padding: '3px 7px', fontFamily: 'var(--pt-mono)', fontSize: '11px', outline: 'none'
        },
        onkeydown: (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            this._applyKeyInDistance();
          }
        }
      });

      const btnApplyDist = makeElement('button', {
        className: 'pt-btn pt-btn-cyan',
        style: { padding: '3px 8px', fontSize: '10px' },
        onclick: () => this._applyKeyInDistance()
      }, 'Move ↵');

      const btnOrigin = makeElement('button', {
        className: 'pt-btn',
        style: { padding: '3px 7px', fontSize: '10px' },
        title: 'Zero AccuDraw origin at selected object [Hotkeys: O or G]',
        onclick: () => this._resetAccuDrawOrigin()
      }, 'O: Zero');

      return makeElement('div', {
        style: {
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          flexWrap: 'wrap', gap: '8px', padding: '9px 14px',
          background: '#090f1c', borderTop: '1px solid #1e293b',
          fontFamily: 'var(--pt-mono)', fontSize: '11px'
        }
      }, [
        makeElement('div', { style: { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' } }, [
          this.hudObjName,
          this.hudCoords,
          makeElement('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '9.5px', color: '#94a3b8' } }, [
            'Squircle:', squircleSlider
          ])
        ]),
        makeElement('div', { style: { display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' } }, [
          this.btnPlaneTop, this.btnPlaneFront, this.btnPlaneSide, this.btnPlaneView,
          this.btnLockX, this.btnLockY, this.btnPolar, this.btnSnap, this.btnToggleUi, btnFocus, btnOrigin,
          this.keyInDist, btnApplyDist, btnEmbedCode
        ])
      ]);
    }
  _buildStageEnvironment() {
    const THREE = this.THREE;
    const grid = new THREE.GridHelper(24, 48, 0x1e3a5f, 0x111a2e);
    grid.position.y = 0;
    this.app.scene.add(grid);

    const floorGeo = new THREE.PlaneGeometry(28, 28);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x060a13, roughness: 0.72, metalness: 0.25
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.01;
    floor.userData.isEnvironment = true;
    this.app.scene.add(floor);
  }

  _populateStarterModels() {
    // 1. Architectural Pavilion Pad
    const pad = this._buildArchitecturalPadMesh('Architectural Pad');
    pad.position.set(2.4, 0, -1.2);
    this._registerSceneObject(pad, '#38bdf8');

    // 2. Concept GT Coupe (User-ready sports car)
    const car = this._buildConceptCarMesh('Concept GT Coupe');
    car.position.set(-2.2, 0, 1.4);
    car.rotation.y = Math.PI * 0.16;
    this._registerSceneObject(car, '#00f2fe');

    // 3. Planetary Gear Assembly
    const gear = this._buildPlanetaryGearMesh('Planetary Gear Core');
    gear.position.set(-1.8, 0, -2.2);
    this._registerSceneObject(gear, '#fbbf24');

    this._selectObject(car);
  }

  _buildConceptCarMesh(label = 'Concept GT Coupe') {
    const THREE = this.THREE;
    const car = new THREE.Group();
    car.name = label;

    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.85, roughness: 0.18 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.5, roughness: 0.45 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x091526, metalness: 0.95, roughness: 0.08, transparent: true, opacity: 0.84 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85, metalness: 0.1 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.18 });
    const headLightMat = new THREE.MeshStandardMaterial({ color: 0x00f2fe, emissive: 0x00f2fe, emissiveIntensity: 1.6 });
    const tailLightMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: 1.5 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.36, 3.2), bodyMat);
    chassis.position.y = 0.42;
    car.add(chassis);

    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.14, 1.15), bodyMat);
    hood.position.set(0, 0.62, 0.85);
    hood.rotation.x = 0.08;
    car.add(hood);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.42, 1.45), glassMat);
    cabin.position.set(0, 0.78, -0.15);
    car.add(cabin);

    const splitter = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 3.32), trimMat);
    splitter.position.y = 0.22;
    car.add(splitter);

    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.05, 0.24), trimMat);
    spoiler.position.set(0, 0.74, -1.46);
    car.add(spoiler);

    const headStrip = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.05, 0.05), headLightMat);
    headStrip.position.set(0, 0.46, 1.61);
    car.add(headStrip);

    const tailStrip = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.06, 0.05), tailLightMat);
    tailStrip.position.set(0, 0.48, -1.61);
    car.add(tailStrip);

    const wheelCoords = [
      [-0.78, 0.28, 1.02], [0.78, 0.28, 1.02],
      [-0.78, 0.28, -1.02], [0.78, 0.28, -1.02]
    ];
    wheelCoords.forEach(([wx, wy, wz]) => {
      const wheelGroup = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 24), tireMat);
      tire.rotation.z = Math.PI / 2;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.24, 12), rimMat);
      rim.rotation.z = Math.PI / 2;
      wheelGroup.add(tire, rim);
      wheelGroup.position.set(wx, wy, wz);
      car.add(wheelGroup);
    });

    return car;
  }

  _buildArchitecturalPadMesh(label = 'Architectural Pad') {
    const THREE = this.THREE;
    const pad = new THREE.Group();
    pad.name = label;

    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75, metalness: 0.2 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.88, roughness: 0.22 });
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.6, roughness: 0.15, transparent: true, opacity: 0.35 });
    const neonMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.9 });

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.18, 4.6), concreteMat);
    plinth.position.y = 0.09;
    pad.add(plinth);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(3.66, 0.04, 4.66), neonMat);
    trim.position.y = 0.03;
    pad.add(trim);

    [[-1.6, -2.0], [1.6, -2.0], [-1.6, 2.0], [1.6, 2.0]].forEach(([cx, cz]) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.1, 12), steelMat);
      col.position.set(cx, 1.12, cz);
      pad.add(col);
    });

    const roof = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 4.8), canopyMat);
    roof.position.y = 2.2;
    pad.add(roof);

    return pad;
  }

  _buildPlanetaryGearMesh(label = 'Planetary Gear Core') {
    const THREE = this.THREE;
    const gear = new THREE.Group();
    gear.name = label;

    const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.22 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.92, roughness: 0.18 });

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.12, 16, 40), steelMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.18;
    gear.add(ring);

    const sun = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.32, 16), brassMat);
    sun.position.y = 0.18;
    gear.add(sun);

    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2;
      const planet = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.28, 12), brassMat);
      planet.position.set(Math.cos(ang) * 0.62, 0.18, Math.sin(ang) * 0.62);
      gear.add(planet);
    }

    return gear;
  }

  _registerSceneObject(obj, colorHex = '#00f2fe') {
    obj.userData.showroomRoot = true;
    obj.userData.accentHex = colorHex;
    this.app.scene.add(obj);
    this.objects.push(obj);
  }

  async _buildAccuDrawCompass() {
      if (this.app && typeof this.app.loadAccuDraw === 'function') {
        try {
          this.accuDrawSlice = await this.app.loadAccuDraw({
            size: 0.9,
            squircleAmount: 0.48,
            color: 0x00f2fe,
            opacity: 0.28,
            depthTest: false,
            cameraOffset: 0.02,
            showUi: false,
            keyboard: false,
            viewMode: 'modifiers',
            wheelZoomMode: 'alt',
            initialPlane: this.activePlane,
            center: [this.originPoint.x, this.originPoint.y + 0.04, this.originPoint.z]
          });
          if (this._destroyed) {
            this.accuDrawSlice.destroy();
            this.accuDrawSlice = null;
            return;
          }
          this.compassGroup = this.accuDrawSlice.accuDraw.getObject3D();
          this._syncSelectionVisuals();
          return;
        } catch (err) {
          console.warn('[PortalGlbShowroom] AccuCadSlices fallback:', err.message);
        }
      }

      const THREE = this.THREE;
      const g = new THREE.Group();
      const squircleGeo = new THREE.BufferGeometry();
      const squircleMat = new THREE.LineBasicMaterial({ color: 0x00f2fe });
      this._compassRingLine = new THREE.Line(squircleGeo, squircleMat);
      g.add(this._compassRingLine);
      this.compassGroup = g;
      this.app.scene.add(this.compassGroup);
      this._rebuildCompassRing(0.48);
    }
  _selectObject(obj) {
    this.selectedObj = obj;
    if (this.selectionBox) {
      this.app.scene.remove(this.selectionBox);
      this.selectionBox = null;
    }
    if (!obj) {
      if (this.compassGroup) this.compassGroup.visible = false;
      this.hudObjName.textContent = 'Click any 3D object';
      return;
    }

    const THREE = this.THREE;
    this.selectionBox = new THREE.BoxHelper(obj, 0x00f2fe);
    this.app.scene.add(this.selectionBox);

    this.originPoint = { x: obj.position.x, y: obj.position.y, z: obj.position.z };
    this._syncSelectionVisuals();
    this.hudObjName.textContent = `🎯 ${obj.name || '3D Model'}`;
    this._updateHudReadout(0, 0, 0);
  }

  _syncSelectionVisuals() {
      if (this.selectionBox) this.selectionBox.update();
      if (this.selectedObj) {
        const p = [this.selectedObj.position.x, this.selectedObj.position.y + 0.04, this.selectedObj.position.z];
        if (this.accuDrawSlice && this.accuDrawSlice.accuDraw) {
          this.accuDrawSlice.accuDraw.setPosition(p[0], p[1], p[2]);
          this.accuDrawSlice.accuDraw.getObject3D().visible = true;
        } else if (this.compassGroup) {
          this.compassGroup.visible = true;
          this.compassGroup.position.set(p[0], p[1], p[2]);
          this._applyPlaneRotationToCompass();
        }
      }
    }

  _applyPlaneRotationToCompass() {
      if (this.accuDrawSlice) {
        this.accuDrawSlice.setPlane(this.activePlane);
        this._updateAxisGuideLine();
        return;
      }
      if (!this.compassGroup) return;
      if (this.activePlane === 'top') this.compassGroup.rotation.set(0, 0, 0);
      else if (this.activePlane === 'front') this.compassGroup.rotation.set(Math.PI / 2, 0, 0);
      else if (this.activePlane === 'side') this.compassGroup.rotation.set(0, 0, Math.PI / 2);
      this._updateAxisGuideLine();
    }

  _setPlane(plane) {
      this.activePlane = plane;
      this.btnPlaneTop?.classList.toggle('pt-btn-cyan', plane === 'top');
      this.btnPlaneFront?.classList.toggle('pt-btn-cyan', plane === 'front');
      this.btnPlaneSide?.classList.toggle('pt-btn-cyan', plane === 'side');
      this.btnPlaneView?.classList.toggle('pt-btn-cyan', plane === 'view');
      this._applyPlaneRotationToCompass();
    }

  _toggleAxisLock(axis) {
      this.lockedAxis = (this.lockedAxis === axis) ? null : axis;
      this.btnLockX?.classList.toggle('pt-btn-amber', this.lockedAxis === 'x');
      this.btnLockY?.classList.toggle('pt-btn-emerald', this.lockedAxis === 'y');
      if (this.accuDrawSlice) {
        if (this.accuDrawSlice.logic) {
          this.accuDrawSlice.logic.isLocked.x = this.lockedAxis === 'y';
          this.accuDrawSlice.logic.isLocked.y = this.lockedAxis === 'x';
          this.accuDrawSlice.logic.lockedValues.x = 0;
          this.accuDrawSlice.logic.lockedValues.y = 0;
          this.accuDrawSlice.logic.updateUiLocks();
        }
        if (this.accuDrawSlice.accuDraw) {
          this.accuDrawSlice.accuDraw.setAxisAnimation(this.lockedAxis);
        }
      }
      this._updateAxisGuideLine();
    }
  _updateAxisGuideLine() {
    if (!this.axisGuideLine || !this.selectedObj) return;
    if (!this.lockedAxis) {
      this.axisGuideLine.visible = false;
      return;
    }
    this.axisGuideLine.visible = true;
    this.axisGuideLine.position.set(this.originPoint.x, this.originPoint.y + 0.05, this.originPoint.z);
    const THREE = this.THREE;
    const isX = this.lockedAxis === 'x';
    this.axisGuideLine.material.color = new THREE.Color(isX ? 0xef4444 : 0x10b981);

    if (this.activePlane === 'top') {
      this.axisGuideLine.rotation.set(0, isX ? 0 : Math.PI / 2, 0);
    } else if (this.activePlane === 'front') {
      this.axisGuideLine.rotation.set(0, 0, isX ? 0 : Math.PI / 2);
    } else {
      this.axisGuideLine.rotation.set(isX ? Math.PI / 2 : 0, isX ? 0 : Math.PI / 2, isX ? Math.PI / 2 : 0);
    }
  }

  _setInteractMode(mode) {
      this.interactMode = mode;
      this.btnModeMove?.classList.toggle('pt-btn-cyan', mode === 'move');
      this.btnModeOrbit?.classList.toggle('pt-btn-cyan', mode === 'orbit');
      Object.values(this.drawToolBtns || {}).forEach(b => b.classList.remove('pt-btn-emerald'));

      if (mode !== 'draw') {
        if (this.accuDrawSlice) {
          this.accuDrawSlice.setTool('orbit');
          this.accuDrawSlice.setViewMode('modifiers');
          this.accuDrawSlice.setWheelZoomMode('alt');
          this.accuDrawSlice.setKeyboardEnabled(false);
        }
        if (this.app?.controls) {
          this.app.controls.enabled = true;
        }
        if (this.drawHintEl) {
          this.drawHintEl.textContent = mode === 'move'
            ? 'Empty space = Orbit • Drag model = Move • Pick a tool to draw on .GLB'
            : 'Orbit Mode: Drag to orbit • Wheel to zoom • Pick Move or Draw anytime';
        }
        this.canvasHost.style.cursor = mode === 'move' ? 'crosshair' : 'grab';
      } else {
        if (this.app?.controls) {
          this.app.controls.enabled = false;
        }
        this.canvasHost.style.cursor = 'crosshair';
      }
    }
  _getCompassPlaneIntersection(clientX, clientY) {
      const THREE = this.THREE;
      const rect = this.app.renderer.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(ndc, this.app.camera);

      let normal;
      const rm = this.accuDrawSlice?.adapter?.rotationMatrix;
      if (rm && rm[2]) {
        normal = new THREE.Vector3(rm[2][0], rm[2][1], rm[2][2]).normalize();
      } else {
        normal = new THREE.Vector3(0, 1, 0);
        if (this.activePlane === 'front') normal.set(0, 0, 1);
        else if (this.activePlane === 'side') normal.set(1, 0, 0);
      }

      const originVec = new THREE.Vector3(this.originPoint.x, this.originPoint.y, this.originPoint.z);
      const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, originVec);
      const hit = new THREE.Vector3();
      return raycaster.ray.intersectPlane(plane, hit) ? hit : null;
    }
  _pickSceneObject(clientX, clientY) {
    const THREE = this.THREE;
    const rect = this.app.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(ndc, this.app.camera);
    const hits = raycaster.intersectObjects(this.objects, true);
    if (!hits.length) return null;

    let curr = hits[0].object;
    while (curr && !curr.userData.showroomRoot) curr = curr.parent;
    return curr || null;
  }

  _bindViewportEvents() {
      const dom = this.app.renderer.domElement;

      dom.addEventListener('pointerdown', (e) => {
        if (this.interactMode === 'draw') return;
        if (e.button !== 0) return;
        const picked = this._pickSceneObject(e.clientX, e.clientY);
        if (picked) {
          this._selectObject(picked);
        }

        const wantMove = picked && (this.interactMode === 'move' || e.shiftKey) && this.selectedObj;
        if (wantMove) {
          const hit = this._getCompassPlaneIntersection(e.clientX, e.clientY);
          if (hit) {
            this.isDraggingMove = true;
            if (this.app.controls) this.app.controls.enabled = false;
            this.dragStartObjPos = this.selectedObj.position.clone();
            this.dragStartHitPos = hit.clone();
          }
        } else if (this.app?.controls) {
          this.app.controls.enabled = true;
        }
      });

      this._pointerMoveHandler = (e) => {
        if (this.interactMode === 'draw') return;
        if (!this.isDraggingMove || !this.selectedObj || !this.dragStartHitPos) return;
        const hit = this._getCompassPlaneIntersection(e.clientX, e.clientY);
        if (!hit) return;

        const THREE = this.THREE;
        const deltaWorld = new THREE.Vector3().subVectors(hit, this.dragStartHitPos);
        const rm = this.accuDrawSlice?.adapter?.rotationMatrix;

        let dx = deltaWorld.x;
        let dy = deltaWorld.y;
        let dz = deltaWorld.z;
        const rawX = this.dragStartObjPos.x + dx;
        const rawY = Math.max(0, this.dragStartObjPos.y + dy);
        const rawZ = this.dragStartObjPos.z + dz;

        if (rm && rm[0] && rm[1]) {
          const axX = new THREE.Vector3(...rm[0]);
          const axY = new THREE.Vector3(...rm[1]);
          let lx = deltaWorld.dot(axX);
          let ly = deltaWorld.dot(axY);
          if (this.lockedAxis === 'x') ly = 0;
          else if (this.lockedAxis === 'y') lx = 0;
          const constrained = new THREE.Vector3()
            .addScaledVector(axX, lx)
            .addScaledVector(axY, ly);
          dx = constrained.x;
          dy = constrained.y;
          dz = constrained.z;
        } else if (this.activePlane === 'top') {
          dy = 0;
          if (this.lockedAxis === 'x') dz = 0;
          else if (this.lockedAxis === 'y') dx = 0;
        } else if (this.activePlane === 'front') {
          dz = 0;
          if (this.lockedAxis === 'x') dy = 0;
          else if (this.lockedAxis === 'y') dx = 0;
        } else if (this.activePlane === 'side') {
          dx = 0;
          if (this.lockedAxis === 'x') dy = 0;
          else if (this.lockedAxis === 'y') dz = 0;
        }

        let nx = this.dragStartObjPos.x + dx;
        let ny = this.dragStartObjPos.y + dy;
        let nz = this.dragStartObjPos.z + dz;

        if (this.snapEnabled) {
          let snappedObj = false;
          for (const other of this.objects) {
            if (other === this.selectedObj) continue;
            if (other.name === 'Architectural Pad' && this.activePlane === 'top') {
              if (Math.abs(nx - other.position.x) < 1.6 && Math.abs(nz - other.position.z) < 2.1) {
                ny = other.position.y + 0.18;
              }
            }
            const distXZ = Math.hypot(nx - other.position.x, nz - other.position.z);
            if (distXZ < 0.52) {
              nx = other.position.x;
              nz = other.position.z;
              snappedObj = true;
              break;
            }
          }
          if (!snappedObj) {
            nx = Math.round(nx * 4) / 4;
            if (this.activePlane !== 'top') ny = Math.max(0, Math.round(ny * 4) / 4);
            nz = Math.round(nz * 4) / 4;
          }
        }

        const clampedY = Math.max(0, ny);
        this.selectedObj.position.set(nx, clampedY, nz);
        this.lastDeltaVec = {
          x: nx - this.originPoint.x,
          y: clampedY - this.originPoint.y,
          z: nz - this.originPoint.z
        };
        this._syncSelectionVisuals();

        if (this.accuDrawSlice?.logic) {
          this.accuDrawSlice.logic.onMotion([nx, clampedY, nz], null, this.lockedAxis);
        }

        this._updateHudReadout(this.lastDeltaVec.x, this.lastDeltaVec.y, this.lastDeltaVec.z);

        if (this.accuDrawSlice && this.accuDrawSlice.accuDraw) {
          const oPt = [this.originPoint.x, this.originPoint.y + 0.04, this.originPoint.z];
          const cPt = [nx, clampedY + 0.04, nz];
          const rPt = [rawX, rawY + 0.04, rawZ];
          this.accuDrawSlice.accuDraw.updateIndexIndicator(oPt, cPt, rPt, this.lockedAxis, Boolean(this.lockedAxis), false);
        }
      };
      window.addEventListener('pointermove', this._pointerMoveHandler);

      this._pointerUpHandler = () => {
        if (this.isDraggingMove) {
          this.isDraggingMove = false;
          if (this.app?.controls && this.interactMode !== 'draw') {
            this.app.controls.enabled = true;
          }
          if (this.accuDrawSlice && this.accuDrawSlice.accuDraw) {
            this.accuDrawSlice.accuDraw.updateIndexIndicator(null);
          }
        }
      };
      window.addEventListener('pointerup', this._pointerUpHandler);

      this._keyHandler = (e) => {
        if (this.interactMode === 'draw') return;
        if (!this.container?.isConnected || e.target?.tagName === 'INPUT' || e.target?.tagName === 'TEXTAREA') return;
        const k = e.key.toLowerCase();
        if (k === 'x') this._toggleAxisLock('x');
        else if (k === 'y') this._toggleAxisLock('y');
        else if (k === 't') this._setPlane('top');
        else if (k === 'f') this._setPlane('front');
        else if (k === 's') this._setPlane('side');
        else if (k === 'v') this._setPlane('view');
        else if (k === 'o' || k === 'g') this._resetAccuDrawOrigin();
        else if (k === 'h' && this.btnToggleUi) this.btnToggleUi.click();
        else if (k === 'm') this._setInteractMode(this.interactMode === 'move' ? 'orbit' : 'move');
        else if (e.key === ' ') {
          e.preventDefault();
          this.btnPolar?.click();
        } else if (/^[0-9.\-]$/.test(e.key) && this.selectedObj && this.keyInDist) {
          this.keyInDist.focus();
        }
      };
      window.addEventListener('keydown', this._keyHandler);
    }
  _resetAccuDrawOrigin() {
      if (!this.selectedObj) return;
      this.originPoint = {
        x: this.selectedObj.position.x,
        y: this.selectedObj.position.y,
        z: this.selectedObj.position.z
      };
      if (this.accuDrawSlice) {
        this.accuDrawSlice.setOrigin([this.originPoint.x, this.originPoint.y + 0.04, this.originPoint.z]);
      }
      this._syncSelectionVisuals();
      this._updateAxisGuideLine();
      this._updateHudReadout(0, 0, 0);
    }

  _applyKeyInDistance() {
      if (!this.selectedObj) return;
      const dist = parseFloat(this.keyInDist.value);
      if (isNaN(dist)) return;

      const axis = this.lockedAxis || 'x';
      const rm = this.accuDrawSlice?.adapter?.rotationMatrix;
      if (rm && rm[0] && rm[1]) {
        const vec = axis === 'x' ? rm[0] : rm[1];
        this.selectedObj.position.x = this.originPoint.x + vec[0] * dist;
        this.selectedObj.position.y = Math.max(0, this.originPoint.y + vec[1] * dist);
        this.selectedObj.position.z = this.originPoint.z + vec[2] * dist;
      } else if (this.activePlane === 'top') {
        if (axis === 'x') this.selectedObj.position.x = this.originPoint.x + dist;
        else this.selectedObj.position.z = this.originPoint.z + dist;
      } else if (this.activePlane === 'front') {
        if (axis === 'x') this.selectedObj.position.x = this.originPoint.x + dist;
        else this.selectedObj.position.y = Math.max(0, this.originPoint.y + dist);
      } else {
        if (axis === 'x') this.selectedObj.position.z = this.originPoint.z + dist;
        else this.selectedObj.position.y = Math.max(0, this.originPoint.y + dist);
      }

      this.lastDeltaVec = {
        x: this.selectedObj.position.x - this.originPoint.x,
        y: this.selectedObj.position.y - this.originPoint.y,
        z: this.selectedObj.position.z - this.originPoint.z
      };
      this._syncSelectionVisuals();
      this._updateHudReadout(this.lastDeltaVec.x, this.lastDeltaVec.y, this.lastDeltaVec.z);
      this.keyInDist.value = '';
    }
  _updateHudReadout(dx, dy, dz) {
    let u = dx, v = dz;
    if (this.activePlane === 'front') { u = dx; v = dy; }
    else if (this.activePlane === 'side') { u = dz; v = dy; }

    if (this.polarMode) {
      const dist = Math.hypot(u, v).toFixed(2);
      const ang = (Math.atan2(v, u) * 180 / Math.PI).toFixed(1);
      this.hudCoords.textContent = `Dist: ${dist}m  ∠ ${ang}°`;
    } else {
      this.hudCoords.textContent = `dX: ${u.toFixed(2)}m  dY: ${v.toFixed(2)}m`;
    }
  }

  _setupDragDropImport() {
    this.canvasHost.addEventListener('dragover', (e) => {
      e.preventDefault();
      this.canvasHost.style.outline = '2px dashed #00f2fe';
    });
    this.canvasHost.addEventListener('dragleave', () => {
      this.canvasHost.style.outline = 'none';
    });
    this.canvasHost.addEventListener('drop', (e) => {
      e.preventDefault();
      this.canvasHost.style.outline = 'none';
      const file = e.dataTransfer?.files?.[0];
      if (file && /\.(glb|gltf)$/i.test(file.name)) {
        this._importLocalGlbFile(file);
      }
    });
  }

  async _importLocalGlbFile(file) {
      if (!this.THREE || !this.app) return;
      this.hudObjName.textContent = `⏳ Importing ${file.name}...`;
      try {
        const buf = await file.arrayBuffer();
        const { loader, nativeThree } = await this._getNativeGltfLoader();
        loader.parse(buf, '', (gltf) => {
          const ready = nativeThree
            ? this._prepNativeGroup(gltf.scene, file.name)
            : this._normalizeLoadedGroup(gltf.scene, file.name);
          this._placeAndSelectImported(ready);
        }, (err) => {
          this.hudObjName.textContent = `⚠️ Parse error: ${err?.message || 'Invalid GLB'}`;
        });
      } catch (e) {
        this.hudObjName.textContent = `⚠️ Import notice: ${e.message}`;
      }
    }

  _normalizeLoadedGroup(srcGroup, name) {
      const THREE = this.THREE;
      const root = new THREE.Group();
      root.name = name || 'Imported GLB';

      const cloneTex = (t) => {
        if (!t || !t.image) return null;
        const nt = new THREE.Texture(t.image);
        nt.flipY = t.flipY;
        nt.wrapS = t.wrapS;
        nt.wrapT = t.wrapT;
        nt.needsUpdate = true;
        return nt;
      };

      const cloneNode = (src) => {
        let node;
        if (src.isMesh && src.geometry) {
          const geo = new THREE.BufferGeometry();
          ['position', 'normal', 'uv', 'color'].forEach(attr => {
            const a = src.geometry.attributes?.[attr];
            if (a && a.array) geo.setAttribute(attr, new THREE.BufferAttribute(new Float32Array(a.array), a.itemSize));
          });
          if (src.geometry.index && src.geometry.index.array) {
            geo.setIndex(new THREE.BufferAttribute(new Uint32Array(src.geometry.index.array), 1));
          }
          const m = Array.isArray(src.material) ? src.material[0] : (src.material || {});
          const mat = new THREE.MeshStandardMaterial({
            color: m.color ? m.color.getHex() : 0xffffff,
            metalness: m.metalness !== undefined ? m.metalness : 0.35,
            roughness: m.roughness !== undefined ? m.roughness : 0.45,
            emissive: m.emissive ? m.emissive.getHex() : 0x000000,
            vertexColors: Boolean(geo.attributes.color),
            transparent: Boolean(m.transparent),
            opacity: m.opacity !== undefined ? m.opacity : 1,
            map: cloneTex(m.map),
            normalMap: cloneTex(m.normalMap),
            emissiveMap: cloneTex(m.emissiveMap)
          });
          node = new THREE.Mesh(geo, mat);
        } else {
          node = new THREE.Group();
        }
        node.position.set(src.position.x, src.position.y, src.position.z);
        node.quaternion.set(src.quaternion.x, src.quaternion.y, src.quaternion.z, src.quaternion.w);
        node.scale.set(src.scale.x, src.scale.y, src.scale.z);
        (src.children || []).forEach(ch => node.add(cloneNode(ch)));
        return node;
      };

      root.add(cloneNode(srcGroup));
      return this._prepNativeGroup(root, name);
    }
  _placeAndSelectImported(group) {
    group.position.x += (Math.random() - 0.5) * 2.5;
    group.position.z += (Math.random() - 0.5) * 2.5;
    this._registerSceneObject(group, '#34d399');
    this._selectObject(group);
  }

  _resetScene() {
    this.objects.forEach(o => this.app?.scene?.remove(o));
    this.objects = [];
    this._populateStarterModels();
  }

  destroy() {
      this._destroyed = true;
      if (this._keyHandler) {
        window.removeEventListener('keydown', this._keyHandler);
        this._keyHandler = null;
      }
      if (this._pointerMoveHandler) {
        window.removeEventListener('pointermove', this._pointerMoveHandler);
        this._pointerMoveHandler = null;
      }
      if (this._pointerUpHandler) {
        window.removeEventListener('pointerup', this._pointerUpHandler);
        this._pointerUpHandler = null;
      }
      if (this.accuDrawSlice) {
        try { this.accuDrawSlice.destroy(); } catch (e) {}
        this.accuDrawSlice = null;
      }
      if (this.app && typeof this.app.destroy === 'function') {
        this.app.destroy();
        this.app = null;
      }
    }
  async _getNativeGltfLoader() {
      if (this._cachedGltfLoader) return this._cachedGltfLoader;

      const CDN_BASE = 'https://cdn.jsdelivr.net/npm/three@0.153.0';
      const THREE_URL = `${CDN_BASE}/build/three.module.js`;
      const ADDONS = `${CDN_BASE}/examples/jsm`;

      const NativeLoader = this.app?.modules?.GLTFLoader || globalThis.GLTFLoader || null;
      if (NativeLoader) {
        const loader = new NativeLoader();
        if (this.app && typeof this.app._fetchAndRewrite === 'function') {
          try {
            const dracoBlob = await this.app._fetchAndRewrite(`${ADDONS}/loaders/DRACOLoader.js`, THREE_URL, 1);
            const dracoMod = await import(dracoBlob);
            const draco = new dracoMod.DRACOLoader();
            draco.setDecoderPath(`${ADDONS}/libs/draco/gltf/`);
            loader.setDRACOLoader(draco);
          } catch (dErr) {}
        }
        this._cachedGltfLoader = { loader, nativeThree: true };
        return this._cachedGltfLoader;
      }

      if (this.app && typeof this.app._fetchAndRewrite === 'function') {
        try {
          const gltfBlob = await this.app._fetchAndRewrite(`${ADDONS}/loaders/GLTFLoader.js`, THREE_URL, 1);
          const gltfMod = await import(gltfBlob);
          const loader = new gltfMod.GLTFLoader();
          this._cachedGltfLoader = { loader, nativeThree: true };
          return this._cachedGltfLoader;
        } catch (e) {}
      }

      const mod = await import('https://esm.sh/three@0.153.0/examples/jsm/loaders/GLTFLoader.js');
      const loader = new mod.GLTFLoader();
      this._cachedGltfLoader = { loader, nativeThree: false };
      return this._cachedGltfLoader;
    }
  async _importGlbFromUrl(url, label = 'Model.glb') {
      if (!this.THREE || !this.app) return;
      this.hudObjName.textContent = `⏳ Fetching ${label}...`;
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buf = await res.arrayBuffer();
        const { loader, nativeThree } = await this._getNativeGltfLoader();
        const baseDir = url.substring(0, url.lastIndexOf('/') + 1);
        loader.parse(buf, baseDir, (gltf) => {
          const ready = nativeThree
            ? this._prepNativeGroup(gltf.scene, label)
            : this._normalizeLoadedGroup(gltf.scene, label);
          this._placeAndSelectImported(ready);
        }, (err) => {
          this.hudObjName.textContent = `⚠️ GLB parse notice: ${err?.message || 'Error'}`;
        });
      } catch (e) {
        this.hudObjName.textContent = `⚠️ Load failed (${label}): ${e.message}`;
      }
    }

  _prepNativeGroup(srcGroup, name) {
      const THREE = this.THREE;
      const root = new THREE.Group();
      root.name = name || 'GLB Model';
      root.add(srcGroup);

      const box = new THREE.Box3().setFromObject(root);
      const size = new THREE.Vector3();
      box.getSize(size);
      const maxDim = Math.max(size.x, size.y, size.z, 0.001);
      const scaleFactor = 2.8 / maxDim;
      root.scale.multiplyScalar(scaleFactor);

      const scaledBox = new THREE.Box3().setFromObject(root);
      const center = new THREE.Vector3();
      scaledBox.getCenter(center);
      srcGroup.position.x -= center.x / scaleFactor;
      srcGroup.position.y -= scaledBox.min.y / scaleFactor;
      srcGroup.position.z -= center.z / scaleFactor;

      return root;
    }

  async _discoverWorkspaceGlbs() {
      if (!this.localModelsBar) return;
      const found = [];
      const seen = new Set();

      const addItem = (name, url) => {
        if (!url || seen.has(url)) return;
        seen.add(url);
        found.push({ name, url });
      };

      // 1. Check static/GitHub Pages manifest first (Portal/assets/models/models.json)
      try {
        const mRes = await fetch('./assets/models/models.json');
        if (mRes.ok) {
          const mJson = await mRes.json();
          (mJson.models || []).forEach(m => addItem(m.label || m.file, `./assets/models/${m.file}`));
        }
      } catch (e) {}

      // 2. Also scan local server folders if running on Port 8080
      const checkProject = async (proj, basePath = '') => {
        try {
          const res = await fetch(`/api/fs/ls?recursive=true&project=${encodeURIComponent(proj)}&path=${encodeURIComponent(basePath)}`);
          if (!res.ok) return;
          const data = await res.json();
          (data.items || []).forEach(it => {
            if (/\.(glb|gltf)$/i.test(it.name || it.relativePath || '')) {
              const rel = (it.relativePath || it.name).replace(/^\/+/, '');
              const url = proj === 'Portal' ? `./${rel}` : `../${proj}/${rel}`;
              addItem(it.name || rel.split('/').pop(), url);
            }
          });
        } catch (e) {}
      };

      await Promise.all([checkProject('Models3D'), checkProject('Portal', 'assets')]);

      if (found.length > 0) {
        this.localModelsBar.style.display = 'flex';
        this.localModelsBar.innerHTML = '';
        this.localModelsBar.appendChild(makeElement('strong', { style: { color: '#34d399' } }, `🏎️ Your .GLB Models (${found.length}):`));
        found.slice(0, 12).forEach(m => {
          this.localModelsBar.appendChild(makeElement('button', {
            className: 'pt-btn pt-btn-cyan',
            style: { padding: '2px 9px', fontSize: '10.5px' },
            onclick: () => this._importGlbFromUrl(m.url, m.name)
          }, m.name));
        });

        const ferrari = found.find(m => /ferrari/i.test(m.name) || /ferrari/i.test(m.url));
        if (ferrari && !this._autoLoadedLocalGlb) {
          this._autoLoadedLocalGlb = true;
          this._importGlbFromUrl(ferrari.url, ferrari.name);
        }
      }
    }

  _rebuildCompassRing(t = 0.48) {
      if (this.accuDrawSlice && this.accuDrawSlice.accuDraw) {
        this.accuDrawSlice.setSquircle(t);
        return;
      }
      if (!this._compassRingLine || !this.THREE) return;
      const THREE = this.THREE;
      const pts = [];
      const r = 1.08;
      const steps = 64;
      const exp = 0.06 + Math.max(0, Math.min(1, t)) * 0.94;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        pts.push(new THREE.Vector3(Math.sign(cos) * Math.pow(Math.abs(cos), exp) * r, 0.04, Math.sign(sin) * Math.pow(Math.abs(sin), exp) * r));
      }
      this._compassRingLine.geometry.dispose();
      this._compassRingLine.geometry = new THREE.BufferGeometry().setFromPoints(pts);
    }
  _setCameraPreset(preset) {
      if (!this.app?.camera || !this.app?.controls) return;
      const target = this.selectedObj ? this.selectedObj.position : { x: 0, y: 0.4, z: 0 };
      const tx = target.x || 0, ty = (target.y || 0) + 0.5, tz = target.z || 0;

      if (preset === 'top') {
        this.app.camera.position.set(tx, ty + 11, tz + 0.01);
        this._setPlane('top');
      } else if (preset === 'front') {
        this.app.camera.position.set(tx, ty + 1.4, tz + 9.5);
        this._setPlane('front');
      } else if (preset === 'side') {
        this.app.camera.position.set(tx + 9.5, ty + 1.4, tz);
        this._setPlane('side');
      } else {
        this.app.camera.position.set(tx + 5.8, ty + 3.8, tz + 7.2);
        this._setPlane('top');
      }

      this.app.controls.target.set(tx, ty, tz);
      this.app.controls.update();
    }

  _dropToFloor() {
      if (!this.selectedObj) return;
      let targetY = 0;
      const pad = this.objects.find(o => o !== this.selectedObj && o.name === 'Architectural Pad');
      if (pad) {
        if (Math.abs(this.selectedObj.position.x - pad.position.x) < 1.65 && Math.abs(this.selectedObj.position.z - pad.position.z) < 2.15) {
          targetY = pad.position.y + 0.18;
        }
      }
      this.selectedObj.position.y = targetY;
      this._syncSelectionVisuals();
      this._updateHudReadout(
        this.selectedObj.position.x - this.originPoint.x,
        this.selectedObj.position.y - this.originPoint.y,
        this.selectedObj.position.z - this.originPoint.z
      );
    }

  async _activateDrawTool(toolId) {
      if (!this.accuDrawSlice) return;
      this._setInteractMode('draw');
      this.isDraggingMove = false;
      if (this.drawHintEl) {
        this.drawHintEl.textContent = '⏳ Loading accuCad drawing tools...';
      }
      try {
        await this.accuDrawSlice.loadTools({ initialTool: toolId });
        this.accuDrawSlice.setTool(toolId);
        this.accuDrawSlice.setViewMode('smart-drag');
        this.accuDrawSlice.setWheelZoomMode('always');
        this.accuDrawSlice.setKeyboardEnabled(true);
        Object.entries(this.drawToolBtns || {}).forEach(([id, btn]) => {
          btn.classList.toggle('pt-btn-emerald', id === toolId);
        });
        if (this.drawHintEl) {
          this.drawHintEl.textContent = `✏️ [${toolId.toUpperCase()}] Click: Point • L+R Chord: Snap to .GLB vertex • Q: Align surface • X/Y/Space/Numbers • Right-Click: Reset`;
        }
      } catch (err) {
        if (this.drawHintEl) {
          this.drawHintEl.textContent = `⚠️ Could not load tool [${toolId}]: ${err.message}`;
        }
      }
    }

  _copyEmbedSnippet(btnEl = null) {
      const snippet = [
        "const threeApp = new ThreeJSLoader(null, { enableControls: true, useThickLines: true, lighting: true, environment: true });",
        "await threeApp.init(containerElement);",
        "const accu = await threeApp.loadAccuDraw({",
        `  initialPlane: '${this.activePlane}',`,
        "  tools: true,",
        "  initialTool: 'rectangle',",
        "  showUi: true",
        "});"
      ].join('\n');
      navigator.clipboard?.writeText(snippet).then(() => {
        if (btnEl) {
          const orig = btnEl.textContent;
          btnEl.textContent = '✓ Copied!';
          setTimeout(() => { btnEl.textContent = orig; }, 1600);
        }
      });
    }
}

globalThis.PortalGlbShowroom = PortalGlbShowroom;
if (typeof module !== 'undefined' && module.exports) module.exports = PortalGlbShowroom;