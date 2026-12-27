# Taking new stills of the scene

The pictures in `site/public/scene/` are screenshots of the live WebGPU scene. Visitors see them while the 3D loads, and browsers without WebGPU keep them. Take new ones when the look of the scene changes.

1. Copy `stills-page.tsx.txt` to `site/src/app/lab/stills/page.tsx`.
2. Start the site: `npm run dev` in `site/`.
3. Delete the pictures you want to replace. The script only takes the ones that are missing.
4. Run the script on a computer with a graphics card, Google Chrome, and Python with `playwright` and `pillow`:

   ```bash
   python capture.py http://localhost:3000 ../../site voyage
   python capture.py http://localhost:3000 ../../site yard
   ```

5. Remove `site/src/app/lab` again. It must not be published.

| Folder | Pictures | Size |
| :--- | :--- | :--- |
| `voyage/` | 16 views, each in `wide` (1920x1080) and `tall` (780x1688) | 32 files |
| `yard/` | 3 hulls, 5 build stages, 4 paints from the painted stage on | 42 files |
