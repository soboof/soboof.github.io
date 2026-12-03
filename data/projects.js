/* ═══════════════════════════════════════════════════════════════════════════
   THE FOUR PROJECTS — the introduction block on the landing page.

   Rendered into the `01 · Projects` section of index.html by `node build.js`.
   Edit the copy here; don't edit the generated markup in index.html.

   HEADINGS
   ────────
   `name` is the section's <h2> — the project is what the heading names. `role`
   sits under it as the sub-heading, and `key` supplies both the eyebrow above
   ("02 · ARCHITECTURE", from the part after the ·) and the vertical rail tick
   ("· · · SA ↑", from the part before it). So `key` is always
   `<ABBREVIATION> · <FIELD>`.

   `logo` is optional: a file in assets/img/ drawn into the heading, ahead of
   the name. The .svg on disk is the master — it must use fill="currentColor"
   so the mark takes the section tint and follows the night/day theme. Only the
   two software tools carry one; Mirbreak and Death Culture have no logotype.

   Two tokens are filled in at build time so the counts can never go stale:
     {{ARTWORKS}}  → how many pieces are in data/artworks.js
     {{PRINTS}}    → how many sheets are in data/prints.js

   `accent` tints the card's rule and index number. Only these exist in
   index.html — anything else renders as no colour at all:
     --accent   gold in night mode, purple in day
     --mirror   silver in night, deepened green in day
     --earth    earthbag tan in night, deepened umber in day
     --red      deepened in day
     --green    same in both themes — not deepened, so keep it off small type
                on the light background

   EXAMPLES
   ────────
   Each project shows three on the landing page. `source` says where the build
   resolves them from, so nothing is duplicated and nothing can go stale:

     source: 'models'    → a file in assets/models/. The build parses the real
                           geometry and bakes a wireframe SVG into the page.
                           `label` and `note` are yours to write; the vertex and
                           face counts under each drawing are measured, not typed.
     source: 'domes'     → a superadobe structure written as its build rule
                           ({ type, span, … } in metres). The build lays the
                           course stack and bakes the elevation into the page;
                           the course count and running metres of sack under
                           each drawing are measured off that stack, not typed.
     source: 'artworks'  → a `slug` from data/artworks.js. Photo, title and link
                           all come from there.
     source: 'prints'    → an image basename from assets/img/death-culture/.
                           The caption comes from data/prints.js.
     source: 'image'     → a single { img, alt } in assets/img/, shown as a
                           square beside the heading instead of the ex-grid.

   The build fails if a model file, slug, print image or logo is missing.
   ═══════════════════════════════════════════════════════════════════════════ */

module.exports = [
  {
    id:     'pythagoras-engine',
    key:    'PE · SOFTWARE',
    status: 'LIVE',
    name:   'Pythagoras Engine',
    role:   'Procedural polyhedron builder',
    body:   'The studio’s modular logic, running as software. Snap polyhedra face to ' +
            'face — tetrahedra, Johnson solids, prisms and cupolas — set height and ' +
            'rotation, then export the form you grew. The bodies behind Mirbreak ' +
            'are grown here.',
    meta:   ['WEB', 'THREE.JS', 'FREE'],
    href:   'https://pythagorasengine.com/builder',
    cta:    'Open the builder',
    accent: 'var(--mirror)',
    logo:   'pythagoras-engine-logo.svg',
    external: true,
    /* A formation built module by module (assets/js/pe-build.js), in place of
       the three cards: assets/models/build/<file>, made from the formation with
       PE's engine, each module its own solid in the order it was placed. */
    source: 'build',
    build:  { file: 'build/tn.json', name: 'tn' },
    examples: [],
  },
  {
    id:     'mirbreak',
    key:    'MB · SCULPTURE',
    status: '{{ARTWORKS}} PIECES',
    name:   'Mirbreak',
    role:   'Mirrored modular sculptures',
    body:   'Hand-cut mirror tiles mounted on modular 3D-printed bodies grown in the ' +
            'Pythagoras Engine, using the centuries-old Ayeneh-Kari technique. Every ' +
            'face holds a triangular fragment of the room, so the piece changes as ' +
            'you move around it.',
    meta:   ['MIRROR', 'PLA', 'ONE-OFF'],
    href:   '/mirbreak/',
    cta:    'See the gallery',
    accent: 'var(--accent)',
    /* The section stands on one photograph, edge to edge, its words on it;
       the cards below are kept for if it goes back to source:'artworks'. */
    source: 'backdrop',
    backdrop: { img: 'mirbreak-backdrop.jpg',
                alt: 'A Mirbreak mirror fox beside a small Christmas tree and a pomegranate, the tree and the fruit reflected in its facets',
                /* The fox's left ear, drawn again over the title so the title runs behind it
                   (shares of the photo; traced on its 2000×1333 pixels). Only its left and top
                   edges need be true: the title ends inside it. */
                front: 'polygon(20.65% 16.8%, 29.9% 16.58%, 29.5% 28.88%, 20.4% 28.88%, 20.5% 22.5%)',
                /* Where the words stand, in % of the photo: the title block's right end and top;
                   the paragraph's left (on the floor right of the pomegranate, running on to the
                   page's right margin); and the line the paragraph's foot and the button's sit on. */
                place: { tx: 43, ty: 5, wx: 68, by: 88 } },
    examples: [
      { slug: 'space-fox' },
      { slug: 'simorgh-phoenix' },
      { slug: 'the-owl-statue' },
    ],
  },
  {
    id:     'death-culture',
    key:    'DC · GRAPHIC DESIGN',
    status: 'ONGOING',
    name:   'Death Culture',
    role:   'Hand-printing kiosk · with Ju Bergman',
    body:   'This project is about how intolerance leads to death culture. It tells ' +
            'stories of death, and this collection of lino stamps also tries to engage ' +
            'people in the story and make conversations a way out of totalitarianism.',
    meta:   ['LINO', 'A4', 'LIVE'],
    href:   'printing-lab.html',
    cta:    'See the prints',
    logo:   'death-culture-logo.svg',   // the skull of print 34, upside down, traced
    accent: 'var(--red)',
    source: 'prints',
    /* Shown as a plate in the Hand Press Lab hero's manner, in place of the cards
       (kept below, unshown): print 34 (sky-bodybags-07) upside down and cut from its
       paper, its black ink cream by night and black by day, its clouds pink, hanging
       through a gold band printed from a block, the title on the band, the page's
       quote beside it. */
    plate: {
      night: 'death-culture/dc-crow-night.png',
      day:   'death-culture/dc-crow-day.png',
      band:  'death-culture/dc-band.png',
      alt:   'Death Culture: a lino print hung upside down, a maze of roots and a skull above a tree that drops through pink clouds to a crow in flight',
      quote: '<strong class="hl">Death culture</strong> is the absolute absence of tolerance: the banality of chanting death for the &ldquo;high-contrast other.&rdquo;',
    },
    examples: [
      { img: 'death-culture-04' },
      { img: 'sky-bodybags-09' },
      { img: 'sky-bodybags-01' },
    ],
  },
  {
    id:     'superadobe',
    key:    'SA · PROCEDURAL DESIGN',
    status: 'FREE · OPEN SOURCE',
    name:   'SuperAdobe Generator',
    role:   'Earthbag dome designer & material calculator',
    body:   'Procedural design at building scale. Lay out a complex of domes, ' +
            'vaults and cylinders on a scan of your own land, watch it rise course by ' +
            'course, and get back the sack, wire, fill and plaster it will take.',
    meta:   ['WEB', 'EARTHBAG', 'FREE'],
    href:   'https://soboof.com/superadobe-generator/',
    cta:    'Open the generator',
    accent: 'var(--earth)',
    logo:   'superadobe-logo.svg',
    external: true,
    /* Its 3D slot (a SuperAdobe dome complex) in the heading row, where the screenshot
       was; the screenshot stays listed below, unshown. */
    stage:  'head',
    source: 'image',
    examples: [
      { img: 'superadobe-generator-screenshot.png',
        alt: 'The SuperAdobe Generator laying out a two-dome earthbag complex, with sack, ' +
             'wire, fill and plaster totals computed alongside it.' },
    ],
  },
];
