/* Holzkarten – Inhalte
   Holz, Rinde, Frischholz, Verwechslung: Praktikumsskripte „Bestimmungshilfe Laubholz 2024“ und „Nadelholz 2024“.
   Blatt / Nadeln: ergänzt aus SDW-Baumsteckbriefen, LWF Bayern, Uni Göttingen, Uni Bayreuth, waldwissen.net, WSL (siehe SOURCES).
   **Text** = Schlüsselmerkmal (fett). */

const SPECIES = [
  /* ───────── Laubholz · ringporig ───────── */
  {
    id: 'esche', name: 'Gemeine Esche', latin: 'Fraxinus excelsior', group: 'laub', porig: 'ring',
    blatt: [
      '**unpaarig gefiedert**, meist 9–13 Fiederblättchen',
      'Blättchen lanzettlich, fein gesägt, **sitzend**',
      'Blätter gegenständig',
      'Knospen **samtschwarz** (auch im Winter sicher)'
    ],
    holz: [
      'Poren sehr großlumig, **Porenring sehr stark** ausgeprägt',
      'Spätholzgefäße als **gleichmäßig verteilte helle Punkte**',
      'Jahrringe gleichmäßig und deutlich',
      'Kern gelblich bis lehmfarben, oft brauner **Olivkern** (fakultativ)',
      'Radialschnitt **nadelrissig**'
    ],
    rinde: ['jung **glatt, hellgrau**', 'alt längsrissig und dunkler'],
    verw: [],
    wood: { sap: '#EADFC4', heart: '#DCC898', heartR: .62, lightHeart: false, rings: 8, late: '#B89C68', lateW: 1.1,
      pores: 'esche', rays: 'fine', fak: '#8E7B4E' },
    bark: { style: 'fissured', color: '#9A978E', dark: '#5F5C55', t: .085, notches: 16, depth: .55 },
    leaf: { kind: 'esche' }
  },
  {
    id: 'stieleiche', name: 'Stieleiche', latin: 'Quercus robur', group: 'laub', porig: 'ring',
    blatt: [
      '**gebuchtet-gelappt**, 4–6 Lappenpaare',
      'Buchten tief, Blattadern **laufen in die Buchten**',
      'Blattgrund mit **Öhrchen**',
      'Blattstiel **sehr kurz** (unter 8 mm), Unterseite meist kahl'
    ],
    holz: [
      'Kern **hellbraun**, Splint schmal',
      'Spätholzgefäße **radial, oft y-förmig gegabelt** („Flammung“)',
      '**sehr breite Holzstrahlen** – im Radialschnitt große Spiegel',
      'hart, schwer'
    ],
    rinde: ['jung dünn, **fein längsrissig**', 'alt dunkel, borkig, **tief längsrissig**'],
    verw: ['**Robinie**: Kern gelblich-grünlich, Spätholzporen als weiße Punkte'],
    wood: { sap: '#E6D6B4', heart: '#B98F5C', heartR: .72, rings: 8, late: '#8F6A3E', lateW: 1.1,
      pores: 'eiche', rays: 'broad', rayW: 1.9, rayN: 26, rayCol: '#F3E7CC' },
    bark: { style: 'fissured', color: '#5E5348', dark: '#2F2924', t: .13, notches: 22, depth: .8 },
    leaf: { kind: 'eiche' }
  },
  {
    id: 'robinie', name: 'Robinie', latin: 'Robinia pseudoacacia', group: 'laub', porig: 'ring',
    blatt: [
      '**unpaarig gefiedert**, 11–19 Fiederblättchen',
      'Blättchen **oval, ganzrandig**, kurz gestielt',
      'am Blattgrund **paarige Dornen** (umgewandelte Nebenblätter)'
    ],
    holz: [
      'Kern **olivgrün**, messingfarben nachdunkelnd',
      'Splint schmal, gelblich',
      'Spätholzgefäße als **auffallend weiße Punkte** (Thyllen)',
      'Gefäße eher **regellos** angeordnet',
      'schwer, hart, dauerhaft'
    ],
    rinde: ['**grauschwarz**, korkreich', 'längsrissig mit **v- oder rautenförmigen** Strukturen'],
    verw: ['**Stieleiche**: deutliche Holzstrahlen, Spätholzgefäße radial angeordnet'],
    wood: { sap: '#EDE3B0', heart: '#A9A15A', heartR: .78, rings: 8, late: '#7A7436', lateW: 1.0,
      pores: 'robinie', rays: 'fine' },
    bark: { style: 'fissured', color: '#4E4A45', dark: '#24221F', t: .13, notches: 26, depth: .75, cross: true },
    leaf: { kind: 'robinie' }
  },

  /* ───────── Laubholz · zerstreutporig ───────── */
  {
    id: 'rotbuche', name: 'Rotbuche', latin: 'Fagus sylvatica', group: 'laub', porig: 'zerstreut',
    blatt: [
      '**elliptisch bis eiförmig**, 5–10 cm',
      'Rand **ganzrandig und wellig**, jung bewimpert',
      'parallele Seitennerven – **weniger als bei der Hainbuche**',
      'kurz gestielt, wechselständig'
    ],
    holz: [
      'Holzstrahlen **deutlich und zahlreich**',
      'Radialschnitt: **breite glänzende Spiegel**; Tangentialschnitt 2–4 mm hoch',
      'Jahrringgrenzen an den Holzstrahlen **leicht eingebuchtet**',
      'hart, schwer, **rötlich**; im Alter oft **Rotkern** (fakultativ)'
    ],
    rinde: ['lebenslang **glatt, grau und dünn**', 'mit **„Chinesenbärten“**'],
    verw: [],
    wood: { sap: '#E9CDB0', heart: '#E5C7A8', heartR: .6, lightHeart: true, rings: 9, late: '#C69C78', lateW: .8,
      pores: 'diffuse', poreR: .8, rays: 'broad', rayW: 1.1, rayN: 44, rayCol: '#B88A66', dip: true, fak: '#B5624A' },
    bark: { style: 'smooth', color: '#9EA3A3', dark: '#7A7F80', t: .045 },
    leaf: { kind: 'simple', len: 118, wid: 34, prof: [1.05, 1.0], margin: 'wavy', teeth: 6, depth: .07, veins: 7, pet: 10, col: '#3F7A3A' }
  },
  {
    id: 'hainbuche', name: 'Hainbuche', latin: 'Carpinus betulus', group: 'laub', porig: 'zerstreut',
    blatt: [
      '**eiförmig, zugespitzt**',
      'Rand **doppelt gesägt**',
      '**viele parallele Nervenpaare** – Blatt wirkt gefaltet',
      'wechselständig'
    ],
    holz: [
      '**weiß-grau**, hart',
      'Jahrringe **grobwellig (spannrückig)**',
      'Jahrringgrenzen **undeutlich**'
    ],
    rinde: ['**glatt**, grau oder grünlich', 'Stamm **spannrückig** (längs gewellt)'],
    verw: [],
    wood: { sap: '#ECE8DD', heart: '#E7E2D5', heartR: .6, lightHeart: true, rings: 8, late: '#CFC8B6', lateW: .7,
      pores: 'diffuse', poreR: .75, rays: 'fine', wavy: .042, waveK: 9 },
    bark: { style: 'fluted', color: '#8F9A92', dark: '#6C766F', t: .05 },
    leaf: { kind: 'simple', len: 112, wid: 30, prof: [1.0, 1.45], margin: 'double', teeth: 15, depth: .13, veins: 12, pet: 10, col: '#4C8540' }
  },
  {
    id: 'bergahorn', name: 'Bergahorn', latin: 'Acer pseudoplatanus', group: 'laub', porig: 'zerstreut',
    blatt: [
      '**handförmig, 5-lappig**',
      'Lappen grob stumpf gesägt, **Buchten spitz**',
      'gegenständig, **langer Stiel ohne Milchsaft**',
      'Unterseite heller'
    ],
    holz: [
      'hell, **gelblich, seidig glänzend**, hart',
      'Holzstrahlen im Radialschnitt als **auffallend glänzende Spiegel**',
      'Jahrringgrenzen **fein und gleichmäßig**'
    ],
    rinde: ['jung glatt, graubraun, dünn', 'später **plattig abschuppend** (wie Platane)'],
    verw: [],
    wood: { sap: '#F1E6CB', heart: '#EEE2C5', heartR: .6, lightHeart: true, rings: 9, late: '#D8C59B', lateW: .7,
      pores: 'diffuse', poreR: .8, rays: 'medium', rayW: .7, rayN: 60, rayCol: '#FFF8E6' },
    bark: { style: 'scaly', color: '#8A7F72', dark: '#5D554C', t: .065, scales: 20 },
    leaf: { kind: 'ahorn' }
  },
  {
    id: 'birke', name: 'Birke', latin: 'Betula pendula', group: 'laub', porig: 'zerstreut',
    blatt: [
      '**dreieckig bis rautenförmig**, lang zugespitzt',
      'Rand **doppelt gesägt**',
      'kahl, lang gestielt'
    ],
    holz: [
      '**hellgelblich**, feine Holzstrahlen',
      'Gefäße fein, **„mehlstaubartig“** über den Querschnitt verteilt',
      'Längsschnitt fein nadelrissig',
      'häufig **Markflecken**'
    ],
    rinde: [
      'glatt, **auffallend weiß leuchtend**',
      'waagerecht in **dünnen Streifen ablösbar**',
      'alt vom Stammfuß her tief längsrissig, dunkel mit silbrigen Einlagerungen'
    ],
    verw: [],
    wood: { sap: '#F2E7C8', heart: '#EFE3C2', heartR: .6, lightHeart: true, rings: 8, late: '#DDCB9F', lateW: .6,
      pores: 'birke', poreR: .55, rays: 'fine', flecks: 5 },
    bark: { style: 'white', color: '#F7F5EF', dark: '#2B2B2B', t: .05 },
    leaf: { kind: 'simple', len: 92, wid: 40, prof: [.45, 1.55], margin: 'double', teeth: 9, depth: .14, veins: 7, pet: 30, col: '#5E9A44' }
  },
  {
    id: 'schwarzerle', name: 'Schwarzerle', latin: 'Alnus glutinosa', group: 'laub', porig: 'zerstreut',
    blatt: [
      '**rundlich bis verkehrt-eiförmig**',
      'vorne stumpf oder **ausgerandet** (eingebuchtet)',
      'Rand grob gesägt, junge Blätter **klebrig**',
      'unterseits Haarbärte in den Aderwinkeln'
    ],
    holz: [
      'gelblich bis **rötlich-braun**',
      'Holzstrahlen als **rötliche Bänder**; dort Jahrringgrenzen eingebuchtet',
      'weich, mit **Markflecken**',
      'frisch **leuchtend orange** oxidierend, frischer **Bast leuchtend rot**'
    ],
    rinde: ['jung glatt, **graugrünlich**', 'später **schwarzbraun und rissig**'],
    verw: [],
    wood: { sap: '#E6C19A', heart: '#E2BC94', heartR: .6, lightHeart: true, rings: 8, late: '#C79466', lateW: .7,
      pores: 'diffuse', poreR: .85, rays: 'broad', rayW: 1.6, rayN: 9, rayCol: '#B0613E', dip: true, flecks: 4 },
    bark: { style: 'fissured', color: '#4A4540', dark: '#211E1B', t: .07, notches: 14, depth: .45, bast: '#D8452C' },
    leaf: { kind: 'simple', len: 92, wid: 42, prof: [1.7, .55], margin: 'serrate', teeth: 9, depth: .1, veins: 6, pet: 18, col: '#2F6A34', notch: true }
  },
  {
    id: 'schwarzpappel', name: 'Schwarzpappel', latin: 'Populus nigra', group: 'laub', porig: 'zerstreut',
    blatt: [
      '**dreieckig bis rautenförmig**, zugespitzt',
      'Rand fein **gekerbt-gesägt**',
      'Blattstiel lang, **seitlich abgeflacht** – Blätter flattern'
    ],
    holz: [
      'Kern **blass-bräunlich, „schmutzig“**',
      'Splint gelblich-weiß',
      'Jahrringe **meist breit**, weich',
      'Holzstrahlen nur einschichtig, gelegentlich Markflecken',
      'frisch: nasser Kern mit **schalem Geruch**'
    ],
    rinde: [
      'jung glatt, **silbrig grau**',
      'alt **sehr tief längsrissig**, braun-schwarz',
      'teils große **rautenförmige Korkwülste**, innen schwarz'
    ],
    verw: ['**Weiden**: Kern orange'],
    wood: { sap: '#EFE6CF', heart: '#B9A98A', heartR: .66, rings: 6, late: '#C2B28E', lateW: .6,
      pores: 'diffuse', poreR: .95, rays: 'none', flecks: 3 },
    bark: { style: 'fissured', color: '#4C4640', dark: '#1F1C19', t: .14, notches: 14, depth: .85 },
    leaf: { kind: 'simple', len: 86, wid: 46, prof: [.35, 1.35], margin: 'crenate', teeth: 12, depth: .06, veins: 6, pet: 42, col: '#3E7F3B', flatPet: true }
  },
  {
    id: 'salweide', name: 'Salweide', latin: 'Salix caprea', group: 'laub', porig: 'zerstreut',
    blatt: [
      '**breit-elliptisch bis rundlich-oval**',
      'Spitze kurz, oft **schief gedreht**',
      'oben dunkelgrün, runzelig; **unten graufilzig** mit hervortretendem Adernetz',
      'Rand wellig, schwach gekerbt'
    ],
    holz: [
      'Kern **orange**, Splint breit',
      'weich, häufig **dunkle Markflecken**',
      'Holzstrahlen nur einschichtig',
      'frisch: nasser Kern mit **schalem Geruch**'
    ],
    rinde: ['im Alter **dickborkig**', '**tief längsrissig**'],
    verw: ['**Pappeln**: schmutzig bräunliche Verfärbung, bräunlich-grünlicher Kern'],
    wood: { sap: '#F0E3C8', heart: '#E39A5C', heartR: .55, rings: 6, late: '#D6BB92', lateW: .6,
      pores: 'diffuse', poreR: .9, rays: 'none', flecks: 5 },
    bark: { style: 'fissured', color: '#6A625A', dark: '#38332E', t: .13, notches: 18, depth: .7 },
    leaf: { kind: 'salweide' }
  },

  /* ───────── Nadelholz ───────── */
  {
    id: 'weisstanne', name: 'Weißtanne', latin: 'Abies alba', group: 'nadel', porig: null,
    blatt: [
      'flach, stumpf, Spitze **eingekerbt** – sticht nicht',
      'unterseits **zwei weiße Wachsstreifen**',
      'am Zweig **zweizeilig gescheitelt**',
      'abgefallene Nadel hinterlässt **runde, glatte Narbe**'
    ],
    holz: [
      '**keine Harzkanäle**',
      'Jahrringe gelegentlich wellig (**Haselwuchs**)',
      '**helles** Kernholz',
      'frisch: **nicht harzend**, leicht säuerlicher Geruch'
    ],
    rinde: [
      'auffallend **weißgrau (silbern)**, meist glatt',
      'zahlreiche kleine Höcker, deutliche **„Chinesenbärte“**',
      'alt leicht längs gefurcht, grau-grünlich'
    ],
    verw: ['**Fichte**: Harzkanäle vorhanden, Rinde rötlich-braun'],
    wood: { sap: '#F0E6D2', heart: '#ECE1CB', heartR: .62, lightHeart: true, rings: 9, late: '#CDB892', lateW: 1.4,
      pores: 'conifer', resin: 0, rays: 'none', wavy: .018, waveK: 13, conifer: true },
    bark: { style: 'smooth', color: '#C4C7C2', dark: '#9A9E98', t: .05, bumps: true },
    leaf: { kind: 'tanne' }
  },
  {
    id: 'fichte', name: 'Fichte', latin: 'Picea abies', group: 'nadel', porig: null,
    blatt: [
      '1–2,5 cm, **vierkantig, spitz, stechend**',
      '**rundum** am Zweig, **ohne** weiße Streifen',
      'Zweig rau durch **Nadelkissen**'
    ],
    holz: [
      '**sehr feine Harzkanäle**, meist nicht zahlreich',
      '**helles** Kernholz',
      'frisch **stark harzend**',
      'frisch: Splint feuchter, daher **dunkler als der Kern**'
    ],
    rinde: ['jung **rot-braun und glatt**', 'alt dunkler mit **abgerundeten Schuppen**'],
    verw: ['**Tanne**: keine Harzkanäle, meist silbrig-graue Rinde'],
    wood: { sap: '#EADBC0', heart: '#F1E6D0', heartR: .62, lightHeart: true, rings: 9, late: '#CDAE80', lateW: 1.3,
      pores: 'conifer', resin: 2, rays: 'none', conifer: true },
    bark: { style: 'scaly', color: '#8A5A42', dark: '#5A3826', t: .065, scales: 26 },
    leaf: { kind: 'fichte' }
  },
  {
    id: 'douglasie', name: 'Douglasie', latin: 'Pseudotsuga menziesii', group: 'nadel', porig: null,
    blatt: [
      '**weich, flach, biegsam**, 2–4 cm',
      'unterseits zwei weißliche Streifen',
      'beim Zerreiben **Zitronenduft**',
      'Knospen spitz, spindelförmig'
    ],
    holz: [
      '**kräftig rote** Kernfärbung',
      'Splint **schmal**',
      'frisch: Kern blass-(rosa)rot, **nachdunkelnd zu rotbraun**',
      'stark harzig'
    ],
    rinde: [
      'jung glatt mit **zahlreichen Harzbeulen**',
      'alt tiefrissig mit **gelblich-ockerfarbenen Korkschichten**'
    ],
    verw: ['**Lärche**: Rinde mit roten Korkeinlagerungen'],
    wood: { sap: '#EFDCC0', heart: '#C46A4A', heartR: .8, rings: 8, late: '#8E3F28', lateW: 1.9,
      pores: 'conifer', resin: 3, rays: 'none', conifer: true, sharpLate: true },
    bark: { style: 'fissured', color: '#6B4A35', dark: '#38261A', t: .14, notches: 15, depth: .8, layers: '#D9A44A' },
    leaf: { kind: 'douglasie' }
  },
  {
    id: 'laerche', name: 'Europäische Lärche', latin: 'Larix decidua', group: 'nadel', porig: null,
    blatt: [
      'weich, hellgrün, an Kurztrieben in **Büscheln zu 30–40**',
      'an Langtrieben einzeln',
      '**wirft im Herbst die Nadeln ab** – als einziger heimischer Nadelbaum'
    ],
    holz: [
      'Kern **deutlich rotbraun**, Splint schmal, hell',
      'häufig **exzentrische Kernverlagerung**',
      'frisch: Kern tiefrot, oft **aus Markrissen harzend**'
    ],
    rinde: ['grau-braun, jung glatt', 'alt tief längsrissig mit **rötlichen Schichten**'],
    verw: ['**Douglasie**: Rinde mit ockerfarbenen Korkeinlagerungen'],
    wood: { sap: '#EFE0C4', heart: '#B5603F', heartR: .74, rings: 9, late: '#7E3A22', lateW: 1.9,
      pores: 'conifer', resin: 3, rays: 'none', conifer: true, sharpLate: true, ecc: .13 },
    bark: { style: 'fissured', color: '#6E6259', dark: '#3A322C', t: .14, notches: 16, depth: .8, layers: '#B5473A' },
    leaf: { kind: 'laerche' }
  },
  {
    id: 'waldkiefer', name: 'Waldkiefer', latin: 'Pinus sylvestris', group: 'nadel', porig: null,
    blatt: [
      '**zu zweit** in einer Nadelscheide',
      '4–7 cm, steif, **leicht gedreht**',
      'blau- bis graugrün'
    ],
    holz: [
      'Kern **rotbraun**, oft erst beim Trocknen sichtbar',
      '**zahlreiche Harzkanäle**',
      'frisch: Kern blass, nachdunkelnd',
      'Splint oft **„verblaut“** (blauschwarz, streifig)'
    ],
    rinde: [
      'oben dünn, rötlich, pergamentartig abschilfernd (**Spiegelrinde**)',
      'unten dicke Borke, **Schuppen rechteckig**'
    ],
    verw: ['**Lärche / Douglasie**: keine Spiegelrinde; Rinde mit ockerfarbenen oder roten Einlagerungen'],
    wood: { sap: '#F0DFBE', heart: '#C98E5E', heartR: .66, rings: 9, late: '#A06A3C', lateW: 1.6,
      pores: 'conifer', resin: 8, rays: 'none', conifer: true, sharpLate: true, blue: true },
    bark: { style: 'plates', color: '#7A4E36', dark: '#3E2619', t: .13, layers: '#D9824A' },
    leaf: { kind: 'kiefer' }
  }
];

const SOURCES = [
  { t: 'Praktikumsskript „Bestimmungshilfe Laubholz“ (2024)', note: 'Holz, Rinde, Verwechslung' },
  { t: 'Praktikumsskript „Bestimmungshilfe Nadelholz“ (2024)', note: 'Holz, Rinde, Frischholz, Verwechslung' },
  { t: 'SDW-Baumsteckbriefe (FAZ Mattenhof, RP Freiburg)', u: 'https://rp.baden-wuerttemberg.de/fileadmin/RP-Internet/Freiburg/Abteilung_8/Referat_81/FAZ_Mattenhof/Baumartenbestimmung_-_Steckbriefe/EICHE_SDW-Steckbrief.pdf' },
  { t: 'LWF Bayern – Trauben- oder Stieleiche: wer ist wer?', u: 'https://www.lwf.bayern.de/mam/cms04/waldbau-bergwald/dateien/a102_trauben_oder_stieleiche_wer_ist_wer_bf_geschuetzt.pdf' },
  { t: 'LWF Bayern – Beiträge zur Hainbuche', u: 'https://www.lwf.bayern.de/mam/cms04/service/dateien/w12_beitraege_zur_hainbuche_gesamtheft_gesch.pdf' },
  { t: 'LWF Bayern – Die Europäische Lärche', u: 'https://www.lwf.bayern.de/mam/cms04/boden-klima/dateien/die_europaeische_laerche_w69.pdf' },
  { t: 'LWF Bayern – Die Fichte (Morphologie)', u: 'https://www.lwf.bayern.de/mam/cms04/boden-klima/dateien/w80_aas__die_fichte__picea_abies___verwandtschaft__morphologie_und_%C3%96kologie.pdf' },
  { t: 'Uni Göttingen – Forstbotanik, Baumarten-Porträts', u: 'https://uni-goettingen.de/de/11024.html' },
  { t: 'Uni Bayreuth – Zertifizierung Artenkenntnis', u: 'https://www.bayceer.uni-bayreuth.de/zertifizierung_artenkenntnis/de/allgemein/5001/0/7672/Pinus_sylvestris.pdf' },
  { t: 'waldwissen.net – Baumporträts', u: 'https://www.waldwissen.net/de/lebensraum-wald/baeume-und-waldpflanzen/laubbaeume/trauben-oder-stieleiche' },
  { t: 'WSL – Gehölzporträts', u: 'https://www.wsl.ch/gehoelze/Schwarzpappel.pdf' }
];

/* Inhalte zur Laufzeit unveränderbar machen */
(function deepFreeze(o) { Object.freeze(o); for (const v of Object.values(o)) if (v && typeof v === 'object' && !Object.isFrozen(v)) deepFreeze(v); return o; })(SPECIES);
Object.freeze(SOURCES); SOURCES.forEach(Object.freeze);
