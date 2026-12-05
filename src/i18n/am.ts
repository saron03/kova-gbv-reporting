// Amharic strings for Her App (default language). Text comes from design/html/*.html.
// Strings marked DRAFT are not in the designs and need a native speaker's check.
// Team wording (Dec 2026): "ተቋም" for a service, "የይለፍ ቃል" for the Kova code,
// "የድንገተኛ ጊዜ ተጠሪ" for emergency contacts, "አድኑኝ (SOS)" for SOS.
import type { Strings } from './en';

const am: Strings = {
  kova: 'ኮቫ',
  exit: 'ውጪ',
  back: 'ተመለሺ',
  listen: 'አዳምጪ',
  listenScreen: 'ይህን ገጽ አዳምጪ',
  audioSoon: 'ድምፅ በቅርቡ ይመጣል', // DRAFT
  continue: 'ቀጥይ',
  demoTag: 'ለማሳያ',
  verifiedTag: 'የተረጋገጠ',
  checkTag: 'ከመሄድሽ በፊት አረጋግጪ', // DRAFT
  free: 'ነፃ',
  ofN: (a, b) => `${a} ከ ${b}`,
  tabs: { home: 'ዋና', services: 'ተቋማት', chat: 'ውይይት', reports: 'ሪፖርቶቼ', more: 'ተጨማሪ' },
  langBtn: 'English',
  langAria: 'ወደ እንግሊዝኛ ቀይሪ', // DRAFT

  setup: {
    step: (n) => `ደረጃ ${n} ከ 4`,
    step3: 'ደረጃ 3 ከ 4 · አማራጭ',
    welcome: 'እንኳን ደህና መጣሽ',
    takes: 'ይህ ወደ 2 ደቂቃ ብቻ ይወስዳል።',
    language: 'ቋንቋ',
    promise: 'ደህንነትሽን እንዴት እንጠብቃለን',
    p1: 'ስምሽን አንጠይቅም። ስልክ ቁጥርሽን የምንጠይቀው እንዲደወልልሽ ከፈለግሽ ብቻ ነው', // DRAFT
    p2: 'ስልክሽ ላይ ስለ ኮቫ ምንም አይቀመጥም',
    p3: 'በማንኛውም ጊዜ መውጣት ትችያለሽ',
    codesTitle: 'የኮቫ የይለፍ ቃልሽን ፍጠሪ', // DRAFT
    codesSub: 'የምታውቂው አንቺ ብቻ ነሽ። ኮቫን የሚከፍተው ይህ የይለፍ ቃል ብቻ ነው።', // DRAFT
    kovaCode: 'የኮቫ የይለፍ ቃል',
    kovaCodeSub: 'ኮቫን ይከፍታል',
    confirmTitle: 'እንደገና አስገቢው', // DRAFT
    confirmSub: 'ትክክል መሆኑን ለማረጋገጥ', // DRAFT
    mismatch: 'ሁለቱ የይለፍ ቃላት አልተመሳሰሉም። እባክሽ እንደገና ጀምሪ።', // DRAFT
    codesNote: 'ሌላ ማንኛውም ቁጥር ቢገባ የፎቶ ቦርዱ ብቻ ይከፈታል፤ ስለዚህ ውስጡ ሌላ ነገር እንዳለ ማንም አያውቅም።', // DRAFT
    del: 'አጥፊ',
    confirm: 'አረጋግጪ',
    contactsTitle: 'የድንገተኛ ጊዜ ተጠሪ',
    contactsSub: 'አድኑኝ (SOS) ስትጫኚ ድምፅ አልባ መልዕክት የሚደርሳቸው እስከ 3 ሰዎች። አንቺ ብቻ በምትረጂው ስም አስቀምጪያቸው።',
    savedAs: 'የተቀመጠበት ስም፦',
    message: 'መልዕክት፦',
    means: 'ማለት',
    addPerson: 'ሰው ጨምሪ',
    pickTitle: 'ከስልክሽ ማውጫ ምረጪ', // DRAFT
    pickDemo: 'የማሳያ ማውጫ፦ የናሙና ስሞች ብቻ። ከስልክሽ ምንም አይነበብም።', // DRAFT
    removePerson: (n) => `${n}ን አስወግጂ`, // DRAFT
    noneYet: 'እስካሁን ማንም አልተጨመረም።', // DRAFT
    full: 'እስከ 3 ሰዎች መጨመር ትችያለሽ።', // DRAFT
    added: 'ተጨምሯል', // DRAFT
    safeWord: 'የሚስጥር ቃል',
    safeWordDefault: 'ቡና',
    safeWordHelp: 'ደዋዩ ይህን ቃል ከሰማ መናገር እንደማትችዪ ያውቃል።',
    askFirst: 'መጀመሪያ እያንዳንዱን ሰው ጠይቂ፤ መልዕክትሽ ምን ማለት እንደሆነም ንገሪያቸው።',
    skip: 'ዝለዪ',
    finish: 'ጨርሺ',
    saved: 'ተቀምጧል', // DRAFT
    guide: {
      // DRAFT: the guide page is new.
      step: 'ደረጃ 4 ከ 4',
      title: 'ኮቫን እንዴት ትከፍቻለሽ',
      sub: 'ይህን አጭር ቪዲዮ ተመልከቺ። በኋላ ከ‹ተጨማሪ› ደግመሽ ማየት ትችያለሽ።',
      video: 'የመመሪያ ቪዲዮ',
      videoSoon: 'የመመሪያው ቪዲዮ እዚህ ይታያል።',
      s1: 'የኮቫን የፎቶ ቦርድ ክፈቺ።',
      s2: 'ከላይ ያለውን የኮቫ ምልክት ተጭነሽ ያዢ።',
      s3: 'የይለፍ ቃልሽን አስገቢ። ኮቫ ይከፈታል።',
      s4: 'ሌላ ማንኛውም ቁጥር የፎቶ ቦርዱን ብቻ ያሳያል።',
      done: 'ገባኝ',
    },
  },

  home: {
    hello: 'ሰላም',
    help: 'ምን ልርዳሽ?',
    ask: 'ጥቃት ሪፖርት አድርጊ',
    askSub: 'በሚስጥር፣ ለሚመለከተው ተቋም', // DRAFT
    find: 'ተቋም ፈልጊ',
    findSub: 'በአቅራቢያሽ ያሉ ነፃ ተቋማት',
    talk: 'ከኮቫ ጋር ተነጋገሪ',
    talkSub: 'ጥያቄሽን ጠይቂ',
    reports: 'ሪፖርቶቼ',
    reportsSub: 'መልሶችን ተመልከቺ',
    hotline: '7711 የጾታዊ ጥቃት መስመር',
    police: '991 ፖሊስ',
    sos: 'አድኑኝ (SOS)',
    hold: 'ተጭነሽ ያዢ',
  },

  report: {
    title: 'ሪፖርት',
    beforeTitle: 'ከመጀመርሽ በፊት',
    c1: 'የመረጥሽው ተቋም ብቻ ያየዋል',
    c1s: 'ሪፖርትሽን መክፈት የሚችለው የመረጥሽው አንድ ተቋም ብቻ ነው፤ እኛ አናየውም። በጊዜው ካልተከፈተ ወደ አንድ ተጠባባቂ ተቋም ይተላለፋል።',
    c2: 'ጉዳይሽ እስኪዘጋ ድረስ ብቻ ይቀመጣል', // DRAFT
    c2s: 'የምትፈልጊውን እርዳታ አግኝተሽ ጉዳይሽ ሲዘጋ ሪፖርትሽ ይጠፋል።', // DRAFT
    c3: 'ስምሽ አያስፈልግም',
    c3s: 'ስም አያስፈልግም፤ ስልክ ቁጥር የሚያስፈልገው እንዲደወልልሽ ከፈለግሽ ብቻ ነው። በምትኩ የሚስጥር ኮድ ይሰጥሻል።', // DRAFT
    c4: 'በማንኛውም ጊዜ ማቆም ትችያለሽ',
    c4s: 'ማንኛውንም ጥያቄ መዝለል ወይም በማንኛውም ጊዜ ማቆም ትችያለሽ።',
    understand: 'ገባኝ፣ ቀጥይ',
    notNow: 'አሁን አይደለም',
    danger: 'አሁን አደጋ ላይ ነሽ?',
    what: 'ምን ተፈጠረ?',
    ownWords: 'በራስሽ ቃላት',
    optional: '(መዝለል ትችያለሽ)',
    wordsPlaceholder: 'ማጋራት የምትፈልጊውን ጻፊ። መዝለል ትችያለሽ።', // DRAFT
    voice: 'በድምፅ ተናገሪ',
    voiceSoon: 'የድምፅ መልዕክት በቅርቡ ይመጣል', // DRAFT
    best: 'ለአንቺ የሚመከር',
    demoListing: 'ለማሳያ',
    addis: 'አዲስ አበባ',
    // DRAFT: routing text below is new.
    partnerKind: {
      cwpu: 'ፖሊስ፦ ወንጀል ይመዘግባል፣ ጥበቃ ያመቻቻል',
      onestop: 'ሆስፒታል፦ ሕክምና፣ የሕክምና ማስረጃ፣ ምክር',
      social: 'መጠለያ፣ ድጋፍና የሕፃናት ጥበቃ',
    },
    dangerYes: 'አዎ',
    recent72: 'የሆነው ባለፉት 3 ቀናት ውስጥ ነው?',
    recent72Sub: 'ከሆነ የተቀናጀ አገልግሎት ማዕከል ቀደም ያለ ሕክምና ሊሰጥሽ ይችላል።',
    needQ: 'አሁን ምን ያስፈልግሻል?',
    needs: { police: 'ለፖሊስ ማመልከት', medical: 'ሕክምና', shelter: 'መጠለያ ወይም ድጋፍ', child: 'ለልጅ እርዳታ' },
    sendTo: 'ሪፖርትሽ ለማን ይላክ?',
    why: {
      under18: 'ከ18 ዓመት በታች ስለሆንሽ፦ የሕፃናት ጥበቃ ይቀድማል።',
      danger: 'አሁን አደጋ ላይ ስለሆንሽ።',
      assault72: 'ባለፉት 3 ቀናት ስለሆነ፦ ቀደም ያለ ሕክምና አስፈላጊ ነው።',
      medical: 'ሕክምና ስለሚያስፈልግሽ።',
      shelter: 'መጠለያ ወይም ድጋፍ ስለሚያስፈልግሽ።',
      child: 'ልጅ ስለሚመለከት።',
      crime: 'ሪፖርት ልታደርጊው የምትችዪው ወንጀል ስለሆነ።',
      default: 'ለሪፖርትሽ የሚመከር።',
    },
    orChoose: 'ወይም ሌላ ተቋም ምረጪ',
    backupIf: 'በጊዜው ካልከፈቱት ወደዚህ ይተላለፋል፦',
    backupDemo: '(ማሳያ፦ ከ1 ደቂቃ በኋላ)',
    phone: 'ስልክ ቁጥርሽ',
    phonePh: 'ለምሳሌ 09…',
    phoneHelp: 'የሚያየው ይህ ተቋም ብቻ ነው፤ በመረጥሽው ሰዓት ሊደውልልሽ ብቻ።',
    phoneNeeded: 'እንዲደውሉልሽ ስልክ ቁጥር አስገቢ።',
    rPhone: 'ስልክ',
    howReach: 'እንዴት ያግኙሽ?',
    inApp: 'በመተግበሪያው ውስጥ ብቻ',
    inAppSub: 'መልሶችን በ‹ሪፖርቶቼ› ውስጥ ታነቢያለሽ', // DRAFT
    callBack: 'መልሰው ይደውሉልኝ',
    callBackSub: 'በምትመርጪው ሰዓት ብቻ',
    noContact: 'አትገናኙኝ፣ የሆነውን ብቻ መዝግቡ',
    noContactSub: 'ማንም አያገኝሽም፤ የሆነው ብቻ ይመዘገባል',
    when: 'መቼ ቢደውሉ ይሻላል?', // from ussd.json
    times: { morning: 'ጠዋት', afternoon: 'ከሰዓት', evening: 'ማታ' },
    under18: 'ከ18 ዓመት በታች ነሽ?',
    under18Sub: 'ከሆንሽ የሕፃናት ጥበቃም ይጨመራል',
    yes: 'አዎ',
    no: 'አይ',
    checkSend: 'አረጋግጪና ላኪ',
    rWhat: 'ምን ተፈጠረ',
    rWords: 'ቃላትሽ',
    lines: (n) => (n === 0 ? 'ምንም አልተጻፈም' : `${n} መስመር`), // DRAFT for 0
    noVoice: 'የድምፅ መልዕክት የለም',
    rTo: 'የሚላከው ለ',
    rBackup: 'ተጠባባቂ',
    rContact: 'ግንኙነት',
    contactShort: { in_app: 'በመተግበሪያው ውስጥ ብቻ', call_back: 'መልሰው ይደውሉልኝ', no_contact: 'አትገናኙኝ' },
    under18Row: 'ከ18 ዓመት በታች',
    lockNote: (p) => `ሪፖርትሽ ከመላኩ በፊት በዚህ ስልክ ላይ ይቆለፋል። ሊከፍተው የሚችለው ${p} ብቻ ነው። ስልክሽ ላይ ምንም አይቀመጥም።`,
    send: 'በሚስጥር ላኪ',
    edit: 'ተመለሺና አስተካክዪ',
    sent: 'ተልኳል',
    willReply: (p) => `${p} በመተግበሪያው ውስጥ ይመልስልሻል። በ‹ሪፖርቶቼ› ውስጥ አንብቢው።`, // DRAFT (second sentence)
    willCall: (p, t) => `${p} ${t} ይደውልልሻል።`, // DRAFT
    yourCode: 'የጉዳይ መከታተያ ኮድሽ', // DRAFT
    onceOnly: 'የሚታየው አሁን አንድ ጊዜ ብቻ ነው።', // DRAFT
    remember: 'ይህን ኮድ በቃልሽ ያዢ', // DRAFT
    rememberText:
      'ዳግመኛ አይሰጥሽም። ስልክ ከቀየርሽ ወይም ኮቫን ካጠፋሽ ሪፖርትሽን ለማግኘት ያስፈልግሻል። በቃልሽ ያዢው።', // DRAFT
    toHome: 'ወደ ዋና ገጽ',
    recorded: 'ተመዝግቧል። እናመሰግናለን።', // DRAFT
    recordedSub: 'ማንም አያገኝሽም። የሆነው ለመረጥሽው ተቋም ተመዝግቧል።', // DRAFT
    // DRAFT: the whole photo step below is new and needs a native speaker's check.
    rPhotos: 'ፎቶዎች',
    photoCount: (n) => `${n} ፎቶ`,
    photos: {
      step: 'አማራጭ',
      title: 'ፎቶ አስገቢ',
      sub: 'የጉዳት፣ የተሰበረ ዕቃ ወይም የመልዕክት ፎቶ ሊረዳ ይችላል። ይህን መዝለል ትችያለሽ።',
      camera: 'ፎቶ አንሺ',
      cameraSub: 'የኮቫ ካሜራ፦ በጋለሪሽ አይቀመጥም',
      gallery: 'ፎቶ ምረጪ',
      gallerySub: 'ከማሳያው ጋለሪ',
      added: (n, max) => `ከ${max} ${n} ገብቷል`,
      max: (max) => `እስከ ${max} ፎቶ ማስገባት ትችያለሽ።`,
      hashing: 'እየታተመ ነው…',
      taken: 'የገባበት',
      remove: (id) => `ፎቶ ${id}ን አስወግጂ`,
      sealed: 'እያንዳንዱ ፎቶ ከሰዓቱና ከአሻራ ኮድ (SHA-256) ጋር ይታተማል፤ ተቋሙ ፎቶው እንዳልተቀየረ ማረጋገጥ ይችላል።',
      demo: 'ማሳያ፦ ምትክ ምስሎች ብቻ። እውነተኛ ካሜራ ወይም ፎቶ አይጠቀምም።',
      skip: 'ዝለዪ',
      camTitle: 'የኮቫ ካሜራ',
      camHint: 'የማሳያ ካሜራ። እውነተኛ ካሜራ አይጠቀምም።',
      shutter: 'ፎቶ አንሺ',
      close: 'ዝጊ',
      galleryTitle: 'የማሳያ ጋለሪ',
      pick: (n) => `የማሳያ ፎቶ ${n}`,
    },
  },

  chat: {
    title: 'ከኮቫ ጋር',
    notice: 'ምንም አይቀመጥም። ኮቫ መልዕክትሽን ከማንበቡ በፊት ስሞችና ቁጥሮች ይወገዳሉ።',
    label: 'ለኮቫ ጻፊ',
    placeholder: 'ጻፊ ወይም ተናገሪ',
    speak: 'በድምፅ ተናገሪ',
    send: 'ላኪ',
    removed: 'ቁጥሮች ተወግደዋል', // DRAFT
    voiceSoon: 'በድምፅ መናገር በቅርቡ ይመጣል', // DRAFT
  },

  reports: {
    // DRAFT: list, search and timeline wording is new.
    title: 'ሪፖርቶቼ',
    intro: 'ከዚህ ስልክ የላክሻቸው ሪፖርቶች። የሚከፈቱት በኮቫ የይለፍ ቃልሽ ብቻ ነው።',
    empty: 'እስካሁን ሪፖርት የለም።',
    closedNote: 'ጉዳይ ሲዘጋ ሪፖርቱ ይጠፋል።',
    find: 'ሪፖርትን በኮዱ ፈልጊ',
    findSub: 'ስልክ ከቀየርሽ ወይም ኮቫን ካጠፋሽ',
    code: 'የጉዳይ መከታተያ ኮድ',
    codePh: 'ለምሳሌ K7Q2 M8PX',
    open: 'ክፈቺ',
    notFound: 'አልተገኘም። ኮዱን አረጋግጠሽ እንደገና ሞክሪ።',
    sent: 'ተልኳል',
    opened: 'ተቋሙ ከፍቶታል',
    replied: 'ተመልሷል',
    forwarded: (p) => `ወደ ${p} ተላልፏል`,
    status: 'ጉዳይሽ ያለበት ደረጃ',
    now: 'አሁን',
    waiting: 'ገና',
    newReply: 'አዲስ መልስ',
    caseworker: 'የጉዳይ ባለሙያ (ለማሳያ)',
    you: 'አንቺ',
    noReply: 'እስካሁን መልስ የለም። ተቋማት ብዙውን ጊዜ በ24 ሰዓት ውስጥ ይመልሳሉ።',
    reply: 'መልስ',
    replyPh: 'መልስ ጻፊ',
    sendReply: 'መልስ ላኪ',
    close: 'ዝጊ',
  },

  sos: {
    title: 'አድኑኝ (SOS)',
    holdLabel: 'አድኑኝ (SOS) ለመላክ ለ3 ሰከንድ ተጭነሽ ያዢ',
    hold3: 'ለ3 ሰከንድ ያዢ',
    pressHold: 'ለ3 ሰከንድ ተጭነሽ ያዢ',
    silent: 'ድምፅ የለውም፦ ስልክሽ አይጮኽም፤ በመልዕክቶችሽም ውስጥ ምንም አይታይም።',
    willGet: 'ድምፅ አልባ ማስጠንቀቂያ የሚደርሳቸው',
    noContacts: 'እስካሁን የድንገተኛ ጊዜ ተጠሪ የለም። በ‹ተጨማሪ› ውስጥ መጨመር ትችያለሽ።', // DRAFT
    location: 'አካባቢ፦ ጠፍቷል (በቅንብሮች ማብራት ትችያለሽ)',
    call991: 'ለፖሊስ ደውዪ · 991',
    sentTitle: 'ድምፅ አልባ ማስጠንቀቂያ ተልኳል (ለማሳያ)', // DRAFT
    sentSub: 'በእውነት ምንም አልተላከም። በእውነተኛው መተግበሪያ እነዚህ ሰዎች መልዕክትሽን በጸጥታ ያገኛሉ።', // DRAFT
    callPolice: '991 ደውዪ',
    done: 'እሺ', // DRAFT
    hotline: '7711 የጾታዊ ጥቃት መስመር',
  },

  learn: {
    title: 'ግንዛቤ ማስጨበጫ',
    selfcheck: 'ስለ ሁኔታሽ ንገሪን',
    selfcheckSub: 'የ2 ደቂቃ የግል ማጣሪያ',
    sub: {
      what_is_gbv: 'ምን ምን እንደሚያካትት',
      myths: 'የተሳሳቱ አመለካከቶችና እውነታዎች',
      rights: 'በሕገ መንግሥቱ መሠረት',
    },
    checklist: 'ለተቋማት ቅድመ-ዝግጅት',
    checklistSub: 'እርዳታ ለማግኘት ስትሄጂ የሚያስፈልጉሽ ነገሮች', // DRAFT
    canAsk: 'ጥቃት ሪፖርት ማድረግ ትችያለሽ',
    myth: 'አፈ ታሪክ',
    fact: 'እውነት',
    question: (a, b) => `ጥያቄ ${a} ከ ${b} · መልሶችሽ አይቀመጡም`,
    backLink: '← ተመለሺ',
    resultTitle: 'ውጤት',
    toldUs: 'የነገርሽን',
    unsafe: 'አሁን ደህንነት ካልተሰማሽ አድኑኝ (SOS) ክፈቺ →',
    places: 'ሊረዱሽ የሚችሉ ቦታዎች',
    allServices: 'ሁሉም ተቋማት',
    askHelp: 'ጥቃት ሪፖርት አድርጊ',
    call991: '991 ደውዪ',
    checklistTitle: 'ዝርዝር',
    goWith: 'ከሕግ ባለሙያ ጋር ሂጂ',
  },

  services: {
    title: 'ተቋማት',
    city: 'አዲስ አበባ',
    change: 'ቀይሪ',
    area: 'አካባቢ',
    location: 'ቦታ', // DRAFT
    banner72t: 'ባለፉት 3 ቀናት ወሲባዊ ጥቃት ደርሶብሻል?',
    banner72: 'መጀመሪያ ወደ የተቀናጀ አገልግሎት ማዕከል ሂጂ። ቀደም ብሎ የሚሰጥ ሕክምና እርግዝናንና ኢንፌክሽንን መከላከል ይችላል።',
    best: 'የሚመከር',
    backup: 'ተጠባባቂ',
    km: (n) => `${n} ኪ.ሜ`,
    phone: 'ስልክ',
    hiddenAddr: 'ለደህንነት ሲባል አድራሻው አይታይም', // DRAFT (from ussd.json wording)
    call: 'ደውዪ',
    none: 'እዚህ በዚህ ምድብ እስካሁን ተቋም የለም።', // DRAFT
    nationwide: 'ለመላው አገሪቱ የስልክ መስመሮች', // DRAFT
    address: 'አድራሻ', // DRAFT
    hours: 'የሥራ ሰዓት', // DRAFT
    reach: 'እንዴት ታገኛቸዋለሽ', // DRAFT
    sendReport: 'በሚስጥር ሪፖርት ላኪላቸው', // DRAFT
    walkIn: 'በሥራ ሰዓት በአካል ሂጂ', // DRAFT
    byReferral: 'በ7711 ወይም በተቀናጀ አገልግሎት ማዕከል በኩል', // DRAFT
    sampleAddr: 'የናሙና አድራሻ', // DRAFT
    source: 'ምንጭ', // DRAFT
    bringPrefix: '',
  },

  more: {
    title: 'ተጨማሪ',
    learnPrep: 'ግንዛቤና ቅድመ-ዝግጅት', // DRAFT
    selfcheck: 'ስለ ሁኔታሽ ንገሪን',
    selfcheckSub: 'የግል ማጣሪያ',
    learn: 'ግንዛቤ ማስጨበጫ',
    learnSub: 'በድምፅ የሚደመጡ አጫጭር ካርዶች',
    checklist: 'ለተቋማት ቅድመ-ዝግጅት',
    checklistSub: 'እርዳታ ለማግኘት ስትሄጂ የሚያስፈልጉሽ ነገሮች', // DRAFT
    mySafety: 'የእኔ ደህንነት',
    contacts: 'የድንገተኛ ጊዜ ተጠሪ',
    contactsSub: 'የድንገተኛ ጊዜ ተጠሪዎችና የሚስጥር ቃል',
    codes: 'የይለፍ ቃሌን ቀይሪ', // DRAFT
    codesSub: 'ኮቫን የሚከፍተው የይለፍ ቃል', // DRAFT
    guide: 'ኮቫን እንዴት ትከፍቻለሽ', // DRAFT
    guideSub: 'የመመሪያ ቪዲዮውን ደግመሽ ተመልከቺ', // DRAFT
    language: 'ቋንቋ እና ድምፅ',
    languageSub: 'ቋንቋ፣ ድምፅና የፊደል መጠን',
    languageNow: 'አማርኛ · ወደ English ለመቀየር ተጫኚ', // DRAFT
    del: 'ሁሉንም አጥፊ',
    delSub: 'ኮቫ ይጠፋል፤ የፎቶ ቦርዱ ብቻ ይቀራል',
    delTitle: 'ሁሉንም ላጥፋ?', // DRAFT
    delBody:
      'የይለፍ ቃልሽ፣ የድንገተኛ ጊዜ ተጠሪዎችሽና የሚስጥር ቃልሽ ከዚህ ስልክ ይጠፋሉ። ኮቫ የሚከፈተው እንደ ፎቶ ቦርድ ብቻ ነው። የተላኩ ሪፖርቶች ከተቋሙ ጋር ይቆያሉ።', // DRAFT
    delYes: 'ሁሉንም አጥፊ',
    cancel: 'ተወው', // DRAFT
  },
};

export default am;
