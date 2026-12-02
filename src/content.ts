/**
 * Everything the game says and shows. After a change run `npm run voices` (records the new lines).
 * Voices: en = teacher, slow = teacher slowly (dictation), alya = child, tr = Turkish.
 */
export type Voice = 'en' | 'slow' | 'alya' | 'alyaslow' | 'tr'
export interface Line {
  en: string
  tr: string
}
const registry = new Map<string, { voice: Voice; text: string }>()
export const reg = (voice: Voice, text: string) => (registry.set(`${voice}|${text}`, { voice, text }), text)
export const allLines = () => [...registry.values()]
/** teacher line: English, then Turkish */
export const L = (en: string, tr: string): Line => (reg('en', en), reg('tr', tr), { en, tr })
/** said by Alya (child voice) */
export const A = (en: string, tr: string): Line => (reg('alya', en), reg('tr', tr), { en, tr })

export const PRAISE = ['Great!', 'Super!', 'Well done!', 'Yes!', 'Perfect!'].map((p) => reg('en', p))

// ------------------------------------------------------------------ the town
export type SectionId = 'words' | 'feelings' | 'pronouns' | 'animals' | 'circus'
export const SECTIONS: { id: SectionId; n: number; en: string; tr: string; bg: string; line: Line }[] = [
  { id: 'words', n: 1, en: 'Word Library', tr: 'Kelime Kütüphanesi', bg: 'kutuphane', line: L('Welcome to the Word Library!', 'Kelime Kütüphanesine hoş geldin! Önce kartlara bak, sonra kelimeleri yaz.') },
  { id: 'feelings', n: 2, en: 'Feelings Theatre', tr: 'Duygu Tiyatrosu', bg: 'tiyatro', line: L('Welcome to the Feelings Theatre!', 'Duygu Tiyatrosuna hoş geldin! Duyguları öğrenelim.') },
  { id: 'pronouns', n: 3, en: 'Friends Playground', tr: 'Arkadaş Bahçesi', bg: 'oyun-parki', line: L('Welcome to the playground!', 'Oyun bahçesine hoş geldin! Ben, sen, o, biz, siz, onlar.') },
  { id: 'animals', n: 4, en: 'Pet Park', tr: 'Hayvan Parkı', bg: 'hayvan-parki', line: L('Welcome to the Pet Park!', 'Hayvan Parkına hoş geldin! Hayvanlar, şekiller ve in, on, under.') },
  { id: 'circus', n: 5, en: 'Circus Show', tr: 'Sirk Gösterisi', bg: 'sirk', line: L('Welcome to the Circus Show!', 'Sirk Gösterisine hoş geldin!') },
]
export const T = {
  hello: L('Hello, Alya! Welcome to your town!', 'Merhaba Alya! Kasabana hoş geldin!'),
  map: L('Choose a place on the map.', 'Haritadan bir yer seç.'),
  soon: L('This place opens soon!', 'Burası yakında açılacak!'),
  sectionDone: L('You did it! You won a star!', 'Başardın! Bir yıldız kazandın!'),
  circusDone: L('Bravo! You are the Circus Star!', 'Bravo! Sen sirkin yıldızısın!'),
  tryAgain: L('Try again!', 'Tekrar dene!'),
  answer: L('Here is the answer.', 'İşte doğru cevap.'),
  tap: L('Tap the card. Listen and look.', 'Karta dokun. Dinle ve bak.'),
}

// ------------------------------------------------------------------ 1 words
export interface Word {
  w: string
  tr: string
  ex: Line
}
const W = (w: string, tr: string, en: string, trEx: string): Word => (reg('en', w), reg('slow', w), reg('tr', tr), { w, tr, ex: A(en, trEx) })
export const WORDS: Word[] = [
  W('name', 'isim, ad', 'My name is Alya.', 'Benim adım Alya.'),
  W('years', 'yıl, yaş', 'I am seven years old.', 'Ben yedi yaşındayım.'),
  W('favourite', 'en sevdiğim', 'My favourite colour is lilac.', 'En sevdiğim renk lila.'),
  W('lilac', 'lila', 'My bag is lilac.', 'Benim çantam lila.'),
  W('number', 'sayı', 'My favourite number is six.', 'En sevdiğim sayı altı.'),
  W('numbers', 'sayılar', 'I can write numbers.', 'Sayıları yazabilirim.'),
  W('table', 'masa', 'The cat is on the table.', 'Kedi masanın üstünde.'),
  W('under', 'altında', 'The rat is under the table.', 'Fare masanın altında.'),
  W('whose', 'kimin', 'Whose is this bag?', 'Bu çanta kimin?'),
]
export const WT = {
  cards: L('Look at the words. Look at the letters!', 'Kelimelere ve harflerine dikkatle bak. Karta dokunursan Türkçesi çıkar.'),
  write: L('Listen and write the word.', 'Kelimeyi dinle ve kutulara yaz. Sonra Check düğmesine bas ve doğrusuyla karşılaştır.'),
  check: L('Let’s check!', 'Hadi kontrol edelim!'),
  right: L('Every letter is right!', 'Bütün harfler doğru!'),
  fix: L('Look at the colours and try again.', 'Renklere bak ve tekrar dene. Yeşil doğru, kırmızı yanlış, turuncu eksik harf.'),
}

// ------------------------------------------------------------------ 2 feelings
export type Feeling = 'happy' | 'sad' | 'angry' | 'tired' | 'hungry' | 'thirsty' | 'scared' | 'hot' | 'cold'
export const FEEL_TR: Record<Feeling, string> = { happy: 'mutlu', sad: 'üzgün', angry: 'kızgın', tired: 'yorgun', hungry: 'aç', thirsty: 'susamış', scared: 'korkmuş', hot: 'sıcaklamış', cold: 'üşümüş' }
const FEEL_TR_I: Record<Feeling, string> = { happy: 'Mutluyum.', sad: 'Üzgünüm.', angry: 'Kızgınım.', tired: 'Yorgunum.', hungry: 'Açım.', thirsty: 'Susadım.', scared: 'Korkuyorum.', hot: 'Sıcakladım.', cold: 'Üşüdüm.' }
const FEEL_TR_SHE: Record<Feeling, string> = { happy: 'O mutlu.', sad: 'O üzgün.', angry: 'O kızgın.', tired: 'O yorgun.', hungry: 'O aç.', thirsty: 'O susamış.', scared: 'O korkmuş.', hot: 'O sıcaklamış.', cold: 'O üşümüş.' }
export const FEELINGS = Object.keys(FEEL_TR) as Feeling[]
export const IM: Record<Feeling, Line> = Object.fromEntries(FEELINGS.map((f) => [f, A(`I'm ${f}.`, FEEL_TR_I[f])])) as Record<Feeling, Line>
export const SHE: Record<Feeling, Line> = Object.fromEntries(FEELINGS.map((f) => [f, L(`She's ${f}.`, FEEL_TR_SHE[f])])) as Record<Feeling, Line>
export const FEEL_WORD: Record<Feeling, Line> = Object.fromEntries(FEELINGS.map((f) => [f, L(f, FEEL_TR[f])])) as Record<Feeling, Line>
export const ARE_YOU: Record<Feeling, Line> = Object.fromEntries(FEELINGS.map((f) => [f, L(`Are you ${f}, Alya?`, `${FEEL_TR[f][0].toLocaleUpperCase('tr') + FEEL_TR[f].slice(1)} misin, Alya?`)])) as Record<Feeling, Line>
export const YES = A('Yes, I am.', 'Evet.')
export const NO = A("No, I'm not.", 'Hayır.')
export const HOW_TEACHER = L('How is the teacher?', 'Öğretmen nasıl?')
export const FT = {
  learn: L('Tap Alya. How does she feel?', 'Alya’ya dokun. Nasıl hissediyor? Hepsine bak.'),
  find: L('Listen to Alya. Find the picture.', 'Alya’yı dinle ve doğru resmi bul.'),
  ask: L('Answer the question: yes or no?', 'Soruyu cevapla: evet mi, hayır mı? Resme bak.'),
  teacher: L('Look at the teacher. How is she?', 'Öğretmene bak. O nasıl? She’s ile cevap ver.'),
}

// ------------------------------------------------------------------ 3 pronouns + am / is / are
export type Be = 'am' | 'is' | 'are'
export interface Pron {
  id: string
  p: string
  be: Be
  tr: string
  pic: string
  line: Line
}
const P = (id: string, p: string, be: Be, tr: string, pic: string, en: string, trS: string): Pron => (reg('en', p), reg('tr', tr), { id, p, be, tr, pic, line: L(en, trS) })
export const PRONS: Pron[] = [
  P('i', 'I', 'am', 'ben', 'alya/i', 'I am Alya.', 'Ben Alya’yım.'),
  P('you', 'you', 'are', 'sen', 'alya/you', 'You are my friend.', 'Sen benim arkadaşımsın.'),
  P('he', 'he', 'is', 'o (erkek)', 'scene/he', 'He is Leo.', 'O Leo.'),
  P('she', 'she', 'is', 'o (kız)', 'scene/she', 'She is Mia.', 'O Mia.'),
  P('it', 'it', 'is', 'o (hayvan, eşya)', 'scene/it', 'It is a cat.', 'O bir kedi.'),
  P('we', 'we', 'are', 'biz', 'scene/we', 'We are friends.', 'Biz arkadaşız.'),
  P('youall', 'you', 'are', 'siz', 'scene/you-all', 'You are my friends.', 'Siz benim arkadaşlarımsınız.'),
  P('they', 'they', 'are', 'onlar', 'scene/they', 'They are happy.', 'Onlar mutlu.'),
]
export const BE_TR: Record<Be, string> = { am: 'I ile', is: 'he, she, it ile', are: 'you, we, they ile' }
export const PT = {
  learn: L('I, you, he, she, it, we, you, they. Tap the cards.', 'Kartlara dokun. Kim kimi gösteriyor? Renklere dikkat: am, is, are.'),
  be: L('Am, is or are?', 'Am mi, is mi, are mi? Ben ile am; o ile is; sen, biz, siz, onlar ile are.'),
  who: L('Look at the picture. Who is it?', 'Resme bak. Alya kimi gösteriyor?'),
  fill: L('Make the sentence. Am, is or are?', 'Cümleyi tamamla: am, is ya da are?'),
  rule: L('I am. He is, she is, it is. You are, we are, they are.', 'Ben ile am. O ile is. Sen, biz, siz ve onlar ile are.'),
}
/** "She ___ sad." with a picture */
export const FILL: { pic: string; pre: string; be: Be; post: string; tr: string }[] = [
  { pic: 'alya/hungry', pre: 'I', be: 'am', post: 'hungry.', tr: 'Ben açım.' },
  { pic: 'teacher/sad', pre: 'She', be: 'is', post: 'sad.', tr: 'O üzgün.' },
  { pic: 'scene/they', pre: 'They', be: 'are', post: 'happy.', tr: 'Onlar mutlu.' },
  { pic: 'scene/he', pre: 'He', be: 'is', post: 'Leo.', tr: 'O Leo.' },
  { pic: 'scene/we', pre: 'We', be: 'are', post: 'friends.', tr: 'Biz arkadaşız.' },
  { pic: 'alya/cold', pre: 'I', be: 'am', post: 'cold.', tr: 'Ben üşüdüm.' },
  { pic: 'scene/it', pre: 'It', be: 'is', post: 'a cat.', tr: 'O bir kedi.' },
  { pic: 'alya/you', pre: 'You', be: 'are', post: 'my friend.', tr: 'Sen benim arkadaşımsın.' },
]
FILL.forEach((f) => reg('en', `${f.pre} ${f.be} ${f.post}`))

// ------------------------------------------------------------------ 4 animals, shapes, in / on / under
export const ANIMALS: { id: string; pic: string; tr: string; line: Line }[] = [
  ['elephant', 'animal/elephant', 'fil'],
  ['rat', 'animal/rat', 'fare'],
  ['lizard', 'animal/lizard', 'kertenkele'],
  ['frog', 'animal/frog', 'kurbağa'],
  ['spider', 'animal/spider', 'örümcek'],
  ['duck', 'animal/duck', 'ördek'],
  ['dog', 'animal/dog', 'köpek'],
  ['cat', 'cat/sit', 'kedi'],
].map(([id, pic, tr]) => ({ id, pic, tr, line: L(`It's ${/^[aeiou]/.test(id) ? 'an' : 'a'} ${id}.`, `Bu bir ${tr}.`) }))
ANIMALS.forEach((a) => (reg('en', a.id), reg('tr', a.tr)))
export type Shape = 'triangle' | 'square' | 'circle' | 'parallelogram' | 'rectangle'
export const SHAPES: { id: Shape; tr: string; colour: string; line: Line }[] = [
  ['triangle', 'üçgen', '#f08a3c'],
  ['square', 'kare', '#3fae6a'],
  ['circle', 'daire', '#f2c230'],
  ['parallelogram', 'paralelkenar', '#3f6fd6'],
  ['rectangle', 'dikdörtgen', '#e04a5a'],
].map(([id, tr, colour]) => ({ id: id as Shape, tr, colour, line: L(`It's a ${id}.`, `Bu bir ${tr}.`) }))
SHAPES.forEach((s) => (reg('en', s.id), reg('tr', s.tr)))
export const FIND_SHAPE = Object.fromEntries(SHAPES.map((s) => [s.id, L(`Find the ${s.id}!`, `${s.tr[0].toLocaleUpperCase('tr') + s.tr.slice(1)} hangisi? Onu bul!`)])) as Record<Shape, Line>
/** things around us and their shape (from the book: "My book is a rectangle.") */
export const SHAPE_THINGS: { pic: string; shape: Shape; line: Line }[] = [
  { pic: 'obj/book', shape: 'rectangle', line: A('My book is a rectangle.', 'Kitabım dikdörtgen.') },
  { pic: 'obj/clock', shape: 'circle', line: A('The clock is a circle.', 'Saat daire.') },
  { pic: 'obj/board', shape: 'rectangle', line: A('The board is a rectangle.', 'Tahta dikdörtgen.') },
  { pic: 'obj/box', shape: 'square', line: A('The box is a square.', 'Kutu kare.') },
]

export type Prep = 'in' | 'on' | 'under'
export const PREP_TR: Record<Prep, string> = { in: 'içinde', on: 'üstünde', under: 'altında' }
export const PREP_WORD = { in: L('in', 'içinde'), on: L('on', 'üstünde'), under: L('under', 'altında') } as Record<Prep, Line>
/** the book's description game, in the same order, with our own pictures */
export interface PrepRound {
  n: number
  animal: string
  prep: Prep
  thing: 'bag' | 'table' | 'book' | 'backpack'
  line: Line
}
const thingTr = { bag: 'çantanın', table: 'masanın', book: 'kitabın', backpack: 'sırt çantasının' }
const animalTr: Record<string, string> = { lizard: 'Kertenkele', rat: 'Fare', spider: 'Örümcek', frog: 'Kurbağa', cat: 'Kedi' }
const R = (n: number, animal: string, prep: Prep, thing: PrepRound['thing']): PrepRound => ({
  n, animal, prep, thing,
  line: L(`The ${animal} is ${prep} the ${thing}.`, `${animalTr[animal]} ${thingTr[thing]} ${PREP_TR[prep]}.`),
})
export const PREP_ROUNDS: PrepRound[] = [
  R(1, 'lizard', 'on', 'backpack'),
  R(2, 'rat', 'under', 'table'),
  R(3, 'rat', 'on', 'book'),
  R(4, 'spider', 'in', 'bag'),
  R(5, 'spider', 'under', 'table'),
  R(6, 'frog', 'on', 'table'),
  R(7, 'lizard', 'in', 'bag'),
  R(8, 'cat', 'on', 'book'),
  R(9, 'frog', 'in', 'bag'),
  R(10, 'cat', 'under', 'table'),
]
export const WHERE = Object.fromEntries(['lizard', 'rat', 'spider', 'frog', 'cat'].map((a) => [a, L(`Where's the ${a}?`, `${animalTr[a]} nerede?`)]))
export const AT = {
  animals: L('Tap the animals. Listen and say.', 'Hayvanlara dokun. Dinle ve tekrar et.'),
  shapes: L('These are shapes. Tap them.', 'Bunlar şekiller. Hepsine dokun.'),
  findShape: L('Listen and find the shape.', 'Dinle ve şekli bul.'),
  things: L('My book is a rectangle! What shape is it?', 'Kitabım dikdörtgen! Bu eşya hangi şekil?'),
  learn: L('Listen and look: in, on, under.', 'Dinle ve bak: içinde, üstünde, altında. Kitaptaki cümleler sırayla.'),
  test: L('Now you! In, on or under?', 'Şimdi sen! İçinde mi, üstünde mi, altında mı?'),
}

// ------------------------------------------------------------------ 5 circus final + numbers 1-100
const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
const TEENS = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
export function numWord(n: number): string {
  if (n === 100) return 'one hundred'
  if (n < 10) return ONES[n]
  if (n < 20) return TEENS[n - 10]
  return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '')
}
for (let n = 1; n <= 100; n++) reg('en', numWord(n))
/** numbers that are easy to mix up with n (13 / 30, 46 / 64, 45 / 55 …) */
export function lookAlikes(n: number): number[] {
  const c = new Set<number>()
  const t = Math.floor(n / 10), o = n % 10
  if (n >= 13 && n <= 19) c.add((n - 10) * 10)
  if (o === 0 && t >= 3 && t <= 9) c.add(10 + t)
  if (t >= 1 && o >= 1 && n > 20) c.add(o * 10 + t)
  c.add(n + 10); c.add(n - 10); c.add(n + 1); c.add(n - 1)
  return [...c].filter((x) => x >= 1 && x <= 100 && x !== n)
}
/** the tricky words with two wrong spellings each (reading only) */
export const SPELL: { w: string; tr: string; wrong: [string, string] }[] = [
  { w: 'favourite', tr: 'en sevdiğim', wrong: ['faverite', 'favurite'] },
  { w: 'years', tr: 'yıl, yaş', wrong: ['yeers', 'yers'] },
  { w: 'lilac', tr: 'lila', wrong: ['lilak', 'lylac'] },
  { w: 'number', tr: 'sayı', wrong: ['namber', 'nummber'] },
  { w: 'numbers', tr: 'sayılar', wrong: ['nambers', 'numbirs'] },
  { w: 'table', tr: 'masa', wrong: ['tabel', 'teble'] },
  { w: 'under', tr: 'altında', wrong: ['ander', 'undir'] },
  { w: 'whose', tr: 'kimin', wrong: ['hose', 'whos'] },
  { w: 'name', tr: 'isim, ad', wrong: ['neme', 'naem'] },
]
export const CT = {
  balls: L('Listen and catch the number ball!', 'Dinle ve doğru sayı topunu yakala!'),
  read: L('Read the number. Which ball is it?', 'Sayıyı oku. Hangi top?'),
  clown: L('How does the clown feel today?', 'Bugün palyaço nasıl hissediyor? Resme bak.'),
  pets: L('The pets do tricks! In, on or under?', 'Hayvanlar gösteri yapıyor! İçinde mi, üstünde mi, altında mı?'),
  acro: L('The acrobats need am, is or are!', 'Akrobatlara am, is ya da are lazım!'),
  magic: L('Magic words! Which one is right?', 'Sihirli kelimeler! Hangisi doğru yazılmış?'),
}

// ------------------------------------------------------------------ the little games inside the places
export const GT = {
  balloons: L('Listen. Pop the letters in the right order!', 'Kelimeyi dinle. Harf balonlarını doğru sırayla patlat!'),
  memory: L('Open two curtains. Find the pairs!', 'İki perde aç. Resimle kelimeyi eşleştir!'),
  train: L('Make the sentence. Fill the train!', 'Kelimeleri vagonlara koy ve cümleyi kur. Doğru olursa tren hareket eder!'),
  hide: L('Hide and seek! Listen and put the animal there.', 'Saklambaç! Dinle ve hayvanı söylenen yere sürükle.'),
  catch: L('Move the basket. Catch the right shapes!', 'Sepeti kaydır. Sadece söylenen şekilleri yakala!'),
  juggle: L('Catch the number ball before it flies away!', 'Söylenen sayı topunu yakala! Toplar zıplıyor, dikkat et!'),
}
const SHAPE_PL: Record<Shape, string> = { triangle: 'üçgenleri', square: 'kareleri', circle: 'daireleri', parallelogram: 'paralelkenarları', rectangle: 'dikdörtgenleri' }
export const CATCH = Object.fromEntries(SHAPES.map((s) => [s.id, L(`Catch the ${s.id}s!`, `${SHAPE_PL[s.id][0].toLocaleUpperCase('tr') + SHAPE_PL[s.id].slice(1)} yakala!`)])) as Record<Shape, Line>

/** hide and seek: put an animal in / on / under a thing */
export type HideZone = 'on-table' | 'under-table' | 'in-bag' | 'on-book'
export const HIDE_ANIMALS = ['frog', 'lizard', 'rat', 'spider', 'cat'] as const
const ACC: Record<string, string> = { frog: 'Kurbağayı', lizard: 'Kertenkeleyi', rat: 'Fareyi', spider: 'Örümceği', cat: 'Kediyi' }
const ZONE: Record<HideZone, { en: string; to: string; at: string }> = {
  'on-table': { en: 'on the table', to: 'masanın üstüne', at: 'masanın üstünde' },
  'under-table': { en: 'under the table', to: 'masanın altına', at: 'masanın altında' },
  'in-bag': { en: 'in the bag', to: 'çantanın içine', at: 'çantanın içinde' },
  'on-book': { en: 'on the book', to: 'kitabın üstüne', at: 'kitabın üstünde' },
}
export const HIDE: Record<string, { put: Line; is: Line }> = {}
for (const a of HIDE_ANIMALS)
  for (const z of Object.keys(ZONE) as HideZone[])
    HIDE[a + '|' + z] = {
      put: L(`Put the ${a} ${ZONE[z].en}!`, `${ACC[a]} ${ZONE[z].to} koy!`),
      is: L(`The ${a} is ${ZONE[z].en}.`, `${animalTr[a]} ${ZONE[z].at}.`),
    }
