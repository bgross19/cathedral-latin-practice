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

  // Deliberately excludes exact exam declension targets (silva, lupus, oppidum, pāstor)
  const NOUNS = [
    // 1st Declension (Feminine)
    { id: "puella", decl: "1", gender: "f.", label: "1st Declension (F)", nomSg: "puella", genSg: "puellae", stem: "puell", gloss: "girl" },
    { id: "villa", decl: "1", gender: "f.", label: "1st Declension (F)", nomSg: "vīlla", genSg: "vīllae", stem: "vīll", gloss: "country house, villa" },
    { id: "rosa", decl: "1", gender: "f.", label: "1st Declension (F)", nomSg: "rosa", genSg: "rosae", stem: "ros", gloss: "rose" },
    { id: "aqua", decl: "1", gender: "f.", label: "1st Declension (F)", nomSg: "aqua", genSg: "aquae", stem: "aqu", gloss: "water" },
    { id: "herba", decl: "1", gender: "f.", label: "1st Declension (F)", nomSg: "herba", genSg: "herbae", stem: "herb", gloss: "grass, plant" },
    { id: "umbra", decl: "1", gender: "f.", label: "1st Declension (F)", nomSg: "umbra", genSg: "umbrae", stem: "umbr", gloss: "shade, shadow" },
    { id: "taberna", decl: "1", gender: "f.", label: "1st Declension (F)", nomSg: "taberna", genSg: "tabernae", stem: "tabern", gloss: "shop" },
    { id: "via", decl: "1", gender: "f.", label: "1st Declension (F)", nomSg: "via", genSg: "viae", stem: "vi", gloss: "road, way" },
    { id: "ancilla", decl: "1", gender: "f.", label: "1st Declension (F)", nomSg: "ancilla", genSg: "ancillae", stem: "ancill", gloss: "maidservant" },
    { id: "femina", decl: "1", gender: "f.", label: "1st Declension (F)", nomSg: "fēmina", genSg: "fēminae", stem: "fēmin", gloss: "woman" },

    // 2nd Declension (Masculine)
    { id: "servus", decl: "2m", gender: "m.", label: "2nd Declension (M)", nomSg: "servus", genSg: "servī", stem: "serv", gloss: "slave" },
    { id: "dominus", decl: "2m", gender: "m.", label: "2nd Declension (M)", nomSg: "dominus", genSg: "dominī", stem: "domin", gloss: "master" },
    { id: "equus", decl: "2m", gender: "m.", label: "2nd Declension (M)", nomSg: "equus", genSg: "equī", stem: "equ", gloss: "horse" },
    { id: "hortus", decl: "2m", gender: "m.", label: "2nd Declension (M)", nomSg: "hortus", genSg: "hortī", stem: "hort", gloss: "garden" },
    { id: "anulus", decl: "2m", gender: "m.", label: "2nd Declension (M)", nomSg: "ānulus", genSg: "ānulī", stem: "ānul", gloss: "ring" },
    { id: "campus", decl: "2m", gender: "m.", label: "2nd Declension (M)", nomSg: "campus", genSg: "campī", stem: "camp", gloss: "field, plain" },
    { id: "rivus", decl: "2m", gender: "m.", label: "2nd Declension (M)", nomSg: "rīvus", genSg: "rīvī", stem: "rīv", gloss: "stream, brook" },
    { id: "puer", decl: "2m", gender: "m.", label: "2nd Declension (M)", nomSg: "puer", genSg: "puerī", stem: "puer", gloss: "boy" },
    { id: "ager", decl: "2m", gender: "m.", label: "2nd Declension (M)", nomSg: "ager", genSg: "agrī", stem: "agr", gloss: "field" },

    // 2nd Declension (Neuter)
    { id: "malum", decl: "2n", gender: "n.", label: "2nd Declension (N)", nomSg: "mālum", genSg: "mālī", stem: "māl", gloss: "apple" },
    { id: "pratum", decl: "2n", gender: "n.", label: "2nd Declension (N)", nomSg: "prātum", genSg: "prātī", stem: "prāt", gloss: "meadow" },
    { id: "baculum", decl: "2n", gender: "n.", label: "2nd Declension (N)", nomSg: "baculum", genSg: "baculī", stem: "bacul", gloss: "stick, staff" },
    { id: "caelum", decl: "2n", gender: "n.", label: "2nd Declension (N)", nomSg: "caelum", genSg: "caelī", stem: "cael", gloss: "sky, heaven" },
    { id: "ornamentum", decl: "2n", gender: "n.", label: "2nd Declension (N)", nomSg: "ōrnāmentum", genSg: "ōrnāmentī", stem: "ōrnāment", gloss: "ornament, jewel" },
    { id: "tectum", decl: "2n", gender: "n.", label: "2nd Declension (N)", nomSg: "tēctum", genSg: "tēctī", stem: "tēct", gloss: "roof, house" },

    // 3rd Declension Consonant Stems (M/F)
    { id: "arbor", decl: "3c", gender: "f.", label: "3rd Declension (Cons.)", nomSg: "arbor", genSg: "arboris", stem: "arbor", iStem: false, gloss: "tree" },
    { id: "canis", decl: "3c", gender: "m.", label: "3rd Declension (Cons.)", nomSg: "canis", genSg: "canis", stem: "can", iStem: false, gloss: "dog" },
    { id: "mercator", decl: "3c", gender: "m.", label: "3rd Declension (Cons.)", nomSg: "mercātor", genSg: "mercātōris", stem: "mercātōr", iStem: false, gloss: "merchant" },
    { id: "clamor", decl: "3c", gender: "m.", label: "3rd Declension (Cons.)", nomSg: "clāmor", genSg: "clāmōris", stem: "clāmōr", iStem: false, gloss: "shout, loud noise" },
    { id: "timor", decl: "3c", gender: "m.", label: "3rd Declension (Cons.)", nomSg: "timor", genSg: "timōris", stem: "timōr", iStem: false, gloss: "fear" },
    { id: "pater", decl: "3c", gender: "m.", label: "3rd Declension (Cons.)", nomSg: "pater", genSg: "patris", stem: "patr", iStem: false, gloss: "father" },
    { id: "mater", decl: "3c", gender: "f.", label: "3rd Declension (Cons.)", nomSg: "māter", genSg: "mātris", stem: "mātr", iStem: false, gloss: "mother" },
    { id: "sol", decl: "3c", gender: "m.", label: "3rd Declension (Cons.)", nomSg: "sōl", genSg: "sōlis", stem: "sōl", iStem: false, gloss: "sun" },

    // 3rd Declension I-Stems (M/F)
    { id: "ovis", decl: "3i", gender: "f.", label: "3rd Declension (I-Stem)", nomSg: "ovis", genSg: "ovis", stem: "ov", iStem: true, gloss: "sheep" },
    { id: "mons", decl: "3i", gender: "m.", label: "3rd Declension (I-Stem)", nomSg: "mōns", genSg: "montis", stem: "mont", iStem: true, gloss: "mountain" },
    { id: "collis", decl: "3i", gender: "m.", label: "3rd Declension (I-Stem)", nomSg: "collis", genSg: "collis", stem: "coll", iStem: true, gloss: "hill" },
    { id: "vallis", decl: "3i", gender: "f.", label: "3rd Declension (I-Stem)", nomSg: "vallis", genSg: "vallis", stem: "vall", iStem: true, gloss: "valley" },
    { id: "nubes", decl: "3i", gender: "f.", label: "3rd Declension (I-Stem)", nomSg: "nūbēs", genSg: "nūbis", stem: "nūb", iStem: true, gloss: "cloud" },
    { id: "dens", decl: "3i", gender: "m.", label: "3rd Declension (I-Stem)", nomSg: "dēns", genSg: "dentis", stem: "dent", iStem: true, gloss: "tooth" },
  ];

  // Deliberately excludes exact exam regular verbs (vocō, videō, dūcō, audiō) while keeping sum, esse
  const VERBS = [
    // 1st Conjugation
    { id: "porto", conj: "1", label: "1st Conjugation", firstPP: "portō", inf: "portāre", stem: "port", gloss: "to carry", passiveOk: true },
    { id: "ambulo", conj: "1", label: "1st Conjugation", firstPP: "ambulō", inf: "ambulāre", stem: "ambul", gloss: "to walk", passiveOk: false },
    { id: "laudo", conj: "1", label: "1st Conjugation", firstPP: "laudō", inf: "laudāre", stem: "laud", gloss: "to praise", passiveOk: true },
    { id: "clamo", conj: "1", label: "1st Conjugation", firstPP: "clāmō", inf: "clāmāre", stem: "clām", gloss: "to shout", passiveOk: false },
    { id: "saluto", conj: "1", label: "1st Conjugation", firstPP: "salūtō", inf: "salūtāre", stem: "salūt", gloss: "to greet", passiveOk: true },
    { id: "intro", conj: "1", label: "1st Conjugation", firstPP: "intrō", inf: "intrāre", stem: "intr", gloss: "to enter", passiveOk: true },
    { id: "latro", conj: "1", label: "1st Conjugation", firstPP: "lātrō", inf: "lātrāre", stem: "lātr", gloss: "to bark", passiveOk: false },

    // 2nd Conjugation
    { id: "habeo", conj: "2", label: "2nd Conjugation", firstPP: "habeō", inf: "habēre", stem: "hab", gloss: "to have", passiveOk: true },
    { id: "timeo", conj: "2", label: "2nd Conjugation", firstPP: "timeō", inf: "timēre", stem: "tim", gloss: "to fear", passiveOk: true },
    { id: "rideo", conj: "2", label: "2nd Conjugation", firstPP: "rīdeō", inf: "rīdēre", stem: "rīd", gloss: "to laugh", passiveOk: false },
    { id: "teneo", conj: "2", label: "2nd Conjugation", firstPP: "teneō", inf: "tenēre", stem: "ten", gloss: "to hold", passiveOk: true },
    { id: "taceo", conj: "2", label: "2nd Conjugation", firstPP: "taceō", inf: "tacēre", stem: "tac", gloss: "to be quiet", passiveOk: false },

    // 3rd Conjugation
    { id: "pono", conj: "3", label: "3rd Conjugation", firstPP: "pōnō", inf: "pōnere", stem: "pōn", gloss: "to put, place", passiveOk: true },
    { id: "curro", conj: "3", label: "3rd Conjugation", firstPP: "currō", inf: "currere", stem: "curr", gloss: "to run", passiveOk: false },
    { id: "bibo", conj: "3", label: "3rd Conjugation", firstPP: "bibō", inf: "bibere", stem: "bib", gloss: "to drink", passiveOk: true },
    { id: "quaero", conj: "3", label: "3rd Conjugation", firstPP: "quaerō", inf: "quaerere", stem: "quaer", gloss: "to seek, look for", passiveOk: true },
    { id: "relinquo", conj: "3", label: "3rd Conjugation", firstPP: "relinquō", inf: "relinquere", stem: "relinqu", gloss: "to leave", passiveOk: true },

    // 4th Conjugation
    { id: "venio", conj: "4", label: "4th Conjugation", firstPP: "veniō", inf: "venīre", stem: "ven", gloss: "to come", passiveOk: false },
    { id: "dormio", conj: "4", label: "4th Conjugation", firstPP: "dormiō", inf: "dormīre", stem: "dorm", gloss: "to sleep", passiveOk: false },
    { id: "aperio", conj: "4", label: "4th Conjugation", firstPP: "aperiō", inf: "aperīre", stem: "aper", gloss: "to open", passiveOk: true },
    { id: "reperio", conj: "4", label: "4th Conjugation", firstPP: "reperiō", inf: "reperīre", stem: "reper", gloss: "to find", passiveOk: true },

    // Irregular
    { id: "sum", conj: "irreg", label: "Irregular Verb", firstPP: "sum", inf: "esse", stem: "", gloss: "to be", passiveOk: false },
  ];

  // Seven Cases interactive question bank (including Locative use + noun types)
  const CASE_QUESTIONS = [
    {
      id: "nom-subj",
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
      caseName: "Genitive",
      prompt: "Which English preposition best captures the core meaning of the Genitive case?",
      options: ["“to / for”", "“of” (or ’s possession)", "“with / by means of”", "“in / at”"],
      correctIndex: 1,
      explanation: "The Genitive expresses possession or limitation (“of ___” / “___’s”), as in clāmor canis (“the barking of the dog”).",
    },
    {
      id: "dat-io",
      caseName: "Dative",
      prompt: "In the sentence «Pāstor puellae mālum dat», what case is «puellae» and why?",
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
      caseName: "Locative",
      prompt: "Which sentence correctly uses a Locative form?",
      options: [
        "Iūlius in Tūsculum habitat.",
        "Iūlius Tūsculī habitat.",
        "Pāstor silvā habitat.",
        "Canis campī currit.",
      ],
      correctIndex: 1,
      explanation: "Tūsculum is a town, so “in Tusculum” is the Locative Tūsculī without a preposition. Silvā and campī cannot take the Locative (use in silvā / in campō).",
    },
    {
      id: "case-identify-gen",
      caseName: "Case ID",
      prompt: "Identify the case and function of «mercātōris» in «tabernam Albīnī, mercātōris pecūniōsī».",
      options: [
        "Nominative plural — subjects",
        "Genitive singular — possession / description (“of the wealthy merchant”)",
        "Dative plural — indirect objects",
        "Accusative plural — direct objects",
      ],
      correctIndex: 1,
      explanation: "3rd-declension nouns form the Genitive Singular in -is (mercātōris = “of the merchant”).",
    },
    {
      id: "case-identify-dat",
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
    // 3rd Declension (consonant stem vs. i-stem M/F)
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

  const api = {
    CASES,
    PERSONS,
    NOUNS,
    VERBS,
    CASE_QUESTIONS,
    stripMacrons,
    normalizeAnswer,
    declineNoun,
    conjugatePresentActive,
    getPresentPassive3rd,
    getImperative,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.LATIN_DATA = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
