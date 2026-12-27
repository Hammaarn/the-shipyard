# Contributing to Skeppsvarvet (The Shipyard)

Contributions are welcome. This page covers the one rule that decides most design reviews, and how to get a pull request merged.

## The theme

Skeppsvarvet is a shipyard in the Swedish archipelago (*svensk skärgård*). The metaphor is about **shipping real projects**: you lay the keel of an idea in the harbor, fit it out with a crew, and launch it to open sea.

**Any pull request that changes how the site looks, moves or reads must fit this theme.** A well-made design that belongs to another world will be sent back.

### What the metaphor stands for

| In the shipyard | In real life |
| :--- | :--- |
| Ship (*skepp*) | A project |
| In harbor (*I hamn*) | The project has just started |
| Painting and fitting out (*Målning*) | It is taking shape |
| Shipped (*Skippat*) | It is live and people can use it |
| Crew (*besättning*) | The people building it |
| Harbor (*hamn*) | Where a builder is based |
| Seaworthy (*Sjöduglig*) | The builder's own site links back to the shipyard |

A new feature should have a natural place in this picture. If you need a new term, explain in the pull request what it stands for.

### Look

- **Place:** the Swedish coast. Granite skerries, pine, red boathouses, jetties, lighthouses, sea charts and Baltic light. Not tropical beaches or cruise ships.
- **Colors:** use the variables in [`site/src/styles/tokens.css`](site/src/styles/tokens.css), mainly chart linen `--bg`, Baltic navy `--ink`, Falu red `--accent` and coastal spruce `--ok`. Ships use the four paints in [`ship-stages.ts`](site/src/lib/data/ship-stages.ts).
- **Type:** Familjen Grotesk for text and headings, Instrument Serif italics for emphasis, JetBrains Mono for coordinates and labels.
- **Motion:** movement should feel like water, wind or work in a yard. Respect `prefers-reduced-motion`.

### Words

- The site is written in Swedish. If you don't write Swedish, add your text in English and say so in the pull request.
- Clarity comes before the metaphor. Buttons, errors, and anything about privacy or data must be easy to understand for someone who has never been on a boat.

## Before you start

- **Small fixes** (bugs, typos, accessibility): open a pull request directly.
- **New pages, new features or visual changes:** [open an issue](https://github.com/Hammaarn/the-shipyard/issues) first. Describe the idea and how it fits the theme, so nobody builds something that can't be merged.

## Making the change

```bash
cd site
npm install
npm run dev
```

Before you open the pull request, run these in `site/`:

```bash
npx tsc --noEmit
npm run lint
npm run build
```

If you changed a shader, also run this for each file you changed:

```bash
npx vgpu check ./src/components/ocean/shaders/<file>.wgsl --require-validation
```

## The pull request

- Keep it to one change.
- For visual changes, include before and after screenshots on desktop and mobile, and one sentence on how the change fits the theme.
- If you touched the 3D scene, compare its speed before and after with `?perf=1`, and check that the page still works in a browser without WebGPU. If the look changed, take [new stills](plans/scene-stills/stills.md).
- Explain any new dependency.
- Never commit keys, tokens or real people's personal data.
- Don't add invented members, quotes or statistics. Example content must be clearly marked as an example.
- Leave `SHOWCASE_MODE` on. The [README](README.md) explains why.

The maintainer has the final say on whether a change fits the theme.

## Security problems

Don't describe a vulnerability in a public issue. Open an issue that only says you have found a security problem, and the maintainer will arrange a private way to share the details.
