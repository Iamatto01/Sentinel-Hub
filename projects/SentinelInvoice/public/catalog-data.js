/**
 * Sentinel Automated Invoice - Complete School & Trophy Catalogue Data
 * Source: 24-Page Official School & Trophy Catalog (Medals, Plaques, Trophies, Crystals)
 * Currency: Ringgit Malaysia (RM)
 * Updated with exact Gold/Silver/Bronze varieties, ribbon choices, and Size A/B/C pricing tiers.
 */

export const CATALOG_CATEGORIES = [
  { id: 'all', name: 'Semua Katalog (All)', icon: '📦' },
  { id: 'acrylic-medal', name: 'Medal Akrilik (Acrylic Medal)', icon: '🌟' },
  { id: 'metal-medal', name: 'Medal Besi (Metal Medal)', icon: '🥇' },
  { id: 'plastic-medal', name: 'Medal Plastik & Stand', icon: '🥉' },
  { id: 'acrylic-stand', name: 'Acrylic Stand Medal', icon: '🏆' },
  { id: 'souvenir-stand', name: 'Souvenir Stand & Songket', icon: '🎖️' },
  { id: 'stand-medal', name: 'Stand Medal (Piala Tapak)', icon: '🏅' },
  { id: 'wood-plaque', name: 'Plak Kayu (Wood Plaque)', icon: '🪵' },
  { id: 'velvet-box', name: 'Kotak Baldu & Songket Box', icon: '🎁' },
  { id: 'trophy', name: 'Piala Sukan (Cup & Trophies)', icon: '🏆' },
  { id: 'big-trophy', name: 'Piala Gergasi & Alloy Pewter', icon: '👑' },
  { id: 'acrylic-trophy', name: 'Trofi Akrilik Moden', icon: '✨' },
  { id: 'crystal-box', name: 'Kotak Kaca & Kristal Eksklusif', icon: '💎' },
];

export const CATALOG_PRODUCTS = [
  {
    "id": "acr-001",
    "code": "ACR-MEDAL",
    "name": "Colourful Acrylic Medal (Custom Die-Cut)",
    "category": "acrylic-medal",
    "categoryName": "Medal Akrilik",
    "page": 1,
    "defaultPrice": 7.5,
    "priceTiers": [
      {
        "min": 100,
        "max": 299,
        "price": 7.5,
        "label": "100 - 300 pcs: RM 7.50"
      },
      {
        "min": 300,
        "max": 499,
        "price": 6.5,
        "label": "300 - 500 pcs: RM 6.50"
      },
      {
        "min": 500,
        "max": 99999,
        "price": 5.5,
        "label": "500+ pcs: RM 5.50"
      }
    ],
    "size": "70mm x 70mm (Tebal 5mm)",
    "description": "Bentuk tersuai (Custom Shape/Die-Cut), Cetakan UV Full Colour, Tebal 5mm berkualiti tinggi.",
    "badge": "Best Seller",
    "lanyardOptions": [
      "Lanyard Corak Tradisional Hijau/Kuning",
      "Lanyard Songket Hitam Emas",
      "Lanyard Jalur Gemilang / Sukan",
      "Lanyard KRS / Pengakap / Uniform",
      "Lanyard Custom Bercetak (+RM 1.50)"
    ],
    "themes": [
      "Kejohanan Olahraga Tahunan",
      "Sukaneka Prasekolah / Taska",
      "Mahrajan Agama / Memanah",
      "Kejohanan Karom / Catur / Futsal",
      "Jom Rentas Desa / Fun Run Finisher",
      "Custom Logo Sekolah"
    ]
  },
  {
    "id": "chg-205",
    "code": "CHG 205",
    "name": "Medal Besi Bintang Melingkar (Star Border)",
    "category": "metal-medal",
    "categoryName": "Medal Besi",
    "page": 2,
    "defaultPrice": 5.8,
    "ribbonPricing": {
      "Normal Ribbon (Reben Biasa)": 5.8,
      "Colourful Ribbon (Reben Corak Berwarna)": 7.5
    },
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "description": "Medal besi padu motif bintang keliling dengan ruang pelekat logo tengah.",
    "badge": "Pilihan Popular"
  },
  {
    "id": "chg-208",
    "code": "CHG 208",
    "name": "Medal Besi Bunga Matahari (Sunflower Lotus)",
    "category": "metal-medal",
    "categoryName": "Medal Besi",
    "page": 2,
    "defaultPrice": 5.8,
    "ribbonPricing": {
      "Normal Ribbon (Reben Biasa)": 5.8,
      "Colourful Ribbon (Reben Corak Berwarna)": 7.5
    },
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "description": "Ukiran kelopak bunga anggun dengan rekaan tradisional."
  },
  {
    "id": "chg-209",
    "code": "CHG 209",
    "name": "Medal Besi Karangan Daun Laurel (Laurel Wreath)",
    "category": "metal-medal",
    "categoryName": "Medal Besi",
    "page": 2,
    "defaultPrice": 5.8,
    "ribbonPricing": {
      "Normal Ribbon (Reben Biasa)": 5.8,
      "Colourful Ribbon (Reben Corak Berwarna)": 7.5
    },
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "description": "Simbol kejayaan sukan tradisi dengan karangan daun laurel olimpiad."
  },
  {
    "id": "chg-211",
    "code": "CHG 211",
    "name": "Medal Besi Dua Muka (Front/Back Custom)",
    "category": "metal-medal",
    "categoryName": "Medal Besi",
    "page": 2,
    "defaultPrice": 5.8,
    "ribbonPricing": {
      "Normal Ribbon (Reben Biasa)": 5.8,
      "Colourful Ribbon (Reben Corak Berwarna)": 7.5
    },
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "description": "Medal besi bulat klasik boleh tampal sticker depan & belakang."
  },
  {
    "id": "chg-212",
    "code": "CHG 212",
    "name": "Medal Besi Kerawang Bunga Raya",
    "category": "metal-medal",
    "categoryName": "Medal Besi",
    "page": 2,
    "defaultPrice": 5.8,
    "ribbonPricing": {
      "Normal Ribbon (Reben Biasa)": 5.8,
      "Colourful Ribbon (Reben Corak Berwarna)": 7.5
    },
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "description": "Bentuk kelopak bunga mekar kemas tebal."
  },
  {
    "id": "chg-213",
    "code": "CHG 213",
    "name": "Medal Besi Perisai Sukan (Shield Shape)",
    "category": "metal-medal",
    "categoryName": "Medal Besi",
    "page": 2,
    "defaultPrice": 5.8,
    "ribbonPricing": {
      "Normal Ribbon (Reben Biasa)": 5.8,
      "Colourful Ribbon (Reben Corak Berwarna)": 7.5
    },
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "description": "Bentuk perisai gagah sesuai untuk bola sepak, silat & kejohanan berpasukan."
  },
  {
    "id": "chg-214",
    "code": "CHG 214",
    "name": "Medal Besi Kelopak Bintang 8 Penjuru",
    "category": "metal-medal",
    "categoryName": "Medal Besi",
    "page": 2,
    "defaultPrice": 5.8,
    "ribbonPricing": {
      "Normal Ribbon (Reben Biasa)": 5.8,
      "Colourful Ribbon (Reben Corak Berwarna)": 7.5
    },
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "description": "Bentuk geometri bintang moden sudut tajam eksklusif."
  },
  {
    "id": "chg-215",
    "code": "CHG 215",
    "name": "Songket Design Medal (Round Songket Border)",
    "category": "metal-medal",
    "categoryName": "Medal Besi",
    "page": 2,
    "defaultPrice": 7.0,
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "description": "Medal bercorak songket Melayu halus tradisi, tampak mahal dan mewah.",
    "badge": "Eksklusif Songket"
  },
  {
    "id": "chg-216",
    "code": "CHG 216",
    "name": "Songket Design Medal (Border Rantai Songket)",
    "category": "metal-medal",
    "categoryName": "Medal Besi",
    "page": 2,
    "defaultPrice": 7.0,
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "description": "Medal corak tenunan songket di sekeliling pinggir medal.",
    "badge": "Eksklusif Songket"
  },
  {
    "id": "chg-217",
    "code": "CHG 217",
    "name": "Medal Besi Modern Diagonal Track",
    "category": "metal-medal",
    "categoryName": "Medal Besi",
    "page": 2,
    "defaultPrice": 5.8,
    "ribbonPricing": {
      "Normal Ribbon (Reben Biasa)": 5.8,
      "Colourful Ribbon (Reben Corak Berwarna)": 7.5
    },
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "description": "Reka bentuk garisan moden sisi bertekstur premium."
  },
  {
    "id": "chg-218",
    "code": "CHG 218",
    "name": "Medal Besi Oval Sunburst & Stars",
    "category": "metal-medal",
    "categoryName": "Medal Besi",
    "page": 2,
    "defaultPrice": 5.8,
    "ribbonPricing": {
      "Normal Ribbon (Reben Biasa)": 5.8,
      "Colourful Ribbon (Reben Corak Berwarna)": 7.5
    },
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "description": "Bentuk bujur moden dengan ukiran bintang dan jalur pancaran cahaya."
  },
  {
    "id": "chg-301-01",
    "code": "CHG 301-01",
    "name": "Plastic Stand Kotak Berlian Gantung (Suspension Frame)",
    "category": "plastic-medal",
    "categoryName": "Stand Medal",
    "page": 3,
    "defaultPrice": 7.8,
    "description": "Tapak paparan medal terapung lutsinar bentuk rombus/berlian bersama kaki hitam."
  },
  {
    "id": "chg-302-01",
    "code": "CHG 302-01",
    "name": "Plastic Stand Berlian Rombus Solid",
    "category": "plastic-medal",
    "categoryName": "Stand Medal",
    "page": 3,
    "defaultPrice": 8,
    "description": "Kotak paparan medal rombus hitam berkaki anggun."
  },
  {
    "id": "hg-2021",
    "code": "HG 2021-03",
    "name": "Plastic Medal Spiral Sunburst (G/S/B)",
    "category": "plastic-medal",
    "categoryName": "Medal Plastik",
    "page": 3,
    "defaultPrice": 5,
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "description": "Medal plastik berkilat corak pusingan matahari spiral."
  },
  {
    "id": "hg-2027",
    "code": "HG 2027-03",
    "name": "Plastic Medal Track Bulat (G/S/B)",
    "category": "plastic-medal",
    "categoryName": "Medal Plastik",
    "page": 3,
    "defaultPrice": 5,
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "description": "Medal plastik ringan bulatan kemas."
  },
  {
    "id": "hg-2028",
    "code": "HG 2028-03",
    "name": "Plastic Medal Laurel Garland (G/S/B)",
    "category": "plastic-medal",
    "categoryName": "Medal Plastik",
    "page": 3,
    "defaultPrice": 5.2,
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "description": "Medal plastik dengan bingkai dedaun laurel kejayaan."
  },
  {
    "id": "hg-2073",
    "code": "HG 2073-03",
    "name": "Plastic Medal Bintang 8 Daun (G/S/B)",
    "category": "plastic-medal",
    "categoryName": "Medal Plastik",
    "page": 3,
    "defaultPrice": 5.2,
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "description": "Bentuk bintang bercabang dengan ukiran daun."
  },
  {
    "id": "hg-2075",
    "code": "HG 2075-03",
    "name": "Plastic Medal Gerigi Bunga (G/S/B)",
    "category": "plastic-medal",
    "categoryName": "Medal Plastik",
    "page": 3,
    "defaultPrice": 5.5,
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "description": "Medal plastik corak kelopak bunga gerigi berkilau emas."
  },
  {
    "id": "hg-2077",
    "code": "HG 2077-03",
    "name": "Plastic Medal Bintang Sisi (G/S/B)",
    "category": "plastic-medal",
    "categoryName": "Medal Plastik",
    "page": 3,
    "defaultPrice": 5.5,
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "description": "Medal plastik rim separuh bulan bintang mekar."
  },
  {
    "id": "ws-7039",
    "code": "WS-7039",
    "name": "Plastic Stand Plaque Tegak (120mm x 90mm)",
    "category": "plastic-medal",
    "categoryName": "Stand Medal",
    "page": 3,
    "defaultPrice": 8,
    "size": "H 120mm x W 90mm",
    "description": "Stand mini tegak sesuai untuk cenderamata meja atau sijil mini."
  },
  {
    "id": "sm-ac001",
    "code": "SM-AC001",
    "name": "Acrylic Stand Medal Api Biru/Merah (Shield Crest)",
    "category": "acrylic-stand",
    "categoryName": "Acrylic Stand Medal",
    "page": 4,
    "defaultPrice": 8.5,
    "sizeOptions": [
      {
        "name": "Saiz A (H: 235 mm x W: 78 mm)",
        "price": 8.5
      },
      {
        "name": "Saiz B (H: 215 mm x W: 78 mm)",
        "price": 8.5
      },
      {
        "name": "Saiz C (H: 195 mm x W: 78 mm)",
        "price": 8.5
      }
    ],
    "description": "Motif kobaran api moden merah emas dengan bulatan tengah untuk logo majlis.",
    "variants": [
      {
        "name": "Saiz A (H: 235 mm x W: 78 mm)",
        "size": "A",
        "price": 8.5
      },
      {
        "name": "Saiz B (H: 215 mm x W: 78 mm)",
        "size": "B",
        "price": 8.5
      },
      {
        "name": "Saiz C (H: 195 mm x W: 78 mm)",
        "size": "C",
        "price": 8.5
      }
    ]
  },
  {
    "id": "sm-ac002",
    "code": "SM-AC002",
    "name": "Acrylic Stand Sayap Merah Emas (Geometric Wing)",
    "category": "acrylic-stand",
    "categoryName": "Acrylic Stand Medal",
    "page": 4,
    "defaultPrice": 8.5,
    "sizeOptions": [
      {
        "name": "Saiz A (H: 235 mm)",
        "price": 8.5
      },
      {
        "name": "Saiz B (H: 215 mm)",
        "price": 8.5
      },
      {
        "name": "Saiz C (H: 195 mm)",
        "price": 8.5
      }
    ],
    "description": "Bentuk sayap geometri merah emas moden.",
    "variants": [
      {
        "name": "Saiz A (H: 235 mm x W: 78 mm)",
        "size": "A",
        "price": 8.5
      },
      {
        "name": "Saiz B (H: 215 mm x W: 78 mm)",
        "size": "B",
        "price": 8.5
      },
      {
        "name": "Saiz C (H: 195 mm x W: 78 mm)",
        "size": "C",
        "price": 8.5
      }
    ]
  },
  {
    "id": "sm-ac003",
    "code": "SM-AC003",
    "name": "Acrylic Stand Tiga Tokoh Kejayaan (Figure Trio)",
    "category": "acrylic-stand",
    "categoryName": "Acrylic Stand Medal",
    "page": 4,
    "defaultPrice": 8.5,
    "sizeOptions": [
      {
        "name": "Saiz A (H: 235 mm)",
        "price": 8.5
      },
      {
        "name": "Saiz B (H: 215 mm)",
        "price": 8.5
      },
      {
        "name": "Saiz C (H: 195 mm)",
        "price": 8.5
      }
    ],
    "description": "Ikonik 3 figura melompat meraikan kemenangan bersama bintang.",
    "variants": [
      {
        "name": "Saiz A (H: 235 mm x W: 78 mm)",
        "size": "A",
        "price": 8.5
      },
      {
        "name": "Saiz B (H: 215 mm x W: 78 mm)",
        "size": "B",
        "price": 8.5
      },
      {
        "name": "Saiz C (H: 195 mm x W: 78 mm)",
        "size": "C",
        "price": 8.5
      }
    ]
  },
  {
    "id": "sm-ac004",
    "code": "SM-AC004",
    "name": "Acrylic Stand Menara Biru Diraja (Royal Column)",
    "category": "acrylic-stand",
    "categoryName": "Acrylic Stand Medal",
    "page": 4,
    "defaultPrice": 8.5,
    "sizeOptions": [
      {
        "name": "Saiz A (H: 235 mm)",
        "price": 8.5
      },
      {
        "name": "Saiz B (H: 215 mm)",
        "price": 8.5
      },
      {
        "name": "Saiz C (H: 195 mm)",
        "price": 8.5
      }
    ],
    "description": "Jalur biru diraja anggun berplat emas tengah.",
    "variants": [
      {
        "name": "Saiz A (H: 235 mm x W: 78 mm)",
        "size": "A",
        "price": 8.5
      },
      {
        "name": "Saiz B (H: 215 mm x W: 78 mm)",
        "size": "B",
        "price": 8.5
      },
      {
        "name": "Saiz C (H: 195 mm x W: 78 mm)",
        "size": "C",
        "price": 8.5
      }
    ]
  },
  {
    "id": "sm-ac005",
    "code": "SM-AC005",
    "name": "Acrylic Stand Bintang Titisan Teal (Teardrop Star)",
    "category": "acrylic-stand",
    "categoryName": "Acrylic Stand Medal",
    "page": 4,
    "defaultPrice": 8.5,
    "sizeOptions": [
      {
        "name": "Saiz A (H: 235 mm)",
        "price": 8.5
      },
      {
        "name": "Saiz B (H: 215 mm)",
        "price": 8.5
      },
      {
        "name": "Saiz C (H: 195 mm)",
        "price": 8.5
      }
    ],
    "description": "Kombinasi titisan air teal moden dengan bintang kemuncak.",
    "variants": [
      {
        "name": "Saiz A (H: 235 mm x W: 78 mm)",
        "size": "A",
        "price": 8.5
      },
      {
        "name": "Saiz B (H: 215 mm x W: 78 mm)",
        "size": "B",
        "price": 8.5
      },
      {
        "name": "Saiz C (H: 195 mm x W: 78 mm)",
        "size": "C",
        "price": 8.5
      }
    ]
  },
  {
    "id": "sm-ac021",
    "code": "SM-AC021",
    "name": "Acrylic Stand \"Tahniah!\" Graduasi Buku & Bintang",
    "category": "acrylic-stand",
    "categoryName": "Acrylic Stand Medal",
    "page": 4,
    "defaultPrice": 8.5,
    "sizeOptions": [
      {
        "name": "Saiz A (H: 235 mm x W: 78 mm)",
        "price": 8.5
      },
      {
        "name": "Saiz B (H: 215 mm x W: 78 mm)",
        "price": 8.5
      },
      {
        "name": "Saiz C (H: 195 mm x W: 78 mm)",
        "price": 8.5
      }
    ],
    "description": "Ilustrasi kartun comel kanak-kanak konvokesyen prasekolah & sekolah rendah.",
    "badge": "Popular Konvokesyen",
    "variants": [
      {
        "name": "Saiz A (H: 235 mm x W: 78 mm)",
        "size": "A",
        "price": 8.5
      },
      {
        "name": "Saiz B (H: 215 mm x W: 78 mm)",
        "size": "B",
        "price": 8.5
      },
      {
        "name": "Saiz C (H: 195 mm x W: 78 mm)",
        "size": "C",
        "price": 8.5
      }
    ]
  },
  {
    "id": "sm-ac022",
    "code": "SM-AC022",
    "name": "Acrylic Stand \"Tahniah!\" Graduasi Belon Ria",
    "category": "acrylic-stand",
    "categoryName": "Acrylic Stand Medal",
    "page": 4,
    "defaultPrice": 8.5,
    "sizeOptions": [
      {
        "name": "Saiz A (H: 235 mm x W: 78 mm)",
        "price": 8.5
      },
      {
        "name": "Saiz B (H: 215 mm x W: 78 mm)",
        "price": 8.5
      },
      {
        "name": "Saiz C (H: 195 mm x W: 78 mm)",
        "price": 8.5
      }
    ],
    "description": "Ilustrasi graduasi riang bersama belon warna-warni dan skrol kejayaan.",
    "variants": [
      {
        "name": "Saiz A (H: 235 mm x W: 78 mm)",
        "size": "A",
        "price": 8.5
      },
      {
        "name": "Saiz B (H: 215 mm x W: 78 mm)",
        "size": "B",
        "price": 8.5
      },
      {
        "name": "Saiz C (H: 195 mm x W: 78 mm)",
        "size": "C",
        "price": 8.5
      }
    ]
  },
  {
    "id": "sm-ac006-020",
    "code": "SM-AC006 s/d SM-AC020",
    "name": "Acrylic Stand Medal Siri Moden (Pelbagai Corak)",
    "category": "acrylic-stand",
    "categoryName": "Acrylic Stand Medal",
    "page": 5,
    "defaultPrice": 8.5,
    "sizeOptions": [
      {
        "name": "Saiz A (H: 235 mm)",
        "price": 8.5
      },
      {
        "name": "Saiz B (H: 215 mm)",
        "price": 8.5
      },
      {
        "name": "Saiz C (H: 195 mm)",
        "price": 8.5
      }
    ],
    "patternOptions": [
      "SM-AC006 (Navy Swirl Star)",
      "SM-AC007 (Blue Star Crest)",
      "SM-AC008 (Cyan Wave Swoosh)",
      "SM-AC009 (Red/Gold Dual Flame)",
      "SM-AC010 (Triple Star Gold Pillar)",
      "SM-AC011 (Dual Star Wing)",
      "SM-AC012 (Green/Gold Star Crest)",
      "SM-AC013 (Blue/Gold Star Modern)",
      "SM-AC014 (Red Teardrop Star)",
      "SM-AC015 (Green Star Crest)",
      "SM-AC016 (Purple Wave 2026)",
      "SM-AC017 (Olympic Torch Flame)",
      "SM-AC018 (Green Leaf Wing)",
      "SM-AC019 (Blue/Gold Flame Wave)",
      "SM-AC020 (Red/Gold Curved Flame)"
    ],
    "description": "Pilihan 15 corak akrilik berwarna-warni dengan tapak hitam solid.",
    "variants": [
      {
        "name": "Saiz A (H: 235 mm x W: 78 mm)",
        "size": "A",
        "price": 8.5
      },
      {
        "name": "Saiz B (H: 215 mm x W: 78 mm)",
        "size": "B",
        "price": 8.5
      },
      {
        "name": "Saiz C (H: 195 mm x W: 78 mm)",
        "size": "C",
        "price": 8.5
      }
    ]
  },
  {
    "id": "sd-001",
    "code": "SD-001",
    "name": "Songket Stand Medal (Red / Blue Songket)",
    "category": "souvenir-stand",
    "categoryName": "Songket Stand Medal",
    "page": 6,
    "defaultPrice": 15.0,
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "sizeOptions": [
      {
        "name": "Saiz A (H: 200 mm x W: 105 mm)",
        "price": 17
      },
      {
        "name": "Saiz B (H: 180 mm x W: 105 mm)",
        "price": 16
      },
      {
        "name": "Saiz C (H: 160 mm x W: 105 mm)",
        "price": 15
      }
    ],
    "description": "Plak berdiri berbalut kain corak songket mewah dengan piring medal emas di tengah.",
    "badge": "Songket Exclusive",
    "variants": [
      {
        "name": "Saiz A (H: 200 mm x W: 105 mm)",
        "size": "A",
        "price": 17.0
      },
      {
        "name": "Saiz B (H: 180 mm x W: 105 mm)",
        "size": "B",
        "price": 16.0
      },
      {
        "name": "Saiz C (H: 160 mm x W: 105 mm)",
        "size": "C",
        "price": 15.0
      }
    ]
  },
  {
    "id": "sd-002",
    "code": "SD-002",
    "name": "Songket Stand Medal Menara Tinggi (Red / Blue)",
    "category": "souvenir-stand",
    "categoryName": "Songket Stand Medal",
    "page": 6,
    "defaultPrice": 17.5,
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "sizeOptions": [
      {
        "name": "Saiz A (H: 275 mm x W: 95 mm)",
        "price": 19.5
      },
      {
        "name": "Saiz B (H: 255 mm x W: 95 mm)",
        "price": 18.5
      },
      {
        "name": "Saiz C (H: 235 mm x W: 95 mm)",
        "price": 17.5
      }
    ],
    "description": "Bentuk menara songket tinggi anggun untuk anugerah cemerlang sekolah.",
    "variants": [
      {
        "name": "Saiz A (H: 275 mm x W: 95 mm)",
        "size": "A",
        "price": 19.5
      },
      {
        "name": "Saiz B (H: 255 mm x W: 95 mm)",
        "size": "B",
        "price": 18.5
      },
      {
        "name": "Saiz C (H: 235 mm x W: 95 mm)",
        "size": "C",
        "price": 17.5
      }
    ]
  },
  {
    "id": "ss-4033",
    "code": "SS-4033 (T/BL)",
    "name": "Souvenir Stand Segiempat Ombak (H 150mm x W 110mm)",
    "category": "souvenir-stand",
    "categoryName": "Souvenir Stand",
    "page": 6,
    "defaultPrice": 6.5,
    "description": "Stand akrilik biru/jernih geometri sisi beralun.",
    "colorOptions": [
      "Transparent (Jernih)",
      "Blue (Biru)"
    ]
  },
  {
    "id": "ss-4034",
    "code": "SS-4034 (T/BL)",
    "name": "Souvenir Stand Sayap Berkembar (H 170mm x W 125mm)",
    "category": "souvenir-stand",
    "categoryName": "Souvenir Stand",
    "page": 6,
    "defaultPrice": 6.5,
    "variantOptions": [
      {
        "name": "Tanpa Tapak (Without Base)",
        "price": 6.5
      },
      {
        "name": "Bersama Tapak (With Base)",
        "price": 10.5
      }
    ],
    "description": "Stand kristal jernih/biru motif sayap burung mekar.",
    "variants": [
      {
        "name": "Without Base (Tanpa Tapak)",
        "price": 6.5
      },
      {
        "name": "With Base (Dengan Tapak)",
        "price": 10.5
      }
    ],
    "colorOptions": [
      "Transparent (Jernih)",
      "Blue (Biru)"
    ]
  },
  {
    "id": "ss-4035",
    "code": "SS-4035 (T/BL)",
    "name": "Souvenir Stand Kipas Sinar (H 145mm x W 110mm)",
    "category": "souvenir-stand",
    "categoryName": "Souvenir Stand",
    "page": 6,
    "defaultPrice": 6.5,
    "description": "Stand jejari matahari bulat jernih berkilau.",
    "colorOptions": [
      "Transparent (Jernih)",
      "Blue (Biru)"
    ]
  },
  {
    "id": "ss-4036",
    "code": "SS-4036 (T/BL)",
    "name": "Souvenir Stand Bintang Pen Holder (H 175mm x W 115mm)",
    "category": "souvenir-stand",
    "categoryName": "Souvenir Stand",
    "page": 6,
    "defaultPrice": 6.5,
    "variantOptions": [
      {
        "name": "Tanpa Tapak & Pen Holder",
        "price": 6.5
      },
      {
        "name": "Bersama Tapak & Bekas Pen Emas (Pen Holder)",
        "price": 13
      }
    ],
    "description": "Sangat popular sebagai cenderamata meja pejabat dan VIP.",
    "variants": [
      {
        "name": "Without Base & Pen Holder",
        "price": 6.5
      },
      {
        "name": "With Base & Pen Holder",
        "price": 13.0
      }
    ],
    "colorOptions": [
      "Transparent (Jernih)",
      "Blue (Biru)"
    ]
  },
  {
    "id": "ss-4037",
    "code": "SS-4037 (T)",
    "name": "Souvenir Stand Kristal Bunga (H 150mm x W 125mm)",
    "category": "souvenir-stand",
    "categoryName": "Souvenir Stand",
    "page": 6,
    "defaultPrice": 7,
    "size": "H 150mm x W 125mm",
    "description": "Stand akrilik jernih ukiran kelopak bunga mekar."
  },
  {
    "id": "ss-4038",
    "code": "SS-4038 (T)",
    "name": "Souvenir Stand Bintang Gemilang (H 150mm x W 125mm)",
    "category": "souvenir-stand",
    "categoryName": "Souvenir Stand",
    "page": 6,
    "defaultPrice": 7,
    "size": "H 150mm x W 125mm",
    "description": "Stand akrilik jernih berkemuncak bintang tajam."
  },
  {
    "id": "sm-3074",
    "code": "SM 3074-02",
    "name": "Stand Medal Bintang & Bola Dunia (H: 220mm)",
    "category": "stand-medal",
    "categoryName": "Stand Medal",
    "page": 7,
    "defaultPrice": 6.0,
    "size": "H: 220mm",
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "basePricing": {
      "Kaki 1x3 (Plastic Base)": 6,
      "Kaki Cement 2A": 9.8,
      "Kaki Cement 2B": 9,
      "Kaki Cement 2C": 8.2
    },
    "description": "Kemuncak bintang besar melingkari glob kejayaan.",
    "variants": [
      {
        "name": "Kaki 1x3 (Tapak Plastik Hitam)",
        "price": 6.0
      },
      {
        "name": "Kaki Simen 2A (Besar - Tapak Berat)",
        "price": 9.8
      },
      {
        "name": "Kaki Simen 2B (Sederhana - Tapak Berat)",
        "price": 9.0
      },
      {
        "name": "Kaki Simen 2C (Kecil - Tapak Berat)",
        "price": 8.2
      }
    ]
  },
  {
    "id": "sm-3075",
    "code": "SM 3075-02",
    "name": "Stand Medal Piala Chalice Berbunga (H: 245mm)",
    "category": "stand-medal",
    "categoryName": "Stand Medal",
    "page": 7,
    "defaultPrice": 6.0,
    "size": "H: 245mm",
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "basePricing": {
      "Kaki 1x3 (Plastic Base)": 6,
      "Kaki Cement 2A": 9.8,
      "Kaki Cement 2B": 9,
      "Kaki Cement 2C": 8.2
    },
    "description": "Piala klasik cawan bunga berkaki tinggi.",
    "variants": [
      {
        "name": "Kaki 1x3 (Tapak Plastik Hitam)",
        "price": 6.0
      },
      {
        "name": "Kaki Simen 2A (Besar - Tapak Berat)",
        "price": 9.8
      },
      {
        "name": "Kaki Simen 2B (Sederhana - Tapak Berat)",
        "price": 9.0
      },
      {
        "name": "Kaki Simen 2C (Kecil - Tapak Berat)",
        "price": 8.2
      }
    ]
  },
  {
    "id": "sm-3077",
    "code": "SM 3077-02",
    "name": "Stand Medal Bintang Berganda (Double Star Burst)",
    "category": "stand-medal",
    "categoryName": "Stand Medal",
    "page": 7,
    "defaultPrice": 6.0,
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "basePricing": {
      "Kaki 1x3 (Plastic Base)": 6,
      "Kaki Cement 2A": 9.8,
      "Kaki Cement 2B": 9,
      "Kaki Cement 2C": 8.2
    },
    "description": "Reka bentuk bintang mekar ke atas.",
    "variants": [
      {
        "name": "Kaki 1x3 (Tapak Plastik Hitam)",
        "price": 6.0
      },
      {
        "name": "Kaki Simen 2A (Besar - Tapak Berat)",
        "price": 9.8
      },
      {
        "name": "Kaki Simen 2B (Sederhana - Tapak Berat)",
        "price": 9.0
      },
      {
        "name": "Kaki Simen 2C (Kecil - Tapak Berat)",
        "price": 8.2
      }
    ]
  },
  {
    "id": "sm-3079-01",
    "code": "SM 3079-01",
    "name": "Stand Medal Jalur Warna (Gold Red / Silver Blue)",
    "category": "stand-medal",
    "categoryName": "Stand Medal",
    "page": 7,
    "defaultPrice": 6.0,
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "basePricing": {
      "Kaki 1x3 (Plastic Base)": 4.65,
      "Kaki-002A (Cement Base)": 5.95,
      "Kaki-002B (Cement Base)": 6.45,
      "Kaki-002C (Cement Base)": 6.95
    },
    "description": "Pilihan paling jimat dan ekonomik untuk hadiah kelas dan murid sekolah.",
    "badge": "Harga Bajet Murah",
    "variants": [
      {
        "name": "Kaki 1x3 (Tapak Plastik Hitam)",
        "price": 6.0
      },
      {
        "name": "Kaki Simen 2A (Besar - Tapak Berat)",
        "price": 9.8
      },
      {
        "name": "Kaki Simen 2B (Sederhana - Tapak Berat)",
        "price": 9.0
      },
      {
        "name": "Kaki Simen 2C (Kecil - Tapak Berat)",
        "price": 8.2
      }
    ]
  },
  {
    "id": "sm-3080",
    "code": "SM 3080-01",
    "name": "Stand Medal Bintang Piala (G, S, B)",
    "category": "stand-medal",
    "categoryName": "Stand Medal",
    "page": 7,
    "defaultPrice": 6.0,
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "basePricing": {
      "Kaki 1x3 (Plastic Base)": 6,
      "Kaki Cement 2A (Cement Base Berat)": 9.8,
      "Kaki Cement 2B (Cement Base)": 9,
      "Kaki Cement 2C (Cement Base)": 8.2
    },
    "description": "Trofi piala mini berkepala bintang dengan piala di tengah.",
    "variants": [
      {
        "name": "Kaki 1x3 (Tapak Plastik Hitam)",
        "price": 6.0
      },
      {
        "name": "Kaki Simen 2A (Besar - Tapak Berat)",
        "price": 9.8
      },
      {
        "name": "Kaki Simen 2B (Sederhana - Tapak Berat)",
        "price": 9.0
      },
      {
        "name": "Kaki Simen 2C (Kecil - Tapak Berat)",
        "price": 8.2
      }
    ]
  },
  {
    "id": "sm-3046",
    "code": "SM 3046",
    "name": "Stand Medal Jalur Gemilang Malaysia (H: 290mm)",
    "category": "stand-medal",
    "categoryName": "Stand Medal",
    "page": 8,
    "defaultPrice": 6.0,
    "size": "H: 290mm",
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "basePricing": {
      "Kaki 1x3 (Plastic Base)": 6,
      "Kaki Cement 2A": 9.8,
      "Kaki Cement 2B": 9,
      "Kaki Cement 2C": 8.2
    },
    "description": "Trofi bendera Malaysia Jalur Gemilang dengan piring cakera di atas.",
    "badge": "Hari Kebangsaan / Patriotik",
    "variants": [
      {
        "name": "Kaki 1x3 (Tapak Plastik Hitam)",
        "price": 6.0
      },
      {
        "name": "Kaki Simen 2A (Besar - Tapak Berat)",
        "price": 9.8
      },
      {
        "name": "Kaki Simen 2B (Sederhana - Tapak Berat)",
        "price": 9.0
      },
      {
        "name": "Kaki Simen 2C (Kecil - Tapak Berat)",
        "price": 8.2
      }
    ]
  },
  {
    "id": "sm-3047-3051",
    "code": "SM 3047 - SM 3051",
    "name": "Stand Medal Corak Pelangi & Kerawang (H: 290mm)",
    "category": "stand-medal",
    "categoryName": "Stand Medal",
    "page": 8,
    "defaultPrice": 6.0,
    "size": "H: 290mm",
    "basePricing": {
      "Kaki 1x3 (Plastic Base)": 6,
      "Kaki Cement 2A": 9.8,
      "Kaki Cement 2B": 9,
      "Kaki Cement 2C": 8.2
    },
    "description": "Siri trofi beralun corak moden berkilat dengan pilihan tapak simen kukuh.",
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "variants": [
      {
        "name": "Kaki 1x3 (Tapak Plastik Hitam)",
        "price": 6.0
      },
      {
        "name": "Kaki Simen 2A (Besar - Tapak Berat)",
        "price": 9.8
      },
      {
        "name": "Kaki Simen 2B (Sederhana - Tapak Berat)",
        "price": 9.0
      },
      {
        "name": "Kaki Simen 2C (Kecil - Tapak Berat)",
        "price": 8.2
      }
    ]
  },
  {
    "id": "wd-007",
    "code": "WD-007",
    "name": "Wood Plaque Eksekutif + Pen Holder Emas",
    "category": "wood-plaque",
    "categoryName": "Plak Kayu",
    "page": 9,
    "defaultPrice": 19.5,
    "size": "H: 125mm x W: 160mm",
    "description": "Plak kayu hitam berkilat bentuk perisai bersama pemegang pen emas eksklusif.",
    "badge": "Cenderamata VIP"
  },
  {
    "id": "wd-011",
    "code": "WD-011",
    "name": "Wood Plaque Perisai Hitam (Shield Plaque)",
    "category": "wood-plaque",
    "categoryName": "Plak Kayu",
    "page": 9,
    "defaultPrice": 18,
    "size": "H: 150mm x W: 130mm",
    "description": "Plak kayu hitam kemasan gloss dengan hiasan karangan bunga emas."
  },
  {
    "id": "wd-012",
    "code": "WD-012",
    "name": "Wood Plaque Mahkota + Pen Holder Emas",
    "category": "wood-plaque",
    "categoryName": "Plak Kayu",
    "page": 9,
    "defaultPrice": 19.5,
    "size": "H: 150mm x W: 160mm",
    "description": "Plak kayu hitam bentuk mahkota dengan pemegang pen rasmi VIP."
  },
  {
    "id": "ws-7097-p9",
    "code": "WS-7097",
    "name": "Wood Plaque Berlian Songket (Diamond Shape)",
    "category": "wood-plaque",
    "categoryName": "Plak Kayu",
    "page": 9,
    "defaultPrice": 13,
    "sizeOptions": [
      {
        "name": "Saiz A (H: 128 mm x W: 128 mm)",
        "price": 13
      },
      {
        "name": "Saiz B (H: 116 mm x W: 116 mm)",
        "price": 12
      },
      {
        "name": "Saiz C (H: 108 mm x W: 108 mm)",
        "price": 11
      }
    ],
    "description": "Plak kayu corak berlian emas hitam dengan ruang plat nama kejayaan."
  },
  {
    "id": "ws-7098-p9",
    "code": "WS-7098",
    "name": "Wood Plaque Panji Hijau (Green Peak Shape)",
    "category": "wood-plaque",
    "categoryName": "Plak Kayu",
    "page": 9,
    "defaultPrice": 13,
    "sizeOptions": [
      {
        "name": "Saiz A (H: 165 mm x W: 100 mm)",
        "price": 13
      },
      {
        "name": "Saiz B (H: 155 mm x W: 95 mm)",
        "price": 12
      },
      {
        "name": "Saiz C (H: 145 mm x W: 90 mm)",
        "price": 11
      }
    ],
    "description": "Corak bumbung hijau panji Islamik sesuai anugerah tahfiz, agama & kem wira."
  },
  {
    "id": "ws-7099-p9",
    "code": "WS-7099",
    "name": "Wood Plaque Slant Bunga Ros (Floral Slant)",
    "category": "wood-plaque",
    "categoryName": "Plak Kayu",
    "page": 9,
    "defaultPrice": 13,
    "sizeOptions": [
      {
        "name": "Saiz A (H: 165 mm x W: 100 mm)",
        "price": 13
      },
      {
        "name": "Saiz B (H: 155 mm x W: 95 mm)",
        "price": 12
      },
      {
        "name": "Saiz C (H: 145 mm x W: 90 mm)",
        "price": 11
      }
    ],
    "description": "Bentuk serong moden dengan motif bunga ros lembut."
  },
  {
    "id": "ws-8001",
    "code": "WS-8001",
    "name": "Wood Plaque Tradisi Songket (Red / Blue)",
    "category": "wood-plaque",
    "categoryName": "Plak Kayu",
    "page": 10,
    "defaultPrice": 14.8,
    "colorOptions": [
      "Merah (Red)",
      "Biru (Blue)"
    ],
    "sizeOptions": [
      {
        "name": "Saiz A (H: 195 mm x W: 145 mm)",
        "price": 16.8
      },
      {
        "name": "Saiz B (H: 170 mm x W: 120 mm)",
        "price": 15.8
      },
      {
        "name": "Saiz C (H: 145 mm x W: 93 mm)",
        "price": 14.8
      }
    ],
    "description": "Plak kayu tekstur urat kayu jati dengan songket merah/biru. Sangat diminati sekolah KPM.",
    "badge": "Pilihan Sekolah No. 1",
    "variants": [
      {
        "name": "Saiz A (H: 195 mm x W: 145 mm)",
        "size": "A",
        "price": 16.8
      },
      {
        "name": "Saiz B (H: 170 mm x W: 120 mm)",
        "size": "B",
        "price": 15.8
      },
      {
        "name": "Saiz C (H: 145 mm x W: 93 mm)",
        "size": "C",
        "price": 14.8
      }
    ]
  },
  {
    "id": "ws-8002",
    "code": "WS-8002",
    "name": "Wood Plaque Border Songket Penuh (Blue / Red)",
    "category": "wood-plaque",
    "categoryName": "Plak Kayu",
    "page": 10,
    "defaultPrice": 14.8,
    "colorOptions": [
      "Merah (Red)",
      "Biru (Blue)"
    ],
    "sizeOptions": [
      {
        "name": "Saiz A (H: 195 mm x W: 145 mm)",
        "price": 16.8
      },
      {
        "name": "Saiz B (H: 170 mm x W: 120 mm)",
        "price": 15.8
      },
      {
        "name": "Saiz C (H: 145 mm x W: 93 mm)",
        "price": 14.8
      }
    ],
    "description": "Corak tepi tenunan songket memanjang di sisi plak kayu.",
    "variants": [
      {
        "name": "Saiz A (H: 195 mm x W: 145 mm)",
        "size": "A",
        "price": 16.8
      },
      {
        "name": "Saiz B (H: 170 mm x W: 120 mm)",
        "size": "B",
        "price": 15.8
      },
      {
        "name": "Saiz C (H: 145 mm x W: 93 mm)",
        "size": "C",
        "price": 14.8
      }
    ]
  },
  {
    "id": "ws-8004",
    "code": "WS-8004",
    "name": "Wood Plaque Jalur Emas Motif Melayu (Blue / Red)",
    "category": "wood-plaque",
    "categoryName": "Plak Kayu",
    "page": 10,
    "defaultPrice": 13.5,
    "colorOptions": [
      "Merah (Red)",
      "Biru (Blue)"
    ],
    "sizeOptions": [
      {
        "name": "Saiz A (H: 195 mm x W: 145 mm)",
        "price": 15.5
      },
      {
        "name": "Saiz B (H: 170 mm x W: 120 mm)",
        "price": 14.5
      },
      {
        "name": "Saiz C (H: 145 mm x W: 93 mm)",
        "price": 13.5
      }
    ],
    "description": "Rekaan jalur bunga emas menegak dengan piring cakera di tengah.",
    "variants": [
      {
        "name": "Saiz A (H: 195 mm x W: 145 mm)",
        "size": "A",
        "price": 15.5
      },
      {
        "name": "Saiz B (H: 170 mm x W: 120 mm)",
        "size": "B",
        "price": 14.5
      },
      {
        "name": "Saiz C (H: 145 mm x W: 93 mm)",
        "size": "C",
        "price": 13.5
      }
    ]
  },
  {
    "id": "ws-8006",
    "code": "WS-8006",
    "name": "Wood Plaque Bujur Songket Segi Tiga (Red / Blue)",
    "category": "wood-plaque",
    "categoryName": "Plak Kayu",
    "page": 11,
    "defaultPrice": 12.8,
    "colorOptions": [
      "Merah (Red)",
      "Biru (Blue)"
    ],
    "sizeOptions": [
      {
        "name": "Saiz A (H: 180 mm x W: 82 mm)",
        "price": 14.8
      },
      {
        "name": "Saiz B (H: 165 mm x W: 82 mm)",
        "price": 13.8
      },
      {
        "name": "Saiz C (H: 150 mm x W: 82 mm)",
        "price": 12.8
      }
    ],
    "description": "Plak kayu langsing kompak dengan hiasan penjuru songket.",
    "variants": [
      {
        "name": "Saiz A (H: 180 mm x W: 82 mm)",
        "size": "A",
        "price": 14.8
      },
      {
        "name": "Saiz B (H: 165 mm x W: 82 mm)",
        "size": "B",
        "price": 13.8
      },
      {
        "name": "Saiz C (H: 150 mm x W: 82 mm)",
        "size": "C",
        "price": 12.8
      }
    ]
  },
  {
    "id": "ws-8008",
    "code": "WS-8008",
    "name": "Wood Plaque Bintang Suria Logam (Star Disc Plaque)",
    "category": "wood-plaque",
    "categoryName": "Plak Kayu",
    "page": 11,
    "defaultPrice": 14.4,
    "sizeOptions": [
      {
        "name": "Saiz A (H: 180 mm x W: 70 mm)",
        "price": 17.2
      },
      {
        "name": "Saiz B (H: 165 mm x W: 70 mm)",
        "price": 15.8
      },
      {
        "name": "Saiz C (H: 150 mm x W: 70 mm)",
        "price": 14.4
      }
    ],
    "description": "Cakera bintang logam timbul mewah dilekatkan pada plak kayu padu.",
    "variants": [
      {
        "name": "Saiz A (H: 180 mm x W: 70 mm)",
        "size": "A",
        "price": 17.2
      },
      {
        "name": "Saiz B (H: 165 mm x W: 70 mm)",
        "size": "B",
        "price": 15.8
      },
      {
        "name": "Saiz C (H: 150 mm x W: 70 mm)",
        "size": "C",
        "price": 14.4
      }
    ]
  },
  {
    "id": "ws-7071-7072",
    "code": "WS-7071 / WS-7072",
    "name": "Plastic Songket Box (Vertical / Horizontal)",
    "category": "velvet-box",
    "categoryName": "Kotak Baldu & Songket",
    "page": 12,
    "defaultPrice": 16.6,
    "sizeOptions": [
      {
        "name": "(A) 6\" x 8\" Inci",
        "price": 16.6
      },
      {
        "name": "(B) 5\" x 7\" Inci",
        "price": 15.6
      },
      {
        "name": "(C) 4\" x 6\" Inci",
        "price": 14.6
      }
    ],
    "description": "Kotak songket plastik tahan lasak dengan kemasan plat emas."
  },
  {
    "id": "ws-7080",
    "code": "WS-7080",
    "name": "Flipping Songket Box Plaque (Buka Lipat Songket)",
    "category": "velvet-box",
    "categoryName": "Kotak Baldu & Songket",
    "page": 12,
    "defaultPrice": 18.0,
    "sizeOptions": [
      {
        "name": "4\" x 6\" Inci",
        "price": 18
      },
      {
        "name": "5\" x 7\" Inci",
        "price": 19.6
      },
      {
        "name": "6\" x 8\" Inci",
        "price": 21.3
      }
    ],
    "description": "Kotak songket boleh buka lipat dan berdiri sendiri di atas meja.",
    "variants": [
      {
        "name": "Saiz 4\" x 6\"",
        "price": 18.0
      },
      {
        "name": "Saiz 5\" x 7\"",
        "price": 19.6
      },
      {
        "name": "Saiz 6\" x 8\"",
        "price": 21.3
      }
    ]
  },
  {
    "id": "ws-7201",
    "code": "WS-7201",
    "name": "Wood Plaque Sijil Bingkai Kaca (Vertical / Horizontal)",
    "category": "wood-plaque",
    "categoryName": "Plak Kayu",
    "page": 13,
    "defaultPrice": 15.8,
    "sizeOptions": [
      {
        "name": "(A) 7\" x 9\" Inci",
        "price": 17.8
      },
      {
        "name": "(B) 6\" x 8\" Inci",
        "price": 16.8
      },
      {
        "name": "(C) 5\" x 7\" Inci",
        "price": 15.8
      }
    ],
    "description": "Plak kayu bingkai logam emas untuk sijil penghargaan, persaraan & jasamu dikenang.",
    "variants": [
      {
        "name": "Saiz A (7\" x 9\")",
        "size": "A",
        "price": 17.8
      },
      {
        "name": "Saiz B (6\" x 8\")",
        "size": "B",
        "price": 16.8
      },
      {
        "name": "Saiz C (5\" x 7\")",
        "size": "C",
        "price": 15.8
      }
    ]
  },
  {
    "id": "ws-7001-03",
    "code": "WS-7001.03",
    "name": "Velvet Box Wood (Maroon / Red / Blue)",
    "category": "velvet-box",
    "categoryName": "Kotak Baldu & Songket",
    "page": 15,
    "defaultPrice": 37.0,
    "colorOptions": [
      "Maroon (Merah Gelap)",
      "Merah (Red)",
      "Biru (Blue)"
    ],
    "sizeOptions": [
      {
        "name": "(A) 7\" x 9\" Inci",
        "price": 41
      },
      {
        "name": "(B) 6\" x 8\" Inci",
        "price": 39
      },
      {
        "name": "(C) 5\" x 7\" Inci",
        "price": 37
      }
    ],
    "description": "Kotak kayu baldu klasik standard anugerah kecemerlangan.",
    "variants": [
      {
        "name": "Saiz A (7\" x 9\")",
        "size": "A",
        "price": 41.0
      },
      {
        "name": "Saiz B (6\" x 8\")",
        "size": "B",
        "price": 39.0
      },
      {
        "name": "Saiz C (5\" x 7\")",
        "size": "C",
        "price": 37.0
      }
    ]
  },
  {
    "id": "ws-7003-7004",
    "code": "WS-7003 / WS-7004",
    "name": "Songket Velvet Box (Maroon / Red / Blue)",
    "category": "velvet-box",
    "categoryName": "Kotak Baldu & Songket",
    "page": 15,
    "defaultPrice": 44,
    "colorOptions": [
      "Maroon (Merah Gelap)",
      "Merah (Red)",
      "Biru (Blue)"
    ],
    "sizeOptions": [
      {
        "name": "(A) 7\" x 9\" Inci",
        "price": 44
      },
      {
        "name": "(B) 6\" x 8\" Inci",
        "price": 42
      },
      {
        "name": "(C) 5\" x 7\" Inci",
        "price": 40
      }
    ],
    "description": "Kotak baldu songket mewah dengan kemasan kain baldu lembut di dalam.",
    "badge": "Premium VIP Box"
  },
  {
    "id": "ws-7061-7062",
    "code": "WS-7061 / WS-7062",
    "name": "Velvet Box Standing Lipat (Red / Blue)",
    "category": "velvet-box",
    "categoryName": "Kotak Baldu & Songket",
    "page": 15,
    "defaultPrice": 30,
    "colorOptions": [
      "Red",
      "Blue"
    ],
    "sizeOptions": [
      {
        "name": "(A) 7\" x 9\" Inci",
        "price": 30
      },
      {
        "name": "(B) 6\" x 8\" Inci",
        "price": 28
      },
      {
        "name": "(C) 5\" x 7\" Inci",
        "price": 26
      }
    ],
    "description": "Kotak baldu yang boleh dilipat menjadi tapak pameran condong."
  },
  {
    "id": "ws-8014",
    "code": "WS-8014",
    "name": "Full Songket Box (Red / Blue Songket)",
    "category": "velvet-box",
    "categoryName": "Kotak Baldu & Songket",
    "page": 15,
    "defaultPrice": 45.0,
    "colorOptions": [
      "Merah (Red)",
      "Biru (Blue)"
    ],
    "sizeOptions": [
      {
        "name": "(A) 7\" x 9\" Inci",
        "price": 49
      },
      {
        "name": "(B) 6\" x 8\" Inci",
        "price": 47
      },
      {
        "name": "(C) 5\" x 7\" Inci",
        "price": 45
      }
    ],
    "description": "Kotak balutan kain songket tenun penuh luar dan dalam.",
    "variants": [
      {
        "name": "Saiz A (7\" x 9\")",
        "size": "A",
        "price": 49.0
      },
      {
        "name": "Saiz B (6\" x 8\")",
        "size": "B",
        "price": 47.0
      },
      {
        "name": "Saiz C (5\" x 7\")",
        "size": "C",
        "price": 45.0
      }
    ]
  },
  {
    "id": "ws-8010",
    "code": "WS-8010",
    "name": "Wood Plaque Rehal Al-Quran (W: 270mm x H: 195mm)",
    "category": "wood-plaque",
    "categoryName": "Plak Kayu",
    "page": 16,
    "defaultPrice": 35.0,
    "sizeOptions": [
      {
        "name": "Saiz A (Besar)",
        "price": 45
      },
      {
        "name": "Saiz B (Sederhana)",
        "price": 40
      },
      {
        "name": "Saiz C (Kecil)",
        "price": 35
      }
    ],
    "description": "Plak ukiran berbentuk Rehal Al-Quran khas untuk Majlis Khatam Quran, MTQ & Agama.",
    "badge": "Khas Islamik / Rehal",
    "variants": [
      {
        "name": "Saiz A (Besar: W 270mm x H 195mm)",
        "size": "A",
        "price": 45.0
      },
      {
        "name": "Saiz B (Sederhana)",
        "size": "B",
        "price": 40.0
      },
      {
        "name": "Saiz C (Kecil)",
        "size": "C",
        "price": 35.0
      }
    ]
  },
  {
    "id": "ws-8011",
    "code": "WS-8011",
    "name": "Wood Plaque Mimbar / Podium (W: 93mm x H: 145mm)",
    "category": "wood-plaque",
    "categoryName": "Plak Kayu",
    "page": 16,
    "defaultPrice": 34.0,
    "sizeOptions": [
      {
        "name": "4\" x 6\" Inci",
        "price": 34
      },
      {
        "name": "5\" x 7\" Inci",
        "price": 36
      },
      {
        "name": "6\" x 8\" Inci",
        "price": 38
      }
    ],
    "description": "Bentuk podium ucapan bersudut condong dengan cermin piring emas.",
    "variants": [
      {
        "name": "Saiz 4\" x 6\"",
        "price": 34.0
      },
      {
        "name": "Saiz 5\" x 7\"",
        "price": 36.0
      },
      {
        "name": "Saiz 6\" x 8\"",
        "price": 38.0
      }
    ]
  },
  {
    "id": "alt-008",
    "code": "ALT-008",
    "name": "Piala Obor Kejohanan (Torch Cup A/B/C)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 17,
    "defaultPrice": 20.0,
    "sizeOptions": [
      {
        "name": "Saiz A (H: 340 mm x W: 80 mm)",
        "price": 22
      },
      {
        "name": "Saiz B (H: 320 mm x W: 80 mm)",
        "price": 21
      },
      {
        "name": "Saiz C (H: 295 mm x W: 80 mm)",
        "price": 20
      }
    ],
    "description": "Set piala obor 3 saiz (Johan, Naib Johan, Ketiga) sangat popular sukan sekolah.",
    "badge": "Set 1-2-3 Sukan",
    "variants": [
      {
        "name": "Saiz A (H: 340 mm x W: 80 mm)",
        "size": "A",
        "price": 22.0
      },
      {
        "name": "Saiz B (H: 320 mm x W: 80 mm)",
        "size": "B",
        "price": 21.0
      },
      {
        "name": "Saiz C (H: 295 mm x W: 80 mm)",
        "size": "C",
        "price": 20.0
      }
    ]
  },
  {
    "id": "alt-056-p17",
    "code": "ALT-056",
    "name": "Piala Bintang Menara Kerawang (H: 310mm)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 17,
    "defaultPrice": 18,
    "size": "H: 310 mm x W: 80 mm",
    "description": "Trofi tiang beralun berkilat tinggi."
  },
  {
    "id": "amt-5090",
    "code": "AMT-5090",
    "name": "Piala Bintang Jalur Gemilang (H: 295mm)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 17,
    "defaultPrice": 12.8,
    "size": "H: 295 mm x W: 80 mm",
    "description": "Trofi bendera Malaysia dengan piring kejayaan di atas, tapak hitam solid."
  },
  {
    "id": "amt-6015",
    "code": "AMT-6015",
    "name": "Piala Cawan Emas Berpemberat (H: 240mm)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 17,
    "defaultPrice": 25,
    "size": "H: 240 mm x W: 110 mm",
    "description": "Piala mangkuk cawan emas klasik dengan pemegang telinga berganda.",
    "badge": "Piala Pusingan"
  },
  {
    "id": "sm-3059",
    "code": "SM 3059 (G, S, B)",
    "name": "Set Piala Bintang Sukan (Emas, Perak, Gangsa)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 17,
    "defaultPrice": 13.0,
    "colorOptions": [
      "Emas / Gold (G)",
      "Perak / Silver (S)",
      "Gangsa / Bronze (B)"
    ],
    "size": "H: 240 mm",
    "badge": "Set Johan/Naib/Ke-3"
  },
  {
    "id": "alt-040",
    "code": "ALT-040",
    "name": "Piala Bunga Matahari Emas Bertiang (Set A/B/C)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 18,
    "defaultPrice": 19.0,
    "variants": [
      {
        "name": "Saiz A (H: 360 mm x W: 110 mm)",
        "size": "A",
        "price": 21.0
      },
      {
        "name": "Saiz B (H: 330 mm x W: 110 mm)",
        "size": "B",
        "price": 20.0
      },
      {
        "name": "Saiz C (H: 300 mm x W: 110 mm)",
        "size": "C",
        "price": 19.0
      }
    ],
    "badge": "Set A/B/C"
  },
  {
    "id": "amt-6016",
    "code": "AMT 6016",
    "name": "Piala Bintang Bertingkat Menjulang (Set A/B/C)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 18,
    "defaultPrice": 18.5,
    "variants": [
      {
        "name": "Saiz A (H: 365 mm x W: 110 mm)",
        "size": "A",
        "price": 20.5
      },
      {
        "name": "Saiz B (H: 350 mm x W: 110 mm)",
        "size": "B",
        "price": 19.5
      },
      {
        "name": "Saiz C (H: 335 mm x W: 110 mm)",
        "size": "C",
        "price": 18.5
      }
    ],
    "badge": "Set A/B/C"
  },
  {
    "id": "amt-6017",
    "code": "AMT 6017",
    "name": "Piala Bintang Berkembar Diamond (Set A/B/C)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 18,
    "defaultPrice": 15.0,
    "variants": [
      {
        "name": "Saiz A (H: 240 mm x W: 110 mm)",
        "size": "A",
        "price": 17.0
      },
      {
        "name": "Saiz B (H: 240 mm x W: 110 mm)",
        "size": "B",
        "price": 16.0
      },
      {
        "name": "Saiz C (H: 240 mm x W: 110 mm)",
        "size": "C",
        "price": 15.0
      }
    ],
    "badge": "With Diamond"
  },
  {
    "id": "amt-6018",
    "code": "AMT 6018",
    "name": "Piala Sukan Tiang Emas Diamond (Set A/B/C)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 18,
    "defaultPrice": 14.0,
    "variants": [
      {
        "name": "Saiz A (H: 240 mm x W: 110 mm)",
        "size": "A",
        "price": 17.0
      },
      {
        "name": "Saiz B (H: 240 mm x W: 110 mm)",
        "size": "B",
        "price": 15.0
      },
      {
        "name": "Saiz C (H: 240 mm x W: 110 mm)",
        "size": "C",
        "price": 14.0
      }
    ],
    "badge": "With Diamond"
  },
  {
    "id": "pmt-7013-7016",
    "code": "PMT-7013 / 7014 / 7016",
    "name": "Piala Daun Api Ombak Berwarna (H: 340-380mm)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 18,
    "defaultPrice": 33,
    "colorOptions": [
      "Merah Emas (Red Gold)",
      "Biru Emas (Blue Gold)",
      "Hijau Emas"
    ],
    "size": "H: 340 mm - 380 mm",
    "description": "Trofi sayap api beralun dengan kemasan krom berkilat."
  },
  {
    "id": "pmt-7020",
    "code": "PMT-7020",
    "name": "Piala Menara Cawan Emas/Biru (H: 485mm)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 18,
    "defaultPrice": 38,
    "size": "H: 485 mm x W: 140 mm",
    "description": "Trofi saiz besar tinggi hampir setengah meter dengan reka bentuk cawan megah."
  },
  {
    "id": "pmt-7024-7027",
    "code": "PMT-7024 / 7027",
    "name": "Piala Gergasi Menara Tiang (H: 540-550mm)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 18,
    "defaultPrice": 52,
    "size": "H: 550 mm x W: 140 mm",
    "description": "Trofi tinggi untuk Johan Keseluruhan Rumah Sukan / Juara Sekolah."
  },
  {
    "id": "pmt-7028",
    "code": "PMT-7028",
    "name": "Piala Menara Bintang Megah (H: 620mm)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 18,
    "defaultPrice": 46,
    "size": "H: 620 mm x W: 100 mm",
    "description": "Trofi langsing lampai mencecah ketinggian 62 cm, kemasan bintang."
  },
  {
    "id": "alt-058",
    "code": "ALT-058",
    "name": "Piala Set Bintang Mahkota (Star Crown A/B/C)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 19,
    "defaultPrice": 34.0,
    "sizeOptions": [
      {
        "name": "Saiz A (H: 410 mm x W: 100 mm)",
        "price": 38
      },
      {
        "name": "Saiz B (H: 390 mm x W: 100 mm)",
        "price": 36
      },
      {
        "name": "Saiz C (H: 370 mm x W: 100 mm)",
        "price": 34
      }
    ],
    "description": "Set piala bintang besar 3 tingkat untuk penganjuran kejohanan rasmi.",
    "variants": [
      {
        "name": "Saiz A (H: 410 mm x W: 100 mm)",
        "size": "A",
        "price": 38.0
      },
      {
        "name": "Saiz B (H: 390 mm x W: 100 mm)",
        "size": "B",
        "price": 36.0
      },
      {
        "name": "Saiz C (H: 370 mm x W: 100 mm)",
        "size": "C",
        "price": 34.0
      }
    ]
  },
  {
    "id": "alt-059",
    "code": "ALT-059",
    "name": "Piala Jalur Gemilang Kristal (Set A/B/C)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 19,
    "defaultPrice": 16.8,
    "variants": [
      {
        "name": "Saiz A (H: 280 mm x W: 95 mm)",
        "size": "A",
        "price": 18.8
      },
      {
        "name": "Saiz B (H: 270 mm x W: 95 mm)",
        "size": "B",
        "price": 17.8
      },
      {
        "name": "Saiz C (H: 260 mm x W: 95 mm)",
        "size": "C",
        "price": 16.8
      }
    ],
    "badge": "Set A/B/C"
  },
  {
    "id": "alt-060",
    "code": "ALT-060",
    "name": "Piala Kerawang Hijau Kristal (Set A/B/C)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 19,
    "defaultPrice": 16.8,
    "variants": [
      {
        "name": "Saiz A (H: 345 mm x W: 95 mm)",
        "size": "A",
        "price": 18.8
      },
      {
        "name": "Saiz B (H: 330 mm x W: 95 mm)",
        "size": "B",
        "price": 17.8
      },
      {
        "name": "Saiz C (H: 310 mm x W: 95 mm)",
        "size": "C",
        "price": 16.8
      }
    ],
    "badge": "Set A/B/C"
  },
  {
    "id": "alt-061",
    "code": "ALT-061",
    "name": "Piala Sukan Starlight Ungu (Set A/B/C)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 19,
    "defaultPrice": 13.8,
    "variants": [
      {
        "name": "Saiz A (H: 335 mm x W: 95 mm)",
        "size": "A",
        "price": 15.8
      },
      {
        "name": "Saiz B (H: 315 mm x W: 95 mm)",
        "size": "B",
        "price": 14.8
      },
      {
        "name": "Saiz C (H: 300 mm x W: 95 mm)",
        "size": "C",
        "price": 13.8
      }
    ],
    "badge": "Set A/B/C"
  },
  {
    "id": "alt-062",
    "code": "ALT-062",
    "name": "Piala Sukan Tiang Emas Berkilau (Set A/B/C)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 20,
    "defaultPrice": 18.8,
    "variants": [
      {
        "name": "Saiz A (H: 345 mm x W: 95 mm)",
        "size": "A",
        "price": 20.8
      },
      {
        "name": "Saiz B (H: 330 mm x W: 95 mm)",
        "size": "B",
        "price": 19.8
      },
      {
        "name": "Saiz C (H: 310 mm x W: 95 mm)",
        "size": "C",
        "price": 18.8
      }
    ],
    "badge": "Set A/B/C"
  },
  {
    "id": "alt-063",
    "code": "ALT-063",
    "name": "Piala Bintang Emas Berkembar (Set A/B/C)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 20,
    "defaultPrice": 13.8,
    "variants": [
      {
        "name": "Saiz A (H: 360 mm x W: 100 mm)",
        "size": "A",
        "price": 15.8
      },
      {
        "name": "Saiz B (H: 325 mm x W: 100 mm)",
        "size": "B",
        "price": 14.8
      },
      {
        "name": "Saiz C (H: 290 mm x W: 100 mm)",
        "size": "C",
        "price": 13.8
      }
    ],
    "badge": "Set A/B/C"
  },
  {
    "id": "alt-064",
    "code": "ALT-064",
    "name": "Piala Jalur Gemilang Tiang Emas (Set A/B/C)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 20,
    "defaultPrice": 18.8,
    "variants": [
      {
        "name": "Saiz A (H: 320 mm x W: 95 mm)",
        "size": "A",
        "price": 20.8
      },
      {
        "name": "Saiz B (H: 305 mm x W: 95 mm)",
        "size": "B",
        "price": 19.8
      },
      {
        "name": "Saiz C (H: 295 mm x W: 95 mm)",
        "size": "C",
        "price": 18.8
      }
    ],
    "badge": "Set A/B/C"
  },
  {
    "id": "alt-065",
    "code": "ALT-065",
    "name": "Piala Sayap Bintang Moden (Set A/B/C)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 20,
    "defaultPrice": 13.8,
    "variants": [
      {
        "name": "Saiz A (H: 280 mm x W: 95 mm)",
        "size": "A",
        "price": 15.8
      },
      {
        "name": "Saiz B (H: 270 mm x W: 95 mm)",
        "size": "B",
        "price": 14.8
      },
      {
        "name": "Saiz C (H: 260 mm x W: 95 mm)",
        "size": "C",
        "price": 13.8
      }
    ],
    "badge": "Set A/B/C"
  },
  {
    "id": "pmt-6027",
    "code": "PMT-6027",
    "name": "Piala Cawan Diraja Grand Champion (H: 565mm)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 21,
    "defaultPrice": 220,
    "size": "H: 565 mm x W: 110 mm",
    "description": "Piala cawan logam emas mewah saiz besar untuk Piala Pusingan Terbuka / Kejohanan Tertinggi.",
    "badge": "Piala Juara Agung"
  },
  {
    "id": "pmt-6028",
    "code": "PMT-6028",
    "name": "Piala Cawan Emas Kerawang Sayap (H: 565mm)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 21,
    "defaultPrice": 170,
    "size": "H: 565 mm x W: 110 mm",
    "description": "Cawan emas ukiran sayap kerawang mewah saiz setengah meter."
  },
  {
    "id": "pmt-6041-6042",
    "code": "PMT-6041 / PMT-6042",
    "name": "Piala Mangkuk Luas (Wide Cup Gold / Silver)",
    "category": "trophy",
    "categoryName": "Piala Sukan",
    "page": 21,
    "defaultPrice": 80,
    "colorOptions": [
      "Emas (Gold)",
      "Perak (Silver)"
    ],
    "size": "H: 415 mm x W: 215 mm",
    "description": "Mangkuk piala berdiameter lebar 21.5 cm ala piala bola sepak UEFA / FA Cup."
  },
  {
    "id": "alt-049",
    "code": "ALT-049",
    "name": "Big Trophy Menara 2 Tiang (H: 800mm)",
    "category": "big-trophy",
    "categoryName": "Alloy Pewter & Big Trophy",
    "page": 22,
    "defaultPrice": 160,
    "size": "H: 800 mm x W: 220 mm",
    "description": "Trofi menara 2 tiang berkembar tinggi 80 cm, megah di atas pentas anugerah.",
    "badge": "Piala Gergasi"
  },
  {
    "id": "alt-053",
    "code": "ALT-053",
    "name": "Big Trophy Menara 2 Tiang Spiral Emas (H: 850mm)",
    "category": "big-trophy",
    "categoryName": "Alloy Pewter & Big Trophy",
    "page": 22,
    "defaultPrice": 210,
    "size": "H: 850 mm x W: 220 mm",
    "description": "Ketinggian 85 cm dengan tiang corak pintalan emas mewah."
  },
  {
    "id": "alt-054",
    "code": "ALT-054",
    "name": "Big Trophy Menara 4 Tiang Menjulang (H: 1100mm)",
    "category": "big-trophy",
    "categoryName": "Alloy Pewter & Big Trophy",
    "page": 22,
    "defaultPrice": 270,
    "size": "H: 1100 mm x W: 220 mm (1.1 Meter)",
    "description": "Piala gergasi melebihi 1 meter tinggi dengan 4 tiang sokongan berperingkat.",
    "badge": "1.1 Meter Tinggi"
  },
  {
    "id": "alt-055",
    "code": "ALT-055",
    "name": "Big Trophy Mega Tower Raja Segala Piala (H: 1300mm)",
    "category": "big-trophy",
    "categoryName": "Alloy Pewter & Big Trophy",
    "page": 22,
    "defaultPrice": 285,
    "size": "H: 1300 mm x W: 220 mm (1.3 Meter)",
    "description": "Piala paling tinggi dalam katalog (1.3 Meter / 4.3 Kaki). Kemuncak kemegahan pesta sukan!",
    "badge": "Terbesar (1.3 Meter)"
  },
  {
    "id": "alt-056-p22",
    "code": "ALT-056 (Big)",
    "name": "Big Trophy Menara Bintang Bunga Emas (H: 1100mm)",
    "category": "big-trophy",
    "categoryName": "Alloy Pewter & Big Trophy",
    "page": 22,
    "defaultPrice": 210,
    "size": "H: 1100 mm x W: 220 mm",
    "description": "Trofi menara 1.1 meter kemasan bintang bunga emas."
  },
  {
    "id": "pmt-007",
    "code": "PMT-007",
    "name": "Trofi Pewter Kon Runcing Bertutup (Set A/B/C)",
    "category": "big-trophy",
    "categoryName": "Piala Gergasi & Alloy Pewter",
    "page": 22,
    "defaultPrice": 68.0,
    "variants": [
      {
        "name": "Saiz A (H: 460 mm x W: 85 mm)",
        "size": "A",
        "price": 75.0
      },
      {
        "name": "Saiz B (H: 400 mm x W: 85 mm)",
        "size": "B",
        "price": 72.0
      },
      {
        "name": "Saiz C (H: 360 mm x W: 85 mm)",
        "size": "C",
        "price": 68.0
      }
    ],
    "badge": "Alloy Pewter"
  },
  {
    "id": "pmt-008",
    "code": "PMT-008",
    "name": "Trofi Pewter Menara Tirus Beveled (Set A/B/C)",
    "category": "big-trophy",
    "categoryName": "Piala Gergasi & Alloy Pewter",
    "page": 22,
    "defaultPrice": 73.0,
    "variants": [
      {
        "name": "Saiz A (H: 460 mm x W: 85 mm)",
        "size": "A",
        "price": 80.0
      },
      {
        "name": "Saiz B (H: 400 mm x W: 85 mm)",
        "size": "B",
        "price": 77.0
      },
      {
        "name": "Saiz C (H: 360 mm x W: 85 mm)",
        "size": "C",
        "price": 73.0
      }
    ],
    "badge": "Alloy Pewter"
  },
  {
    "id": "amt-5001-5007",
    "code": "AMT-5001 / 5005 / 5007",
    "name": "Trofi Pasu Kristal Moden (210mm - 260mm)",
    "category": "acrylic-trophy",
    "categoryName": "Trofi Akrilik",
    "page": 23,
    "defaultPrice": 18,
    "variantOptions": [
      {
        "name": "AMT-5001 (H: 210 mm)",
        "price": 18
      },
      {
        "name": "AMT-5005 (H: 240 mm)",
        "price": 23
      },
      {
        "name": "AMT-5007 (H: 260 mm)",
        "price": 25
      }
    ],
    "description": "Bentuk pasu kristal bercahaya dengan kilauan bergemerlapan."
  },
  {
    "id": "amt-5043",
    "code": "AMT-5043",
    "name": "Trofi Kristal Tiang Bintang (Set A/B/C)",
    "category": "acrylic-trophy",
    "categoryName": "Trofi Akrilik Moden",
    "page": 23,
    "defaultPrice": 17.5,
    "variants": [
      {
        "name": "Saiz A (H: 310 mm)",
        "size": "A",
        "price": 27.5
      },
      {
        "name": "Saiz B (H: 257 mm)",
        "size": "B",
        "price": 22.5
      },
      {
        "name": "Saiz C (H: 210 mm)",
        "size": "C",
        "price": 17.5
      }
    ],
    "badge": "Set A/B/C"
  },
  {
    "id": "amt-5060-5066",
    "code": "AMT-5060 s/d AMT-5066",
    "name": "Trofi Akrilik Jernih Kristal (230mm - 340mm)",
    "category": "acrylic-trophy",
    "categoryName": "Trofi Akrilik",
    "page": 23,
    "defaultPrice": 18.5,
    "variantOptions": [
      {
        "name": "AMT-5060 (H: 230 mm)",
        "price": 18.5
      },
      {
        "name": "AMT-5062 (H: 260 mm)",
        "price": 18.5
      },
      {
        "name": "AMT-5064 (H: 290 mm)",
        "price": 22
      },
      {
        "name": "AMT-5066 (H: 340 mm)",
        "price": 32
      },
      {
        "name": "AMT-5071 (H: 260 mm)",
        "price": 19.5
      }
    ],
    "description": "Gabungan tiang akrilik jernih potongan laser dengan kepala bunga/bintang."
  },
  {
    "id": "amt-5087-01",
    "code": "AMT-5087-01",
    "name": "Trofi Akrilik Tiang Cawan Emas (H: 400mm)",
    "category": "acrylic-trophy",
    "categoryName": "Trofi Akrilik",
    "page": 23,
    "defaultPrice": 68,
    "size": "H: 400 mm x W: 120 mm",
    "description": "Tiang lutsinar bulat berkilat dengan cawan emas di puncak."
  },
  {
    "id": "amt-5088-01",
    "code": "AMT-5088-01",
    "name": "Trofi Akrilik Menara Megah VIP (H: 425mm)",
    "category": "acrylic-trophy",
    "categoryName": "Trofi Akrilik",
    "page": 23,
    "defaultPrice": 88,
    "size": "H: 425 mm x W: 120 mm",
    "description": "Trofi akrilik padu tebal berkualiti tinggi gred anugerah korporat.",
    "badge": "Eksklusif VIP"
  },
  {
    "id": "amt-5091-5093",
    "code": "AMT-5091 / 5092 / 5093",
    "name": "Trofi Cawan Sayap Emas Moden (H: 290mm)",
    "category": "acrylic-trophy",
    "categoryName": "Trofi Akrilik",
    "page": 23,
    "defaultPrice": 25.8,
    "size": "H: 290 mm x W: 80 mm",
    "description": "Reka bentuk sayap tajam moden warna emas merah beralun dinamis."
  },
  {
    "id": "bx-012",
    "code": "BX-012",
    "name": "Kotak Kaca Berbingkai Kayu & Riben (120x180mm)",
    "category": "crystal-box",
    "categoryName": "Kotak Kaca & Kristal",
    "page": 24,
    "defaultPrice": 43,
    "size": "H: 120 mm x W: 180 mm",
    "description": "Kotak kaca pelindung habuk dengan lapik baldu dan ikatan riben emas."
  },
  {
    "id": "bx-014",
    "code": "BX-014",
    "name": "Kotak Kaca Plak Meja Eksklusif (200x210mm)",
    "category": "crystal-box",
    "categoryName": "Kotak Kaca & Kristal",
    "page": 24,
    "defaultPrice": 78,
    "size": "H: 200 mm x W: 210 mm",
    "description": "Kotak kaca berbingkai kayu hitam untuk plak penghargaan pegawai tinggi.",
    "badge": "Anugerah Diraja"
  },
  {
    "id": "bx-015",
    "code": "BX-015",
    "name": "Cover Glass Box Vertikal Sederhana (Siri A/B/C)",
    "category": "crystal-box",
    "categoryName": "Kotak Kaca & Kristal",
    "page": 24,
    "defaultPrice": 36.0,
    "description": "Kotak kaca tegak dengan lapik satin dan riben hiasan.",
    "variants": [
      {
        "name": "Saiz A (H: 245 mm x W: 118 mm)",
        "size": "A",
        "price": 40.0
      },
      {
        "name": "Saiz B (H: 220 mm x W: 118 mm)",
        "size": "B",
        "price": 38.0
      },
      {
        "name": "Saiz C (H: 195 mm x W: 118 mm)",
        "size": "C",
        "price": 36.0
      }
    ]
  },
  {
    "id": "bx-016",
    "code": "BX-016",
    "name": "Cover Glass Box Slim Berdiri (Siri A/B/C)",
    "category": "crystal-box",
    "categoryName": "Kotak Kaca & Kristal",
    "page": 24,
    "defaultPrice": 35.0,
    "description": "Kotak kaca langsing sesuai untuk trofi pewter atau plak mini.",
    "variants": [
      {
        "name": "Saiz A (H: 205 mm x W: 98 mm)",
        "size": "A",
        "price": 39.0
      },
      {
        "name": "Saiz B (H: 180 mm x W: 98 mm)",
        "size": "B",
        "price": 37.0
      },
      {
        "name": "Saiz C (H: 155 mm x W: 98 mm)",
        "size": "C",
        "price": 35.0
      }
    ]
  },
  {
    "id": "bx-017",
    "code": "BX-017",
    "name": "Kotak Kaca Vertikal Plat Emas (220x190mm)",
    "category": "crystal-box",
    "categoryName": "Kotak Kaca & Kristal",
    "page": 24,
    "defaultPrice": 78,
    "size": "H: 220 mm x W: 190 mm",
    "description": "Kotak kaca tegak dengan plat hiasan bunga emas eksklusif."
  },
  {
    "id": "cs-006",
    "code": "CS-006",
    "name": "Executive Crystal Pen Holder (H: 80mm x W: 50mm)",
    "category": "crystal-box",
    "categoryName": "Kotak Kaca & Kristal",
    "page": 24,
    "defaultPrice": 25,
    "size": "H: 80 mm x W: 50 mm",
    "description": "Blok kristal padu pemegang pen meja pejabat dengan ruang ukiran logo majlis."
  },
  {
    "id": "cs-014",
    "code": "CS-014",
    "name": "Plak Kristal Faceted Ice Flame (Crystal Flame)",
    "category": "crystal-box",
    "categoryName": "Kotak Kaca & Kristal",
    "page": 24,
    "defaultPrice": 68,
    "description": "Kristal optik jernih bentuk kobaran api dipotong beveled facet mewah.",
    "badge": "Pilihan Korporat VIP"
  },
  {
    "id": "cs-015",
    "code": "CS-015",
    "name": "Plak Kristal Obsidian Hitam Bersudut (Black Peak Crystal)",
    "category": "crystal-box",
    "categoryName": "Kotak Kaca & Kristal",
    "page": 24,
    "defaultPrice": 68,
    "description": "Kombinasi kristal hitam obsidian dengan tapak kristal jernih beveled."
  },
  {
    "id": "cs-016",
    "code": "CS-016",
    "name": "Plak Kristal Bentuk Daun Ombak (Teardrop Crystal)",
    "category": "crystal-box",
    "categoryName": "Kotak Kaca & Kristal",
    "page": 24,
    "defaultPrice": 68,
    "description": "Kristal optik bentuk titisan air/daun sejuk elegan."
  },
  {
    "id": "cs-017",
    "code": "CS-017",
    "name": "Plak Kristal Bintang Hitam Emas (Star Flame Crystal)",
    "category": "crystal-box",
    "categoryName": "Kotak Kaca & Kristal",
    "page": 24,
    "defaultPrice": 68,
    "description": "Kristal hitam bentuk api dengan bintang emas berkilau."
  },
  {
    "id": "cs-2033",
    "code": "CS-2033",
    "name": "Medal Kristal Bulat Beriben (Round Crystal Medal)",
    "category": "crystal-box",
    "categoryName": "Kotak Kaca & Kristal",
    "page": 24,
    "defaultPrice": 20,
    "description": "Medal kristal optik bulat dengan reben gantung bercetak."
  }
];

// Helper: Preset Delivery / Transport options
export const TRANSPORT_PRESETS = [
  { id: 'self-pickup', name: 'Ambil Sendiri (Self-Pickup di Bengkel)', rate: 0.00, desc: 'Tiada caj tambahan' },
  { id: 'courier-standard', name: 'Kurier Standard Semenanjung (PosLaju / J&T)', rate: 20.00, desc: '1 - 3 hari bekerja' },
  { id: 'courier-express', name: 'Lalamove / GrabExpress Lembah Klang', rate: 40.00, desc: 'Penghantaran hari yang sama (Same-day)' },
  { id: 'courier-east-msia', name: 'Kurier Sabah & Sarawak (Udara)', rate: 55.00, desc: '3 - 5 hari bekerja' },
  { id: 'lorry-direct', name: 'Penghantaran Van / Lori Terus Ke Sekolah', rate: 85.00, desc: 'Terus ke dewan majlis & disusun kemas' },
  { id: 'custom-transport', name: 'Caj Tersuai (Custom Amount)', rate: 0.00, desc: 'Masukkan amaun mengikut persetujuan' }
];

// Helper: Preset Engraving & Artwork options
export const SERVICE_PRESETS = [
  { id: 'sticker-free', name: 'Pelekat Standard Berwarna (Free Basic Sticker)', rate: 0.00, desc: 'Percuma dengan setiap pesanan' },
  { id: 'metal-plate-uv', name: 'Plat Logam Aluminium Cetakan UV (+RM 2.00/pc)', rate: 2.00, perUnit: true, desc: 'Tahan karat, warna tajam berkilat' },
  { id: 'laser-engraving', name: 'Ukiran Laser Komputer (+RM 4.00/pc)', rate: 4.00, perUnit: true, desc: 'Ukiran kekal atas kayu/kristal/logam' },
  { id: 'embossed-plate', name: 'Plat Logam 3D Die-Cast Embossed (+RM 3.50/pc)', rate: 3.50, perUnit: true, desc: 'Efek timbul eksklusif' },
  { id: 'artwork-design', name: 'Upah Reka Bentuk Grafik / Artwork (RM 30)', rate: 30.00, perUnit: false, desc: 'Penyusunan logo & teks oleh pereka grafik' }
];

// Helper: Payment Bank Defaults
export const DEFAULT_BANK_INFO = {
  bankName: 'Maybank',
  accountNumber: '5123 4567 8901',
  accountHolder: 'SENTINEL AWARDS & TROPHIES ENTERPRISE',
  qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=DuitNow-Sentinel-Awards'
};
