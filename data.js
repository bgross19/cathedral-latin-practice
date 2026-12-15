(function (root) {
  "use strict";

  const CASES = ["Nominative", "Genitive", "Dative", "Accusative", "Ablative"];
  const PERSONS = [
    { key: "1s", label: "1st Singular (I)" },
    { key: "2s", label: "2nd Singular (you)" },
    { key: "3s", label: "3rd Singular (he/she/it)" },
    { key: "1p", label: "1st Plural (we)" },
    { key: "2p", label: "2nd Plural (you all)" },
    { key: "3p", label: "3rd Plural (they)" },
  ];

  // Unit registry — Spring Cap. X–XV items can be appended with unit: "spring" later in the semester
  const UNITS = [
    { id: "fall", label: "Fall (Cap. I–IX)", active: true },
    { id: "spring", label: "Spring (Cap. X–XV — Coming Soon)", active: false },
  ];

  // Deliberately excludes exact exam declension targets (silva, lupus, oppidum, pāstor)
  const NOUNS = [
    // 1st Declension (Feminine)
    { id: "puella", unit: "fall", chapter: 1, decl: "1", gender: "f.", label: "1st Declension (F)", nomSg: "puella", genSg: "puellae", stem: "puell", gloss: "girl" },
    { id: "villa", unit: "fall", chapter: 5, decl: "1", gender: "f.", label: "1st Declension (F)", nomSg: "vīlla", genSg: "vīllae", stem: "vīll", gloss: "country house, villa" },
    { id: "rosa", unit: "fall", chapter: 5, decl: "1", gender: "f.", label: "1st Declension (F)", nomSg: "rosa", genSg: "rosae", stem: "ros", gloss: "rose" },
    { id: "aqua", unit: "fall", chapter: 5, decl: "1", gender: "f.", label: "1st Declension (F)", nomSg: "aqua", genSg: "aquae", stem: "aqu", gloss: "water" },
    { id: "herba", unit: "fall", chapter: 9, decl: "1", gender: "f.", label: "1st Declension (F)", nomSg: "herba", genSg: "herbae", stem: "herb", gloss: "grass, plant" },
    { id: "umbra", unit: "fall", chapter: 9, decl: "1", gender: "f.", label: "1st Declension (F)", nomSg: "umbra", genSg: "umbrae", stem: "umbr", gloss: "shade, shadow" },
    { id: "taberna", unit: "fall", chapter: 8, decl: "1", gender: "f.", label: "1st Declension (F)", nomSg: "taberna", genSg: "tabernae", stem: "tabern", gloss: "shop" },
    { id: "via", unit: "fall", chapter: 6, decl: "1", gender: "f.", label: "1st Declension (F)", nomSg: "via", genSg: "viae", stem: "vi", gloss: "road, way" },
    { id: "ancilla", unit: "fall", chapter: 2, decl: "1", gender: "f.", label: "1st Declension (F)", nomSg: "ancilla", genSg: "ancillae", stem: "ancill", gloss: "maidservant" },
    { id: "femina", unit: "fall", chapter: 2, decl: "1", gender: "f.", label: "1st Declension (F)", nomSg: "fēmina", genSg: "fēminae", stem: "fēmin", gloss: "woman" },

    // 2nd Declension (Masculine)
    { id: "servus", unit: "fall", chapter: 2, decl: "2m", gender: "m.", label: "2nd Declension (M)", nomSg: "servus", genSg: "servī", stem: "serv", gloss: "slave" },
    { id: "dominus", unit: "fall", chapter: 4, decl: "2m", gender: "m.", label: "2nd Declension (M)", nomSg: "dominus", genSg: "dominī", stem: "domin", gloss: "master" },
    { id: "equus", unit: "fall", chapter: 6, decl: "2m", gender: "m.", label: "2nd Declension (M)", nomSg: "equus", genSg: "equī", stem: "equ", gloss: "horse" },
    { id: "hortus", unit: "fall", chapter: 5, decl: "2m", gender: "m.", label: "2nd Declension (M)", nomSg: "hortus", genSg: "hortī", stem: "hort", gloss: "garden" },
    { id: "anulus", unit: "fall", chapter: 8, decl: "2m", gender: "m.", label: "2nd Declension (M)", nomSg: "ānulus", genSg: "ānulī", stem: "ānul", gloss: "ring" },
    { id: "campus", unit: "fall", chapter: 9, decl: "2m", gender: "m.", label: "2nd Declension (M)", nomSg: "campus", genSg: "campī", stem: "camp", gloss: "field, plain" },
    { id: "rivus", unit: "fall", chapter: 9, decl: "2m", gender: "m.", label: "2nd Declension (M)", nomSg: "rīvus", genSg: "rīvī", stem: "rīv", gloss: "stream, brook" },
    { id: "puer", unit: "fall", chapter: 2, decl: "2m", gender: "m.", label: "2nd Declension (M)", nomSg: "puer", genSg: "puerī", stem: "puer", gloss: "boy" },
    { id: "ager", unit: "fall", chapter: 9, decl: "2m", gender: "m.", label: "2nd Declension (M)", nomSg: "ager", genSg: "agrī", stem: "agr", gloss: "field" },

    // 2nd Declension (Neuter)
    { id: "malum", unit: "fall", chapter: 7, decl: "2n", gender: "n.", label: "2nd Declension (N)", nomSg: "mālum", genSg: "mālī", stem: "māl", gloss: "apple" },
    { id: "pratum", unit: "fall", chapter: 9, decl: "2n", gender: "n.", label: "2nd Declension (N)", nomSg: "prātum", genSg: "prātī", stem: "prāt", gloss: "meadow" },
    { id: "baculum", unit: "fall", chapter: 4, decl: "2n", gender: "n.", label: "2nd Declension (N)", nomSg: "baculum", genSg: "baculī", stem: "bacul", gloss: "stick, staff" },
    { id: "caelum", unit: "fall", chapter: 9, decl: "2n", gender: "n.", label: "2nd Declension (N)", nomSg: "caelum", genSg: "caelī", stem: "cael", gloss: "sky, heaven" },
    { id: "ornamentum", unit: "fall", chapter: 8, decl: "2n", gender: "n.", label: "2nd Declension (N)", nomSg: "ōrnāmentum", genSg: "ōrnāmentī", stem: "ōrnāment", gloss: "ornament, jewel" },
    { id: "tectum", unit: "fall", chapter: 5, decl: "2n", gender: "n.", label: "2nd Declension (N)", nomSg: "tēctum", genSg: "tēctī", stem: "tēct", gloss: "roof, house" },

    // 3rd Declension Consonant Stems (M/F)
    { id: "arbor", unit: "fall", chapter: 9, decl: "3c", gender: "f.", label: "3rd Declension (Cons.)", nomSg: "arbor", genSg: "arboris", stem: "arbor", iStem: false, gloss: "tree" },
    { id: "canis", unit: "fall", chapter: 9, decl: "3c", gender: "m.", label: "3rd Declension (Cons.)", nomSg: "canis", genSg: "canis", stem: "can", iStem: false, gloss: "dog" },
    { id: "mercator", unit: "fall", chapter: 8, decl: "3c", gender: "m.", label: "3rd Declension (Cons.)", nomSg: "mercātor", genSg: "mercātōris", stem: "mercātōr", iStem: false, gloss: "merchant" },
    { id: "clamor", unit: "fall", chapter: 9, decl: "3c", gender: "m.", label: "3rd Declension (Cons.)", nomSg: "clāmor", genSg: "clāmōris", stem: "clāmōr", iStem: false, gloss: "shout, loud noise" },
    { id: "timor", unit: "fall", chapter: 9, decl: "3c", gender: "m.", label: "3rd Declension (Cons.)", nomSg: "timor", genSg: "timōris", stem: "timōr", iStem: false, gloss: "fear" },
    { id: "pater", unit: "fall", chapter: 2, decl: "3c", gender: "m.", label: "3rd Declension (Cons.)", nomSg: "pater", genSg: "patris", stem: "patr", iStem: false, gloss: "father" },
    { id: "mater", unit: "fall", chapter: 2, decl: "3c", gender: "f.", label: "3rd Declension (Cons.)", nomSg: "māter", genSg: "mātris", stem: "mātr", iStem: false, gloss: "mother" },
    { id: "sol", unit: "fall", chapter: 9, decl: "3c", gender: "m.", label: "3rd Declension (Cons.)", nomSg: "sōl", genSg: "sōlis", stem: "sōl", iStem: false, gloss: "sun" },

    // 3rd Declension I-Stems (M/F)
    { id: "ovis", unit: "fall", chapter: 9, decl: "3i", gender: "f.", label: "3rd Declension (I-Stem)", nomSg: "ovis", genSg: "ovis", stem: "ov", iStem: true, gloss: "sheep" },
    { id: "mons", unit: "fall", chapter: 9, decl: "3i", gender: "m.", label: "3rd Declension (I-Stem)", nomSg: "mōns", genSg: "montis", stem: "mont", iStem: true, gloss: "mountain" },
    { id: "collis", unit: "fall", chapter: 9, decl: "3i", gender: "m.", label: "3rd Declension (I-Stem)", nomSg: "collis", genSg: "collis", stem: "coll", iStem: true, gloss: "hill" },
    { id: "vallis", unit: "fall", chapter: 9, decl: "3i", gender: "f.", label: "3rd Declension (I-Stem)", nomSg: "vallis", genSg: "vallis", stem: "vall", iStem: true, gloss: "valley" },
    { id: "nubes", unit: "fall", chapter: 9, decl: "3i", gender: "f.", label: "3rd Declension (I-Stem)", nomSg: "nūbēs", genSg: "nūbis", stem: "nūb", iStem: true, gloss: "cloud" },
    { id: "dens", unit: "fall", chapter: 9, decl: "3i", gender: "m.", label: "3rd Declension (I-Stem)", nomSg: "dēns", genSg: "dentis", stem: "dent", iStem: true, gloss: "tooth" },
  ];

  // Deliberately excludes exact exam regular verbs (vocō, videō, dūcō, audiō) while keeping sum, esse
  const VERBS = [
    // 1st Conjugation
    { id: "porto", unit: "fall", chapter: 6, conj: "1", label: "1st Conjugation", firstPP: "portō", inf: "portāre", stem: "port", gloss: "to carry", passiveOk: true },
    { id: "ambulo", unit: "fall", chapter: 6, conj: "1", label: "1st Conjugation", firstPP: "ambulō", inf: "ambulāre", stem: "ambul", gloss: "to walk", passiveOk: false },
    { id: "laudo", unit: "fall", chapter: 9, conj: "1", label: "1st Conjugation", firstPP: "laudō", inf: "laudāre", stem: "laud", gloss: "to praise", passiveOk: true },
    { id: "clamo", unit: "fall", chapter: 3, conj: "1", label: "1st Conjugation", firstPP: "clāmō", inf: "clāmāre", stem: "clām", gloss: "to shout", passiveOk: false },
    { id: "saluto", unit: "fall", chapter: 4, conj: "1", label: "1st Conjugation", firstPP: "salūtō", inf: "salūtāre", stem: "salūt", gloss: "to greet", passiveOk: true },
    { id: "intro", unit: "fall", chapter: 6, conj: "1", label: "1st Conjugation", firstPP: "intrō", inf: "intrāre", stem: "intr", gloss: "to enter", passiveOk: true },
    { id: "latro", unit: "fall", chapter: 9, conj: "1", label: "1st Conjugation", firstPP: "lātrō", inf: "lātrāre", stem: "lātr", gloss: "to bark", passiveOk: false },

    // 2nd Conjugation
    { id: "habeo", unit: "fall", chapter: 4, conj: "2", label: "2nd Conjugation", firstPP: "habeō", inf: "habēre", stem: "hab", gloss: "to have", passiveOk: true },
    { id: "timeo", unit: "fall", chapter: 6, conj: "2", label: "2nd Conjugation", firstPP: "timeō", inf: "timēre", stem: "tim", gloss: "to fear", passiveOk: true },
    { id: "rideo", unit: "fall", chapter: 3, conj: "2", label: "2nd Conjugation", firstPP: "rīdeō", inf: "rīdēre", stem: "rīd", gloss: "to laugh", passiveOk: false },
    { id: "teneo", unit: "fall", chapter: 4, conj: "2", label: "2nd Conjugation", firstPP: "teneō", inf: "tenēre", stem: "ten", gloss: "to hold", passiveOk: true },
    { id: "taceo", unit: "fall", chapter: 4, conj: "2", label: "2nd Conjugation", firstPP: "taceō", inf: "tacēre", stem: "tac", gloss: "to be quiet", passiveOk: false },

    // 3rd Conjugation
    { id: "pono", unit: "fall", chapter: 4, conj: "3", label: "3rd Conjugation", firstPP: "pōnō", inf: "pōnere", stem: "pōn", gloss: "to put, place", passiveOk: true },
    { id: "curro", unit: "fall", chapter: 7, conj: "3", label: "3rd Conjugation", firstPP: "currō", inf: "currere", stem: "curr", gloss: "to run", passiveOk: false },
    { id: "bibo", unit: "fall", chapter: 9, conj: "3", label: "3rd Conjugation", firstPP: "bibō", inf: "bibere", stem: "bib", gloss: "to drink", passiveOk: true },
    { id: "quaero", unit: "fall", chapter: 9, conj: "3", label: "3rd Conjugation", firstPP: "quaerō", inf: "quaerere", stem: "quaer", gloss: "to seek, look for", passiveOk: true },
    { id: "relinquo", unit: "fall", chapter: 9, conj: "3", label: "3rd Conjugation", firstPP: "relinquō", inf: "relinquere", stem: "relinqu", gloss: "to leave behind", passiveOk: true },

    // 4th Conjugation
    { id: "venio", unit: "fall", chapter: 6, conj: "4", label: "4th Conjugation", firstPP: "veniō", inf: "venīre", stem: "ven", gloss: "to come", passiveOk: false },
    { id: "dormio", unit: "fall", chapter: 3, conj: "4", label: "4th Conjugation", firstPP: "dormiō", inf: "dormīre", stem: "dorm", gloss: "to sleep", passiveOk: false },
    { id: "aperio", unit: "fall", chapter: 7, conj: "4", label: "4th Conjugation", firstPP: "aperiō", inf: "aperīre", stem: "aper", gloss: "to open", passiveOk: true },
    { id: "reperio", unit: "fall", chapter: 9, conj: "4", label: "4th Conjugation", firstPP: "reperiō", inf: "reperīre", stem: "reper", gloss: "to find", passiveOk: true },

    // Irregular
    { id: "sum", unit: "fall", chapter: 1, conj: "irreg", label: "Irregular Verb", firstPP: "sum", inf: "esse", stem: "", gloss: "to be", passiveOk: false },
  ];

  // Seven Cases interactive question bank (including Locative use + noun types)
  const CASE_QUESTIONS = [
    {
      id: "nom-subj",
      unit: "fall",
      chapter: 1,
      caseName: "Nominative",
      prompt: "What are the two main uses of the Nominative case in a Latin sentence?",
      options: [
        "Subject of the verb and predicate nominative (after est / sunt)",
        "Direct object of the verb and motion toward",
        "Possession (“of ___”) and partitive whole",
        "Indirect object (“to / for ___”)",
      ],
      correctIndex: 0,
      explanation: "The Nominative marks the subject performing/receiving the main verb and any predicate noun/adjective renaming the subject after est / sunt.",
    },
    {
      id: "gen-poss",
      unit: "fall",
      chapter: 2,
      caseName: "Genitive",
      prompt: "Which English preposition best captures the core meaning of the Genitive case?",
      options: ["“to / for”", "“of” (or ’s possession)", "“with / by means of”", "“in / at”"],
      correctIndex: 1,
      explanation: "The Genitive expresses possession or limitation (“of ___” / “___’s”), as in clāmor canis (“the barking of the dog”).",
    },
    {
      id: "dat-io",
      unit: "fall",
      chapter: 7,
      caseName: "Dative",
      prompt: "In the sentence «Mercātor puellae mālum dat», what case is «puellae» and why?",
      options: [
        "Genitive singular — possession (“of the girl”)",
        "Nominative plural — subject (“the girls”)",
        "Dative singular — indirect object (“to the girl”)",
        "Locative singular — place where (“at the girl’s”)",
      ],
      correctIndex: 2,
      explanation: "With verbs of giving or showing (dat, ostendit), the Dative marks the indirect object (“to / for ___”).",
    },
    {
      id: "acc-do",
      unit: "fall",
      chapter: 3,
      caseName: "Accusative",
      prompt: "Besides marking the direct object of a transitive verb, what else does the Accusative case do?",
      options: [
        "Shows possession without a preposition",
        "Expresses direct address when calling someone",
        "Follows motion-toward prepositions (ad, in, per, prope, suprā)",
        "Marks the personal agent with ā / ab",
      ],
      correctIndex: 2,
      explanation: "The Accusative marks the direct object AND serves as the object of motion/space prepositions such as ad, in (into), per, prope, and suprā.",
    },
    {
      id: "abl-prep-means",
      unit: "fall",
      chapter: 5,
      caseName: "Ablative",
      prompt: "Which set correctly describes the Ablative case in Chapters I–IX?",
      options: [
        "Direct object and indirect object",
        "Object of prepositions (in, cum, sine, ā/ab, ē/ex, sub), Means/Instrument, and Personal Agent (ā/ab)",
        "Only used with names of cities and small islands",
        "Subject of the sentence and direct address",
      ],
      correctIndex: 1,
      explanation: "The Ablative serves after prepositions like in/cum/sine/ā/ē/sub, expresses Means/Instrument without a preposition (baculō), and marks Personal Agent (ā servīs).",
    },
    {
      id: "abl-agent-vs-means",
      unit: "fall",
      chapter: 6,
      caseName: "Ablative",
      prompt: "How do you distinguish Ablative of Personal Agent from Ablative of Means?",
      options: [
        "Personal Agent uses ā / ab + a living person with a passive verb; Means uses NO preposition (a tool/thing)",
        "Personal Agent uses cum; Means uses ad",
        "Personal Agent uses the Dative; Means uses the Genitive",
        "Both always require the preposition in",
      ],
      correctIndex: 0,
      explanation: "Compare «ā servīs portātur» (by slaves = Personal Agent with ā/ab) vs. «baculō verberat» (with a stick = Means, no preposition).",
    },
    {
      id: "voc-use",
      unit: "fall",
      chapter: 4,
      caseName: "Vocative",
      prompt: "What is the Vocative case used for, and how do 2nd-declension nouns in -us form it?",
      options: [
        "Indirect object; -us changes to -ō",
        "Direct address (speaking to someone); -us changes to -e (and -ius to -ī)",
        "Place where; -us changes to -ī",
        "Possession; -us changes to -um",
      ],
      correctIndex: 1,
      explanation: "The Vocative is used for direct address (“Mārce!”, “Domine!”, “Iūlī!”). Only 2nd-declension -us (-e) and -ius (-ī) nouns differ from the Nominative.",
    },
    {
      id: "loc-use",
      unit: "fall",
      chapter: 6,
      caseName: "Locative",
      prompt: "What is the Locative case used to express?",
      options: [
        "Motion toward a city (“to Rome”)",
        "Motion away from a town (“from Tusculum”)",
        "“Place where” (location “in / at ___”) WITHOUT a preposition",
        "Direct address to a person",
      ],
      correctIndex: 2,
      explanation: "The Locative expresses “place where” (location “in / at ___”) without using the preposition in.",
    },
    {
      id: "loc-nouns",
      unit: "fall",
      chapter: 6,
      caseName: "Locative",
      prompt: "Which types of nouns are allowed to use the Locative case in Latin?",
      options: [
        "Any 1st-, 2nd-, or 3rd-declension noun",
        "Names of countries, rivers, and mountains",
        "Names of cities, towns, and small islands (plus domī, humī, rūrī)",
        "Only 3rd-declension neuter nouns",
      ],
      correctIndex: 2,
      explanation: "ONLY names of cities, towns, and small islands (e.g., Rōmae, Tūsculī, Dēlī) plus the common nouns domī (at home), humī (on the ground), and rūrī (in the country) use the Locative.",
    },
    {
      id: "loc-example",
      unit: "fall",
      chapter: 6,
      caseName: "Locative",
      prompt: "Which sentence correctly uses a Locative form?",
      options: [
        "Iūlius in Tūsculum habitat.",
        "Iūlius Tūsculī habitat.",
        "Canis campō iacet.",
        "Mercātor vīllā manet.",
      ],
      correctIndex: 1,
      explanation: "Tūsculum is a town, so “in Tusculum” is the Locative Tūsculī without a preposition. Campus and vīlla are not town/city names and need in + ablative.",
    },
    {
      id: "case-identify-gen",
      unit: "fall",
      chapter: 8,
      caseName: "Case ID",
      prompt: "Identify the case and function of «mercātōris» in «tabernam Albīnī, mercātōris pecūniōsī».",
      options: [
        "Nominative plural — subjects",
        "Genitive singular — possession / apposition (“of the wealthy merchant”)",
        "Dative plural — indirect objects",
        "Accusative plural — direct objects",
      ],
      correctIndex: 1,
      explanation: "3rd-declension nouns form the Genitive Singular in -is (mercātōris = “of the merchant”).",
    },
    {
      id: "case-identify-dat",
      unit: "fall",
      chapter: 8,
      caseName: "Case ID",
      prompt: "In «Iūlius Lȳdiae et Aemiliae ānulōs dat», why are «Lȳdiae» and «Aemiliae» Dative rather than Genitive?",
      options: [
        "Because they are objects of the preposition cum",
        "Because dat (“gives”) takes a Dative indirect object (“to Lydia and Aemilia”)",
        "Because they are plural subjects",
        "Because both are city names in the Locative",
      ],
      correctIndex: 1,
      explanation: "1st-declension Genitive sg. and Dative sg. both end in -ae; context with dat (“gives”) shows they are Dative indirect objects.",
    },
  ];

  // Shared dropdown choices for Grammar in Context (Part C3 style)
  const CONTEXT_DECL_OPTIONS = ["1st", "2nd (M)", "2nd (N)", "3rd"];
  const CONTEXT_CASE_NUM_OPTIONS = [
    "Nominative Singular",
    "Nominative Plural",
    "Genitive Singular",
    "Genitive Plural",
    "Dative Singular",
    "Dative Plural",
    "Accusative Singular",
    "Accusative Plural",
    "Ablative Singular",
    "Ablative Plural",
  ];
  const CONTEXT_FUNC_OPTIONS = [
    "Subject",
    "Possession (“of ___”)",
    "Indirect Object (“to / for ___”)",
    "Direct Object",
    "Object of Preposition",
    "Ablative of Means (“with / by”)",
    "Personal Agent (ā/ab)",
  ];
  const CONTEXT_CONJ_OPTIONS = [
    "1st (-āre)",
    "2nd (-ēre)",
    "3rd (-ere)",
    "4th (-īre)",
    "Irregular (esse)",
  ];
  const CONTEXT_PNV_OPTIONS = [
    "1st Sg. Active",
    "2nd Sg. Active",
    "3rd Sg. Active",
    "1st Pl. Active",
    "2nd Pl. Active",
    "3rd Pl. Active",
    "3rd Sg. Passive",
    "3rd Pl. Passive",
    "Imperative Sg.",
    "Imperative Pl.",
  ];

  // 28 Grammar-in-Context items (14 nouns, 14 verbs) — deliberately avoids silva/lupus/oppidum/pāstor/vocō/videō/dūcō/audiō
  const CONTEXT_ITEMS = [
    // 14 Noun Context Items
    {
      id: "ctx-n-arbor",
      unit: "fall",
      chapter: 9,
      kind: "noun",
      tags: ["ctx-noun", "ctx-trap"],
      sentenceHtml: 'Canis fessus sub <span class="ctx-target">arbore</span> dormit.',
      lemma: "arbor, arboris (f.)",
      decl: "3rd",
      caseNum: "Ablative Singular",
      func: "Object of Preposition",
      explanation: "arbor, arboris is 3rd declension; -e is Ablative Singular governed by sub (“under a tree” = Place Where).",
    },
    {
      id: "ctx-n-mala",
      unit: "fall",
      chapter: 7,
      kind: "noun",
      tags: ["ctx-noun", "ctx-trap"],
      sentenceHtml: 'Puerī laetī <span class="ctx-target">māla</span> rubra in hortō reperiunt.',
      lemma: "mālum, mālī (n.)",
      decl: "2nd (N)",
      caseNum: "Accusative Plural",
      func: "Direct Object",
      explanation: "mālum is 2nd-declension Neuter, so -a is Plural (NOT 1st-decl. sg.!). Because puerī is already the plural subject of reperiunt, māla is the Accusative Plural Direct Object.",
    },
    {
      id: "ctx-n-ornamenta",
      unit: "fall",
      chapter: 8,
      kind: "noun",
      tags: ["ctx-noun", "ctx-trap"],
      sentenceHtml: 'Mercātor fēminīs <span class="ctx-target">ōrnāmenta</span> pulchra ostendit.',
      lemma: "ōrnāmentum, -ī (n.)",
      decl: "2nd (N)",
      caseNum: "Accusative Plural",
      func: "Direct Object",
      explanation: "ōrnāmenta ends in -a because 2nd-declension Neuter Nominative & Accusative Plural end in -a. Here mercātor is the subject, so ōrnāmenta is the Direct Object.",
    },
    {
      id: "ctx-n-viam",
      unit: "fall",
      chapter: 6,
      kind: "noun",
      tags: ["ctx-noun", "ctx-trap"],
      sentenceHtml: 'Servī saccōs magnōs per <span class="ctx-target">viam</span> portant.',
      lemma: "via, viae (f.)",
      decl: "1st",
      caseNum: "Accusative Singular",
      func: "Object of Preposition",
      explanation: "viam is 1st-declension Accusative Singular, but it follows per (“along/through”), making it the Object of a Preposition—NOT the direct object (saccōs is the direct object).",
    },
    {
      id: "ctx-n-hortum",
      unit: "fall",
      chapter: 5,
      kind: "noun",
      tags: ["ctx-noun", "ctx-trap"],
      sentenceHtml: 'Puellae cum rosīs in <span class="ctx-target">hortum</span> currunt.',
      lemma: "hortus, hortī (m.)",
      decl: "2nd (M)",
      caseNum: "Accusative Singular",
      func: "Object of Preposition",
      explanation: "in + Accusative (hortum) expresses motion into (“into the garden”). It is the Object of Preposition in, not a direct object.",
    },
    {
      id: "ctx-n-tabernam",
      unit: "fall",
      chapter: 8,
      kind: "noun",
      tags: ["ctx-noun", "ctx-trap"],
      sentenceHtml: 'Iūlius et Aemilia ad <span class="ctx-target">tabernam</span> Albīnī ambulant.',
      lemma: "taberna, tabernae (f.)",
      decl: "1st",
      caseNum: "Accusative Singular",
      func: "Object of Preposition",
      explanation: "After ad (“toward / to”), tabernam is 1st-declension Accusative Singular serving as Object of the Preposition ad.",
    },
    {
      id: "ctx-n-mercatoris",
      unit: "fall",
      chapter: 8,
      kind: "noun",
      tags: ["ctx-noun"],
      sentenceHtml: 'Saccus <span class="ctx-target">mercātōris</span> plēnus nummōrum est.',
      lemma: "mercātor, mercātōris (m.)",
      decl: "3rd",
      caseNum: "Genitive Singular",
      func: "Possession (“of ___”)",
      explanation: "mercātōris ends in -is (3rd-declension Genitive Singular): “the bag OF the merchant.”",
    },
    {
      id: "ctx-n-canis",
      unit: "fall",
      chapter: 9,
      kind: "noun",
      tags: ["ctx-noun"],
      sentenceHtml: 'Clāmor <span class="ctx-target">canis</span> ā puerīs timētur.',
      lemma: "canis, canis (m.)",
      decl: "3rd",
      caseNum: "Genitive Singular",
      func: "Possession (“of ___”)",
      explanation: "canis is 3rd-declension Genitive Singular modifying clāmor (“the barking/shout OF the dog”).",
    },
    {
      id: "ctx-n-puellae",
      unit: "fall",
      chapter: 7,
      kind: "noun",
      tags: ["ctx-noun"],
      sentenceHtml: 'Māter <span class="ctx-target">puellae</span> rosās pulchrās dat.',
      lemma: "puella, puellae (f.)",
      decl: "1st",
      caseNum: "Dative Singular",
      func: "Indirect Object (“to / for ___”)",
      explanation: "With dat (“gives”), -ae on puellae is Dative Singular Indirect Object (“to the girl”), while rosās is the direct object.",
    },
    {
      id: "ctx-n-domino",
      unit: "fall",
      chapter: 8,
      kind: "noun",
      tags: ["ctx-noun"],
      sentenceHtml: 'Albīnus <span class="ctx-target">dominō</span> ānulum gemmātum ostendit.',
      lemma: "dominus, dominī (m.)",
      decl: "2nd (M)",
      caseNum: "Dative Singular",
      func: "Indirect Object (“to / for ___”)",
      explanation: "With ostendit (“shows”), dominō is 2nd-declension Dative Singular Indirect Object (“shows a jeweled ring TO the master”).",
    },
    {
      id: "ctx-n-servis",
      unit: "fall",
      chapter: 6,
      kind: "noun",
      tags: ["ctx-noun", "ctx-trap"],
      sentenceHtml: 'Lectīca magna ā <span class="ctx-target">servīs</span> fessīs portātur.',
      lemma: "servus, servī (m.)",
      decl: "2nd (M)",
      caseNum: "Ablative Plural",
      func: "Personal Agent (ā/ab)",
      explanation: "With a passive verb (portātur), ā + Ablative Plural (ā servīs) marks the Personal Agent (“carried BY the tired slaves”).",
    },
    {
      id: "ctx-n-baculo",
      unit: "fall",
      chapter: 4,
      kind: "noun",
      tags: ["ctx-noun", "ctx-trap"],
      sentenceHtml: 'Dominus īrātus servum improbum <span class="ctx-target">baculō</span> verberat.',
      lemma: "baculum, baculī (n.)",
      decl: "2nd (N)",
      caseNum: "Ablative Singular",
      func: "Ablative of Means (“with / by”)",
      explanation: "baculō has NO preposition and names a tool/instrument—2nd-declension Neuter Ablative Singular of Means (“beats WITH a stick”).",
    },
    {
      id: "ctx-n-montes",
      unit: "fall",
      chapter: 9,
      kind: "noun",
      tags: ["ctx-noun"],
      sentenceHtml: 'Ferae timidae per vallēs in <span class="ctx-target">montēs</span> currunt.',
      lemma: "mōns, montis (m.)",
      decl: "3rd",
      caseNum: "Accusative Plural",
      func: "Object of Preposition",
      explanation: "mōns, montis is 3rd declension; after motion preposition in (“into”), montēs is Accusative Plural Object of Preposition.",
    },
    {
      id: "ctx-n-oves",
      unit: "fall",
      chapter: 9,
      kind: "noun",
      tags: ["ctx-noun"],
      sentenceHtml: 'Canis niger <span class="ctx-target">ovēs</span> albās in campō custōdit.',
      lemma: "ovis, ovis (f.)",
      decl: "3rd",
      caseNum: "Accusative Plural",
      func: "Direct Object",
      explanation: "Canis niger is the singular subject; ovēs albās (3rd-declension Accusative Plural) receives the action of custōdit as the Direct Object.",
    },

    // 14 Verb Context Items
    {
      id: "ctx-v-relinquit",
      unit: "fall",
      chapter: 9,
      kind: "verb",
      tags: ["ctx-verb"],
      sentenceHtml: 'Canis cēterās ovēs in campō <span class="ctx-target">relinquit</span> et ad collem currit.',
      lemma: "relinquō, relinquere",
      conj: "3rd (-ere)",
      pnv: "3rd Sg. Active",
      meaningOptions: [
        "he/she/it leaves behind",
        "to leave behind",
        "he/she/it is left behind",
        "they leave behind",
      ],
      correctMeaningIndex: 0,
      explanation: "relinquere has short -ere (3rd conj.); -it is 3rd Singular Active: “leaves behind” (NOT infinitive “to leave”).",
    },
    {
      id: "ctx-v-reperiunt",
      unit: "fall",
      chapter: 9,
      kind: "verb",
      tags: ["ctx-verb"],
      sentenceHtml: 'Puerī vestīgia canis in terrā <span class="ctx-target">reperiunt</span>.',
      lemma: "reperiō, reperīre",
      conj: "4th (-īre)",
      pnv: "3rd Pl. Active",
      meaningOptions: [
        "they repeat",
        "they find",
        "he/she finds",
        "they are found",
      ],
      correctMeaningIndex: 1,
      explanation: "reperīre is 4th conj. (-īre); -iunt is 3rd Plural Active: “they find” (watch out for the false cognate “repeat”!).",
    },
    {
      id: "ctx-v-timet",
      unit: "fall",
      chapter: 6,
      kind: "verb",
      tags: ["ctx-verb"],
      sentenceHtml: 'Ovis nigra canem magnum nōn <span class="ctx-target">timet</span>.',
      lemma: "timeō, timēre",
      conj: "2nd (-ēre)",
      pnv: "3rd Sg. Active",
      meaningOptions: [
        "is feared",
        "times / counts",
        "fears / is afraid of",
        "to fear",
      ],
      correctMeaningIndex: 2,
      explanation: "timēre has long -ēre (2nd conj.); -et is 3rd Singular Active: “fears / is afraid of.”",
    },
    {
      id: "ctx-v-portatur",
      unit: "fall",
      chapter: 6,
      kind: "verb",
      tags: ["ctx-verb", "ctx-trap"],
      sentenceHtml: 'Saccus plēnus mālōrum ā servō <span class="ctx-target">portātur</span>.',
      lemma: "portō, portāre",
      conj: "1st (-āre)",
      pnv: "3rd Sg. Passive",
      meaningOptions: [
        "carries",
        "is carried / is being carried",
        "they are carried",
        "walks",
      ],
      correctMeaningIndex: 1,
      explanation: "portāre is 1st conj.; -tur marks 3rd Singular Passive: “is carried” (ā servō = “by the slave”).",
    },
    {
      id: "ctx-v-portantur",
      unit: "fall",
      chapter: 6,
      kind: "verb",
      tags: ["ctx-verb", "ctx-trap"],
      sentenceHtml: 'Saccī magnī per Viam Latīnam ā servīs <span class="ctx-target">portantur</span>.',
      lemma: "portō, portāre",
      conj: "1st (-āre)",
      pnv: "3rd Pl. Passive",
      meaningOptions: [
        "they carry",
        "it is carried",
        "they are carried",
        "they put",
      ],
      correctMeaningIndex: 2,
      explanation: "-ntur is 3rd Plural Passive on 1st-conjugation portō: “they are carried.”",
    },
    {
      id: "ctx-v-tenemus",
      unit: "fall",
      chapter: 4,
      kind: "verb",
      tags: ["ctx-verb"],
      sentenceHtml: 'Nōs octōgintā sēstertiōs in sacculō <span class="ctx-target">tenēmus</span>.',
      lemma: "teneō, tenēre",
      conj: "2nd (-ēre)",
      pnv: "1st Pl. Active",
      meaningOptions: [
        "we hold / are holding",
        "you all hold",
        "they hold",
        "to hold",
      ],
      correctMeaningIndex: 0,
      explanation: "tenēre is 2nd conj. (-ēre); -mus is 1st Plural Active: “we hold.”",
    },
    {
      id: "ctx-v-ponis",
      unit: "fall",
      chapter: 4,
      kind: "verb",
      tags: ["ctx-verb"],
      sentenceHtml: 'Cūr rosās pulchrās in aquā <span class="ctx-target">pōnis</span>, Iūlia?',
      lemma: "pōnō, pōnere",
      conj: "3rd (-ere)",
      pnv: "2nd Sg. Active",
      meaningOptions: [
        "he/she puts",
        "you (sg.) put / place",
        "you all put",
        "to put",
      ],
      correctMeaningIndex: 1,
      explanation: "pōnere is 3rd conj. (-ere, so vowel shifts to -i-); -is is 2nd Singular Active: “you (sg.) put.”",
    },
    {
      id: "ctx-v-tacete",
      unit: "fall",
      chapter: 4,
      kind: "verb",
      tags: ["ctx-verb", "ctx-trap"],
      sentenceHtml: '“<span class="ctx-target">Tacēte</span>, puerī!” clāmat Aemilia īrāta.',
      lemma: "taceō, tacēre",
      conj: "2nd (-ēre)",
      pnv: "Imperative Pl.",
      meaningOptions: [
        "you all are quiet",
        "Be quiet! (plural command)",
        "Be quiet! (singular command)",
        "they are quiet",
      ],
      correctMeaningIndex: 1,
      explanation: "-ēte on 2nd-conjugation taceō is the Plural Imperative command addressed to puerī: “Be quiet!”",
    },
    {
      id: "ctx-v-aperitur",
      unit: "fall",
      chapter: 7,
      kind: "verb",
      tags: ["ctx-verb"],
      sentenceHtml: 'Ōstium tabernae ā mercātōre <span class="ctx-target">aperītur</span>.',
      lemma: "aperiō, aperīre",
      conj: "4th (-īre)",
      pnv: "3rd Sg. Passive",
      meaningOptions: [
        "opens",
        "they are opened",
        "is opened / is being opened",
        "is praised",
      ],
      correctMeaningIndex: 2,
      explanation: "aperīre is 4th conj. (-īre); -tur marks 3rd Singular Passive: “the door is opened by the shopkeeper.”",
    },
    {
      id: "ctx-v-laudatur",
      unit: "fall",
      chapter: 9,
      kind: "verb",
      tags: ["ctx-verb", "ctx-trap"],
      sentenceHtml: 'Canis bonus ā dominō laetō <span class="ctx-target">laudātur</span>.',
      lemma: "laudō, laudāre",
      conj: "1st (-āre)",
      pnv: "3rd Sg. Passive",
      meaningOptions: [
        "praises",
        "is praised",
        "barks",
        "is carried",
      ],
      correctMeaningIndex: 1,
      explanation: "laudāre (1st conj.) means “to praise”; -tur makes it 3rd Singular Passive: “is praised.”",
    },
    {
      id: "ctx-v-bibunt",
      unit: "fall",
      chapter: 9,
      kind: "verb",
      tags: ["ctx-verb"],
      sentenceHtml: 'Ovēs fessae aquam frīgidam ex rīvō <span class="ctx-target">bibunt</span>.',
      lemma: "bibō, bibere",
      conj: "3rd (-ere)",
      pnv: "3rd Pl. Active",
      meaningOptions: [
        "they drink",
        "it drinks",
        "they are drunk",
        "to drink",
      ],
      correctMeaningIndex: 0,
      explanation: "bibere is 3rd conj. (-ere); -unt is 3rd Plural Active: “they drink.”",
    },
    {
      id: "ctx-v-venis",
      unit: "fall",
      chapter: 6,
      kind: "verb",
      tags: ["ctx-verb"],
      sentenceHtml: 'Unde <span class="ctx-target">venīs</span>, Mēde, et quō ambulās?',
      lemma: "veniō, venīre",
      conj: "4th (-īre)",
      pnv: "2nd Sg. Active",
      meaningOptions: [
        "they come",
        "you all come",
        "you (sg.) come / are coming",
        "Come!",
      ],
      correctMeaningIndex: 2,
      explanation: "venīre is 4th conj. (-īre); -īs is 2nd Singular Active: “you (sg.) come.”",
    },
    {
      id: "ctx-v-estis",
      unit: "fall",
      chapter: 4,
      kind: "verb",
      tags: ["ctx-verb", "ctx-trap"],
      sentenceHtml: '“Cūr tam īrātī <span class="ctx-target">estis</span>, puerī?” interrogat pater.',
      lemma: "sum, esse",
      conj: "Irregular (esse)",
      pnv: "2nd Pl. Active",
      meaningOptions: [
        "we are",
        "you all are",
        "they are",
        "you (sg.) are",
      ],
      correctMeaningIndex: 1,
      explanation: "sum, esse is irregular: sum, es, est, sumus, estis (you all are), sunt.",
    },
    {
      id: "ctx-v-quaeritis",
      unit: "fall",
      chapter: 9,
      kind: "verb",
      tags: ["ctx-verb"],
      sentenceHtml: 'Quid in hortō sub arboribus <span class="ctx-target">quaeritis</span>, puellae?',
      lemma: "quaerō, quaerere",
      conj: "3rd (-ere)",
      pnv: "2nd Pl. Active",
      meaningOptions: [
        "you all seek / look for",
        "we look for",
        "they look for",
        "Look for! (pl.)",
      ],
      correctMeaningIndex: 0,
      explanation: "quaerere is 3rd conj.; -itis is 2nd Plural Active: “you all seek / are looking for.”",
    },
  ];

  // 32 Core Vocab & Passive/Clause Check items (MC)
  const VOCAB_CLAUSE_ITEMS = [
    // v-verbs: Core Verbs & Cap. IX Vocab (10 items)
    {
      id: "vc-porto",
      unit: "fall",
      chapter: 6,
      category: "v-verbs",
      badge: "Core Verbs & Cap. IX Vocab",
      prompt: "What does the 1st-conjugation verb «portō, portāre» mean (not to be confused with ambulō or pōnō)?",
      options: ["to walk", "to carry", "to put, place", "to change"],
      correctIndex: 1,
      explanation: "portō, portāre = “to carry” (like English portable / transport). ambulō = “to walk”; pōnō = “to put, place.”",
    },
    {
      id: "vc-relinquo",
      unit: "fall",
      chapter: 9,
      category: "v-verbs",
      badge: "Core Verbs & Cap. IX Vocab",
      prompt: "In «Cēterās ovēs in campō relinquit», what does «relinquit» mean?",
      options: ["he counts", "he praises", "he leaves behind", "he drinks"],
      correctIndex: 2,
      explanation: "relinquō, relinquere (3rd conj.) = “to leave behind / relinquish.”",
    },
    {
      id: "vc-reperio",
      unit: "fall",
      chapter: 9,
      category: "v-verbs",
      badge: "Core Verbs & Cap. IX Vocab",
      prompt: "What does «reperiō, reperīre» mean in «Vestīgia in terrā reperiunt»?",
      options: ["they find / discover", "they repeat", "they repair", "they fear"],
      correctIndex: 0,
      explanation: "reperiō, reperīre (4th conj.) = “to find, discover.” Do not guess English look-alikes like “repeat” or “repair.”",
    },
    {
      id: "vc-laudo",
      unit: "fall",
      chapter: 9,
      category: "v-verbs",
      badge: "Core Verbs & Cap. IX Vocab",
      prompt: "At the end of Capitulum IX, «Dominus laetus canem suum laudat». What does «laudat» mean?",
      options: ["feeds", "pets", "praises", "lets rest"],
      correctIndex: 2,
      explanation: "laudō, laudāre (1st conj.) = “to praise” (compare English laud / applaud).",
    },
    {
      id: "vc-timeo",
      unit: "fall",
      chapter: 6,
      category: "v-verbs",
      badge: "Core Verbs & Cap. IX Vocab",
      prompt: "What does «timeō, timēre» mean in «Canis dominum īrātum timet»?",
      options: ["fears / is afraid of", "scares", "counts", "sleeps"],
      correctIndex: 0,
      explanation: "timeō, timēre (2nd conj.) = “to fear / be afraid of” (the nominative subject feels the fear toward the accusative object).",
    },
    {
      id: "vc-collis",
      unit: "fall",
      chapter: 9,
      category: "v-verbs",
      badge: "Core Verbs & Cap. IX Vocab",
      prompt: "Distinguish these Cap. IX landscape nouns: «collis, collis (m.)» means:",
      options: ["forest, woods", "valley", "hill", "stream"],
      correctIndex: 2,
      explanation: "collis = “hill” (ad collem = “toward the hill”); vallis = “valley”; rīvus = “stream.”",
    },
    {
      id: "vc-umeri",
      unit: "fall",
      chapter: 9,
      category: "v-verbs",
      badge: "Core Verbs & Cap. IX Vocab",
      prompt: "Don’t confuse «umerus» with «umbra»! What does «in umerīs portat» mean?",
      options: ["under the shade", "on his shoulders", "in his purse", "in the meadow"],
      correctIndex: 1,
      explanation: "umerī, -ōrum = “shoulders”; umbra, -ae = “shade, shadow.”",
    },
    {
      id: "vc-vestigia",
      unit: "fall",
      chapter: 9,
      category: "v-verbs",
      badge: "Core Verbs & Cap. IX Vocab",
      prompt: "What does the 2nd-declension neuter plural «vestīgia» mean?",
      options: ["clothes", "tracks / footprints", "teeth", "fields"],
      correctIndex: 1,
      explanation: "vestīgium, -ī (pl. vestīgia) = “footprint, track” (compare English vestige).",
    },
    {
      id: "vc-taceo",
      unit: "fall",
      chapter: 4,
      category: "v-verbs",
      badge: "Core Verbs & Cap. IX Vocab",
      prompt: "What does «taceō, tacēre» mean, especially in commands like «Tacē!» / «Tacēte!»?",
      options: ["listen!", "shout!", "be quiet / be silent!", "run!"],
      correctIndex: 2,
      explanation: "taceō, tacēre (2nd conj.) = “to be quiet, be silent” (compare English tacit / taciturn).",
    },
    {
      id: "vc-curro",
      unit: "fall",
      chapter: 7,
      category: "v-verbs",
      badge: "Core Verbs & Cap. IX Vocab",
      prompt: "How does «currō, currere» differ in meaning from «ambulō, ambulāre»?",
      options: [
        "currō = to run; ambulō = to walk",
        "currō = to ask; ambulō = to carry",
        "currō = to shout; ambulō = to run",
        "currō = to sleep; ambulō = to come",
      ],
      correctIndex: 0,
      explanation: "currō, currere = “to run” (current, cursor); ambulō, ambulāre = “to walk.”",
    },

    // v-passive: Passive Voice & Agent ā/ab (8 items)
    {
      id: "vp-clamor-auditur",
      unit: "fall",
      chapter: 9,
      category: "v-passive",
      badge: "Passive Voice & Agent (ā/ab)",
      prompt: "Who hears whom in «Clāmor canis ā mercātōre reperītur / audītur»?",
      options: [
        "The dog hears the merchant.",
        "The barking of the dog is heard by the merchant (the merchant hears it).",
        "The merchant barks at the dog.",
        "Neither hears the other.",
      ],
      correctIndex: 1,
      explanation: "The verb ends in passive -tur (“is heard”), clāmor canis is the Nominative subject, and ā mercātōre is the Personal Agent (“by the merchant”).",
    },
    {
      id: "vp-lectica",
      unit: "fall",
      chapter: 6,
      category: "v-passive",
      badge: "Passive Voice & Agent (ā/ab)",
      prompt: "Translate accurately: «Dominus in lectīcā ā duōbus servīs portātur.»",
      options: [
        "The master walks with two slaves on the litter.",
        "Two slaves are carried by the master.",
        "The master is carried in a litter by two slaves.",
        "The master carries two slaves in a litter.",
      ],
      correctIndex: 2,
      explanation: "dominus is Nominative subject, portātur is passive (“is carried”), and ā duōbus servīs is Personal Agent (“by two slaves”).",
    },
    {
      id: "vp-sacci",
      unit: "fall",
      chapter: 6,
      category: "v-passive",
      badge: "Passive Voice & Agent (ā/ab)",
      prompt: "Why does «Saccī magnī ā servīs fessīs portantur» end in «-ntur» instead of «-tur»?",
      options: [
        "Because servīs is plural",
        "Because the subject «Saccī magnī» is 3rd-person Plural",
        "Because portantur is Imperative",
        "Because ā always requires -ntur",
      ],
      correctIndex: 1,
      explanation: "Verb number agrees with the Nominative subject: Saccī magnī (plural) takes 3rd-plural passive -ntur (“are carried”).",
    },
    {
      id: "vp-agent-vs-means",
      unit: "fall",
      chapter: 6,
      category: "v-passive",
      badge: "Passive Voice & Agent (ā/ab)",
      prompt: "Which sentence uses an Ablative of Personal Agent rather than Ablative of Means?",
      options: [
        "Servus baculō verberātur.",
        "Ovis ā cane custōdītur.",
        "Puerī pedibus currunt.",
        "Mārcus stilō scrībit.",
      ],
      correctIndex: 1,
      explanation: "ā cane uses ā/ab + a living creature with a passive verb (“guarded BY the dog”). baculō, pedibus, and stilō have no preposition (Means).",
    },
    {
      id: "vp-active-flip",
      unit: "fall",
      chapter: 8,
      category: "v-passive",
      badge: "Passive Voice & Agent (ā/ab)",
      prompt: "Choose the active equivalent of «Ānulus pulcher ā tabernāriō ostenditur»:",
      options: [
        "Tabernārius ānulum pulchrum ostendit.",
        "Ānulus pulcher tabernārium ostendit.",
        "Tabernāriō ānulus ostenditur.",
        "Tabernārius ā ānulō ostenditur.",
      ],
      correctIndex: 0,
      explanation: "The passive agent (ā tabernāriō) becomes the active subject (Tabernārius), and the passive subject (ānulus pulcher) becomes the Direct Object (ānulum pulchrum).",
    },
    {
      id: "vp-dative-vs-agent",
      unit: "fall",
      chapter: 6,
      category: "v-passive",
      badge: "Passive Voice & Agent (ā/ab)",
      prompt: "In «Puer ā mātre laudātur», why must «mātre» have «ā» in front of it?",
      options: [
        "Because it is a city name",
        "Because a living person doing the action of a passive verb takes ā / ab + Ablative",
        "Because mātre is a direct object",
        "Because laudātur means “walks”",
      ],
      correctIndex: 1,
      explanation: "Personal Agent requires ā/ab + Ablative (ā mātre = “by his mother”).",
    },
    {
      id: "vp-voice-id",
      unit: "fall",
      chapter: 6,
      category: "v-passive",
      badge: "Passive Voice & Agent (ā/ab)",
      prompt: "Which verb below is 3rd-person Plural PASSIVE?",
      options: ["reperiunt", "reperītur", "reperiuntur", "reperīte"],
      correctIndex: 2,
      explanation: "reperiunt = 3rd pl. active; reperītur = 3rd sg. passive; reperiuntur = 3rd pl. passive (“they are found”); reperīte = plural imperative.",
    },
    {
      id: "vp-teneo-pass",
      unit: "fall",
      chapter: 6,
      category: "v-passive",
      badge: "Passive Voice & Agent (ā/ab)",
      prompt: "Translate «Ovis ā puerō tenētur»:",
      options: [
        "The boy holds the sheep.",
        "The sheep holds the boy.",
        "The sheep is held by the boy.",
        "The sheep and the boy hold on.",
      ],
      correctIndex: 2,
      explanation: "ovis is Nominative subject, tenētur is 3rd sg. passive (“is held”), and ā puerō is Personal Agent (“by the boy”).",
    },

    // v-syntax: Dative, Prepositions & Negation (8 items)
    {
      id: "vs-dative-dat",
      unit: "fall",
      chapter: 8,
      category: "v-syntax",
      badge: "Dative, Prepositions & Negation",
      prompt: "Who gives what to whom in «Albīnus Iūliō ānulum gemmātum dat»?",
      options: [
        "Julius gives Albinus a jeweled ring.",
        "Albinus accepts a ring from Julius.",
        "Albinus gives a jeweled ring to Julius.",
        "Julius takes Albinus’s ring.",
      ],
      correctIndex: 2,
      explanation: "Albīnus (-us) is Nominative subject; ānulum gemmātum (-um) is Accusative direct object; Iūliō (-ō with dat) is Dative indirect object (“to Julius”).",
    },
    {
      id: "vs-dative-ostendit",
      unit: "fall",
      chapter: 8,
      category: "v-syntax",
      badge: "Dative, Prepositions & Negation",
      prompt: "In «Tabernārius Lȳdiae margarītās ostendit», what role does «Lȳdiae» play?",
      options: [
        "Nominative subject (“Lydia shows”)",
        "Dative indirect object (“to Lydia”)",
        "Object of a preposition",
        "Accusative direct object",
      ],
      correctIndex: 1,
      explanation: "Tabernārius is the subject (-us), margarītās is the direct object (-ās), and Lȳdiae is Dative singular indirect object (“to Lydia”).",
    },
    {
      id: "vs-prep-ad-vs-ab",
      unit: "fall",
      chapter: 6,
      category: "v-syntax",
      badge: "Dative, Prepositions & Negation",
      prompt: "Choose the correct contrast between «ad collem» and «ē / dē colle»:",
      options: [
        "ad collem = toward the hill; ē/dē colle = out of / down from the hill",
        "ad collem = away from the hill; ē/dē colle = into the hill",
        "Both mean “under the hill”",
        "ad collem = inside the forest",
      ],
      correctIndex: 0,
      explanation: "ad + Acc. = motion toward (“to/toward”); ā/ab and ē/ex/dē + Abl. = motion away from or out of / down from.",
    },
    {
      id: "vs-prep-sub",
      unit: "fall",
      chapter: 9,
      category: "v-syntax",
      badge: "Dative, Prepositions & Negation",
      prompt: "In «Sub umbrā arboris pānem edit», what does «sub umbrā arboris» mean?",
      options: [
        "in the sun near the forest",
        "under the shade of a tree",
        "above the tree",
        "into the tree’s shade",
      ],
      correctIndex: 1,
      explanation: "sub + Ablative (umbrā) = “under” (place where); arboris (Gen. sg.) = “of a tree.”",
    },
    {
      id: "vs-neque",
      unit: "fall",
      chapter: 9,
      category: "v-syntax",
      badge: "Dative, Prepositions & Negation",
      prompt: "Read carefully for Vērum/Falsum traps: «Lupus canem timet neque ovem petit.» What does this mean?",
      options: [
        "The wolf does not fear the dog and attacks the sheep.",
        "The wolf fears the dog and DOES NOT attack the sheep.",
        "The wolf scares both the dog and the sheep.",
        "The sheep attacks the wolf.",
      ],
      correctIndex: 1,
      explanation: "neque = “and not” (et + nōn). The wolf fears the dog (canem timet) and does NOT attack the sheep (neque ovem petit).",
    },
    {
      id: "vs-non-iam",
      unit: "fall",
      chapter: 9,
      category: "v-syntax",
      badge: "Dative, Prepositions & Negation",
      prompt: "What does «iam nōn dormit» (or «neque iam timet») mean?",
      options: [
        "still sleeps / still fears",
        "no longer sleeps / no longer fears",
        "never sleeps",
        "already is sleeping",
      ],
      correctIndex: 1,
      explanation: "iam nōn / nōn iam (and neque iam) = “no longer.”",
    },
    {
      id: "vs-prope-acc",
      unit: "fall",
      chapter: 6,
      category: "v-syntax",
      badge: "Dative, Prepositions & Negation",
      prompt: "In «Canis prope ovēs iacet», what is the grammatical function of «ovēs»?",
      options: [
        "Nominative plural compound subject (“the dog and sheep lie”)",
        "Object of the preposition prope (“near the sheep”)",
        "Genitive singular",
        "Vocative direct address",
      ],
      correctIndex: 1,
      explanation: "prope is a preposition taking the Accusative (“near the sheep”), NOT “and.” Only canis is the subject.",
    },
    {
      id: "vs-voc-vs-imp",
      unit: "fall",
      chapter: 4,
      category: "v-syntax",
      badge: "Dative, Prepositions & Negation",
      prompt: "In «Venīte, puerī! Pōnite rosās in aquā!», identify the case of «puerī» and the mood of «Venīte / Pōnite»:",
      options: [
        "puerī = Genitive sg.; Venīte/Pōnite = Passive",
        "puerī = Vocative pl. (direct address); Venīte/Pōnite = Plural Imperative (commands)",
        "puerī = Dative sg.; Venīte/Pōnite = Infinitives",
        "puerī = Accusative pl.; Venīte/Pōnite = 1st Pl. Active",
      ],
      correctIndex: 1,
      explanation: "Vocative is the noun case for speaking directly to people (“boys!”); Imperative is the verb mood for giving commands (“Come!”, “Put!”).",
    },

    // v-inf: Finite Verbs vs. Infinitives & sum, esse (6 items — Cap. X Bridge!)
    {
      id: "vi-finite-vs-inf-1",
      unit: "fall",
      chapter: 5,
      category: "v-inf",
      badge: "Finite Verbs vs. Infinitives (Cap. X Bridge)",
      prompt: "Which Latin form is a conjugated 1st-person plural verb (“we hold”) rather than the infinitive (“to hold”)?",
      options: ["tenēre", "tenēmus", "tenēte", "tenētur"],
      correctIndex: 1,
      explanation: "tenēre (-re) is the Present Active Infinitive (“to hold”); tenēmus (-mus) is 1st Plural Active (“we hold”).",
    },
    {
      id: "vi-finite-vs-inf-2",
      unit: "fall",
      chapter: 4,
      category: "v-inf",
      badge: "Finite Verbs vs. Infinitives (Cap. X Bridge)",
      prompt: "How do you translate «portāmus» vs. «portāre»?",
      options: [
        "Both mean “to carry”",
        "portāmus = “we carry / are carrying”; portāre = “to carry”",
        "portāmus = “to carry”; portāre = “you carry”",
        "portāmus = “we will carry”; portāre = “we are carried”",
      ],
      correctIndex: 1,
      explanation: "Personal endings (-ō, -s, -t, -mus, -tis, -nt) always give a conjugated subject (“we carry”); -re is the infinitive (“to carry”).",
    },
    {
      id: "vi-3rd-conj-vowel",
      unit: "fall",
      chapter: 6,
      category: "v-inf",
      badge: "Finite Verbs vs. Infinitives (Cap. X Bridge)",
      prompt: "For a 3rd-conjugation verb like «pōnō, pōnere», what happens to the short -e- before -s/-t/-mus/-tis/-nt?",
      options: [
        "It stays -e- (pōnes, pōnet, pōnemus)",
        "It drops out completely (pōns, pōnt, pōnmus)",
        "It shifts to -i- (and -u- in 3rd pl.): pōnis, pōnit, pōnimus, pōnitis, pōnunt",
        "It shifts to -ā- (pōnās, pōnat)",
      ],
      correctIndex: 2,
      explanation: "3rd-conjugation verbs have a short thematic vowel that becomes -i- in 2sg–2pl and -u- in 3rd pl. (pōnō, pōnis, pōnit, pōnimus, pōnitis, pōnunt).",
    },
    {
      id: "vi-sum-esse",
      unit: "fall",
      chapter: 1,
      category: "v-inf",
      badge: "Finite Verbs vs. Infinitives (Cap. X Bridge)",
      prompt: "Which line gives the complete, correct Present Active Indicative of irregular «sum, esse»?",
      options: [
        "sumō, sumēs, sumet, sumēmus, sumētis, sument",
        "sum, esse, esset, essimus, esstis, esseunt",
        "sum, es, est, sumus, estis, sunt",
        "sum, es, es, sumus, sumtis, sunt",
      ],
      correctIndex: 2,
      explanation: "Irregular sum, esse conjugates: sum, es, est (sg.) / sumus, estis, sunt (pl.). Never attach regular -ō/-ēs/-et endings to sum!",
    },
    {
      id: "vi-4th-conj",
      unit: "fall",
      chapter: 7,
      category: "v-inf",
      badge: "Finite Verbs vs. Infinitives (Cap. X Bridge)",
      prompt: "Which forms belong to 4th-conjugation «reperiō, reperīre» (watch 2nd sg. and 3rd pl.)?",
      options: [
        "reperiō, reperīs, reperit, reperīmus, reperītis, reperiunt",
        "reperiō, reperīre, reperet, reperōrum, reperibus, reperent",
        "reperō, reperes, reperet, reperēmus, reperētis, reperunt",
        "reperiō, reperiō, reperiit, reperīmus, reperītis, reperint",
      ],
      correctIndex: 0,
      explanation: "4th conjugation keeps -ī- before -s/-mus/-tis, shortens to -i- before -t, and takes -iunt in 3rd plural (reperiunt).",
    },
    {
      id: "vi-pass-vs-inf",
      unit: "fall",
      chapter: 6,
      category: "v-inf",
      badge: "Finite Verbs vs. Infinitives (Cap. X Bridge)",
      prompt: "How do you translate the finite passive verb «tenētur»?",
      options: [
        "to hold",
        "he/she/it holds",
        "he/she/it is held (is being held)",
        "they held",
      ],
      correctIndex: 2,
      explanation: "-tur is 3rd Singular Present Passive Indicative (“he/she/it is held”), distinct from active -t and infinitive -re.",
    },
  ];

  // Personalized Targeted Review Missions (Tracks 1–4 × Day 1 & Day 2)
  const MISSIONS = [
    {
      id: "t1-d1",
      code: "T1-D1",
      track: 1,
      day: 1,
      title: "Track 1 • Day 1: Verb Stems, sum & Voice/Mood",
      subtitle: "Lock in 3rd/4th conjugation vowels, irregular sum/esse, and passive/imperative forms.",
      goals: [
        { id: "g1", label: "Conjugation Charts (3rd, 4th, sum) ≥80%", mode: "conjugation", filters: ["3", "4", "irreg"], kind: "chart", target: 2 },
        { id: "g2", label: "Quick-Fire (Passive & Imperatives)", mode: "quickfire", filters: ["passive", "imperative"], kind: "correct", target: 8 },
      ],
    },
    {
      id: "t1-d2",
      code: "T1-D2",
      track: 1,
      day: 2,
      title: "Track 1 • Day 2: Context Parsing & Cap. X Bridge",
      subtitle: "Transfer chart mastery to live sentences and master finite vs. infinitive forms.",
      goals: [
        { id: "g1", label: "Grammar in Context (All Traps)", mode: "context", filters: ["ctx-noun", "ctx-verb", "ctx-trap"], kind: "correct", target: 10 },
        { id: "g2", label: "Core Vocab, Passives & Infinitives", mode: "vocab", filters: ["v-verbs", "v-passive", "v-inf"], kind: "correct", target: 10 },
      ],
    },
    {
      id: "t2-d1",
      code: "T2-D1",
      track: 2,
      day: 1,
      title: "Track 2 • Day 1: Morphology & Case Bridge",
      subtitle: "Pair 1st–3rd declension & conjugation charts with the Seven Latin Cases.",
      goals: [
        { id: "g1", label: "Declension Charts (1st–3rd) ≥80%", mode: "declension", filters: ["1", "2m", "2n", "3c", "3i"], kind: "chart", target: 2 },
        { id: "g2", label: "Conjugation Charts (All) ≥80%", mode: "conjugation", filters: ["1", "2", "3", "4", "irreg"], kind: "chart", target: 2 },
        { id: "g3", label: "The Seven Cases", mode: "cases", filters: ["all"], kind: "correct", target: 6 },
      ],
    },
    {
      id: "t2-d2",
      code: "T2-D2",
      track: 2,
      day: 2,
      title: "Track 2 • Day 2: Context Parsing & Clause Precision",
      subtitle: "Stop context-guessing: parse underlined words and decode passive/dative clauses.",
      goals: [
        { id: "g1", label: "Grammar in Context (All Traps)", mode: "context", filters: ["ctx-noun", "ctx-verb", "ctx-trap"], kind: "correct", target: 10 },
        { id: "g2", label: "Core Vocab, Passives & Syntax", mode: "vocab", filters: ["v-verbs", "v-passive", "v-syntax"], kind: "correct", target: 10 },
      ],
    },
    {
      id: "t3-d1",
      code: "T3-D1",
      track: 3,
      day: 1,
      title: "Track 3 • Day 1: Present Verbs, Passives & Cases",
      subtitle: "Drill personal endings (-ō/-s/-t/-mus/-tis/-nt), passive -tur/-ntur, and case roles.",
      goals: [
        { id: "g1", label: "Conjugation Charts (All) ≥80%", mode: "conjugation", filters: ["1", "2", "3", "4", "irreg"], kind: "chart", target: 2 },
        { id: "g2", label: "Quick-Fire (Active, Passive, Imperatives)", mode: "quickfire", filters: ["active", "passive", "imperative"], kind: "correct", target: 8 },
        { id: "g3", label: "The Seven Cases", mode: "cases", filters: ["all"], kind: "correct", target: 6 },
      ],
    },
    {
      id: "t3-d2",
      code: "T3-D2",
      track: 3,
      day: 2,
      title: "Track 3 • Day 2: Context Parsing & Core Vocab",
      subtitle: "Connect memorized endings to real sentences and build automatic Cap. VI–IX verb recall.",
      goals: [
        { id: "g1", label: "Grammar in Context (Nouns & Verbs)", mode: "context", filters: ["ctx-noun", "ctx-verb"], kind: "correct", target: 8 },
        { id: "g2", label: "Core Vocab, Passives & Infinitives", mode: "vocab", filters: ["v-verbs", "v-passive", "v-inf"], kind: "correct", target: 12 },
      ],
    },
    {
      id: "t4-d1",
      code: "T4-D1",
      track: 4,
      day: 1,
      title: "Track 4 • Day 1: Declensions, Verb Basics & Cases",
      subtitle: "Build core 1st–3rd noun charts, 1st/2nd/sum verb charts, and the Seven Cases.",
      goals: [
        { id: "g1", label: "Declension Charts (1st–3rd Cons.) ≥80%", mode: "declension", filters: ["1", "2m", "2n", "3c"], kind: "chart", target: 2 },
        { id: "g2", label: "Conjugation Charts (1st, 2nd, sum) ≥80%", mode: "conjugation", filters: ["1", "2", "irreg"], kind: "chart", target: 1 },
        { id: "g3", label: "The Seven Cases", mode: "cases", filters: ["all"], kind: "correct", target: 8 },
      ],
    },
    {
      id: "t4-d2",
      code: "T4-D2",
      track: 4,
      day: 2,
      title: "Track 4 • Day 2: Context Foundations & Core Vocab",
      subtitle: "Practice spotting subjects, objects, prepositions, and core Cap. IV–IX verbs in sentences.",
      goals: [
        { id: "g1", label: "Grammar in Context (Nouns & Verbs)", mode: "context", filters: ["ctx-noun", "ctx-verb"], kind: "correct", target: 6 },
        { id: "g2", label: "Core Vocab, Syntax & Infinitives", mode: "vocab", filters: ["v-verbs", "v-syntax", "v-inf"], kind: "correct", target: 12 },
      ],
    },
  ];

  const MACRON_MAP = {
    "ā": "a", "ē": "e", "ī": "i", "ō": "o", "ū": "u",
    "Ā": "A", "Ē": "E", "Ī": "I", "Ō": "O", "Ū": "U",
  };

  function stripMacrons(str) {
    return String(str || "").replace(/[āēīōūĀĒĪŌŪ]/g, (ch) => MACRON_MAP[ch] || ch);
  }

  function normalizeAnswer(str, strictMacrons) {
    const trimmed = String(str || "").trim().toLowerCase().replace(/\s+/g, " ");
    return strictMacrons ? trimmed : stripMacrons(trimmed);
  }

  function declineNoun(noun) {
    const s = noun.stem;
    if (noun.decl === "1") {
      return {
        sg: [noun.nomSg, `${s}ae`, `${s}ae`, `${s}am`, `${s}ā`],
        pl: [`${s}ae`, `${s}ārum`, `${s}īs`, `${s}ās`, `${s}īs`],
      };
    }
    if (noun.decl === "2m") {
      return {
        sg: [noun.nomSg, `${s}ī`, `${s}ō`, `${s}um`, `${s}ō`],
        pl: [`${s}ī`, `${s}ōrum`, `${s}īs`, `${s}ōs`, `${s}īs`],
      };
    }
    if (noun.decl === "2n") {
      return {
        sg: [noun.nomSg, `${s}ī`, `${s}ō`, noun.nomSg, `${s}ō`],
        pl: [`${s}a`, `${s}ōrum`, `${s}īs`, `${s}a`, `${s}īs`],
      };
    }
    // Spring Cap. XI hook: 3rd Declension Neuter (consonant stem vs. i-stem)
    if (noun.decl === "3n") {
      const ablSg = noun.iStem ? `${s}ī` : `${s}e`;
      const nomAccPl = noun.iStem ? `${s}ia` : `${s}a`;
      const genPl = noun.iStem ? `${s}ium` : `${s}um`;
      return {
        sg: [noun.nomSg, `${s}is`, `${s}ī`, noun.nomSg, ablSg],
        pl: [nomAccPl, genPl, `${s}ibus`, nomAccPl, `${s}ibus`],
      };
    }
    // 3rd Declension M/F (consonant stem vs. i-stem)
    const genPl = noun.iStem ? `${s}ium` : `${s}um`;
    return {
      sg: [noun.nomSg, `${s}is`, `${s}ī`, `${s}em`, `${s}e`],
      pl: [`${s}ēs`, genPl, `${s}ibus`, `${s}ēs`, `${s}ibus`],
    };
  }

  function conjugatePresentActive(verb) {
    if (verb.conj === "irreg" && verb.id === "sum") {
      return ["sum", "es", "est", "sumus", "estis", "sunt"];
    }
    const s = verb.stem;
    if (verb.conj === "1") {
      return [`${s}ō`, `${s}ās`, `${s}at`, `${s}āmus`, `${s}ātis`, `${s}ant`];
    }
    if (verb.conj === "2") {
      return [`${s}eō`, `${s}ēs`, `${s}et`, `${s}ēmus`, `${s}ētis`, `${s}ent`];
    }
    if (verb.conj === "3") {
      return [`${s}ō`, `${s}is`, `${s}it`, `${s}imus`, `${s}itis`, `${s}unt`];
    }
    if (verb.conj === "4") {
      return [`${s}iō`, `${s}īs`, `${s}it`, `${s}īmus`, `${s}ītis`, `${s}iunt`];
    }
    return [];
  }

  function getPresentPassive3rd(verb) {
    if (!verb.passiveOk) return null;
    const s = verb.stem;
    if (verb.conj === "1") return { sg3: `${s}ātur`, pl3: `${s}antur` };
    if (verb.conj === "2") return { sg3: `${s}ētur`, pl3: `${s}entur` };
    if (verb.conj === "3") return { sg3: `${s}itur`, pl3: `${s}untur` };
    if (verb.conj === "4") return { sg3: `${s}ītur`, pl3: `${s}iuntur` };
    return null;
  }

  function getImperative(verb) {
    if (verb.conj === "irreg") return null;
    const s = verb.stem;
    if (verb.conj === "1") return { sg: `${s}ā`, pl: `${s}āte` };
    if (verb.conj === "2") return { sg: `${s}ē`, pl: `${s}ēte` };
    if (verb.conj === "3") return { sg: `${s}e`, pl: `${s}ite` };
    if (verb.conj === "4") return { sg: `${s}ī`, pl: `${s}īte` };
    return null;
  }

  // Spring Cap. X hook: Present Active & Passive Infinitives
  function getPresentInfinitives(verb) {
    if (verb.conj === "irreg" && verb.id === "sum") {
      return { active: "esse", passive: null };
    }
    const s = verb.stem;
    if (verb.conj === "1") return { active: `${s}āre`, passive: `${s}ārī` };
    if (verb.conj === "2") return { active: `${s}ēre`, passive: `${s}ērī` };
    if (verb.conj === "3") return { active: `${s}ere`, passive: `${s}ī` };
    if (verb.conj === "4") return { active: `${s}īre`, passive: `${s}īrī` };
    return null;
  }

  function getMissionById(idOrCode) {
    const key = String(idOrCode || "").trim().toLowerCase();
    return MISSIONS.find((m) => m.id === key || m.code.toLowerCase() === key) || null;
  }

  const api = {
    CASES,
    PERSONS,
    UNITS,
    NOUNS,
    VERBS,
    CASE_QUESTIONS,
    CONTEXT_DECL_OPTIONS,
    CONTEXT_CASE_NUM_OPTIONS,
    CONTEXT_FUNC_OPTIONS,
    CONTEXT_CONJ_OPTIONS,
    CONTEXT_PNV_OPTIONS,
    CONTEXT_ITEMS,
    VOCAB_CLAUSE_ITEMS,
    MISSIONS,
    stripMacrons,
    normalizeAnswer,
    declineNoun,
    conjugatePresentActive,
    getPresentPassive3rd,
    getImperative,
    getPresentInfinitives,
    getMissionById,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.LATIN_DATA = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
