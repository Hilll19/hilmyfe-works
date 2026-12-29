# Hilmy Febrian — Portfolio

Next.js App Router portfolio for manufacturing digitalization and fullstack development.

```sh
npm install
npm run dev
```

Open http://localhost:3113. `npm run build` creates a static export in `out/`.

- `components/StudioPortfolio.tsx` contains the page layout, navigation, theme switch, and case study dialogs.
- `lib/content.ts` contains project details, skills, and experience.
- `components/FactoryYard.tsx` and `components/YardCanvas.tsx` power the playable homepage. Driving is ready when the yard loads. Use WASD, arrows, or the touch pad on the right, and press E beside a station to open its project. Select a minimap dot to watch its workflow, then open the case study or return with Drive or Escape.
- `components/ModelStage.tsx` shows the Blender previews and loads the Three.js canvas for visible project details. The previews also support reduced motion and browsers without WebGL.
- `public/models/` contains the six original GLB models and their WebP previews. The images illustrate the projects rather than showing production systems.
- `assets/press.blend` is the editable stamping press scene.
- `assets/tug.blend` is the editable electric tug. Regenerate it by running `scripts/build_tug.py` in Blender's background mode.

The six animated workflows are in components/{Industrial,Digital,People}Scenes.tsx. The figures on screens are illustrative. Regenerate assets/bay.blend and public/models/bay.glb with scripts/build_bay.py using the command below with the script name changed.

From the repo root, regenerate all model files in PowerShell with Blender 5.3:

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python-exit-code 1 --python scripts/build_models.py
```
