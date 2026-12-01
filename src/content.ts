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
export type SectionId = 'words' | 'feelings' | 'pronouns' | 'animals'
export const SECTIONS: { id: SectionId; n: number; en: string; tr: string; bg: string; line: Line }[] = [
  { id: 'words', n: 1, en: 'Word Library', tr: 'Kelime Kütüphanesi', bg: 'kutuphane', line: L('Welcome to the Word Library!', 'Kelime Kütüphanesine hoş geldin! Önce kartlara bak, sonra kelimeleri yaz.') },
  { id: 'feelings', n: 2, en: 'Feelings Theatre', tr: 'Duygu Tiyatrosu', bg: 'tiyatro', line: L('Welcome to the Feelings Theatre!', 'Duygu Tiyatrosuna hoş geldin! Duyguları öğrenelim.') },
  { id: 'pronouns', n: 3, en: 'Friends Playground', tr: 'Arkadaş Bahçesi', bg: 'oyun-parki', line: L('Welcome to the playground!', 'Oyun bahçesine hoş geldin! Ben, sen, o, biz, siz, onlar.') },
  { id: 'animals', n: 4, en: 'Pet Park', tr: 'Hayvan Parkı', bg: 'hayvan-parki', line: L('Welcome to the Pet Park!', 'Hayvan Parkına hoş geldin! Hayvanlar, şekiller ve in, on, under.') },
]
export const T = {
  hello: L('Hello, Alya! Welcome to your town!', 'Merhaba Alya! Kasabana hoş geldin!'),
  map: L('Choose a place on the map.', 'Haritadan bir yer seç.'),
  soon: L('This place opens soon!', 'Burası yakında açılacak!'),
  sectionDone: L('You did it! You won a star!', 'Başardın! Bir yıldız kazandın!'),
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
  write: L('Listen and write the word.', 'Kelimeyi dinle ve kutulara yaz. Her kutuya bir harf.'),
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
