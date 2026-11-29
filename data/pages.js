/* ═══════════════════════════════════════════════════════════════════════════
   THE HAND-WRITTEN PAGES — everything the <head> of each one needs.

   The body of each page lives in src/pages/<file>; this is the metadata that
   wraps it. `node build.js` renders src/pages/* through src/partials/head.html,
   header.html and footer.html and writes the finished page to `out`.

   Keeping the SEO block here rather than in the markup means the title and
   description lengths can be checked in one pass, and the shared chrome can
   never drift between pages again.

     title      46–55 characters — also used for og:title and twitter:title
     desc       120–165 characters — also og:description and twitter:description
     canonical  absolute, matching sitemap.xml
     current    which nav link gets .current, or null
     sys        the little status line top-left
   ═══════════════════════════════════════════════════════════════════════════ */

module.exports = {
  "index": {
    "out": "index.html",
    "title": "Soboof · 3D, Graphics &amp; Fabrication Design Studio",
    "desc": "Soboof is a design studio in Leeuwarden working in 3D, graphics and fabrication: mirrored sculpture, hand-printed linocut and two free design tools.",
    "canonical": "https://soboof.com/",
    "ogImage": "https://soboof.com/assets/img/space-fox-01.jpg",
    "ogAlt": "Space Fox, a geometric mirror fox sculpture by Soboof",
    "css": "index.css",
    "current": null,
    "sys": "SOBOOF · STUDIO · LIVE",
    "ctaHref": "#contact",
    "ctaText": "Contact",
    "jsonld": "<script type=\"application/ld+json\">\r\n{\r\n  \"@context\": \"https://schema.org\",\r\n  \"@graph\": [\r\n    {\r\n      \"@type\": \"WebSite\",\r\n      \"@id\": \"https://soboof.com/#website\",\r\n      \"name\": \"Soboof\",\r\n      \"url\": \"https://soboof.com/\",\r\n      \"description\": \"Soboof is a design studio in Leeuwarden working in 3D, graphics and fabrication: mirrored sculpture, hand-printed linocut and two free design tools.\",\r\n      \"inLanguage\": \"en\",\r\n      \"publisher\": {\r\n        \"@id\": \"https://soboof.com/#studio\"\r\n      }\r\n    },\r\n    {\r\n      \"@type\": \"Organization\",\r\n      \"@id\": \"https://soboof.com/#studio\",\r\n      \"name\": \"Soboof\",\r\n      \"url\": \"https://soboof.com/\",\r\n      \"description\": \"A design studio in Leeuwarden working in 3D, graphics and fabrication, making work to be built with, not just bought.\",\r\n      \"logo\": \"https://soboof.com/assets/img/soboof-logo.svg\",\r\n      \"image\": \"https://soboof.com/assets/img/og/index.jpg\",\r\n      \"email\": \"support@soboof.com\",\r\n      \"founder\": {\r\n        \"@type\": \"Person\",\r\n        \"name\": \"Soby Farahat\",\r\n        \"alternateName\": \"Soboof\",\r\n        \"jobTitle\": \"Artist and designer\",\r\n        \"url\": \"https://soboof.com/about/\",\r\n        \"email\": \"support@soboof.com\",\r\n        \"address\": {\r\n          \"@type\": \"PostalAddress\",\r\n          \"addressLocality\": \"Leeuwarden\",\r\n          \"addressCountry\": \"NL\"\r\n        },\r\n        \"sameAs\": [\r\n          \"https://www.instagram.com/soboof/\",\r\n          \"https://www.linkedin.com/in/soboof\",\r\n          \"https://www.facebook.com/sobooof\"\r\n        ]\r\n      },\r\n      \"address\": {\r\n        \"@type\": \"PostalAddress\",\r\n        \"addressLocality\": \"Leeuwarden\",\r\n        \"addressCountry\": \"NL\"\r\n      },\r\n      \"knowsAbout\": [\r\n        \"Ayeneh-Kari mirror mosaic\",\r\n        \"Geometric sculpture\",\r\n        \"Polyhedra\",\r\n        \"Johnson solids\",\r\n        \"3D printing\",\r\n        \"Procedural modeling\",\r\n        \"Parametric design\",\r\n        \"Linocut printmaking\",\r\n        \"Relief printing\",\r\n        \"Graphic design\",\r\n        \"Earthbag building\"\r\n      ],\r\n      \"sameAs\": [\r\n        \"https://www.instagram.com/soboof/\",\r\n        \"https://www.linkedin.com/in/soboof\",\r\n        \"https://www.facebook.com/sobooof\"\r\n      ]\r\n    },\r\n    {\r\n      \"@type\": \"SoftwareApplication\",\r\n      \"name\": \"Pythagoras Engine\",\r\n      \"url\": \"https://pythagorasengine.com/\",\r\n      \"description\": \"A free procedural polyhedron builder in the browser: snap tetrahedra, prisms, cupolas and Johnson solids face to face, grow modular 3D forms and export them.\",\r\n      \"applicationCategory\": \"DesignApplication\",\r\n      \"operatingSystem\": \"Web browser\",\r\n      \"isAccessibleForFree\": true,\r\n      \"keywords\": \"polyhedron builder, Johnson solids, polyhedra generator, procedural 3D modeling, modular 3D design, 3D printing\",\r\n      \"creator\": {\r\n        \"@id\": \"https://soboof.com/#studio\"\r\n      }\r\n    },\r\n    {\r\n      \"@type\": \"CreativeWorkSeries\",\r\n      \"@id\": \"https://soboof.com/mirbreak/#series\",\r\n      \"name\": \"Mirbreak\",\r\n      \"url\": \"https://soboof.com/mirbreak/\",\r\n      \"creator\": {\r\n        \"@id\": \"https://soboof.com/#studio\"\r\n      }\r\n    },\r\n    {\r\n      \"@type\": \"CreativeWorkSeries\",\r\n      \"@id\": \"https://soboof.com/printing-lab/#death-culture\",\r\n      \"name\": \"Death Culture\",\r\n      \"url\": \"https://soboof.com/printing-lab/\",\r\n      \"creator\": {\r\n        \"@id\": \"https://soboof.com/#studio\"\r\n      }\r\n    },\r\n    {\r\n      \"@type\": \"SoftwareApplication\",\r\n      \"name\": \"SuperAdobe Generator\",\r\n      \"url\": \"https://soboof.com/superadobe-generator/\",\r\n      \"description\": \"A free, open-source earthbag dome designer and material calculator: lay out domes, vaults and cylinders, watch them rise course by course, and get the sack, wire, fill and plaster they need.\",\r\n      \"applicationCategory\": \"DesignApplication\",\r\n      \"operatingSystem\": \"Web browser\",\r\n      \"isAccessibleForFree\": true,\r\n      \"keywords\": \"earthbag dome calculator, superadobe dome design, earthbag building calculator, procedural architecture, compressed earth dome\",\r\n      \"creator\": {\r\n        \"@id\": \"https://soboof.com/#studio\"\r\n      }\r\n    }\r\n  ]\r\n}\r\n</script>",
    "extraOg": [],
    "ogType": "website",
    "url": "/",
    "ogCardAlt": "The Soboof logo beside a glossy purple 3D figure, with the line: a design studio working in 3D, graphics and fabrication"
  },
  "mirbreak": {
    "out": "mirbreak/index.html",
    "title": "Mirbreak: Geometric Mirror Sculptures by Soboof",
    "desc": "Faceted mirror sculptures built from triangles: hand-cut Ayeneh-Kari, the Persian mirror mosaic UNESCO listed in 2025, on modular 3D-printed polyhedral bodies.",
    "canonical": "https://soboof.com/mirbreak/",
    "ogImage": "https://soboof.com/assets/img/space-fox-01.jpg",
    "ogAlt": "Space Fox, a geometric mirror fox sculpture by Soboof",
    "css": "mirbreak.css",
    "current": "MIRBREAK",
    "sys": "SOBOOF · STUDIO · LIVE",
    "ctaHref": "#contact",
    "ctaText": "Contact",
    "jsonld": "<script type=\"application/ld+json\">\r\n{\r\n  \"@context\": \"https://schema.org\",\r\n  \"@graph\": [\r\n    {\r\n      \"@type\": \"CreativeWorkSeries\",\r\n      \"@id\": \"https://soboof.com/mirbreak/#series\",\r\n      \"name\": \"Mirbreak\",\r\n      \"url\": \"https://soboof.com/mirbreak/\",\r\n      \"description\": \"Geometric mirror sculptures: hand-cut Ayeneh-Kari tiles, the Persian mirror mosaic on UNESCO’s heritage list since 2025, on modular 3D-printed polyhedral bodies. Each triangular face holds a fragment of the room.\",\r\n      \"image\": [\r\n        \"https://soboof.com/assets/img/og/mirbreak.jpg\",\r\n        \"https://soboof.com/assets/img/space-fox-01.jpg\"\r\n      ],\r\n      \"inLanguage\": \"en\",\r\n      \"genre\": [\r\n        \"Sculpture\",\r\n        \"Geometric abstraction\",\r\n        \"Mathematical art\"\r\n      ],\r\n      \"artMedium\": \"Hand-cut mirror on 3D-printed PLA\",\r\n      \"keywords\": \"geometric mirror sculpture, faceted sculpture, polyhedral sculpture, low poly sculpture, Ayeneh-Kari, Persian mirror mosaic, 3D-printed sculpture, mathematical art\",\r\n      \"creator\": {\r\n        \"@type\": \"Person\",\r\n        \"name\": \"Soby Farahat\",\r\n        \"alternateName\": \"Soboof\",\r\n        \"jobTitle\": \"Artist and designer\",\r\n        \"url\": \"https://soboof.com/about/\",\r\n        \"email\": \"support@soboof.com\",\r\n        \"address\": {\r\n          \"@type\": \"PostalAddress\",\r\n          \"addressLocality\": \"Leeuwarden\",\r\n          \"addressCountry\": \"NL\"\r\n        },\r\n        \"sameAs\": [\r\n          \"https://www.instagram.com/soboof/\",\r\n          \"https://www.linkedin.com/in/soboof\",\r\n          \"https://www.facebook.com/sobooof\"\r\n        ]\r\n      },\r\n      \"publisher\": {\r\n        \"@id\": \"https://soboof.com/#studio\"\r\n      }\r\n    },\r\n    {\r\n      \"@type\": \"BreadcrumbList\",\r\n      \"itemListElement\": [\r\n        {\r\n          \"@type\": \"ListItem\",\r\n          \"position\": 1,\r\n          \"name\": \"Soboof\",\r\n          \"item\": \"https://soboof.com/\"\r\n        },\r\n        {\r\n          \"@type\": \"ListItem\",\r\n          \"position\": 2,\r\n          \"name\": \"Mirbreak\",\r\n          \"item\": \"https://soboof.com/mirbreak/\"\r\n        }\r\n      ]\r\n    }\r\n  ]\r\n}\r\n</script>",
    "extraOg": [],
    "ogType": "website",
    "url": "/mirbreak/",
    "ogCardAlt": "The Mirbreak page: a gold bird of faceted triangles beside the line Think in triangles. Bring in the light."
  },
  "printing-lab": {
    "out": "printing-lab/index.html",
    "title": "Hand Press Lab: Live Linocut Printing Kiosk | Soboof",
    "desc": "A travelling hand-printing kiosk by Soboof. Its current project, Death Culture, prints carved linocut stamps live on site, with visitors helping compose each sheet.",
    "canonical": "https://soboof.com/printing-lab/",
    "ogImage": "https://soboof.com/assets/img/death-culture/death-culture-og.jpg",
    "ogAlt": "Death Culture: linocut print of a cypress, bird and mountains by Soboof",
    "css": "printing-lab.css",
    "current": "PRINTING_LAB",
    "sys": "HAND PRESS LAB · 25 PRINTS · ONGOING",
    "ctaHref": "index.html#contact",
    "ctaText": "Contact",
    "jsonld": "<script type=\"application/ld+json\">\r\n{\r\n  \"@context\": \"https://schema.org\",\r\n  \"@graph\": [\r\n    {\r\n      \"@type\": [\r\n        \"CreativeWorkSeries\",\r\n        \"VisualArtwork\"\r\n      ],\r\n      \"name\": \"Death Culture\",\r\n      \"url\": \"https://soboof.com/printing-lab/\",\r\n      \"description\": \"An ongoing hand-printing kiosk performance. Linocut stamps of cypress, dogs, birds of prey and mountains are printed on site, with visitors placing the body bags on the paper.\",\r\n      \"image\": [\r\n        \"https://soboof.com/assets/img/og/printing-lab.jpg\",\r\n        \"https://soboof.com/assets/img/death-culture/death-culture-og.jpg\",\r\n        \"https://soboof.com/assets/img/death-culture/death-culture-01.jpg\",\r\n        \"https://soboof.com/assets/img/death-culture/sky-bodybags-09.jpg\"\r\n      ],\r\n      \"creator\": [\r\n        {\r\n          \"@type\": \"Person\",\r\n          \"name\": \"Soby Farahat\",\r\n          \"alternateName\": \"Soboof\",\r\n          \"jobTitle\": \"Artist and designer\",\r\n          \"url\": \"https://soboof.com/about/\",\r\n          \"email\": \"support@soboof.com\",\r\n          \"address\": {\r\n            \"@type\": \"PostalAddress\",\r\n            \"addressLocality\": \"Leeuwarden\",\r\n            \"addressCountry\": \"NL\"\r\n          },\r\n          \"sameAs\": [\r\n            \"https://www.instagram.com/soboof/\",\r\n            \"https://www.linkedin.com/in/soboof\",\r\n            \"https://www.facebook.com/sobooof\"\r\n          ]\r\n        },\r\n        {\r\n          \"@type\": \"Person\",\r\n          \"name\": \"Ju Bergman\",\r\n          \"jobTitle\": \"Artist\"\r\n        }\r\n      ],\r\n      \"artform\": \"Printmaking\",\r\n      \"artMedium\": \"Relief print (linocut) on paper\",\r\n      \"artworkSurface\": \"Paper\",\r\n      \"genre\": [\r\n        \"Graphic design\",\r\n        \"Political art\"\r\n      ],\r\n      \"inLanguage\": \"en\",\r\n      \"keywords\": \"linocut, relief print, live printing, hand printing, block printing, print as protest, graphic design, political art, Iran, cypress, body bags\",\r\n      \"@id\": \"https://soboof.com/printing-lab/#death-culture\",\r\n      \"publisher\": {\r\n        \"@id\": \"https://soboof.com/#studio\"\r\n      }\r\n    },\r\n    {\r\n      \"@type\": \"BreadcrumbList\",\r\n      \"itemListElement\": [\r\n        {\r\n          \"@type\": \"ListItem\",\r\n          \"position\": 1,\r\n          \"name\": \"Soboof\",\r\n          \"item\": \"https://soboof.com/\"\r\n        },\r\n        {\r\n          \"@type\": \"ListItem\",\r\n          \"position\": 2,\r\n          \"name\": \"Hand Press Lab\",\r\n          \"item\": \"https://soboof.com/printing-lab/\"\r\n        }\r\n      ]\r\n    }\r\n  ]\r\n}\r\n</script>",
    "extraOg": [],
    "ogType": "article",
    "url": "/printing-lab/",
    "ogCardAlt": "The Hand Press Lab page: its title on a torn yellow band over a linocut print of jagged white mountains"
  },
  "workshop": {
    "out": "workshop/index.html",
    "title": "Creatieve Workshop Leeuwarden: Mirror Mosaic | Soboof",
    "desc": "Learn Ayeneh-Kari, the Persian mirror mosaic UNESCO listed in 2025, and build your own geometric mirror sculpture. Two levels, in English, 6 to 8 people, Leeuwarden.",
    "canonical": "https://soboof.com/workshop/",
    "ogImage": "https://soboof.com/assets/img/abstract-table-lamp-01.jpg",
    "ogAlt": "Abstract table lamp built from mirrored modular blocks",
    "css": "workshop.css",
    "current": "WORKSHOP",
    "sys": "WORKSHOP · BOOKINGS OPEN",
    "ctaHref": "#book",
    "ctaText": "Book a slot",
    "jsonld": "<script type=\"application/ld+json\">\r\n{\r\n  \"@context\": \"https://schema.org\",\r\n  \"@graph\": [\r\n    {\r\n      \"@type\": \"Course\",\r\n      \"name\": \"Creatieve Workshop: Ayeneh-Kari mirror mosaic and Mirbreak\",\r\n      \"description\": \"A two-level creative workshop in Leeuwarden: learn Ayeneh-Kari, the Persian mirror mosaic craft UNESCO listed in 2025, then build your own geometric mirror sculpture. In English, 6 to 8 participants.\",\r\n      \"url\": \"https://soboof.com/workshop/\",\r\n      \"image\": \"https://soboof.com/assets/img/og/workshop.jpg\",\r\n      \"provider\": {\r\n        \"@id\": \"https://soboof.com/#studio\"\r\n      },\r\n      \"inLanguage\": \"en\",\r\n      \"educationalLevel\": \"Beginner to intermediate\",\r\n      \"teaches\": [\r\n        \"Ayeneh-Kari mirror mosaic\",\r\n        \"Mirror cutting\",\r\n        \"Modular geometric construction\",\r\n        \"Geometric sculpture\"\r\n      ],\r\n      \"keywords\": \"creatieve workshop Leeuwarden, workshop Leeuwarden, mirror mosaic workshop, mozaiek workshop, spiegel workshop, Ayeneh-Kari workshop, geometric sculpture workshop, Friesland\",\r\n      \"hasCourseInstance\": {\r\n        \"@type\": \"CourseInstance\",\r\n        \"courseMode\": \"onsite\",\r\n        \"maximumAttendeeCapacity\": 8,\r\n        \"inLanguage\": \"en\",\r\n        \"location\": {\r\n          \"@type\": \"Place\",\r\n          \"name\": \"Soboof studio\",\r\n          \"address\": {\r\n            \"@type\": \"PostalAddress\",\r\n            \"addressLocality\": \"Leeuwarden\",\r\n            \"addressCountry\": \"NL\"\r\n          }\r\n        }\r\n      }\r\n    },\r\n    {\r\n      \"@type\": \"BreadcrumbList\",\r\n      \"itemListElement\": [\r\n        {\r\n          \"@type\": \"ListItem\",\r\n          \"position\": 1,\r\n          \"name\": \"Soboof\",\r\n          \"item\": \"https://soboof.com/\"\r\n        },\r\n        {\r\n          \"@type\": \"ListItem\",\r\n          \"position\": 2,\r\n          \"name\": \"Workshop\",\r\n          \"item\": \"https://soboof.com/workshop/\"\r\n        }\r\n      ]\r\n    }\r\n  ]\r\n}\r\n</script>",
    "extraOg": [],
    "ogType": "website",
    "url": "/workshop/",
    "ogCardAlt": "The workshop page: Make your own mirror sculpture, beside a card for Ayeneh-Kari, Persian mirror mosaic"
  },
  "about": {
    "out": "about/index.html",
    "title": "About Soboof: Soby Farahat, 3D and Graphic Designer",
    "desc": "Soboof is a humanity-centered design studio in Leeuwarden, run by Soby Farahat: geometric mirror sculpture, linocut printmaking and two free browser design tools.",
    "canonical": "https://soboof.com/about/",
    "ogImage": "https://soboof.com/assets/img/adam-01.jpg",
    "ogAlt": "Adam, a mirrored sculpture by Soby Farahat",
    "css": "about.css",
    "current": null,
    "sys": "IDENTITY · ACTIVE",
    "ctaHref": "#contact",
    "ctaText": "Contact",
    "jsonld": "<script type=\"application/ld+json\">\r\n{\r\n  \"@context\": \"https://schema.org\",\r\n  \"@graph\": [\r\n    {\r\n      \"@type\": \"AboutPage\",\r\n      \"name\": \"About Soboof\",\r\n      \"url\": \"https://soboof.com/about/\",\r\n      \"image\": \"https://soboof.com/assets/img/og/about.jpg\",\r\n      \"isPartOf\": {\r\n        \"@id\": \"https://soboof.com/#website\"\r\n      },\r\n      \"inLanguage\": \"en\",\r\n      \"mainEntity\": {\r\n        \"@type\": \"Person\",\r\n        \"name\": \"Soby Farahat\",\r\n        \"alternateName\": \"Soboof\",\r\n        \"jobTitle\": \"Artist and designer\",\r\n        \"url\": \"https://soboof.com/about/\",\r\n        \"email\": \"support@soboof.com\",\r\n        \"address\": {\r\n          \"@type\": \"PostalAddress\",\r\n          \"addressLocality\": \"Leeuwarden\",\r\n          \"addressCountry\": \"NL\"\r\n        },\r\n        \"sameAs\": [\r\n          \"https://www.instagram.com/soboof/\",\r\n          \"https://www.linkedin.com/in/soboof\",\r\n          \"https://www.facebook.com/sobooof\"\r\n        ],\r\n        \"knowsAbout\": [\r\n          \"Ayeneh-Kari mirror mosaic\",\r\n          \"Geometric sculpture\",\r\n          \"Polyhedra\",\r\n          \"Johnson solids\",\r\n          \"3D printing\",\r\n          \"Procedural modeling\",\r\n          \"Parametric design\",\r\n          \"Linocut printmaking\",\r\n          \"Relief printing\",\r\n          \"Graphic design\",\r\n          \"Earthbag building\"\r\n        ],\r\n        \"worksFor\": {\r\n          \"@id\": \"https://soboof.com/#studio\"\r\n        }\r\n      }\r\n    },\r\n    {\r\n      \"@type\": \"BreadcrumbList\",\r\n      \"itemListElement\": [\r\n        {\r\n          \"@type\": \"ListItem\",\r\n          \"position\": 1,\r\n          \"name\": \"Soboof\",\r\n          \"item\": \"https://soboof.com/\"\r\n        },\r\n        {\r\n          \"@type\": \"ListItem\",\r\n          \"position\": 2,\r\n          \"name\": \"About\",\r\n          \"item\": \"https://soboof.com/about/\"\r\n        }\r\n      ]\r\n    }\r\n  ]\r\n}\r\n</script>",
    "extraOg": [],
    "ogType": "profile",
    "url": "/about/",
    "ogCardAlt": "The About page: Soby Farahat, design studio for 3D, graphics and fabrication"
  }
};
