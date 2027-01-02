// ===== Hiányzó betűk szavai (F6) =====
// A szavak a hivatalos lapokról valók (2017/1, 2018/2, 2022/1–3, 2023/1, 2025/1–2, 2026/2). A rövid jelentések saját megfogalmazások,
// ezeket a karbantartó jóváhagyta (2027-01-02). A hiány helye néhány szónál (dió, rigó, víziló, szőlő, savanyú, keserű) saját választás,
// hogy a rövid betű is elég gyakran legyen a megoldás.
// A „hosszú” (2022/3) kimaradt: a kérdés szövege („rövid vagy hosszú”) elárulná.
// A szögletes zárójel a hiányzó betűt jelöli; a „bad” a másik (hibás) lehetőség.
const W = (marked, bad, def) => {
  const [, pre, gap, post] = marked.match(/^(.*)\[(.+)\](.*)$/);
  return { word: pre + gap + post, pre, gap, post, bad, def };
};

export const JLY = [
  W("petrezse[ly]em", "j", "zöld fűszernövény, a húslevesbe is teszik"),
  W("só[ly]om", "j", "gyors röptű ragadozó madár, vadászatra is tanítják"),
  W("gömbö[ly]ű", "j", "olyan formájú, mint a labda"),
  W("tége[ly]", "j", "kis edény krémnek, kenőcsnek"),
  W("zsámo[ly]", "j", "alacsony ülőke vagy lábtartó"),
  W("ö[ly]v", "j", "egerekre vadászó ragadozó madár"),
  W("seké[ly]", "j", "nem mély"),
  W("var[j]ú", "ly", "fekete, károgó madár"),
  W("bá[j]os", "ly", "kedves, elragadó"),
  W("é[j]fél", "ly", "este tizenkét óra"),
  W("rétihé[j]a", "ly", "mezők fölött vadászó ragadozó madár"),
  W("bú[j]ik", "ly", "elrejtőzik, például a takaró alá"),
  W("re[j]tekhely", "ly", "ahol nem találnak rád"),
  W("ha[j]lékony", "ly", "könnyen görbíthető, nem merev"),
];

export const VOWEL = [
  W("sz[ő]lő", "ö", "fürtökben termő gyümölcs"),
  W("borj[ú]", "u", "a tehén kicsinye"),
  W("ord[í]tó", "i", "nagyon hangosan kiabáló"),
  W("hűs[í]tő", "i", "hideg ital a nyári melegben"),
  W("savany[ú]", "u", "ilyen ízű a citrom"),
  W("keser[ű]", "ü", "nem édes, ilyen ízű az orvosság"),
  W("mez[ő]", "ö", "füves, virágos terület"),
  W("d[i]ó", "í", "kemény héjú termés, bejglibe is teszik"),
  W("r[i]gó", "í", "sárga csőrű, szépen fütyülő madár"),
  W("víz[i]ló", "í", "nagy testű afrikai állat, a nap nagy részét a folyóban tölti"),
  W("dar[u]", "ú", "hosszú lábú, nagy vándormadár"),
  W("gyal[u]", "ú", "az asztalos szerszáma, a deszkát simítja vele"),
  W("mind[i]g", "í", "állandóan, kivétel nélkül"),
];

export const CONSONANT = [
  W("ze[ll]er", "l", "levesbe való zöldség"),
  W("bro[kk]oli", "k", "a karfiolhoz hasonló, zöld színű zöldség"),
  W("me[ggy]", "gy", "piros, savanykás gyümölcs"),
  W("görögdi[nny]e", "ny", "nagy, zöld héjú, piros belsejű gyümölcs"),
  W("gori[ll]a", "l", "nagy testű emberszabású majom"),
  W("ha[tty]ú", "ty", "hosszú nyakú, fehér vízimadár"),
  W("la[ss]ú", "s", "nem gyors"),
  W("fü[tty]ent", "ty", "éles, sípoló hangot ad a szájával"),
  W("bo[ssz]ú", "sz", "visszavágás egy sérelemért"),
  W("együ[tt]", "t", "közösen, nem külön"),
  W("szeg[f]ű", "ff", "fodros szirmú virág, a fűszernövény neve is ez"),
  W("csú[sz]da", "ssz", "a játszótéren ezen siklasz le"),
  W("cukrá[sz]da", "ssz", "itt süteményt és fagylaltot árulnak"),
  W("sző[l]ő", "ll", "fürtökben termő gyümölcs"),
  W("sava[ny]ú", "nny", "ilyen ízű a citrom"),
  W("ke[s]erű", "ss", "nem édes, ilyen ízű az orvosság"),
];

// Rokon (syn) vagy ellentétes (ant) szó, amelyből a mássalhangzók hiányoznak. „not”: közeli jelentésű szó, nem lehet hibás lehetőség;
// „alt”: másik jó szó, amelyik ugyanazokra a vonalakra illik (a beírásnál ezt is elfogadjuk).
const P = (rel, cue, word, src, not = [], alt = []) => ({ rel, cue, word, src, not, alt });
export const PAIRS = [
  P("ant", "suttog", "ordít", "2025/1"),
  P("ant", "sétál", "rohan", "2025/1"),
  P("ant", "jókedvű", "bánatos", "2025/1"),
  P("ant", "vékony", "vastag", "2025/1"),
  P("syn", "nevet", "kacag", "2025/2"),
  P("syn", "gyors", "fürge", "2025/2", ["rohan"]),
  P("syn", "gyáva", "bátortalan", "2025/2", ["félénk"]),
  P("syn", "udvarias", "illemtudó", "2025/2"),
  P("ant", "mély", "sekély", "2026/2"),
  P("ant", "bátor", "félénk", "2026/2", ["bátortalan"]),
  P("ant", "nyugodt", "izgatott", "2026/2"),
  P("ant", "szorgalmas", "lusta", "2026/2", [], ["tunya"]),
];
