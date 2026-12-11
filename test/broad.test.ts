import { describe, expect, it } from 'vitest';
import { HahuError } from '../src/index.js';
import {
  detectScript,
  expandSearchTerms,
  isEthiopic,
  normalizeText,
  stripPunctuation,
} from '../src/search/index.js';
import {
  toEthiopic,
  toLatin,
  toSlug,
} from '../src/transliterate/index.js';
import { compareFidel } from '../src/sort/index.js';
import { fromGeezNumeral, toGeezNumeral } from '../src/numerals/index.js';
import { splitSentences, tokenizeWords } from '../src/tokenize/index.js';
import { FIDEL_INFO_MAP, FIDEL_SERIES } from '../src/tables/fidel.js';
import { HOMOPHONE_MAP } from '../src/tables/homophones.js';

const AMHARIC_VOCAB: readonly string[] = [
  'ሰላም', 'ዓለም', 'ፀሐይ', 'ሀገር', 'አበባ', 'ቡና', 'እንጀራ', 'ውሃ', 'ዳቦ', 'ወተት',
  'ቤት', 'መንገድ', 'ተራራ', 'ወንዝ', 'ባህር', 'ሰማይ', 'ምድር', 'ጨረቃ', 'ኮከብ', 'ንፋስ',
  'ዝናብ', 'ብርሃን', 'ጨለማ', 'እሳት', 'አየር', 'ዛፍ', 'ቅጠል', 'ፍሬ', 'ዘር', 'አፈር',
  'ድንጋይ', 'ወርቅ', 'ብር', 'ብረት', 'ነሐስ', 'መጽሐፍ', 'ብዕር', 'ወረቀት', 'ትምህርት', 'ዕውቀት',
  'ጥበብ', 'ፍቅር', 'ተስፋ', 'እምነት', 'ሰላምታ', 'ደስታ', 'ሀዘን', 'ትዕግስት', 'ምስጋና', 'ይቅርታ',
  'እናት', 'አባት', 'ልጅ', 'ወንድም', 'እህት', 'አያት', 'ጓደኛ', 'ጎረቤት', 'ቤተሰብ', 'ህዝብ',
  'ሰው', 'ሴት', 'ወንድ', 'ሕጻን', 'ሽማግሌ', 'መምህር', 'ተማሪ', 'ሐኪም', 'ገበሬ', 'ነጋዴ',
  'ሠራተኛ', 'አርቲስት', 'ጸሐፊ', 'ገጣሚ', 'ሙዚቀኛ', 'አዲስ', 'አሮጌ', 'ትልቅ', 'ትንሽ', 'ረጅም',
  'አጭር', 'ሰፊ', 'ጠባብ', 'ቀላል', 'ከባድ', 'ፈጣን', 'ዘገምተኛ', 'ሞቅ', 'ቀዝቃዛ', 'ጥሩ',
  'መጥፎ', 'ቆንጆ', 'አስደሳች', 'አስፈላጊ', 'ትክክል', 'ሐሰት', 'እውነት', 'ነፃነት', 'ፍትህ', 'እኩልነት',
  'አንድነት', 'ልማት', 'ኢትዮጵያ', 'አዲስ አበባ', 'ጎንደር', 'ላሊበላ', 'አክሱም', 'ሐረር', 'ባህር ዳር', 'ሐዋሳ',
  'መቀሌ', 'ጅማ', 'አዳማ', 'ድሬዳዋ', 'ደሴ', 'ነቀምት', 'አርባ ምንጭ', 'ሶዶ', 'ዲላ', 'ሆሳዕና',
  'መስቀል', 'ጥምቀት', 'ገና', 'ፋሲካ', 'እንቁጣጣሽ', 'ቡሄ', 'ኢሬቻ', 'ዶሮ', 'ክትፎ', 'ጥብስ',
  'ሽሮ', 'ምስር', 'በርበሬ', 'ሚጥሚጣ', 'ቅቤ', 'አይብ', 'ጠጅ', 'ጠላ', 'ማር', 'ስኳር',
  'ጨው', 'ዘይት', 'ሽንኩርት', 'ነጭ ሽንኩርት', 'ዝንጅብል', 'ቲማቲም', 'ድንች', 'ካሮት', 'ጎመን', 'ሙዝ',
  'ብርቱካን', 'ማንጎ', 'አቮካዶ', 'ፓፓያ', 'ሎሚ', 'ወይን', 'ሩዝ', 'ስንዴ', 'ጤፍ', 'ገብስ',
  'በቆሎ', 'ማሽላ', 'ባቄላ', 'አተር', 'ሽምብራ', 'ኑግ', 'ሰሊጥ', 'ተልባ', 'ቀይ', 'ነጭ',
  'ጥቁር', 'ቢጫ', 'አረንጓዴ', 'ሰማያዊ', 'ቡናማ', 'ግራጫ', 'ሮዝ', 'ወይን ጠጅ', 'ጠዋት', 'ከሰዓት',
  'ማታ', 'ሌሊት', 'ዛሬ', 'ነገ', 'ትናንት', 'ሳምንት', 'ወር', 'ዓመት', 'ዘመን', 'ሰዓት',
  'ደቂቃ', 'ሰከንድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ', 'እሁድ', 'መስከረም',
  'ጥቅምት', 'ኅዳር', 'ታኅሣሥ', 'ጥር', 'የካቲት', 'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ',
  'ነሐሴ', 'ጳጉሜ',
];

// Build 500 distinct realistic Amharic sentences with mixed punctuation and Ge'ez numerals
const SUBJECTS: readonly string[] = [
  'ሰላም', 'ፀሐይ', 'ኢትዮጵያ', 'አዲስ አበባ', 'ጎንደር', 'ላሊበላ', 'ሐረር', 'ሐዋሳ',
  'መምህር', 'ተማሪ', 'ገበሬ', 'ሠራተኛ', 'እናት', 'አባት', 'ጓደኛ', 'ቤተሰብ',
  'መጽሐፍ', 'ቡና', 'እንጀራ', 'ውሃ', 'ዳቦ', 'ወርቅ', 'ብርሃን', 'ፍቅር', 'ተስፋ',
];
const VERBS_PREDICATES: readonly string[] = [
  'ጥሩ ነው', 'አዲስ ነው', 'ትልቅ ነው', 'ቆንጆ ነው', 'ጠዋት ይመጣል',
  'በጣም አስፈላጊ ነው', 'ሁልጊዜ ደስ ይላል', 'ከተማ ውስጥ ይገኛል', 'በሰላም ይኖራል', 'ታሪካዊ ቦታ ነው',
  'ብዙ ሰው ይወደዋል', 'በየዓመቱ ይከበራል', 'ዛሬ ተዘጋጅቷል', 'ነገ ይጀምራል', 'ለሀገር ይጠቅማል',
  'ንፁህና ግልፅ ነው', 'ፈጣንና ቀላል ነው', 'እውነተኛ መልስ ነው', 'የተለየ ጣዕም አለው', 'በደንብ ይሰራል',
];

const SENTENCES_500: ReadonlyArray<{
  sentence: string;
  geezNum: string;
  arabicNum: number;
}> = Array.from({ length: 500 }, (_, i) => {
  const subj = SUBJECTS[i % SUBJECTS.length]!;
  const pred = VERBS_PREDICATES[Math.floor(i / SUBJECTS.length) % VERBS_PREDICATES.length]!;
  const num = i + 1;
  const geezNum = toGeezNumeral(num);
  const punct = i % 3 === 0 ? '።' : i % 3 === 1 ? '፧' : '።';
  const sep = i % 2 === 0 ? '፡' : ' ';
  const comma = i % 4 === 0 ? '፣ ' : ' ';
  const sentence = `${geezNum}${sep}${subj}${comma}${pred}${punct}`;
  return { sentence, geezNum, arabicNum: num };
});
// Build 500+ distinct Ethiopic test items
const ITEMS_500: readonly string[] = (() => {
  const items = new Set<string>(AMHARIC_VOCAB);
  for (const ch of FIDEL_INFO_MAP.keys()) {
    items.add(ch);
  }
  let idx = 0;
  while (items.size < 520) {
    const a = AMHARIC_VOCAB[idx % AMHARIC_VOCAB.length]!;
    const b = AMHARIC_VOCAB[(idx * 7 + 3) % AMHARIC_VOCAB.length]!;
    items.add(`${a} ${b}`);
    idx++;
  }
  return Array.from(items);
})();

const BASE_USER_WORDS: ReadonlyArray<{
  variants: readonly string[];
  target: string;
}> = [
  { variants: ['selam', 'Selam', 'SELAM', 'selaam', 'salam'], target: 'ሰላም' },
  { variants: ['tsehay', 'Tsehay', 'tsehai', 'tsahay'], target: 'ፀሐይ' },
  { variants: ['abeba', 'Abeba', 'ababa', 'abebaa'], target: 'አበባ' },
  { variants: ['buna', 'Buna', 'bunna', 'boona'], target: 'ቡና' },
  { variants: ['injera', 'Injera', 'enjera', 'injeraa'], target: 'እንጀራ' },
  { variants: ['gondar', 'gonder', 'Gondar', 'Gonder'], target: 'ጎንደር' },
  { variants: ['lalibela', 'Lalibela', 'lalibelaa'], target: 'ላሊበላ' },
  { variants: ['harar', 'harer', 'Harar', 'Harer'], target: 'ሐረር' },
  { variants: ['hawassa', 'hawasa', 'Hawassa', 'Hawasa'], target: 'ሐዋሳ' },
  { variants: ['addis', 'adis', 'Addis', 'Adis'], target: 'አዲስ' },
  { variants: ['doro', 'Doro', 'dorro'], target: 'ዶሮ' },
  { variants: ['kitfo', 'Kitfo', 'ktfo'], target: 'ክትፎ' },
  { variants: ['shiro', 'Shiro', 'shro'], target: 'ሽሮ' },
  { variants: ['meskel', 'mesqel', 'Meskel', 'Mesqel'], target: 'መስቀል' },
  { variants: ['fasika', 'Fasika', 'fasikaa', 'fasiqa'], target: 'ፋሲካ' },
  { variants: ['hager', 'hagar', 'Hager', 'haggar'], target: 'ሀገር' },
  { variants: ['alem', 'alam', 'Alem', 'aalam'], target: 'ዓለም' },
  { variants: ['wuha', 'wiha', 'Wuha'], target: 'ውሃ' },
  { variants: ['dabo', 'dabbo', 'Dabo'], target: 'ዳቦ' },
  { variants: ['wetet', 'watet', 'Wetet'], target: 'ወተት' },
  { variants: ['bet', 'biet', 'Bet'], target: 'ቤት' },
  { variants: ['menged', 'mengad', 'Menged'], target: 'መንገድ' },
  { variants: ['terara', 'Terara', 'teraraa'], target: 'ተራራ' },
  { variants: ['wenz', 'wanz', 'Wenz'], target: 'ወንዝ' },
  { variants: ['bahir', 'bahr', 'Bahir'], target: 'ባህር' },
  { variants: ['semay', 'samay', 'Semay'], target: 'ሰማይ' },
  { variants: ['midir', 'mdir', 'Midir'], target: 'ምድር' },
  { variants: ['chereka', 'chereqa', 'Chereka'], target: 'ጨረቃ' },
  { variants: ['kokeb', 'Kokeb', 'kokebb'], target: 'ኮከብ' },
  { variants: ['nifas', 'nfas', 'Nifas'], target: 'ንፋስ' },
  { variants: ['zinab', 'znab', 'Zinab'], target: 'ዝናብ' },
  { variants: ['birhan', 'brhan', 'Birhan'], target: 'ብርሃን' },
  { variants: ['chelema', 'chelama', 'Chelema'], target: 'ጨለማ' },
  { variants: ['esat', 'isat', 'Esat'], target: 'እሳት' },
  { variants: ['ayer', 'ayar', 'Ayer'], target: 'አየር' },
  { variants: ['zaf', 'zaff', 'Zaf'], target: 'ዛፍ' },
  { variants: ['kitel', 'qitel', 'qtel'], target: 'ቅጠል' },
  { variants: ['fire', 'fre', 'frie'], target: 'ፍሬ' },
  { variants: ['zer', 'zerr', 'Zer'], target: 'ዘር' },
  { variants: ['afer', 'afar', 'Afer'], target: 'አፈር' },
  { variants: ['dingay', 'dngay', 'Dingay'], target: 'ድንጋይ' },
  { variants: ['werk', 'werq', 'warq', 'Werk'], target: 'ወርቅ' },
  { variants: ['bir', 'br', 'Bir'], target: 'ብር' },
  { variants: ['biret', 'bret', 'Biret'], target: 'ብረት' },
  { variants: ['nehas', 'nahas', 'Nehas'], target: 'ነሐስ' },
  { variants: ['metshaf', 'Metshaf', 'metshaff'], target: 'መጽሐፍ' },
  { variants: ['fikir', 'fqir', 'fkr', 'Fikir'], target: 'ፍቅር' },
  { variants: ['tesfa', 'tesffa', 'Tesfa'], target: 'ተስፋ' },
  { variants: ['emnet', 'imnet', 'Emnet'], target: 'እምነት' },
  { variants: ['desta', 'dasta', 'Desta'], target: 'ደስታ' },
  { variants: ['hazen', 'hazan', 'Hazen'], target: 'ሀዘን' },
  { variants: ['misgana', 'msgana', 'Misgana'], target: 'ምስጋና' },
  { variants: ['yikirta', 'yiqirta', 'yqrta'], target: 'ይቅርታ' },
  { variants: ['enat', 'inat', 'Enat'], target: 'እናት' },
  { variants: ['abat', 'abbat', 'Abat'], target: 'አባት' },
  { variants: ['lij', 'lj', 'Lij'], target: 'ልጅ' },
  { variants: ['wendim', 'wendm', 'Wendim'], target: 'ወንድም' },
  { variants: ['ehit', 'ihit', 'iht', 'Ehit'], target: 'እህት' },
  { variants: ['ayat', 'ayyat', 'Ayat'], target: 'አያት' },
  { variants: ['gorebet', 'gorebiet', 'Gorebet'], target: 'ጎረቤት' },
  { variants: ['beteseb', 'bieteseb', 'Beteseb'], target: 'ቤተሰብ' },
  { variants: ['hizb', 'hzb', 'Hizb'], target: 'ህዝብ' },
  { variants: ['sew', 'saw', 'Sew'], target: 'ሰው' },
  { variants: ['set', 'siet', 'Set'], target: 'ሴት' },
  { variants: ['wend', 'wand', 'Wend'], target: 'ወንድ' },
  { variants: ['memhir', 'mamhir', 'memhr'], target: 'መምህር' },
  { variants: ['temari', 'tamari', 'Temari'], target: 'ተማሪ' },
  { variants: ['hakim', 'Hakim', 'hakiim'], target: 'ሐኪም' },
  { variants: ['gebere', 'geberie', 'Gebere'], target: 'ገበሬ' },
  { variants: ['negade', 'negadie', 'Negade'], target: 'ነጋዴ' },
  { variants: ['serategna', 'sarategna', 'Serategna'], target: 'ሠራተኛ' },
  { variants: ['artist', 'artiist', 'Artist'], target: 'አርቲስት' },
  { variants: ['tsehafi', 'tsahafi', 'Tsehafi'], target: 'ጸሐፊ' },
  { variants: ['getami', 'gatami', 'Getami'], target: 'ገጣሚ' },
  { variants: ['aroge', 'arogie', 'Aroge'], target: 'አሮጌ' },
  { variants: ['tilik', 'tlik', 'tlq', 'Tilik'], target: 'ትልቅ' },
  { variants: ['tinish', 'tnish', 'tnsh', 'Tinish'], target: 'ትንሽ' },
  { variants: ['rejim', 'rajim', 'Rejim'], target: 'ረጅም' },
  { variants: ['achir', 'achr', 'Achir'], target: 'አጭር' },
  { variants: ['sefi', 'safi', 'Sefi'], target: 'ሰፊ' },
  { variants: ['tebab', 'tabab', 'Tebab'], target: 'ጠባብ' },
  { variants: ['kelal', 'qelal', 'qalal'], target: 'ቀላል' },
  { variants: ['kebad', 'kabad', 'Kebad'], target: 'ከባድ' },
  { variants: ['fetan', 'fattan', 'Fetan'], target: 'ፈጣን' },
  { variants: ['tiru', 'tru', 'Tiru'], target: 'ጥሩ' },
  { variants: ['metfo', 'matfo', 'Metfo'], target: 'መጥፎ' },
  { variants: ['konjo', 'qonjo', 'Konjo'], target: 'ቆንጆ' },
  { variants: ['tikikil', 'tkikl', 'Tikikil'], target: 'ትክክል' },
  { variants: ['haset', 'hasat', 'Haset'], target: 'ሐሰት' },
  { variants: ['ewnet', 'iwnet', 'Ewnet'], target: 'እውነት' },
  { variants: ['fitih', 'ftih', 'Fitih'], target: 'ፍትህ' },
  { variants: ['andinet', 'andnet', 'Andinet'], target: 'አንድነት' },
  { variants: ['limat', 'lmat', 'Limat'], target: 'ልማት' },
  { variants: ['axum', 'aksum', 'Axum'], target: 'አክሱም' },
  { variants: ['mekele', 'mekelle', 'meqele'], target: 'መቀሌ' },
  { variants: ['jima', 'jimma', 'Jima'], target: 'ጅማ' },
  { variants: ['adama', 'adamma', 'Adama'], target: 'አዳማ' },
  { variants: ['dese', 'dessie', 'desie'], target: 'ደሴ' },
  { variants: ['sodo', 'soddo', 'Sodo'], target: 'ሶዶ' },
  { variants: ['dila', 'dilla', 'Dila'], target: 'ዲላ' },
  { variants: ['gena', 'genna', 'Gena'], target: 'ገና' },
  { variants: ['buhe', 'buhie', 'Buhe'], target: 'ቡሄ' },
  { variants: ['tibs', 'tbs', 'Tibs'], target: 'ጥብስ' },
  { variants: ['misir', 'msr', 'Misir'], target: 'ምስር' },
  { variants: ['berbere', 'berberie', 'Berbere'], target: 'በርበሬ' },
  { variants: ['kibe', 'qibe', 'qibie'], target: 'ቅቤ' },
  { variants: ['ayib', 'ayb', 'Ayib'], target: 'አይብ' },
  { variants: ['tej', 'tejj', 'Tej'], target: 'ጠጅ' },
  { variants: ['tela', 'tella', 'Tela'], target: 'ጠላ' },
  { variants: ['mar', 'marr', 'Mar'], target: 'ማር' },
  { variants: ['chew', 'chaw', 'Chew'], target: 'ጨው' },
  { variants: ['zeyit', 'zeyt', 'Zeyit'], target: 'ዘይት' },
  { variants: ['shinkurt', 'shnkurt', 'Shinkurt'], target: 'ሽንኩርት' },
  { variants: ['timatim', 'timatiim', 'Timatim'], target: 'ቲማቲም' },
  { variants: ['dinich', 'dnich', 'dnch'], target: 'ድንች' },
  { variants: ['karot', 'carot', 'Karot'], target: 'ካሮት' },
  { variants: ['gomen', 'goman', 'Gomen'], target: 'ጎመን' },
  { variants: ['muz', 'muzz', 'Muz'], target: 'ሙዝ' },
  { variants: ['birtukan', 'brtukan', 'Birtukan'], target: 'ብርቱካን' },
  { variants: ['mango', 'manggo', 'Mango'], target: 'ማንጎ' },
  { variants: ['avocado', 'avokado', 'Avocado'], target: 'አቮካዶ' },
  { variants: ['papaya', 'papayya', 'Papaya'], target: 'ፓፓያ' },
  { variants: ['lomi', 'lommi', 'Lomi'], target: 'ሎሚ' },
  { variants: ['weyin', 'weyn', 'Weyin'], target: 'ወይን' },
  { variants: ['ruz', 'ruzz', 'Ruz'], target: 'ሩዝ' },
  { variants: ['sinde', 'sindie', 'snde'], target: 'ስንዴ' },
  { variants: ['gebs', 'gabs', 'Gebs'], target: 'ገብስ' },
  { variants: ['bekolo', 'beqolo', 'baqolo'], target: 'በቆሎ' },
  { variants: ['mashila', 'mashla', 'Mashila'], target: 'ማሽላ' },
  { variants: ['bakela', 'baqela', 'Bakela'], target: 'ባቄላ' },
  { variants: ['ater', 'atar', 'Ater'], target: 'አተር' },
  { variants: ['nug', 'nugg', 'Nug'], target: 'ኑግ' },
  { variants: ['selit', 'salit', 'Selit'], target: 'ሰሊጥ' },
  { variants: ['telba', 'talba', 'Telba'], target: 'ተልባ' },
  { variants: ['key', 'qey', 'qay'], target: 'ቀይ' },
  { variants: ['nech', 'nach', 'Nech'], target: 'ነጭ' },
  { variants: ['tikur', 'tiqur', 'tqur'], target: 'ጥቁር' },
  { variants: ['bicha', 'bichaa', 'Bicha'], target: 'ቢጫ' },
  { variants: ['arenguade', 'arengwade', 'Arenguade'], target: 'አረንጓዴ' },
  { variants: ['semayawi', 'samayawi', 'Semayawi'], target: 'ሰማያዊ' },
  { variants: ['bunama', 'bunamma', 'Bunama'], target: 'ቡናማ' },
  { variants: ['giracha', 'gracha', 'Giracha'], target: 'ግራጫ' },
  { variants: ['roz', 'rozz', 'Roz'], target: 'ሮዝ' },
  { variants: ['tewat', 'Tewat', 'tewatt'], target: 'ጠዋት' },
  { variants: ['mata', 'matta', 'Mata'], target: 'ማታ' },
  { variants: ['lelit', 'leliit', 'Lelit'], target: 'ሌሊት' },
  { variants: ['zare', 'zarie', 'Zare'], target: 'ዛሬ' },
  { variants: ['nege', 'neggie', 'Nege'], target: 'ነገ' },
  { variants: ['tinant', 'tnant', 'Tinant'], target: 'ትናንት' },
  { variants: ['samint', 'samnt', 'Samint'], target: 'ሳምንት' },
  { variants: ['wer', 'war', 'Wer'], target: 'ወር' },
  { variants: ['amet', 'amat', 'Amet'], target: 'ዓመት' },
  { variants: ['zemen', 'Zemen', 'zemenn'], target: 'ዘመን' },
  { variants: ['seat', 'saat', 'Seat'], target: 'ሰዓት' },
  { variants: ['dekika', 'deqiqa', 'daqiqa'], target: 'ደቂቃ' },
  { variants: ['sekend', 'sakend', 'Sekend'], target: 'ሰከንድ' },
  { variants: ['segno', 'sagno', 'Segno'], target: 'ሰኞ' },
  { variants: ['maksegno', 'maqsegno', 'Maksegno'], target: 'ማክሰኞ' },
  { variants: ['hamus', 'hamuss', 'Hamus'], target: 'ሐሙስ' },
  { variants: ['arb', 'arbb', 'Arb'], target: 'ዓርብ' },
  { variants: ['kidame', 'qidame', 'qdame'], target: 'ቅዳሜ' },
  { variants: ['ehud', 'ihud', 'Ehud'], target: 'እሁድ' },
  { variants: ['meskerem', 'maskerem', 'Meskerem'], target: 'መስከረም' },
  { variants: ['tikimt', 'tiqimt', 'tqmt'], target: 'ጥቅምት' },
  { variants: ['hidar', 'hdar', 'Hidar'], target: 'ኅዳር' },
  { variants: ['tahsas', 'tahsaaS', 'Tahsas'], target: 'ታኅሣሥ' },
  { variants: ['tir', 'tr', 'Tir'], target: 'ጥር' },
  { variants: ['yekatit', 'yakatit', 'Yekatit'], target: 'የካቲት' },
  { variants: ['megabit', 'magabit', 'Megabit'], target: 'መጋቢት' },
  { variants: ['miyazya', 'Miyazya', 'miyaziya'], target: 'ሚያዝያ' },
  { variants: ['ginbot', 'Ginbot', 'ginbott'], target: 'ግንቦት' },
  { variants: ['sene', 'senie', 'Sene'], target: 'ሰኔ' },
  { variants: ['hamle', 'hamlie', 'Hamle'], target: 'ሐምሌ' },
  { variants: ['nehase', 'nehasie', 'Nehase'], target: 'ነሐሴ' },
  { variants: ['pagume', 'pagumie', 'Pagume'], target: 'ጳጉሜ' },
];

const REAL_USER_LATIN_QUERIES: ReadonlyArray<{
  latin: string;
  target: string;
}> = BASE_USER_WORDS.flatMap(({ variants, target }) =>
  variants.map((latin) => ({ latin, target })),
);

describe('500+ item stress suite across every hahu package', () => {
  describe('hahu/search (500+ items)', () => {
    it('runs normalizeText, expandSearchTerms, detectScript, isEthiopic, and stripPunctuation on 500+ items', () => {
      expect(ITEMS_500.length).toBeGreaterThanOrEqual(500);
      for (const item of ITEMS_500) {
        expect(detectScript(item)).toBe('ethiopic');
        expect(isEthiopic(item)).toBe(true);
        expect(stripPunctuation(`${item}።`)).toBe(item.replace(/\s+/g, ' '));
        const norm = normalizeText(`${item}፡`, { normalizePunctuation: true });
        expect(norm.endsWith(' ')).toBe(true);
        expect(expandSearchTerms(item).length).toBeGreaterThan(0);
      }
    });

    it('normalizes every homophone character in amharic mode and preserves it in geez mode', () => {
      for (const [src, expected] of Object.entries(HOMOPHONE_MAP)) {
        expect(normalizeText(src, { mode: 'amharic', collapseFirstFourth: false })).toBe(expected);
        expect(normalizeText(src, { mode: 'geez' })).toBe(src);
      }
    });

    it('matches real-world Latin user queries against Ethiopic vocab', () => {
      const normalizedIndex = AMHARIC_VOCAB.map((word) => ({
        raw: word,
        norm: normalizeText(word),
      }));

      const failures: string[] = [];
      for (const { latin, target } of REAL_USER_LATIN_QUERIES) {
        const terms = expandSearchTerms(latin);
        const matches = normalizedIndex.filter((entry) =>
          terms.some((t) => entry.norm.includes(normalizeText(t))),
        );
        if (!matches.some((m) => m.raw === target)) {
          failures.push(`${latin} -> ${target}`);
        }
      }
      expect(REAL_USER_LATIN_QUERIES.length).toBeGreaterThanOrEqual(500);
      expect(failures).toEqual([]);
    });
  });

  describe('hahu/transliterate (500+ items)', () => {
    it('runs toLatin (phonetic & SERA), toEthiopic, and toSlug on 500+ items', () => {
      expect(ITEMS_500.length).toBeGreaterThanOrEqual(500);
      for (const item of ITEMS_500) {
        const phonetic = toLatin(item, { scheme: 'phonetic' });
        const sera = toLatin(item, { scheme: 'sera' });
        const slug = toSlug(item);
        expect(phonetic.length).toBeGreaterThan(0);
        expect(sera.length).toBeGreaterThan(0);
        expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
        expect(() => toEthiopic(phonetic)).not.toThrow();
      }
    });
  });

  describe('hahu/sort (500+ items)', () => {
    it('sorts 500+ Ethiopic items in Fidel order and verifies pairwise ordering', () => {
      expect(ITEMS_500.length).toBeGreaterThanOrEqual(500);
      const bases = FIDEL_SERIES.map((s) => s.base);
      expect([...bases].reverse().sort((a, b) => compareFidel(a, b))).toEqual(bases);

      const sorted = [...ITEMS_500].sort((a, b) => compareFidel(a, b));
      expect(sorted.length).toBe(ITEMS_500.length);
      for (let i = 0; i < sorted.length - 1; i++) {
        const a = sorted[i]!;
        const b = sorted[i + 1]!;
        expect(compareFidel(a, b)).toBeLessThanOrEqual(0);
        expect(compareFidel(b, a)).toBeGreaterThanOrEqual(0);
        expect(compareFidel(a, 'abc', { nonEthiopicPlacement: 'after' })).toBe(-1);
        expect(compareFidel(a, 'abc', { nonEthiopicPlacement: 'before' })).toBe(1);
      }
    });
  });

  describe('hahu/numerals (500+ items)', () => {
    it('round-trips 500+ integers (1..500 + milestones)', () => {
      const nums = Array.from({ length: 500 }, (_, i) => i + 1);
      nums.push(555, 999, 1000, 1999, 2016, 2026, 9999, 10000, 10001, 10100, 99999, 1000000);
      expect(nums.length).toBeGreaterThanOrEqual(500);
      for (const n of nums) {
        expect(fromGeezNumeral(toGeezNumeral(n))).toBe(n);
      }
    });

    it('rejects invalid and malformed numerals with typed HahuError', () => {
      for (const badNum of [0, -1, -999, 1.5, NaN, Infinity]) {
        expect(() => toGeezNumeral(badNum)).toThrow(HahuError);
      }
      for (const badStr of ['', ' ', 'abc', '፩፩', '፩፲', '፲፳', '፻፻', '፩፻', '፩፼']) {
        expect(() => fromGeezNumeral(badStr)).toThrow(HahuError);
      }
    });
  });

  describe('hahu/tokenize (500+ items)', () => {
    it('tokenizes 500+ items and splits 500+ sentences cleanly', () => {
      expect(ITEMS_500.length).toBeGreaterThanOrEqual(500);
      const sentences = ITEMS_500.map((item) => `${item}።`);
      const doc = sentences.join(' ');
      const words = tokenizeWords(doc);
      const split = splitSentences(doc);

      expect(words.length).toBeGreaterThanOrEqual(500);
      expect(split.length).toBe(ITEMS_500.length);
      for (const w of words) {
        expect(w.length).toBeGreaterThan(0);
        expect(w).not.toMatch(/[፡።፣፤፥፦፧፨.!?,]/);
      }
    });
  });

  describe('500 realistic Amharic sentences with mixed characters, punctuation, and numerals across all 5 packages', () => {
    it('processes all 500 sentences cleanly across search, transliterate, sort, numerals, and tokenize', () => {
      expect(SENTENCES_500.length).toBe(500);

      for (const { sentence, geezNum, arabicNum } of SENTENCES_500) {
        // hahu/search
        expect(detectScript(sentence)).toBe('ethiopic');
        expect(isEthiopic(sentence)).toBe(true);
        const norm = normalizeText(sentence, { normalizePunctuation: true });
        expect(norm.length).toBeGreaterThan(0);
        expect(stripPunctuation(sentence)).not.toMatch(/[፡።፣፧]/);
        expect(expandSearchTerms(sentence).length).toBeGreaterThan(0);

        // hahu/transliterate
        const latin = toLatin(sentence, { scheme: 'phonetic' });
        const sera = toLatin(sentence, { scheme: 'sera' });
        expect(latin.length).toBeGreaterThan(0);
        expect(sera.length).toBeGreaterThan(0);
        expect(toSlug(sentence)).toMatch(/^[a-z0-9-]+$/);
        expect(() => toEthiopic(latin)).not.toThrow();

        // hahu/numerals
        expect(fromGeezNumeral(geezNum)).toBe(arabicNum);

        // hahu/tokenize
        const words = tokenizeWords(sentence);
        expect(words.length).toBeGreaterThanOrEqual(3);
        expect(words[0]).toBe(geezNum);
        const split = splitSentences(sentence);
        expect(split.length).toBe(1);
      }

      // hahu/sort across all 500 sentences
      const rawSentences = SENTENCES_500.map((s) => s.sentence);
      const sorted = [...rawSentences].sort((a, b) => compareFidel(a, b));
      expect(sorted.length).toBe(500);
      for (let i = 0; i < sorted.length - 1; i++) {
        expect(compareFidel(sorted[i]!, sorted[i + 1]!)).toBeLessThanOrEqual(0);
      }

      // hahu/tokenize full 500-sentence document
      const fullDoc = rawSentences.join(' ');
      expect(splitSentences(fullDoc).length).toBe(500);
    });
  });
});
