// ============================================================
// SACRED TEXTS / SCRIPTURE LIBRARY DATA
// ============================================================
// Two kinds of entries:
//
// 1. LOCAL FILES — set `downloadUrl` to a path under /public/assets/pdfs/
//    (e.g. '/assets/pdfs/your-file.pdf') for a PDF you own the rights to.
//    See public/assets/pdfs/README.md for exact steps.
//
// 2. EXTERNAL LINKS — set `external: true` and `downloadUrl` to a
//    legitimate public-domain source (archive.org, sacred-texts.com,
//    Wikisource, etc). These open in a new tab instead of downloading
//    directly from this site. All the entries below are pre-filled with
//    genuine public-domain sources for well-known scriptures so the
//    library works out of the box — swap in your own local PDFs any time.

export const scriptureCategories = [
  { id: 'all', label: 'All Texts' },
  { id: 'scriptures', label: 'Scriptures' },
  { id: 'shlokas', label: 'Shlokas & Mantras' },
  { id: 'history', label: 'Temple History' },
]

export const scripturesData = [
  {
    id: 's1',
    title: 'Bhagavad Gita — The Song Celestial (Edwin Arnold)',
    description: 'The complete Bhagavad Gita in Sir Edwin Arnold\'s classic public-domain verse translation. Free EPUB, Kindle, HTML and plain-text downloads — no login or borrowing required.',
    category: 'scriptures',
    icon: '📖',
    external: true,
    downloadUrl: 'https://www.gutenberg.org/ebooks/2388',
  },
  {
    id: 's2',
    title: 'The Ramayana of Valmiki (Griffith Translation)',
    description: 'Ralph T. H. Griffith\'s complete English verse translation of the Ramayana. Free EPUB, Kindle, HTML and plain-text downloads on Project Gutenberg.',
    category: 'scriptures',
    icon: '📖',
    external: true,
    downloadUrl: 'https://www.gutenberg.org/ebooks/24869',
  },
  {
    id: 's3',
    title: 'The Upanishads (Max Müller Translation)',
    description: 'A public-domain translation of the principal Upanishads by F. Max Müller. Free EPUB, Kindle, HTML and plain-text downloads on Project Gutenberg.',
    category: 'scriptures',
    icon: '📖',
    external: true,
    downloadUrl: 'https://www.gutenberg.org/ebooks/3283',
  },
  {
    id: 's4',
    title: 'Rig Veda (Griffith Translation)',
    description: "Ralph T. H. Griffith's classic English translation of the Rig Veda, freely readable hymn-by-hymn on Sacred-Texts.com.",
    category: 'scriptures',
    icon: '📖',
    external: true,
    downloadUrl: 'https://sacred-texts.com/hin/rigveda/index.htm',
  },
  {
    id: 's5',
    title: 'Vishnu Purana (Wilson / Dutt Translation)',
    description: 'A public-domain English translation of the Vishnu Purana. Free EPUB, Kindle, HTML and plain-text downloads on Project Gutenberg.',
    category: 'scriptures',
    icon: '📖',
    external: true,
    downloadUrl: 'https://www.gutenberg.org/ebooks/66208',
  },

  // ---- Shlokas & Mantras — local PDFs, download directly from this site ----
  {
    id: 'sh-pdf1',
    title: 'Morning & Daily Prayers — Shlokas & Mantras',
    description: 'Five traditional verses for waking, greeting the sun, and beginning the day: Karagre Vasate Lakshmi, the Gayatri Mantra, Surya Namaskar Mantra, Vakratunda (Ganesha), and the Guru Mantra — with Sanskrit, transliteration, and meaning.',
    category: 'shlokas',
    icon: '🕉️',
    external: false,
    downloadUrl: '/assets/pdfs/shlokas-morning-daily-prayers.pdf',
  },
  {
    id: 'sh-pdf2',
    title: 'Shiva Mantras — Sacred Verses',
    description: 'Five verses to Lord Shiva: the Mahamrityunjaya Mantra, Shiva Panchakshara (Om Namah Shivaya), Rudra Gayatri, an opening Shiva Aarti line, and the Shanti Mantra — with Sanskrit, transliteration, and meaning.',
    category: 'shlokas',
    icon: '🕉️',
    external: false,
    downloadUrl: '/assets/pdfs/shlokas-shiva-mantras.pdf',
  },
  {
    id: 'sh-pdf3',
    title: 'Vishnu & Krishna Mantras',
    description: 'Five verses of the Vaishnava tradition: Om Namo Narayanaya, the Vishnu Gayatri, the Hare Krishna Maha-Mantra, Achyutam Keshavam, and the Vishnu Sahasranama\'s opening invocation — with Sanskrit, transliteration, and meaning.',
    category: 'shlokas',
    icon: '🕉️',
    external: false,
    downloadUrl: '/assets/pdfs/shlokas-vishnu-krishna-mantras.pdf',
  },
  {
    id: 'sh-pdf4',
    title: 'Devi, Ganesha & Shanti Mantras',
    description: 'Five verses honouring the Divine Mother and Lord Ganesha, plus classic peace invocations: the Devi and Ganesha Gayatri, "Ya Devi Sarva Bhuteshu", "Sarve Bhavantu Sukhinah", and the Isha Upanishad\'s Purnamadah verse.',
    category: 'shlokas',
    icon: '🕉️',
    external: false,
    downloadUrl: '/assets/pdfs/shlokas-devi-ganesha-shanti-mantras.pdf',
  },

  // ---- Temple History — original booklets, local PDFs ----
  {
    id: 'h-pdf1',
    title: 'Origins & Evolution of the Hindu Temple',
    description: 'From Vedic fire altars to monumental stone shrines: how the idea of a permanent home for the deity emerged, the first structural temples of the Gupta era, and the temple as a symbolic diagram of the cosmos.',
    category: 'history',
    icon: '🏛️',
    external: false,
    downloadUrl: '/assets/pdfs/temple-history-origins-evolution.pdf',
  },
  {
    id: 'h-pdf2',
    title: 'Dravidian Temple Architecture',
    description: 'The towering gopurams and stepped vimanas of South India — how walled temple complexes like Thanjavur, Madurai, and Srirangam grew into centres of art, economy, and civic life.',
    category: 'history',
    icon: '🏛️',
    external: false,
    downloadUrl: '/assets/pdfs/temple-history-dravidian-architecture.pdf',
  },
  {
    id: 'h-pdf3',
    title: 'Nagara Style Temples of North India',
    description: 'The curving shikhara tower, its regional variations across Odisha, Khajuraho, and Gujarat, and the symbolism connecting the temple\'s rising form to the sacred mountain Meru.',
    category: 'history',
    icon: '🏛️',
    external: false,
    downloadUrl: '/assets/pdfs/temple-history-nagara-north-india.pdf',
  },
  {
    id: 'h-pdf4',
    title: 'Temple Rituals and Their Historical Significance',
    description: 'From consecration (Kumbhabhishekam) to daily worship and festival processions — how temple ritual has followed a continuous thread of practice for well over a thousand years.',
    category: 'history',
    icon: '🏛️',
    external: false,
    downloadUrl: '/assets/pdfs/temple-history-rituals-significance.pdf',
  },
]

// A handful of short, well-known public-domain shlokas/mantras to display
// directly on the page (not full books — just the verse text + meaning).
export const featuredShlokas = [
  {
    id: 'sh1',
    title: 'Gayatri Mantra',
    sanskrit: 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्',
    meaning: 'We meditate on the glory of the Creator; may He illuminate our intellect.',
  },
  {
    id: 'sh2',
    title: 'Mahamrityunjaya Mantra',
    sanskrit: 'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् उर्वारुकमिव बन्धनान् मृत्योर्मुक्षीय मामृतात्',
    meaning: 'We worship the three-eyed Lord who nourishes all; may He free us from bondage and grant liberation.',
  },
  {
    id: 'sh3',
    title: 'Shanti Mantra',
    sanskrit: 'ॐ सह नाववतु। सह नौ भुनक्तु। सह वीर्यं करवावहै। तेजस्वि नावधीतमस्तु मा विद्विषावहै। ॐ शान्तिः शान्तिः शान्तिः',
    meaning: 'May we be protected together, nourished together; may our efforts be vigorous and enlightening. May there be peace.',
  },
]