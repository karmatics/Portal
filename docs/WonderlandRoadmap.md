# 🌌 Rob Brown's Living Portal & Digital Twin — Master Build Roadmap & Handoff
Updated: November 18, 2026

## 1. The Digital Twin Vision
`Portal` is evolving into Rob Brown's complete, self-hosted **Digital Twin**—all running **100% free on GitHub Pages**, **free AI** (token-budgeted prompts pasteable into any chatbot), **free YouTube**, and **free open commenting**:
- **Open Contact & Accountability (`✉️ Contact`)**: Makes crystal clear to lawyers, family, collaborators, and visitors: *"Here I am. I am available and responding now—I will not avoid mail or communication again."* Includes a dedicated **Note for Stella** and message inbox (`thread_Portal_contact_inbox`).
- **Replicable Pattern**: Shows visitors how anyone can organize their story, interactive SVG map, live apps, 3D models, and AI Prompt Cart without proprietary SaaS lock-in.

---

## 2. What Is Installed Right Now (`Portal v1.4`)
- `Portal/js/PortalConstellationStage.js`: Full-width Dynamic Spatial SVG (`1120x442`) + FLIP morphing workspace stage, Orbit & Expand-All Blueprint modes, Side-by-Side Split Frame previews, tethered `SupabaseCommentsAdapter` threads, and 30-second guided demo.
- `Portal/js/PortalThemeStudio.js`: 5 saved atmospheric themes (`obsidian`, `blueprint`, `daylight`, `glowtunes`, `phosphor`) + live sliders (`pt_theme_studio_v1`).
- `Portal/js/PortalPromptCart.js`: Multi-step L1 Summary / L2 Full Chapter / L3 Live Code picker + live token budget meter (`~chars/4`) + `llms.txt` index generator.
- `Portal/js/PortalAppArcade.js`: Categorized showcase featuring **GlowTunes (`AardvarkPlaylist`)**, **Kinetic Curve (`QuoraToys`)**, **AccuCAD 3D**, **CadPlan**, **Squircle Compass**, **Luno**, **TriBlob**, **Utah Teacup**, etc.
- `Portal/js/PortalGlbShowroom.js`: Direct-mount Three.js HDR `.GLB` Showroom hosting `Portal/assets/models/ferrari.glb` (1.64 MB) and `entrega-1.0-dremel.glb` (7.78 MB), currently using a temporary preview compass until replaced by modular `accuCad` slices.
- `Portal/js/PortalPresenterMode.js`: Keyboard-stepped (`←`/`→`) 7-beat YouTube Presenter rail + "Build Your Own Living Portal" guide.
- `Portal/js/PortalDocContent.js`: Chapters 1–12 (including **Chapter 11: Wonderland Roadmap** and **Chapter 12: Digital Twin & AccuCAD Split Spec**).

---

## 3. MANDATE FOR NEXT THREAD — Split `accuCad` & Hook `Basic3D` / `ThreeJSLoader` On-Demand
When starting the next CAD-focused thread, bundle:
`Portal`, `CadPlan`, `accuCad`, `Basic3D`, and `Library/ThreeJSLoader.js`.

1. **Do NOT Reinvent AccuDraw or 3D Environments**:
   - Use the existing `Library/ThreeJSLoader.js` and the real `accuCad` implementation (`AccuDraw.js`, `BaseController.js`, `ViewManipulator.js`, `ModelLoader.js`, `TentativePointHandler.js`, `commands/*`, `elements/*`).
2. **Split `accuCad` Into Small Composable Pieces**:
   - Factor `accuCad` so individual pieces (Compass only, Drawing/SmartLine, ViewManipulator, Snapping, `.GLB` Object Mover) can be mounted cleanly inside `CadPlan` chapters and `Portal` without loading the entire monolithic workstation.
3. **Keep `Basic3D` & `ThreeJSLoader.js` Lean (Opt-In Hook Only)**:
   - Do **not** build AccuDraw into `Basic3D` or bloat `ThreeJSLoader.js` by default (`Basic3D` must stay an ultra-clean starter template).
   - Leave only a tiny lazy-loading hook on `ThreeJSLoader` (or a small *"Load AccuDraw"* button in `Basic3D`) that fetches the modular `accuCad` slices on demand when clicked.
4. **Upgrade `PortalGlbShowroom.js` onto the Real Modular Slices**:
   - Replace the temporary compass in `PortalGlbShowroom.js` with the real modular `accuCad` AccuDraw + `ViewManipulator` + `.GLB` mover slices, and consider a dedicated `Models3D` GitHub Pages repo for larger `.glb` assets (`tera_my26_lights_on.glb`, etc.).

---

## 4. Remaining Queue
- **GlowTunes Deep-Link (`AardvarkPlaylist`)**: Add `?mode=glowtunes` / playlist preset parameters (`pianoSongs.txt`, `robsMixTape.txt`) so Portal opens straight into GlowTunes visualizer mode.
- **Deploy Repos**: 1-Tap Checkpoint & Deploy `Portal`, `HomeSetup`, and `Library` to GitHub Pages.