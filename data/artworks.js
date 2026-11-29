/* ═══════════════════════════════════════════════════════════════════════════
   ARTWORKS — the single source of truth for the whole site.

   Every artwork page, the gallery grid, the homepage work grid and
   sitemap.xml are generated from this file by `node build.js`.

   TO ADD A PIECE
   ──────────────
   1. Drop its photos in assets/img/ named  <imgPrefix>-01.jpg, -02.jpg, …
   2. Copy the block below, fill it in, give it the next free `code`.
   3. Run:  node build.js
   Nothing else needs editing — the new page, its gallery card, its links
   and its sitemap entry all appear.

   FIELD NOTES
   ───────────
   slug        file name without .html — also the public URL
   code        SBF · 0NN — shown on cards, manifest and 3D view
   imgPrefix   photo file prefix in assets/img/
   photos      how many photos exist (imgPrefix-01 … -0N)
   edition     'ooak' | 'ltd' | 'sale' | null  — styles the badge
   featured    'big' | 'std' | null — place and size on the homepage grid
   pinned      true to put the piece first in the Work grid (optional)
   filters     space-separated keys the gallery filter buttons match
   keywords    search phrases, most important first — the first one also
               becomes the image alt text
   price       kept in sync with WooCommerce for reference only; the
               portfolio deliberately does not display prices
   ═══════════════════════════════════════════════════════════════════════════ */

module.exports = [

  {
    slug:      'space-fox',
    code:      'SBF · 001',
    name:      'Space Fox',
    subtitle:  'Prowling the void between matter and imagination.',
    imgPrefix: 'space-fox',
    photos:    7,

    edition:      'ooak',
    editionLabel: 'ONE OF A KIND',
    galleryBadge: 'ONE OF A KIND',
    editionSpec:  'One of a kind',
    availability: 'One of a kind · Enquire for availability',

    categories: ['Abstract', 'Animals', 'Statue'],
    filters:    'abstract animals statue',
    featured:   'big',

    dims:   { l: 16, w: 20, h: 18, weight: 2 },
    price:  { regular: '440', sale: '' },

    metaTitle: 'Space Fox: Faceted Black Mirror Fox Sculpture | Soboof',
    metaDesc:  'Space Fox by Soboof: a one-of-a-kind geometric fox in black mirror with gold constellations, hand-cut Ayeneh-Kari on a 3D-printed polyhedral body. 16×20×18 cm.',

    cardDesc: 'Space Fox prowls the void between matter and imagination, its body forged from black mirror, veins of gold tracing constellations across faceted surfaces.',

    description: `A body <strong>forged from black mirror</strong>, with veins of gold tracing constellations across every facet. Space Fox exists in the threshold between reality and myth — a geometric figure assembled from hand-cut <strong>Ayeneh-Kari</strong> tiles on a 3D-printed modular body, each triangular face capturing a different fragment of the room around it.`,

    schemaDesc: 'One-of-a-kind mirrored sculpture: hand-cut Ayeneh-Kari tiles on a 3D-printed modular body.',

    keywords: ['geometric fox sculpture', 'faceted black mirror fox', 'low poly fox sculpture', 'polyhedral sculpture', '3D-printed sculpture', 'Ayeneh-Kari mirror mosaic', 'gold and black mirror art'],

    formTags: ['Branching growth', 'Crystallization', 'Lattices', 'Modular repetition'],
    manifestPrimitive: 'MODULAR<br>FORM',
  },

  {
    slug:      'the-owl-statue',
    code:      'SBF · 002',
    name:      'The Owl Statue',
    subtitle:  'A guardian of thresholds between knowledge and mystery.',
    imgPrefix: 'the-owl-statue',
    photos:    5,

    edition:      'ooak',
    editionLabel: 'ONE OF A KIND',
    galleryBadge: 'ONE OF A KIND',
    editionSpec:  'One of a kind',
    availability: 'One of a kind · Enquire for availability',

    categories: ['Abstract', 'Animals', 'Statue'],
    filters:    'abstract animals statue',
    featured:   'std',

    dims:   { l: 16, w: 20, h: 18, weight: 2 },
    price:  { regular: '260', sale: '' },

    metaTitle: 'The Owl Statue: Faceted Mirror Owl Sculpture | Soboof',
    metaDesc:  'The Owl Statue by Soboof: a one-of-a-kind owl built from triangular mirror facets, hand-cut Ayeneh-Kari on a 3D-printed geometric body. 16×20×18 cm, Leeuwarden.',

    cardDesc: 'Perches in quiet vigilance, a guardian of thresholds between knowledge and mystery. Its body, sculpted from faceted mirror, watches without moving.',

    description: `The Owl perches in <strong>quiet vigilance</strong>, a guardian of thresholds between knowledge and mystery. Its body, sculpted from faceted surfaces, captures and refracts light — turning stillness into a subtle geometry of shadows and reflections. Each angle reveals new facets: hidden patterns, whispered truths, fragmented visions of the world. It reminds us that <strong>seeing is never passive</strong>; understanding emerges through reflection, patience and attentiveness.`,

    schemaDesc: 'One-of-a-kind mirrored owl sculpture: hand-cut Ayeneh-Kari tiles on a 3D-printed modular body.',

    keywords: ['geometric owl sculpture', 'faceted mirror owl', 'low poly owl sculpture', 'polyhedral sculpture', '3D-printed sculpture', 'Ayeneh-Kari mirror mosaic', 'mirrored owl statue'],

    formTags: ['Faceting', 'Radial symmetry', 'Lattices', 'Modular repetition'],
    manifestPrimitive: 'FACETED<br>MASS',
  },

  {
    slug:      'simorgh-phoenix',
    code:      'SBF · 003',
    name:      'Simorgh (Phoenix)',
    subtitle:  'A benevolent bird of Persian myth, reassembled in mirror.',
    imgPrefix: 'simorgh-phoenix',
    photos:    11,

    edition:      'sale',
    editionLabel: '1ST EDITION',
    galleryBadge: 'SALE · 1ST ED.',
    editionSpec:  '1st edition',
    availability: '1st edition · Enquire for availability',

    categories: ['Animals', 'Statue', 'Symmetrical'],
    filters:    'animals statue symmetrical',
    featured:   'std',

    dims:   { l: 22, w: 22, h: 18, weight: 2 },
    price:  { regular: '280', sale: '180' },

    metaTitle: 'Simorgh (Phoenix): Persian Mirror Bird Sculpture | Soboof',
    metaDesc:  'Simorgh by Soboof: the benevolent bird of Persian myth rebuilt in faceted Ayeneh-Kari mirror mosaic on a 3D-printed geometric body. 1st edition, 22×22×18 cm.',

    cardDesc: 'A benevolent bird in Persian mythology and literature. It bears similarities with mythological birds from different origins, such as the phoenix.',

    description: `The <strong>Simorgh</strong> is a benevolent bird in Persian mythology and literature, bearing similarities with mythological birds of other origins — among them the phoenix. Associated with the sun, a phoenix obtains new life by rising from the ashes of its predecessor: some legends say it dies in a show of flames, others that it simply decomposes before being born again. Here that cycle is rebuilt in <strong>hand-cut mirror</strong>, wing by wing.`,

    schemaDesc: 'Mirrored phoenix sculpture: hand-cut Ayeneh-Kari tiles on a 3D-printed symmetrical body.',

    keywords: ['Simorgh sculpture', 'Persian phoenix sculpture', 'geometric bird sculpture', 'Ayeneh-Kari mirror mosaic', 'Persian mirror mosaic art', 'faceted mirror sculpture', '3D-printed sculpture'],

    formTags: ['Bilateral symmetry', 'Crystallization', 'Feathered facets', 'Modular repetition'],
    manifestPrimitive: 'WINGED<br>FORM',
  },

  {
    slug:      'abstract-space-vogel',
    code:      'SBF · 004',
    name:      'Abstract Space Vogel',
    subtitle:  'Geometry, reflection and transformation on a mirrored pedestal.',
    imgPrefix: 'abstract-space-vogel',
    photos:    2,

    edition:      'ooak',
    editionLabel: 'ONE OF A KIND',
    galleryBadge: 'ONE OF A KIND',
    editionSpec:  'One of a kind',
    availability: 'One of a kind · Enquire for availability',

    categories: ['Abstract', 'Animals', 'Statue'],
    filters:    'abstract animals statue',
    featured:   null,

    dims:   { l: 16, w: 20, h: 18, weight: 2 },
    price:  { regular: '450', sale: '' },

    metaTitle: 'Abstract Space Vogel: Faceted Mirror Bird | Soboof',
    metaDesc:  'Abstract Space Vogel by Soboof: a black crystalline bird of faceted geometry rising from a mirrored pedestal. One of a kind, Ayeneh-Kari mirror mosaic, 16×20×18 cm.',

    cardDesc: 'A sculptural exploration of geometry, reflection, and transformation. Rising from a mirrored pedestal, its faceted black crystalline body breaks light into shards.',

    description: `Space Vogel is a sculptural exploration of <strong>geometry, reflection and transformation</strong>. Rising from a mirrored pedestal, its faceted black crystalline body captures both the organic and the cosmic — sharp angular forms echoing constellations, meteorites and digital fragmentation. The glossy surfaces catch and bend light, creating shifting reflections that blur the line between physical presence and illusion. Placed atop a reflective cube, the piece <strong>doubles itself in perception</strong>.`,

    schemaDesc: 'One-of-a-kind mirrored bird sculpture on a reflective pedestal, hand-tiled in Ayeneh-Kari.',

    keywords: ['abstract geometric bird sculpture', 'faceted black mirror bird', 'crystalline sculpture', 'polyhedral sculpture', 'low poly bird sculpture', 'Ayeneh-Kari mirror mosaic', 'geometric abstraction'],

    formTags: ['Crystallization', 'Faceting', 'Reflection doubling', 'Modular repetition'],
    manifestPrimitive: 'CRYSTAL<br>FORM',
  },

  {
    slug:      'geometrical-mouse',
    code:      'SBF · 005',
    name:      'Geometrical Mouse',
    subtitle:  'Small, sharp and mirror-faceted home decor.',
    imgPrefix: 'geometrical-mouse',
    photos:    8,

    edition:      'ltd',
    editionLabel: '3RD EDITION',
    galleryBadge: '3RD EDITION',
    editionSpec:  '3rd edition',
    availability: '3rd edition · Home decor · Enquire for availability',

    categories: ['Animals', 'Home decor', 'Symmetrical'],
    filters:    'animals statue symmetrical',
    featured:   'big',

    dims:   { l: 20, w: 17, h: 15, weight: 2 },
    price:  { regular: '', sale: '' },

    metaTitle: 'Geometrical Mouse: Low Poly Mirror Mouse Sculpture | Soboof',
    metaDesc:  'Geometrical Mouse by Soboof: the animal rebuilt as a low poly form of mirrored triangles on a 3D-printed body, in Ayeneh-Kari mosaic. 3rd edition, 20×17×15 cm.',

    cardDesc: 'The geometrical mouse home decor series transforms the familiar animal form into a work of abstract geometry and generative design — small, sharp, and mirror-faceted.',

    description: `The geometrical mouse series transforms a familiar animal form into a work of <strong>abstract geometry and generative design</strong>. Each piece is reimagined through clean lines, mirrored polygons and modular symmetry, creating a balance between organic curve and mathematical precision. Inspired by parametric algorithms and minimalist abstraction, it carries the playful, mysterious essence of the animal while showing off <strong>computational aesthetics</strong> — an architectural edge on traditional animal portraiture.`,

    schemaDesc: 'Mirrored geometric mouse sculpture for the home: hand-cut Ayeneh-Kari on a 3D-printed body.',

    keywords: ['geometric mouse sculpture', 'low poly mouse', 'faceted mirror animal', 'polyhedral sculpture', '3D-printed sculpture', 'Ayeneh-Kari mirror mosaic', 'generative geometry art'],

    formTags: ['Modular repetition', 'Bilateral symmetry', 'Parametric geometry', 'Lattices'],
    manifestPrimitive: 'MODULAR<br>FORM',
  },

  {
    slug:      'geometrical-cat',
    code:      'SBF · 006',
    name:      'Geometrical Cat',
    subtitle:  'The feline form, redrawn in mirrored polygons.',
    imgPrefix: 'geometrical-cat',
    photos:    2,

    edition:      'sale',
    editionLabel: '3RD EDITION',
    galleryBadge: 'SALE · 3RD ED.',
    editionSpec:  '3rd edition',
    availability: '3rd edition · Home decor · Enquire for availability',

    categories: ['Animals', 'Home decor', 'Symmetrical'],
    filters:    'animals statue symmetrical',
    featured:   null,

    dims:   { l: 16, w: 16, h: 18, weight: 2 },
    price:  { regular: '120', sale: '65' },

    metaTitle: 'Geometrical Cat: Low Poly Mirror Cat Sculpture | Soboof',
    metaDesc:  'Geometrical Cat by Soboof: the feline form redrawn in mirrored polygons and modular symmetry on a 3D-printed body, in Ayeneh-Kari mosaic. 3rd edition, 16×16×18 cm.',

    cardDesc: 'The geometrical cat statue home decor series transforms the familiar feline form into a work of abstract geometry and generative design — a quieter sibling to the mouse.',

    description: `The geometrical cat series transforms the familiar feline form into a work of <strong>abstract geometry and generative design</strong>. Clean lines, mirrored polygons and modular symmetry hold organic curve and mathematical precision in balance. Inspired by parametric algorithms and minimalist abstraction, it keeps the playful yet mysterious essence of the cat while bringing a <strong>modern, architectural edge</strong> to animal portraiture.`,

    schemaDesc: 'Mirrored geometric cat sculpture for the home: hand-cut Ayeneh-Kari on a 3D-printed body.',

    keywords: ['geometric cat sculpture', 'low poly cat sculpture', 'faceted mirror cat', 'polyhedral sculpture', '3D-printed sculpture', 'Ayeneh-Kari mirror mosaic', 'mirrored cat statue'],

    formTags: ['Modular repetition', 'Bilateral symmetry', 'Parametric geometry', 'Faceting'],
    manifestPrimitive: 'MODULAR<br>FORM',
  },

  {
    slug:      'abstract-space-fox-ii',
    code:      'SBF · 007',
    name:      'Abstract Space Fox II',
    subtitle:  'A second study: geometry collapsing into instinct.',
    imgPrefix: 'abstract-space-fox-ii',
    photos:    2,

    edition:      'ooak',
    editionLabel: 'ONE OF A KIND',
    galleryBadge: 'ONE OF A KIND',
    editionSpec:  'One of a kind',
    availability: 'One of a kind · Enquire for availability',

    categories: ['Abstract', 'Animals', 'Statue'],
    filters:    'abstract animals statue',
    featured:   null,

    dims:   { l: 16, w: 20, h: 18, weight: 2 },
    price:  { regular: '550', sale: '' },

    metaTitle: 'Abstract Space Fox II: Black Crystal Fox Sculpture | Soboof',
    metaDesc:  'Abstract Space Fox II by Soboof: a faceted black crystalline fox rising from a mirrored pedestal, geometry collapsing into instinct. One of a kind, 16×20×18 cm.',

    cardDesc: 'A second take on the Space Fox study: faceted black crystalline body rising from a mirrored pedestal, geometry collapsing into instinct.',

    description: `A sculptural exploration of <strong>geometry, reflection and transformation</strong>. Rising from a mirrored pedestal, its faceted black crystalline body captures both the organic and the cosmic — a fox emerging from the void of space, its sharp angular forms echoing constellations, meteorites and digital fragmentation. The glossy black surfaces catch and bend light, blurring the line between physical presence and illusion until the viewer has to ask <strong>where reality ends and imagination begins</strong>.`,

    schemaDesc: 'One-of-a-kind mirrored fox sculpture on a reflective pedestal, hand-tiled in Ayeneh-Kari.',

    keywords: ['black crystal fox sculpture', 'abstract geometric fox', 'faceted black mirror sculpture', 'polyhedral sculpture', 'low poly fox sculpture', 'Ayeneh-Kari mirror mosaic', 'geometric abstraction'],

    formTags: ['Crystallization', 'Faceting', 'Reflection doubling', 'Modular repetition'],
    manifestPrimitive: 'CRYSTAL<br>FORM',
  },

  {
    slug:      'dear-mr-fox',
    code:      'SBF · 008',
    name:      'Dear Mr. Fox',
    subtitle:  'Part geometry, part ghost, all gaze.',
    imgPrefix: 'dear-mr-fox',
    photos:    3,

    edition:      'ltd',
    editionLabel: '2ND EDITION',
    galleryBadge: '2ND EDITION',
    editionSpec:  '2nd edition',
    availability: '2nd edition · Made to order · Enquire for availability',

    categories: ['Animals', 'Statue'],
    filters:    'animals statue',
    featured:   null,

    dims:   { l: 16, w: 18, h: 18, weight: 2 },
    price:  { regular: '180', sale: '' },

    metaTitle: 'Dear Mr. Fox: Low Poly Mirror Fox Sculpture | Soboof',
    metaDesc:  'Dear Mr. Fox by Soboof: a geometric fox of mirrored triangles, caught between curiosity and caution. Hand-cut Ayeneh-Kari on a 3D-printed body, 16×18×18 cm.',

    cardDesc: 'A mirrored fox caught between curiosity and caution. Its angular body, born of generative geometry, refuses to settle into a single read.',

    description: `A study in <strong>stillness and intent</strong> — a creature frozen at the edge of decision. Constructed from MirBreak modular elements and hand-tiled with Persian <strong>Ayeneh-Kari</strong> mirrorwork, its faceted geometry refracts light into a living pelt of reflections. Each triangular shard is cut and set with the pop-break technique, contrasting bright catching surfaces against muted, shadowed planes. The fox is both trickster and guide: part geometry, part ghost, all gaze.`,

    schemaDesc: 'Mirrored geometric fox sculpture: hand-cut Ayeneh-Kari tiles on a 3D-printed modular body.',

    keywords: ['low poly fox sculpture', 'geometric fox sculpture', 'faceted mirror fox', 'polyhedral sculpture', '3D-printed sculpture', 'Ayeneh-Kari mirror mosaic', 'generative geometry art'],

    formTags: ['Branching growth', 'Faceting', 'Pop-break shards', 'Modular repetition'],
    manifestPrimitive: 'MODULAR<br>FORM',
  },

  {
    slug:      'abstract-table-lamp',
    code:      'SBF · 009',
    name:      'Abstract Table Lamp',
    subtitle:  'Where sculptural design meets functional lighting.',
    imgPrefix: 'abstract-table-lamp',
    photos:    7,

    edition:      'sale',
    editionLabel: 'FUNCTIONAL · 1ST ED.',
    galleryBadge: 'FUNCTIONAL · 1ST ED.',
    editionSpec:  '1st edition · Functional',
    availability: '1st edition · Functional · Enquire for availability',

    categories: ['Furniture', 'Symmetrical', 'Functional'],
    filters:    'furniture symmetrical',
    featured:   'std',

    dims:   { l: 16, w: 20, h: 18, weight: 2 },
    price:  { regular: '210', sale: '120' },

    metaTitle: 'Abstract Table Lamp: Geometric Mirror Lamp | Soboof',
    metaDesc:  'Abstract Table Lamp by Soboof: a faceted mirror sculpture with the bulb hidden inside its geometry, so the sculpture lights the room. 1st edition, 16×20×18 cm.',

    cardDesc: 'Transform your space with the abstract table lamp — where sculptural design meets functional lighting. Inspired by modern art; the bulb hides inside the geometry.',

    description: `Inspired by modern art, this lamp takes a <strong>unique abstract form</strong> that doubles as a decorative statement piece even when switched off. The warm, ambient glow creates a cosy atmosphere, making it well suited to bedrooms, living rooms and creative workspaces. Crafted from <strong>glass mirror</strong> and designed for versatility, it sits comfortably in interiors from minimalist and contemporary through to eclectic and artistic.`,

    schemaDesc: 'Sculptural mirrored table lamp: hand-cut Ayeneh-Kari tiles over a 3D-printed body with concealed bulb.',

    keywords: ['geometric table lamp', 'faceted mirror lamp', 'sculptural table lamp', 'polyhedral lamp', '3D-printed lamp', 'Ayeneh-Kari mirror mosaic', 'low poly lamp'],

    formTags: ['Radial symmetry', 'Crystallization', 'Light diffusion', 'Modular repetition'],
    manifestPrimitive: 'FUNCTIONAL<br>FORM',
  },

  {
    slug:      'bird-of-dawn',
    code:      'SBF · 010',
    name:      'Bird of Dawn',
    subtitle:  'A quiet sentinel at the edge of night.',
    imgPrefix: 'bird-of-dawn',
    photos:    9,

    edition:      'sale',
    editionLabel: '2ND EDITION',
    galleryBadge: 'SALE · 2ND ED.',
    editionSpec:  '2nd edition',
    availability: '2nd edition · Enquire for availability',

    categories: ['Animals', 'Statue'],
    filters:    'animals statue',
    featured:   'std',

    dims:   { l: 16, w: 20, h: 18, weight: 2 },
    price:  { regular: '160', sale: '99' },

    metaTitle: 'Bird of Dawn: Faceted Mirror Bird Sculpture | Soboof',
    metaDesc:  'Bird of Dawn by Soboof: a geometric bird of triangular mirror facets, holding the last of night and the first daylight. Ayeneh-Kari, 2nd edition, 16×20×18 cm.',

    cardDesc: 'A quiet sentinel at the edge of night, Bird of Dawn perches in stillness — its faceted body a mosaic of dawnlight before any sun has risen.',

    description: `A <strong>quiet sentinel at the edge of night</strong>, Bird of Dawn perches in stillness, its faceted body a mosaic of light and shadow. Built from mirrored geometries, it catches the last breath of darkness and the first tremor of day, holding both in a <strong>suspended equilibrium</strong>.`,

    schemaDesc: 'Mirrored bird sculpture: hand-cut Ayeneh-Kari tiles on a 3D-printed modular body.',

    keywords: ['geometric bird sculpture', 'faceted mirror bird', 'low poly bird sculpture', 'polyhedral sculpture', '3D-printed sculpture', 'Ayeneh-Kari mirror mosaic', 'mirrored bird statue'],

    formTags: ['Bilateral symmetry', 'Faceting', 'Crystallization', 'Modular repetition'],
    manifestPrimitive: 'WINGED<br>FORM',
  },

  {
    slug:      'adam',
    code:      'SBF · 011',
    name:      'Adam',
    subtitle:  'A point of origin — for the figure, and for the practice.',
    imgPrefix: 'adam',
    photos:    8,

    edition:      'sale',
    editionLabel: '1ST EDITION',
    galleryBadge: 'SALE · 1ST ED.',
    editionSpec:  '1st edition',
    availability: '1st edition · Enquire for availability',

    categories: ['Statue', 'Symmetrical'],
    filters:    'statue symmetrical',
    featured:   'std',

    dims:   { l: 16, w: 18, h: 16, weight: 2 },
    price:  { regular: '80', sale: '45' },

    metaTitle: 'Adam: Modular Mirrored Figure Sculpture | Soboof',
    metaDesc:  'Adam by Soboof: the studio’s first statue, a human figure assembled from faceted, modular mirror fragments, hand-tiled in Ayeneh-Kari. 1st edition, 16×18×16 cm.',

    cardDesc: 'The first statue of the studio — mirrored modular fragments that treat the first human not as ancestor but as structural hypothesis.',

    description: `Adam is a <strong>point of origin</strong>: both for the figure it evokes and for the practice that shaped it. As the studio’s first statue it is a self-reflective beginning, where material, memory and intention converge to test what a body can be before it is fully known. Constructed from mirrored modular fragments, Adam resists completeness — treating the first human not as a mythological ancestor but as a <strong>structural hypothesis</strong>, an arrangement of planes negotiating with light, space and the viewer’s shifting position. Each reflection fractures authority, insisting that identity is assembled rather than inherited.`,

    schemaDesc: 'Mirrored figurative statue built from modular fragments, hand-tiled in Ayeneh-Kari.',

    keywords: ['modular figure sculpture', 'geometric human sculpture', 'faceted mirror figure', 'polyhedral sculpture', 'abstract figure statue', 'Ayeneh-Kari mirror mosaic', 'contemporary Dutch art'],

    formTags: ['Modular repetition', 'Bilateral symmetry', 'Fragmentation', 'Lattices'],
    manifestPrimitive: 'FIGURE<br>FORM',
  },

  {
    slug:      'mata-hari',
    code:      'SBF · 012',
    name:      'Mata Hari',
    subtitle:  'Made for 150 years of Mata Hari: a dancer of mirrors above a music box.',
    imgPrefix: 'mata-hari',
    photos:    5,

    edition:      'ooak',
    editionLabel: 'ONE OF A KIND',
    galleryBadge: 'ONE OF A KIND',
    editionSpec:  'One of a kind',
    availability: 'One of a kind · Enquire for availability',

    categories: ['Abstract', 'Statue'],
    filters:    'abstract statue',
    featured:   'big',

    dims:   { l: 22, w: 14, h: 30, weight: 2 },
    price:  { regular: '', sale: '' },

    metaTitle: 'Mata Hari 150: Mirror Sculpture and Music Box | Soboof',
    metaDesc:  'Mata Hari by Soboof: a one-of-a-kind faceted mirror sculpture for 150 years of Mata Hari in Leeuwarden, unfolding like a dancer above a hand-painted music box.',

    cardDesc: 'Made for 150 years of Mata Hari: faceted mirror bodies unfolding like a dancer’s arms above a hand-painted music box, a tiny ballerina turning inside.',

    description: `Made for <strong>150 jaar Mata Hari</strong>, the REFRAMED exhibition in Leeuwarden marking 150 years since the dancer was born in the city. Faceted mirror bodies, hand-tiled in Persian <strong>Ayeneh-Kari</strong>, unfold from a single point like arms mid-gesture, each one catching a different angle of the room. They rest on a hand-painted Frisian-red music box, where a small ballerina turns inside. Mata Hari built a self from reflections: the dancer, the courtesan, the spy. The sculpture does the same, never showing <strong>one face twice</strong> as you walk around it.`,

    schemaDesc: 'One-of-a-kind mirrored sculpture made for 150 years of Mata Hari: hand-cut Ayeneh-Kari tiles above a hand-painted music box.',

    keywords: ['Mata Hari sculpture', '150 jaar Mata Hari', 'Mata Hari 150 years 2026', 'Mata Hari art Leeuwarden', 'REFRAMED exhibition Leeuwarden', 'geometric mirror sculpture', 'mirror sculpture music box', 'Ayeneh-Kari mirror mosaic'],

    formTags: ['Branching growth', 'Faceting', 'Reflection doubling', 'Modular repetition'],
    manifestPrimitive: 'DANCING<br>FORM',
  },

  {
    slug:      'gnomon',
    code:      'SBF · 013',
    name:      'Gnomon',
    subtitle:  'A column of mirrors that carries a working sundial.',
    imgPrefix: 'gnomon',
    photos:    10,

    edition:      'ooak',
    editionLabel: 'ONE OF A KIND',
    galleryBadge: 'ONE OF A KIND',
    editionSpec:  'One of a kind',
    availability: 'One of a kind · Enquire for availability',

    categories: ['Abstract', 'Statue'],
    filters:    'abstract statue',
    featured:   'std',
    pinned:     true,

    dims:   { l: 35, w: 15, h: 45, weight: 3 },
    price:  { regular: '', sale: '' },

    metaTitle: 'Gnomon: Geometric Mirror Sundial Sculpture | Soboof',
    metaDesc:  'Gnomon by Soboof: a one-of-a-kind column of silver and copper mirror facets that twists upward to hold a working bronze sundial. Hand-cut Ayeneh-Kari, 35×15×45 cm.',

    cardDesc: 'A column of silver and copper mirror that bends, reaches out an arm and straightens again to hold a bronze sundial up to the light.',

    description: `A gnomon is the part of a sundial that casts the shadow. Here the whole sculpture becomes one: a column of faceted mirror, hand-tiled in Persian <strong>Ayeneh-Kari</strong>, that bends, reaches out an arm and straightens again to lift a <strong>bronze sundial</strong> into the light. Silver and copper mirrors alternate up the body, and a few faces carry an engraved triangular spiral. The dial needs sun to tell the time; the mirrors need the same light to show anything at all. The dial itself is a found object, an old promotional sundial whose rim reads <em>Becel gaat met de tijd mee</em>: moving with the times. Stand still and the piece is a clock. Walk around it and it <strong>turns into a figure</strong>.`,

    schemaDesc: 'One-of-a-kind mirrored column sculpture in silver and copper Ayeneh-Kari, topped with a bronze sundial.',

    keywords: ['sundial sculpture', 'gnomon sundial art', 'geometric mirror column', 'faceted copper and silver mirror', 'mathematical sculpture', 'Ayeneh-Kari mirror mosaic', 'polyhedral sculpture'],

    formTags: ['Branching growth', 'Faceting', 'Stacking', 'Modular repetition'],
    manifestPrimitive: 'COLUMN<br>FORM',
  },

  {
    slug:      'origami-fox',
    code:      'SBF · 014',
    name:      'Origami Fox',
    subtitle:  'A fox folded from a handful of mirror planes.',
    imgPrefix: 'origami-fox',
    photos:    5,

    edition:      'ooak',
    editionLabel: 'ONE OF A KIND',
    galleryBadge: 'ONE OF A KIND',
    editionSpec:  'One of a kind',
    availability: 'One of a kind · Enquire for availability',

    categories: ['Abstract', 'Animals', 'Statue'],
    filters:    'abstract animals statue',
    featured:   'std',

    dims:   { l: 15, w: 10, h: 11, weight: 0.4 },
    price:  { regular: '', sale: '' },

    metaTitle: 'Origami Fox: Minimal Low Poly Mirror Fox | Soboof',
    metaDesc:  'Origami Fox by Soboof: the fewest planes a fox can be made of, folded from a handful of large silver mirror facets. A one-of-a-kind minimal geometric sculpture.',

    cardDesc: 'The fewest planes a fox can be made of: two pointed ears, a folded face and a leaning neck, all in plain silver mirror.',

    description: `How few planes does it take to make a fox? Origami Fox answers with a handful: <strong>two pointed ears</strong>, a folded face and a neck that leans as if listening. Where the other Mirbreak foxes are tiled in hundreds of small Ayeneh-Kari shards, this one is built from <strong>large, plain mirror panels</strong>, so each face holds a whole piece of the room instead of a fragment. Seen head-on it is unmistakably a fox; from the side it folds back into pure geometry.`,

    schemaDesc: 'One-of-a-kind minimal fox sculpture folded from large plain mirror panels.',

    keywords: ['origami fox sculpture', 'low poly fox sculpture', 'minimal geometric fox', 'faceted mirror fox', 'polyhedral sculpture', 'paper fold geometry art', 'mirror fox statue'],

    formTags: ['Folding', 'Faceting', 'Bilateral symmetry', 'Reflection doubling'],
    manifestPrimitive: 'FOLDED<br>FORM',
  },

  {
    slug:      'labyrinth-fox',
    code:      'SBF · 015',
    name:      'Labyrinth Fox',
    subtitle:  'A mirror fox covered in hand-drawn mazes.',
    imgPrefix: 'labyrinth-fox',
    photos:    10,

    edition:      'ooak',
    editionLabel: 'ONE OF A KIND',
    galleryBadge: 'ONE OF A KIND',
    editionSpec:  'One of a kind',
    availability: 'One of a kind · Enquire for availability',

    categories: ['Abstract', 'Animals', 'Statue'],
    filters:    'abstract animals statue',
    featured:   'std',

    dims:   { l: 15, w: 10, h: 11, weight: 0.4 },
    price:  { regular: '', sale: '' },

    metaTitle: 'Labyrinth Fox: Mirror Fox with Hand-Drawn Mazes | Soboof',
    metaDesc:  'Labyrinth Fox by Soboof: a one-of-a-kind geometric mirror fox whose panels carry hand-drawn mazes, spirals and dead ends that run from one face to the next.',

    cardDesc: 'A folded mirror fox whose every panel carries a hand-drawn maze: spirals, dead ends and paths that run from one face to the next.',

    description: `A fox you can get lost in. Labyrinth Fox is folded from large mirror panels, and every one of them is drawn on by hand: <strong>mazes, square spirals</strong> and branching cracks that run off one face and carry on across the next. The lines sit on top of the reflection, so the room you see in the mirror is always caught inside a maze. A thin copper seam runs down the chest. Turn it and the fox comes apart into <strong>a star of triangles</strong>, then folds back into ears and a muzzle.`,

    schemaDesc: 'One-of-a-kind geometric mirror fox sculpture with hand-drawn maze and spiral lines on every panel.',

    keywords: ['labyrinth fox sculpture', 'maze art sculpture', 'geometric fox sculpture', 'faceted mirror fox', 'low poly fox sculpture', 'hand-drawn maze art', 'polyhedral sculpture'],

    formTags: ['Folding', 'Line drawing', 'Spirals', 'Reflection doubling'],
    manifestPrimitive: 'MAZE<br>FORM',
  },

  {
    slug:      'ember-fox',
    code:      'SBF · 016',
    name:      'Ember Fox',
    subtitle:  'Copper ears and a mosaic flame in its side.',
    imgPrefix: 'ember-fox',
    photos:    9,

    edition:      'ooak',
    editionLabel: 'ONE OF A KIND',
    galleryBadge: 'ONE OF A KIND',
    editionSpec:  'One of a kind',
    availability: 'One of a kind · Enquire for availability',

    categories: ['Abstract', 'Animals', 'Statue'],
    filters:    'abstract animals statue',
    featured:   'std',

    dims:   { l: 15, w: 10, h: 11, weight: 0.4 },
    price:  { regular: '', sale: '' },

    metaTitle: 'Ember Fox: Copper and Mirror Geometric Fox | Soboof',
    metaDesc:  'Ember Fox by Soboof: a one-of-a-kind geometric fox in silver and copper mirror, with a hand-cut mosaic flame of gold and amber glass in its side. Leeuwarden, NL.',

    cardDesc: 'A geometric fox in silver and copper mirror, carrying a small flame of gold and amber glass in a mosaic window on its side.',

    description: `A fox with a fire in it. Ember Fox is folded from silver mirror and lit up with <strong>copper mirror</strong> across its ears and face, the colour of a red fox caught in low sun. On one side a framed panel opens into a <strong>hand-cut mosaic</strong> of broken mirror, and at its centre burns a small flame of gold and amber glass. Below, ribbed strips of mirror run down the chest like fur. Seen from the front it is calm and symmetrical; turn it and the ember appears.`,

    schemaDesc: 'One-of-a-kind geometric fox sculpture in silver and copper mirror with a mosaic flame panel.',

    keywords: ['copper fox sculpture', 'geometric fox sculpture', 'faceted copper mirror fox', 'low poly fox sculpture', 'mirror mosaic art', 'Ayeneh-Kari mirror mosaic', 'polyhedral sculpture'],

    formTags: ['Folding', 'Faceting', 'Mosaic inlay', 'Reflection doubling'],
    manifestPrimitive: 'EMBER<br>FORM',
  },

];
