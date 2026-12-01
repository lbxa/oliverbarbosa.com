/** Portfolio copy migrated from v1/src/pages/index.astro. */
export type PortfolioImage = {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
};

export type ProjectImage = PortfolioImage & {
  readonly legend?: PortfolioImage;
};

export type Project = {
  readonly id: string;
  readonly shortTitle: string;
  readonly title: string;
  readonly tagline: string;
  readonly report?: {
    readonly title: string;
    readonly description: string;
    readonly url: string;
  };
  readonly sections: readonly {
    readonly title: string;
    readonly items: readonly string[];
  }[];
  readonly images: readonly ProjectImage[];
  readonly windowSize: { readonly w: number; readonly h: number };
};

// Stable IDs also identify desktop windows and saved icon positions.
export const projects: readonly Project[] = [
  {
    "id": "parramatta-light-rail",
    "shortTitle": "Light Rail Yard",
    "title": "Contaminated Parramatta Light Rail Yard Solution",
    "tagline": "Geotechnical processes",
    "sections": [
      {
        "title": "What",
        "items": [
          "Designed a remediation strategy for the contaminated site in Camellia, NSW, intended for a light rail stabling yard and maintenance facility.",
          "Designed a concrete water tank to supply future residential developments and provide emergency fire support.",
          "Conceptualised a detailed design of retaining walls and a 33-pile foundation system socketed into shale bedrock."
        ]
      },
      {
        "title": "How",
        "items": [
          "Screened 15+ remediation technologies via FRTR guidelines and cost-benefit analysis.",
          "Modelled tank geometry through sketches; calculated flexural capacity and added horizontal stiffeners to ensure stability without thickening walls.",
          "Calculated lateral earth pressures, verified wall deflection, and designed 33 bored piles with end-bearing into shale."
        ]
      },
      {
        "title": "Result",
        "items": [
          "Recommended Monitored Natural Attenuation (MNA) for lowest cost and minimal site disturbance.",
          "Delivered a water tank with 451.7 kN/m moment capacity while reducing wall thickness and construction costs.",
          "Designed a pile system supporting a 48 MN vertical load with settlement under 4 mm, using a hexagonal grid for even load distribution."
        ]
      }
    ],
    "images": [
      {
        "src": "/assets/pdf-images/page01_image03.png",
        "alt": "Contaminant plume maps for Camellia site",
        "legend": {
          "src": "/assets/pdf-images/page01_image02.png",
          "alt": "Contaminant legend for groundwater, chloroform, carbon tetrachloride, and hexavalent chromium",
          "width": 254,
          "height": 110
        },
        "width": 898,
        "height": 353
      },
      {
        "src": "/assets/pdf-images/page01_image04.png",
        "alt": "Conceptual site model for contamination exposure pathways",
        "legend": {
          "src": "/assets/pdf-images/page01_image05.png",
          "alt": "Exposure pathway symbol legend",
          "width": 375,
          "height": 150
        },
        "width": 820,
        "height": 552
      },
      {
        "src": "/assets/pdf-images/page02_image01.jpg",
        "alt": "Hand sketch of concrete water tank geometry",
        "width": 615,
        "height": 359
      },
      {
        "src": "/assets/pdf-images/page02_image02.png",
        "alt": "Bored pile spacing and arrangement diagram",
        "width": 400,
        "height": 372
      },
      {
        "src": "/assets/pdf-images/page02_image03.png",
        "alt": "Remediation option assessment matrix",
        "width": 593,
        "height": 292
      },
      {
        "src": "/assets/pdf-images/page02_image04.png",
        "alt": "Foundation and soil profile diagram",
        "width": 668,
        "height": 388
      },
      {
        "src": "/assets/pdf-images/page02_image05.png",
        "alt": "Engineering drawing for tank and site details",
        "width": 965,
        "height": 689
      }
    ],
    "windowSize": {
      "w": 600,
      "h": 620
    }
  },
  {
    "id": "olivers-bridge",
    "shortTitle": "Samatha Riley Bridge",
    "title": "Samatha Riley Bridge",
    "tagline": "Structural design",
    "report": {
      "title": "Engineering Report",
      "description": "85 Samantha Riley Drive Pedestrian Bridge Concept",
      "url": "/assets/samantha-riley-bridge-engineering-report.pdf"
    },
    "sections": [
      {
        "title": "What",
        "items": [
          "Identified a local location that needed a pedestrian bridge: 85 Samantha Riley Drive.",
          "Sketched initial pedestrian bridge designs on paper.",
          "Developed an initial concept suited to the location, then designed a second concept that is safer and stronger.",
          "Created renders for architectural designs.",
          "Reached out to the Hills Shire for feedback and redesigned the bridge."
        ]
      },
      {
        "title": "How",
        "items": [
          "Used SpaceGass to design both bridge concepts.",
          "Applied AS3600 and AS4100 for section design and the general structural design.",
          "Generated Linear Static Analysis and Buckling Analysis.",
          "Used Fusion 360 for architectural renders.",
          "Communicated via email and call with Tony Napoli from the Hills Shire Council."
        ]
      },
      {
        "title": "Result",
        "items": [
          "Achieved structural stability with appropriate sections, including 200 × 26 EA and 400 × 16 SHS.",
          "Conceptualised a needed pedestrian bridge for Samantha Riley Drive, where pedestrians currently have limited crossing options.",
          "Successfully created a concept pedestrian bridge with the guide of the local council."
        ]
      }
    ],
    "images": [
      {
        "src": "/assets/olivers-bridge-site-1.png",
        "alt": "Samantha Riley Drive site view",
        "width": 1269,
        "height": 836
      },
      {
        "src": "/assets/olivers-bridge-site-2.png",
        "alt": "Samantha Riley Drive road view",
        "width": 609,
        "height": 430
      },
      {
        "src": "/assets/olivers-bridge-site-3.png",
        "alt": "Samantha Riley Drive footpath view",
        "width": 949,
        "height": 669
      },
      {
        "src": "/assets/olivers-bridge-site-4.png",
        "alt": "Samantha Riley Drive crossing view",
        "width": 1008,
        "height": 827
      },
      {
        "src": "/assets/olivers-bridge-analysis-1.png",
        "alt": "Bridge analysis model result one",
        "width": 1762,
        "height": 863
      },
      {
        "src": "/assets/olivers-bridge-analysis-2.png",
        "alt": "Bridge analysis model result two",
        "width": 1756,
        "height": 865
      },
      {
        "src": "/assets/olivers-bridge-design-1.png",
        "alt": "Bridge structural design elevation",
        "width": 1755,
        "height": 623
      },
      {
        "src": "/assets/olivers-bridge-design-2.png",
        "alt": "Bridge truss design elevation",
        "width": 1752,
        "height": 673
      },
      {
        "src": "/assets/olivers-bridge-detail-1.png",
        "alt": "Bridge structural connection detail",
        "width": 1767,
        "height": 857
      },
      {
        "src": "/assets/olivers-bridge-detail-2.png",
        "alt": "Bridge ramp and railing detail",
        "width": 1605,
        "height": 844
      },
      {
        "src": "/assets/olivers-bridge-concept-1.png",
        "alt": "First structural concept for Samatha Riley Bridge",
        "width": 1761,
        "height": 855
      },
      {
        "src": "/assets/olivers-bridge-concept-2.png",
        "alt": "Second structural concept for Samatha Riley Bridge",
        "width": 1753,
        "height": 856
      },
      {
        "src": "/assets/olivers-bridge-render-site.png",
        "alt": "Rendered pedestrian bridge at Samantha Riley Drive",
        "width": 1672,
        "height": 941
      },
      {
        "src": "/assets/olivers-bridge-render-aerial.png",
        "alt": "Aerial render of the redesigned pedestrian bridge",
        "width": 1520,
        "height": 722
      },
      {
        "src": "/assets/olivers-bridge-render-ramp.png",
        "alt": "Rendered ramp approach to the redesigned pedestrian bridge",
        "width": 1520,
        "height": 722
      },
      {
        "src": "/assets/olivers-bridge-render-oculus.png",
        "alt": "View through a circular opening in the redesigned pedestrian bridge",
        "width": 1520,
        "height": 722
      },
      {
        "src": "/assets/olivers-bridge-render-interior.png",
        "alt": "Interior render of the redesigned pedestrian bridge",
        "width": 1520,
        "height": 722
      },
      {
        "src": "/assets/olivers-bridge-render-underdeck.png",
        "alt": "Underside render of the redesigned pedestrian bridge",
        "width": 1520,
        "height": 722
      },
      {
        "src": "/assets/olivers-bridge-render-aerial-duplicate.png",
        "alt": "Aerial overview render of the redesigned pedestrian bridge",
        "width": 1520,
        "height": 722
      },
      {
        "src": "/assets/olivers-bridge-render-portal.png",
        "alt": "Portal view through the redesigned pedestrian bridge",
        "width": 1520,
        "height": 722
      }
    ],
    "windowSize": {
      "w": 600,
      "h": 620
    }
  },
  {
    "id": "revit-designs",
    "shortTitle": "Revit Designs",
    "title": "House and Complex Revit Designs",
    "tagline": "Revit and construction documentation",
    "sections": [
      {
        "title": "What",
        "items": [
          "Completed a residential house design at 10 Flinders Street, including site plan, floor plans, elevations, and room schedules.",
          "Designed a multi-building community residential project at 22-25 Rothschild Ave, Rosebery, NSW.",
          "Compiled Revit 2025 sheet documentation for both designs."
        ]
      },
      {
        "title": "How",
        "items": [
          "Built 3D models of apartments and community centre using Autodesk Revit.",
          "Applied AS1100 material patterns and line weights for construction documentation.",
          "Produced cover pages, site plans, floor plans, north/south/east/west elevations, sections, room schedules, and quantity takeoffs."
        ]
      },
      {
        "title": "Result",
        "items": [
          "Demonstrated proficiency in Revit worksharing, clash detection, sheet management, and AS1100 drafting standards.",
          "Built skills directly transferable to a trainee drafter role using AutoCAD or 12D."
        ]
      }
    ],
    "images": [
      {
        "src": "/assets/pdf-images/page03_image04.png",
        "alt": "Revit model of the residential complex",
        "width": 652,
        "height": 462
      },
      {
        "src": "/assets/pdf-images/page03_image01.png",
        "alt": "Residential house Revit front render",
        "width": 543,
        "height": 288
      },
      {
        "src": "/assets/pdf-images/page03_image02.png",
        "alt": "Residential kitchen Revit render",
        "width": 281,
        "height": 232
      },
      {
        "src": "/assets/pdf-images/page03_image03.png",
        "alt": "Formal lounge Revit render",
        "width": 282,
        "height": 231
      },
      {
        "src": "/assets/pdf-images/page03_image05.png",
        "alt": "Community centre Revit exterior render",
        "width": 405,
        "height": 197
      },
      {
        "src": "/assets/pdf-images/page03_image06.png",
        "alt": "Residential floor plan documentation",
        "width": 369,
        "height": 384
      },
      {
        "src": "/assets/pdf-images/page03_image07.png",
        "alt": "Revit site and documentation sheet",
        "width": 571,
        "height": 387
      },
      {
        "src": "/assets/pdf-images/page03_image08.png",
        "alt": "Apartment building section drawing",
        "width": 609,
        "height": 398
      }
    ],
    "windowSize": {
      "w": 600,
      "h": 620
    }
  },
  {
    "id": "morphing-airfoil",
    "shortTitle": "Morphing Airfoil",
    "title": "Morphing Airfoil",
    "tagline": "Mechanical prototype and testing",
    "sections": [
      {
        "title": "What",
        "items": [
          "Designed and manufactured a morphing airfoil with a compliant acrylic mechanism and NACA 0015 airfoil.",
          "Responsible for compliant mechanism design, leading edge CAD, problem statement, and reports."
        ]
      },
      {
        "title": "How",
        "items": [
          "Selected NACA 0015 for 15% thickness, balancing structural rigidity and lift/drag ratio.",
          "Used CAD tools, including extrude cut and insert curve through XYZ points, to model the airfoil and compliant ribs.",
          "Programmed Arduino with simple loop-based angle inputs, without a manual knob, for fast testing."
        ]
      },
      {
        "title": "Result",
        "items": [
          "Wind tunnel testing confirmed the morphed configuration achieved higher lift-to-drag ratio than the non-morphed configuration, validating Bernoulli's principle.",
          "Delivered a lightweight, functional morphing wing tested in a 300 mm x 300 mm wind tunnel with measurable lift/drag data."
        ]
      }
    ],
    "images": [
      {
        "src": "/assets/pdf-images/page04_image03.jpg",
        "alt": "Morphing airfoil prototype mounted for testing",
        "width": 807,
        "height": 605
      },
      {
        "src": "/assets/pdf-images/page04_image06.png",
        "alt": "Completed morphing airfoil prototype",
        "width": 380,
        "height": 213
      },
      {
        "src": "/assets/pdf-images/page04_image01.png",
        "alt": "CAD model of NACA 0015 airfoil",
        "width": 306,
        "height": 203
      },
      {
        "src": "/assets/pdf-images/page04_image02.png",
        "alt": "CAD model of compliant airfoil mechanism",
        "width": 315,
        "height": 203
      },
      {
        "src": "/assets/pdf-images/page04_image04.jpg",
        "alt": "Wind tunnel testing setup for morphing airfoil",
        "width": 351,
        "height": 345
      },
      {
        "src": "/assets/pdf-images/page04_image05.png",
        "alt": "Arduino code used for airfoil testing",
        "width": 437,
        "height": 435
      }
    ],
    "windowSize": {
      "w": 600,
      "h": 620
    }
  }
];
