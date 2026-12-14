(() => {
  'use strict';

  // Run only in top-level documents and prevent duplicate injection.
  if (window.top !== window.self) return;
  if (document.getElementById('wamda-island-host')) return;

  // Detect browser UI language automatically (Arabic RTL vs English LTR).
  const UI_LANG = (
    (typeof chrome !== 'undefined' && chrome.i18n && typeof chrome.i18n.getUILanguage === 'function'
      ? chrome.i18n.getUILanguage()
      : navigator.language) || 'ar'
  ).toLowerCase();
  const IS_ARABIC = UI_LANG.startsWith('ar');
  const LANG_INDEX = IS_ARABIC ? 0 : 1;

  const I18N = IS_ARABIC
    ? Object.freeze({
        dir: 'rtl',
        lang: 'ar',
        salawatBadge: 'تذكير بالصلاة على النبي ﷺ',
        salawatText: 'اللهم صلِّ وسلم وبارك على نبينا محمد ﷺ',
        pillIdleLabel: 'ومضة — انقر للتبديل إلى الذكر التالي',
        pillExpandedLabel: 'تذكير بالصلاة على النبي ﷺ — انقر للإغلاق',
        hideLabel: 'إخفاء ومضة لهذه الجلسة',
        hideTitle: 'إخفاء لهذه الجلسة',
      })
    : Object.freeze({
        dir: 'ltr',
        lang: 'en',
        salawatBadge: 'Salawat Reminder ﷺ',
        salawatText: 'O Allah, send peace & blessings upon Prophet Muhammad ﷺ',
        pillIdleLabel: 'Wamda — Click for the next remembrance',
        pillExpandedLabel: 'Salawat Reminder ﷺ — Click to dismiss',
        hideLabel: 'Hide Wamda for this session',
        hideTitle: 'Hide for this session',
      });

  // 500 authentic bilingual Adhkar: [Arabic, English]
  const ADHKAR = Object.freeze([
    ["سبحان الله", "Glory be to Allah"],
    ["الحمد لله", "All praise is due to Allah"],
    ["لا إله إلا الله", "There is no deity worthy of worship except Allah"],
    ["الله أكبر", "Allah is the Greatest"],
    ["سبحان الله وبحمده", "Glory be to Allah and praise Him"],
    ["سبحان الله العظيم", "Glory be to Allah the Supreme"],
    ["سبحان الله وبحمده، سبحان الله العظيم", "Glory and praise be to Allah; Glory be to Allah the Supreme"],
    ["لا حول ولا قوة إلا بالله", "There is no power nor strength except through Allah"],
    ["لا حول ولا قوة إلا بالله العلي العظيم", "There is no power nor strength except through Allah, the Most High, the Supreme"],
    ["الحمد لله رب العالمين", "All praise belongs to Allah, Lord of all worlds"],
    ["الحمد لله على كل حال", "Praise be to Allah in every circumstance"],
    ["الحمد لله حمدًا كثيرًا طيبًا مباركًا فيه", "Praise be to Allah, abundant, pure, and blessed praise"],
    ["سبحان الله والحمد لله ولا إله إلا الله والله أكبر", "Glory be to Allah, praise be to Allah, none has the right to be worshipped but Allah, and Allah is the Greatest"],
    ["الله أكبر كبيرًا، والحمد لله كثيرًا، وسبحان الله بكرة وأصيلًا", "Allah is truly Great, abundant praise be to Allah, and glory be to Allah morning and evening"],
    ["لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير", "None has the right to be worshipped but Allah alone without partner; to Him belongs dominion and praise, and He is over all things capable"],
    ["سبحان الله عدد خلقه، ورضا نفسه، وزنة عرشه، ومداد كلماته", "Glory be to Allah as many times as His creation, as pleases Him, the weight of His Throne, and the ink of His words"],
    ["الحمد لله الذي بنعمته تتم الصالحات", "Praise be to Allah by whose favor all good deeds are completed"],
    ["سبحان ذي الجبروت والملكوت والكبرياء والعظمة", "Glory be to the Possessor of Might, Sovereignty, Majesty, and Greatness"],
    ["سبحان الملك القدوس", "Glory be to the Sovereign, the Most Holy"],
    ["سبوح قدوس رب الملائكة والروح", "Most Glorified, Most Holy, Lord of the angels and the Spirit"],
    ["تبارك الله أحسن الخالقين", "Blessed is Allah, the Best of Creators"],
    ["تبارك الذي بيده الملك وهو على كل شيء قدير", "Blessed is He in whose hand is dominion, and He is over all things competent"],
    ["لا إله إلا الله الملك الحق المبين", "There is no deity except Allah, the Sovereign, the Manifest Truth"],
    ["لا إله إلا الله العظيم الحليم", "There is no deity except Allah, the Supreme, the Forbearing"],
    ["لا إله إلا الله رب العرش العظيم", "There is no deity except Allah, Lord of the Mighty Throne"],
    ["لا إله إلا الله رب السماوات ورب الأرض ورب العرش الكريم", "There is no deity except Allah, Lord of the heavens, Lord of the earth, and Lord of the Noble Throne"],
    ["حسبي الله ونعم الوكيل", "Allah is sufficient for me, and He is the best Disposer of affairs"],
    ["حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم", "Allah is sufficient for me; none has the right to be worshipped but Him; in Him I trust, and He is Lord of the Mighty Throne"],
    ["توكلت على الحي الذي لا يموت", "I place my trust in the Ever-Living who never dies"],
    ["أفوض أمري إلى الله إن الله بصير بالعباد", "I entrust my affair to Allah; indeed, Allah is All-Seeing of His servants"],
    ["ما شاء الله لا قوة إلا بالله", "What Allah wills happens; there is no power except through Allah"],
    ["بسم الله الرحمن الرحيم", "In the name of Allah, the Most Gracious, the Most Merciful"],
    ["بسم الله توكلت على الله", "In the name of Allah, I place my trust in Allah"],
    ["الحمد لله الذي هدانا لهذا وما كنا لنهتدي لولا أن هدانا الله", "Praise be to Allah who guided us to this; we would never have been guided had Allah not guided us"],
    ["الحمد لله الذي أحيانا بعد ما أماتنا وإليه النشور", "Praise be to Allah who gave us life after death, and to Him is the resurrection"],
    ["الحمد لله الذي عافاني في جسدي ورد علي روحي وأذن لي بذكره", "Praise be to Allah who gave me health, returned my soul, and permitted me to remember Him"],
    ["الحمد لله الذي أطعمنا وسقانا وكفانا وآوانا", "Praise be to Allah who fed us, gave us drink, sufficed us, and sheltered us"],
    ["سبحان الله ملء الميزان ومنتهى العلم ومبلغ الرضا وزنة العرش", "Glory be to Allah filling the scale, to the utmost of knowledge, the fullness of His pleasure, and the weight of the Throne"],
    ["الحمد لله عدد ما خلق وملء ما خلق", "Praise be to Allah equal to the number and fullness of all He created"],
    ["سبحان الله عدد ما في السماوات وما في الأرض", "Glory be to Allah equal to all that is in the heavens and the earth"],
    ["الله أكبر عدد ما أحصى كتابه", "Allah is the Greatest, equal to all that His Book has enumerated"],
    ["لا إله إلا الله وحده لا شريك له، يحيي ويميت وهو حي لا يموت", "There is no deity except Allah alone; He gives life and causes death, and He is Ever-Living and never dies"],
    ["الحمد لله الذي لم يتخذ ولدًا ولم يكن له شريك في الملك", "Praise be to Allah who has not taken a son and has no partner in dominion"],
    ["سبحان ربك رب العزة عما يصفون", "Exalted is your Lord, the Lord of Might, above what they describe"],
    ["والحمد لله رب العالمين في الأولى والآخرة", "And all praise belongs to Allah, Lord of the worlds, in the first life and the Hereafter"],
    ["أستغفر الله", "I seek the forgiveness of Allah"],
    ["أستغفر الله العظيم", "I seek the forgiveness of Allah the Supreme"],
    ["أستغفر الله وأتوب إليه", "I seek the forgiveness of Allah and repent to Him"],
    ["أستغفر الله العظيم وأتوب إليه", "I seek the forgiveness of Allah the Supreme and turn to Him in repentance"],
    ["أستغفر الله العظيم الذي لا إله إلا هو الحي القيوم وأتوب إليه", "I seek forgiveness from Allah the Supreme, besides whom there is no deity, the Ever-Living, the Sustainer, and I repent to Him"],
    ["رب اغفر لي وتب علي إنك أنت التواب الرحيم", "My Lord, forgive me and accept my repentance; indeed, You are the Accepter of Repentance, the Merciful"],
    ["رب اغفر لي وتب علي إنك أنت التواب الغفور", "My Lord, forgive me and accept my repentance; You are the Ever-Relenting, the Most Forgiving"],
    ["اللهم اغفر لي ذنبي كله دقه وجله وأوله وآخره وعلانيته وسره", "O Allah, forgive all my sins—small and great, first and last, open and secret"],
    ["اللهم إنك عفو تحب العفو فاعف عني", "O Allah, You are Pardoning and love to pardon, so pardon me"],
    ["اللهم أنت ربي لا إله إلا أنت خلقتني وأنا عبدك وأستغفرك فتب علي", "O Allah, You are my Lord, none is worthy of worship but You; You created me and I am Your servant—forgive me and accept my repentance"],
    ["اللهم اغفر لي خطيئتي وجهلي وإسرافي في أمري", "O Allah, forgive my faults, my ignorance, and my excess in my affairs"],
    ["اللهم اغفر لي جدي وهزلي وخطئي وعمدي وكل ذلك عندي", "O Allah, forgive what I did in earnest and in jest, by mistake and deliberately"],
    ["اللهم اغفر لي ما قدمت وما أخرت وما أسررت وما أعلنت", "O Allah, forgive what I sent forth and left behind, what I concealed and what I revealed"],
    ["اللهم باعد بيني وبين خطاياي كما باعدت بين المشرق والمغرب", "O Allah, distance me from my sins as You have distanced the East from the West"],
    ["اللهم نقني من الخطايا كما ينقى الثوب الأبيض من الدنس", "O Allah, purify me from sins as a white garment is purified from stains"],
    ["اللهم اغسل خطاياي بالماء والثلج والبرد", "O Allah, wash away my sins with water, snow, and hail"],
    ["اللهم إني ظلمت نفسي ظلمًا كثيرًا فاغفر لي مغفرة من عندك", "O Allah, I have greatly wronged myself, so grant me forgiveness from Yourself"],
    ["رب إني ظلمت نفسي فاغفر لي", "My Lord, indeed I have wronged myself, so forgive me"],
    ["ربنا ظلمنا أنفسنا وإن لم تغفر لنا وترحمنا لنكونن من الخاسرين", "Our Lord, we have wronged ourselves; if You do not forgive us and have mercy on us, we will surely be among the losers"],
    ["رب اغفر وارحم وأنت خير الراحمين", "My Lord, forgive and have mercy, for You are the Best of the Merciful"],
    ["أستغفر الله من كل ذنب أذنبته", "I seek Allah's forgiveness for every sin I have committed"],
    ["أستغفر الله لذنبي وللمؤمنين والمؤمنات", "I seek Allah's forgiveness for my sins and for all believing men and women"],
    ["اللهم اغفر للمسلمين والمسلمات الأحياء منهم والأموات", "O Allah, forgive all Muslim men and women, the living and the deceased"],
    ["اللهم تب علينا لنتوب", "O Allah, turn to us in mercy so that we may sincerely repent"],
    ["اللهم ارزقني توبة نصوحًا قبل الموت", "O Allah, grant me sincere repentance before death"],
    ["أستغفر الله عدد ما كان وعدد ما يكون", "I seek Allah's forgiveness equal to all that was and all that will be"],
    ["أستغفر الله عدد الحركات والسكون", "I seek Allah's forgiveness equal to every motion and every stillness"],
    ["اللهم اغفر لي ولوالدي وللمؤمنين يوم يقوم الحساب", "O Allah, forgive me, my parents, and the believers on the Day the account is established"],
    ["اللهم استر عوراتي وآمن روعاتي واغفر زلاتي", "O Allah, conceal my faults, calm my fears, and forgive my slips"],
    ["اللهم طهر قلبي من النفاق وعملي من الرياء ولساني من الكذب", "O Allah, purify my heart from hypocrisy, my deeds from showing off, and my tongue from falsehood"],
    ["اللهم لا تؤاخذني بما نسيت أو أخطأت", "O Allah, do not hold me accountable if I forget or make a mistake"],
    ["أستغفر الله من التقصير في شكر نعمه", "I seek Allah's forgiveness for falling short in thanking Him for His blessings"],
    ["أستغفر الله من الغفلة والنسيان", "I seek Allah's forgiveness from heedlessness and forgetfulness"],
    ["اللهم بدل سيئاتنا حسنات برحمتك يا أرحم الراحمين", "O Allah, replace our misdeeds with good deeds by Your mercy, O Most Merciful"],
    ["اللهم اغفر لي ما أنت أعلم به مني", "O Allah, forgive me for that which You know better than I"],
    ["ربنا اغفر لنا ذنوبنا وإسرافنا في أمرنا وثبت أقدامنا", "Our Lord, forgive our sins and our excesses in our affairs, and make our foothold firm"],
    ["ربنا فاغفر لنا ذنوبنا وكفر عنا سيئاتنا وتوفنا مع الأبرار", "Our Lord, forgive our sins, remove our misdeeds, and let us die among the righteous"],
    ["اللهم إني أستغفرك من كل ذنب يعقب الحسرة ويورث الندامة", "O Allah, I seek Your forgiveness from every sin that brings grief and regret"],
    ["اللهم إني أستغفرك من كل عمل أردت به وجهك فخالطه ما ليس لك", "O Allah, forgive me for every deed meant for Your sake that was mixed with anything else"],
    ["اللهم إني أعوذ بك أن أشرك بك وأنا أعلم وأستغفرك لما لا أعلم", "O Allah, I seek refuge in You from associating anything with You knowingly, and seek forgiveness for what I do not know"],
    ["ربنا اغفر لنا ولإخواننا الذين سبقونا بالإيمان", "Our Lord, forgive us and our brothers who preceded us in faith"],
    ["اللهم اجعلني من التوابين واجعلني من المتطهرين", "O Allah, make me among those who constantly repent and those who purify themselves"],
    ["أستغفر الله العظيم لي ولوالدي ولأهلي وأحبتي", "I seek Allah's forgiveness for myself, my parents, my family, and my loved ones"],
    ["اللهم اعف عني فإنك أنت العفو الكريم", "O Allah, pardon me, for You are the Most Pardoning, the Most Generous"],
    ["أستغفر الله الذي يقبل التوبة عن عباده ويعفو عن السيئات", "I seek forgiveness from Allah, who accepts repentance from His servants and pardons misdeeds"],
    ["اللهم صلِّ وسلم وبارك على نبينا محمد ﷺ", "O Allah, send peace, salutations, and blessings upon our Prophet Muhammad ﷺ"],
    ["اللهم صلِّ على محمد وعلى آل محمد", "O Allah, send prayers upon Muhammad and the family of Muhammad"],
    ["صلَّى الله عليه وسلَّم", "May Allah's peace and blessings be upon him"],
    ["اللهم صلِّ وسلم على نبينا محمد", "O Allah, send peace and blessings upon our Prophet Muhammad"],
    ["اللهم صلِّ على محمد وعلى آل محمد كما صليت على إبراهيم وعلى آل إبراهيم إنك حميد مجيد", "O Allah, exalt the mention of Muhammad and his family as You exalted Ibrahim and his family; You are Praiseworthy and Glorious"],
    ["اللهم بارك على محمد وعلى آل محمد كما باركت على إبراهيم وعلى آل إبراهيم إنك حميد مجيد", "O Allah, bless Muhammad and his family as You blessed Ibrahim and his family; You are Praiseworthy and Glorious"],
    ["اللهم صلِّ على محمد وعلى أزواجه وذريته كما صليت على آل إبراهيم", "O Allah, send prayers upon Muhammad, his wives, and his offspring as You sent upon the family of Ibrahim"],
    ["اللهم صلِّ على محمد عبدك ورسولك النبي الأمي", "O Allah, send prayers upon Muhammad, Your servant and Messenger, the Unlettered Prophet"],
    ["اللهم صلِّ وسلم على سيدنا محمد عدد ما ذكره الذاكرون", "O Allah, send peace and blessings upon Muhammad as many times as those who remember him do"],
    ["اللهم صلِّ وسلم على نبينا محمد عدد ما غفل عن ذكره الغافلون", "O Allah, send peace and blessings upon our Prophet Muhammad as many times as the heedless neglect to mention him"],
    ["اللهم صلِّ وسلم على محمد في الأولين وفي الآخرين", "O Allah, send peace and blessings upon Muhammad among the earliest and the latest generations"],
    ["اللهم صلِّ وسلم على محمد في الملأ الأعلى إلى يوم الدين", "O Allah, send peace and blessings upon Muhammad in the Highest Assembly until the Day of Judgment"],
    ["اللهم آتِ محمدًا الوسيلة والفضيلة وابعثه مقامًا محمودًا الذي وعدته", "O Allah, grant Muhammad Al-Wasilah and excellence, and raise him to the praised station You promised him"],
    ["اللهم ارزقنا شفاعة نبينا محمد ﷺ يوم القيامة", "O Allah, grant us the intercession of our Prophet Muhammad ﷺ on the Day of Resurrection"],
    ["اللهم اسقنا من حوض نبينا محمد ﷺ شربة لا نظمأ بعدها أبدًا", "O Allah, let us drink from the Hawd of our Prophet Muhammad ﷺ a drink after which we never thirst"],
    ["اللهم احشرنا في زمرة نبينا محمد ﷺ", "O Allah, gather us in the company of our Prophet Muhammad ﷺ"],
    ["اللهم ارزقنا اتباع سنة نبيك محمد ﷺ ظاهرًا وباطنًا", "O Allah, grant us to follow the Sunnah of Your Prophet Muhammad ﷺ inwardly and outwardly"],
    ["اللهم صلِّ على نبينا محمد صلاة ترضيك وترضيه وترضى بها عنا", "O Allah, send blessings upon our Prophet Muhammad that please You, please him, and through which You are pleased with us"],
    ["اللهم صلِّ على النبي الهادي البشير النذير السراج المنير", "O Allah, send prayers upon the guiding Prophet, bearer of glad tidings, warner, and illuminating lamp"],
    ["اللهم صلِّ وسلم وبارك على نبينا محمد عدد خلقك ورضا نفسك", "O Allah, send peace and blessings upon our Prophet Muhammad equal to Your creation and Your pleasure"],
    ["اللهم اجزِ نبينا محمدًا ﷺ عنا خير ما جزيت نبيًا عن أمته", "O Allah, reward our Prophet Muhammad ﷺ on our behalf better than You have rewarded any prophet for his nation"],
    ["اللهم املأ قلوبنا محبةً لرسولك محمد ﷺ", "O Allah, fill our hearts with love for Your Messenger Muhammad ﷺ"],
    ["السلام عليك أيها النبي ورحمة الله وبركاته", "Peace be upon you, O Prophet, and the mercy of Allah and His blessings"],
    ["اللهم صلِّ وسلم على محمد وعلى آله وصحبه أجمعين", "O Allah, send peace and blessings upon Muhammad, his family, and all his companions"],
    ["اللهم اجعلنا من المكثرين من الصلاة على نبيك محمد ﷺ", "O Allah, make us among those who send abundant blessings upon Your Prophet Muhammad ﷺ"],
    ["رضيت بالله ربًا وبالإسلام دينًا وبمحمد ﷺ نبيًا", "I am pleased with Allah as my Lord, Islam as my religion, and Muhammad ﷺ as my Prophet"],
    ["بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم", "In the name of Allah, with whose name nothing on earth or in heaven can cause harm, and He is the All-Hearing, All-Knowing"],
    ["يا حي يا قيوم برحمتك أستغيث أصلح لي شأني كله ولا تكلني إلى نفسي طرفة عين", "O Ever-Living, O Sustainer, in Your mercy I seek relief; rectify all my affairs and do not leave me to myself for even a blink of an eye"],
    ["اللهم بك أصبحنا وبك أمسينا وبك نحيا وبك نموت وإليك النشور", "O Allah, by You we enter the morning and evening, by You we live and die, and to You is the resurrection"],
    ["أصبحنا وأصبح الملك لله والحمد لله لا إله إلا الله وحده لا شريك له", "We have reached the morning and at this time sovereignty belongs to Allah; all praise is to Allah alone"],
    ["أمسينا وأمسى الملك لله والحمد لله لا إله إلا الله وحده لا شريك له", "We have reached the evening and at this time sovereignty belongs to Allah; all praise is to Allah alone"],
    ["أصبحنا على فطرة الإسلام وعلى كلمة الإخلاص وعلى دين نبينا محمد ﷺ", "We enter the morning upon the natural disposition of Islam, the word of sincerity, and the religion of our Prophet Muhammad ﷺ"],
    ["اللهم ما أصبح بي من نعمة فمنك وحدك لا شريك لك فلك الحمد ولك الشكر", "O Allah, whatever blessing I have this morning is from You alone; to You belong all praise and gratitude"],
    ["اللهم عافني في بدني، اللهم عافني في سمعي، اللهم عافني في بصري", "O Allah, grant health to my body, health to my hearing, and health to my sight"],
    ["اللهم إني أعوذ بك من الكفر والفقر وأعوذ بك من عذاب القبر", "O Allah, I seek refuge in You from disbelief, poverty, and the punishment of the grave"],
    ["اللهم إني أسألك العفو والعافية في الدنيا والآخرة", "O Allah, I ask You for pardon and well-being in this world and the Hereafter"],
    ["اللهم إني أسألك العافية في ديني ودنياي وأهلي ومالي", "O Allah, I ask You for well-being in my religion, my worldly life, my family, and my wealth"],
    ["اللهم احفظني من بين يدي ومن خلفي وعن يميني وعن شمالي ومن فوقي", "O Allah, protect me from my front, behind me, my right, my left, and above me"],
    ["اللهم عالم الغيب والشهادة فاطر السماوات والأرض رب كل شيء ومليكه", "O Allah, Knower of the unseen and the seen, Creator of the heavens and earth, Lord and Sovereign of all things"],
    ["أعوذ بكلمات الله التامات من شر ما خلق", "I seek refuge in the perfect words of Allah from the evil of what He has created"],
    ["اللهم إني أسألك علمًا نافعًا ورزقًا طيبًا وعملًا متقبلًا", "O Allah, I ask You for beneficial knowledge, pure provision, and accepted deeds"],
    ["اللهم إني أعوذ بك من الهم والحزن والعجز والكسل", "O Allah, I seek refuge in You from anxiety, sorrow, incapacity, and laziness"],
    ["اللهم إني أعوذ بك من الجبن والبخل وغلبة الدين وقهر الرجال", "O Allah, I seek refuge in You from cowardice, miserliness, overwhelming debt, and the oppression of people"],
    ["رب أسألك خير ما في هذا اليوم وخير ما بعده", "My Lord, I ask You for the good of this day and the good of what follows it"],
    ["رب أعوذ بك من شر ما في هذا اليوم وشر ما بعده", "My Lord, I seek refuge in You from the evil of this day and the evil of what follows it"],
    ["رب أسألك خير ما في هذه الليلة وخير ما بعدها", "My Lord, I ask You for the good of this night and the good of what follows it"],
    ["رب أعوذ بك من الكسل وسوء الكبر", "My Lord, I seek refuge in You from laziness and the hardship of old age"],
    ["أعوذ بالله السميع العليم من الشيطان الرجيم", "I seek refuge in Allah, the All-Hearing, the All-Knowing, from the accursed Satan"],
    ["اللهم إني أصبحت أشهدك وأشهد حملة عرشك أنك أنت الله لا إله إلا أنت", "O Allah, this morning I call You and the bearers of Your Throne to witness that You are Allah, none is worthy of worship but You"],
    ["اللهم قني شر نفسي واعزم لي على أرشد أمري", "O Allah, protect me from the evil of my own soul and grant me resolve in the wisest of my affairs"],
    ["اللهم إني أعوذ بك من زوال نعمتك وتحول عافيتك وفجاءة نقمتك", "O Allah, I seek refuge in You from the removal of Your blessing, the decline of health, and Your sudden wrath"],
    ["اللهم إني أعوذ بك من جهد البلاء ودرك الشقاء وسوء القضاء", "O Allah, I seek refuge in You from severe trial, overtaking misery, and an ill decree"],
    ["اللهم إني أعوذ بك من شماتة الأعداء", "O Allah, I seek refuge in You from the gloating of enemies"],
    ["اللهم بارك لنا في يومنا هذا واكتب لنا فيه الخير", "O Allah, bless us in this day and decree goodness for us within it"],
    ["اللهم افتح لي أبواب رحمتك", "O Allah, open for me the gates of Your mercy"],
    ["اللهم إني أسألك من فضلك العظيم", "O Allah, I ask You from Your immense bounty"],
    ["اللهم اجعل أول هذا اليوم صلاحًا وأوسطه فلاحًا وآخره نجاحًا", "O Allah, make the start of this day righteous, its middle prosperous, and its end successful"],
    ["اللهم إني استودعتك نفسي وأهلي ومالي وديني", "O Allah, I entrust to Your safekeeping myself, my family, my wealth, and my faith"],
    ["أعوذ بكلمات الله التامة من كل شيطان وهامة ومن كل عين لامة", "I seek refuge in Allah's perfect words from every devil, harmful creature, and envious eye"],
    ["اللهم احفظنا بحفظك واكلأنا برعايتك", "O Allah, guard us with Your protection and watch over us with Your care"],
    ["اللهم ارزقنا في هذا اليوم طمأنينة القلب وراحة البال", "O Allah, grant us today tranquility of heart and peace of mind"],
    ["اللهم اجعلنا شاكرين لنعمك مثنين بها عليك", "O Allah, make us grateful for Your favors and praising You for them"],
    ["اللهم إنا نعوذ بك من شرور أنفسنا ومن سيئات أعمالنا", "O Allah, we seek refuge in You from the evils of our souls and the wrongs of our deeds"],
    ["باسمك ربي وضعت جنبي وبك أرفعه", "In Your name, my Lord, I lie down, and by You I rise"],
    ["اللهم قني عذابك يوم تبعث عبادك", "O Allah, protect me from Your punishment on the Day You resurrect Your servants"],
    ["اللهم أسلمت نفسي إليك وفوضت أمري إليك ووجهت وجهي إليك", "O Allah, I submit my soul to You, entrust my affair to You, and turn my face to You"],
    ["اللهم بارك لنا في أوقاتنا وأعمارنا وأعمالنا", "O Allah, place blessings in our time, our lifespans, and our deeds"],
    ["اللهم اكفنا بحلالك عن حرامك وأغننا بفضلك عمن سواك", "O Allah, suffice us with what You made lawful over the unlawful, and enrich us by Your grace over all besides You"],
    ["اللهم اجعل صباحنا ومساءنا عامرين بذكرك وشكرك", "O Allah, fill our mornings and evenings with Your remembrance and gratitude"],
    ["اللهم أعني على ذكرك وشكرك وحسن عبادتك", "O Allah, help me to remember You, thank You, and worship You with excellence"],
    ["ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار", "Our Lord, grant us good in this world and good in the Hereafter, and protect us from the punishment of the Fire"],
    ["ربنا لا تزغ قلوبنا بعد إذ هديتنا وهب لنا من لدنك رحمة إنك أنت الوهاب", "Our Lord, let not our hearts deviate after You have guided us, and grant us mercy from Yourself; You are the Bestower"],
    ["رب اشرح لي صدري ويسر لي أمري", "My Lord, expand my chest for me and ease my task for me"],
    ["رب زدني علمًا", "My Lord, increase me in knowledge"],
    ["لا إله إلا أنت سبحانك إني كنت من الظالمين", "There is no deity except You; exalted are You. Indeed, I have been among the wrongdoers"],
    ["رب إني لما أنزلت إلي من خير فقير", "My Lord, indeed I am in need of whatever good You send down to me"],
    ["رب هب لي من لدنك ذرية طيبة إنك سميع الدعاء", "My Lord, grant me from Yourself righteous offspring; indeed, You are the Hearer of supplication"],
    ["رب اجعلني مقيم الصلاة ومن ذريتي ربنا وتقبل دعاء", "My Lord, make me an establisher of prayer, and from my descendants; our Lord, accept my supplication"],
    ["رب ارحمهما كما ربياني صغيرًا", "My Lord, have mercy upon my parents as they brought me up when I was small"],
    ["ربنا هب لنا من أزواجنا وذرياتنا قرة أعين واجعلنا للمتقين إمامًا", "Our Lord, grant us comfort of eyes from our spouses and offspring, and make us leaders for the righteous"],
    ["ربنا أفرغ علينا صبرًا وتوفنا مسلمين", "Our Lord, pour upon us patience and let us die as Muslims"],
    ["ربنا أفرغ علينا صبرًا وثبت أقدامنا وانصرنا على القوم الكافرين", "Our Lord, pour upon us patience, plant firmly our feet, and grant us victory"],
    ["ربنا تقبل منا إنك أنت السميع العليم", "Our Lord, accept from us; indeed, You are the All-Hearing, the All-Knowing"],
    ["ربنا وتب علينا إنك أنت التواب الرحيم", "Our Lord, accept our repentance; indeed, You are the Accepter of Repentance, the Most Merciful"],
    ["ربنا لا تؤاخذنا إن نسينا أو أخطأنا", "Our Lord, do not impose blame upon us if we forget or err"],
    ["ربنا ولا تحمل علينا إصرًا كما حملته على الذين من قبلنا", "Our Lord, lay not upon us a burden like that which You laid upon those before us"],
    ["ربنا ولا تحملنا ما لا طاقة لنا به واعف عنا واغفر لنا وارحمنا", "Our Lord, burden us not with what we have no ability to bear; pardon us, forgive us, and have mercy upon us"],
    ["ربنا آتنا من لدنك رحمة وهيئ لنا من أمرنا رشدًا", "Our Lord, grant us from Yourself mercy and prepare for us right guidance in our affair"],
    ["رب أدخلني مدخل صدق وأخرجني مخرج صدق واجعل لي من لدنك سلطانًا نصيرًا", "My Lord, cause me to enter a sound entrance and exit a sound exit, and grant me from Yourself a supporting authority"],
    ["رب أنزلني منزلًا مباركًا وأنت خير المنزلين", "My Lord, let me land at a blessed landing place, for You are the Best of accommodators"],
    ["رب هب لي حكمًا وألحقني بالصالحين", "My Lord, grant me wisdom and join me with the righteous"],
    ["رب واجعل لي لسان صدق في الآخرين", "My Lord, grant me an honorable mention among later generations"],
    ["رب واجعلني من ورثة جنة النعيم", "My Lord, make me among the inheritors of the Garden of Pleasure"],
    ["رب لا تذرني فردًا وأنت خير الوارثين", "My Lord, do not leave me alone, while You are the Best of inheritors"],
    ["رب أوزعني أن أشكر نعمتك التي أنعمت علي وعلى والدي", "My Lord, enable me to be grateful for Your favor upon me and upon my parents"],
    ["رب أوزعني أن أعمل صالحًا ترضاه وأصلح لي في ذريتي", "My Lord, enable me to do righteous deeds that please You and make righteousness among my offspring"],
    ["ربنا أتمم لنا نورنا واغفر لنا إنك على كل شيء قدير", "Our Lord, perfect for us our light and forgive us; indeed, You are over all things competent"],
    ["ربنا اصرف عنا عذاب جهنم إن عذابها كان غرامًا", "Our Lord, avert from us the punishment of Hell; indeed, its punishment is ever adhering"],
    ["ربنا عليك توكلنا وإليك أنبنا وإليك المصير", "Our Lord, upon You we rely, to You we turn in repentance, and to You is the destination"],
    ["ربنا لا تجعلنا فتنة للذين كفروا واغفر لنا ربنا", "Our Lord, make us not a trial for those who disbelieve, and forgive us, our Lord"],
    ["ربنا لا تجعلنا فتنة للقوم الظالمين ونجنا برحمتك", "Our Lord, make us not a trial for the wrongdoing people and save us by Your mercy"],
    ["ربنا افتح بيننا وبين قومنا بالحق وأنت خير الفاتحين", "Our Lord, decide between us and our people in truth, and You are the Best of those who give decision"],
    ["ربنا آمنا فاغفر لنا وارحمنا وأنت خير الراحمين", "Our Lord, we have believed, so forgive us and have mercy upon us, for You are the Best of the merciful"],
    ["ربنا آمنا بما أنزلت واتبعنا الرسول فاكتبنا مع الشاهدين", "Our Lord, we have believed in what You revealed and followed the Messenger, so register us among the witnesses"],
    ["ربنا ولا تجعل في قلوبنا غلًا للذين آمنوا ربنا إنك رؤوف رحيم", "Our Lord, place not in our hearts any resentment toward those who have believed; You are Kind and Merciful"],
    ["ربنا لا تجعلنا مع القوم الظالمين", "Our Lord, do not place us with the wrongdoing people"],
    ["رب أعوذ بك من همزات الشياطين وأعوذ بك رب أن يحضرون", "My Lord, I seek refuge in You from the incitements of the devils and from their presence"],
    ["رب إني أعوذ بك أن أسألك ما ليس لي به علم", "My Lord, I seek refuge in You from asking You that of which I have no knowledge"],
    ["ربنا وسعت كل شيء رحمة وعلمًا فاغفر للذين تابوا واتبعوا سبيلك", "Our Lord, You encompass all things in mercy and knowledge, so forgive those who repent and follow Your way"],
    ["ربنا وأدخلهم جنات عدن التي وعدتهم", "Our Lord, admit them to the Gardens of Perpetual Residence which You have promised them"],
    ["فاطر السماوات والأرض أنت وليي في الدنيا والآخرة توفني مسلمًا وألحقني بالصالحين", "Creator of the heavens and earth, You are my protector in this world and the Hereafter; cause me to die a Muslim and join me with the righteous"],
    ["ربنا إننا سمعنا مناديًا ينادي للإيمان أن آمنوا بربكم فآمنا", "Our Lord, we heard a caller calling to faith: 'Believe in your Lord,' and we have believed"],
    ["ربنا وآتنا ما وعدتنا على رسلك ولا تخزنا يوم القيامة", "Our Lord, grant us what You promised through Your messengers and do not disgrace us on the Day of Resurrection"],
    ["رب ابنِ لي عندك بيتًا في الجنة", "My Lord, build for me near You a house in Paradise"],
    ["رب نجني من القوم الظالمين", "My Lord, save me from the wrongdoing people"],
    ["عسى ربي أن يهديني سواء السبيل", "Perhaps my Lord will guide me to the sound way"],
    ["أني مسني الضر وأنت أرحم الراحمين", "Indeed, adversity has touched me, and You are the Most Merciful of the merciful"],
    ["ربنا إنك جامع الناس ليوم لا ريب فيه", "Our Lord, surely You will gather the people for a Day about which there is no doubt"],
    ["ربنا ما خلقت هذا باطلًا سبحانك فقنا عذاب النار", "Our Lord, You did not create this aimlessly; exalted are You, so protect us from the punishment of the Fire"],
    ["إياك نعبد وإياك نستعين", "You alone we worship, and You alone we ask for help"],
    ["اهدنا الصراط المستقيم", "Guide us to the straight path"],
    ["إن الله وملائكته يصلون على النبي يا أيها الذين آمنوا صلوا عليه وسلموا تسليمًا", "Indeed, Allah and His angels send blessings upon the Prophet; O believers, send blessings and peace upon him"],
    ["فالله خير حافظًا وهو أرحم الراحمين", "Allah is the best guardian, and He is the Most Merciful of the merciful"],
    ["إنما أشكو بثي وحزني إلى الله", "I only complain of my suffering and my grief to Allah"],
    ["لا تحزن إن الله معنا", "Do not grieve; indeed, Allah is with us"],
    ["إن مع العسر يسرًا", "Indeed, with hardship comes ease"],
    ["ألا بذكر الله تطمئن القلوب", "Unquestionably, by the remembrance of Allah do hearts find tranquility"],
    ["فاذكروني أذكركم واشكروا لي ولا تكفرون", "So remember Me; I will remember you. And be grateful to Me and do not deny Me"],
    ["وما توفيقي إلا بالله عليه توكلت وإليه أنيب", "My success is only through Allah; upon Him I rely, and to Him I turn"],
    ["قل لن يصيبنا إلا ما كتب الله لنا هو مولانا", "Nothing will ever befall us except what Allah has decreed for us; He is our Protector"],
    ["وعلى الله فليتوكل المؤمنون", "And upon Allah let the believers rely"],
    ["ومن يتق الله يجعل له مخرجًا ويرزقه من حيث لا يحتسب", "Whoever fears Allah, He will make for him a way out and provide for him from where he does not expect"],
    ["ومن يتوكل على الله فهو حسبه", "Whoever relies upon Allah, then He is sufficient for him"],
    ["إن رحمة الله قريب من المحسنين", "Indeed, the mercy of Allah is near to the doers of good"],
    ["وسلام على المرسلين والحمد لله رب العالمين", "Peace be upon the messengers, and all praise is due to Allah, Lord of the worlds"],
    ["يا مقلب القلوب ثبت قلبي على دينك", "O Turner of hearts, keep my heart firm upon Your religion"],
    ["يا مصرف القلوب صرف قلوبنا على طاعتك", "O Directer of hearts, turn our hearts toward Your obedience"],
    ["اللهم إني أسألك الهدى والتقى والعفاف والغنى", "O Allah, I ask You for guidance, piety, chastity, and self-sufficiency"],
    ["اللهم اهدني وسددني", "O Allah, guide me and keep me upright"],
    ["اللهم أصلح لي ديني الذي هو عصمة أمري", "O Allah, rectify for me my religion, which is the safeguard of my affairs"],
    ["اللهم أصلح لي دنياي التي فيها معاشي وأصلح لي آخرتي التي فيها معادي", "O Allah, rectify my worldly life in which is my livelihood, and my Hereafter to which is my return"],
    ["اللهم اجعل الحياة زيادة لي في كل خير", "O Allah, make life an increase for me in every good"],
    ["اللهم اجعل الموت راحة لي من كل شر", "O Allah, make death a relief for me from every evil"],
    ["اللهم إني أسألك من الخير كله عاجله وآجله ما علمت منه وما لم أعلم", "O Allah, I ask You for all good, sooner and later, what I know of it and what I do not know"],
    ["اللهم إني أعوذ بك من الشر كله عاجله وآجله ما علمت منه وما لم أعلم", "O Allah, I seek refuge in You from all evil, sooner and later, what I know of it and what I do not know"],
    ["اللهم إني أسألك الجنة وما قرب إليها من قول أو عمل", "O Allah, I ask You for Paradise and every word or deed that brings me closer to it"],
    ["اللهم إني أعوذ بك من النار وما قرب إليها من قول أو عمل", "O Allah, I seek refuge in You from the Fire and every word or deed that brings me closer to it"],
    ["اللهم اجعل كل قضاء قضيته لي خيرًا", "O Allah, make every decree You have ordained for me good"],
    ["اللهم إني أسألك الفردوس الأعلى من الجنة بغير حساب ولا سابقة عذاب", "O Allah, I ask You for Al-Firdaws Al-A'la in Paradise without reckoning or prior punishment"],
    ["اللهم آتِ نفسي تقواها وزكها أنت خير من زكاها", "O Allah, grant my soul its piety and purify it; You are the Best to purify it"],
    ["اللهم إني أعوذ بك من علم لا ينفع ومن قلب لا يخشع", "O Allah, I seek refuge in You from knowledge that does not benefit and a heart that does not humble itself"],
    ["اللهم إني أعوذ بك من نفس لا تشبع ومن دعوة لا يستجاب لها", "O Allah, I seek refuge in You from a soul that is never satisfied and a supplication that goes unanswered"],
    ["اللهم إني أسألك حبك وحب من يحبك وحب عمل يقربني إلى حبك", "O Allah, I ask You for Your love, the love of those who love You, and the love of deeds that draw me closer to Your love"],
    ["اللهم اجعل حبك أحب إلي من نفسي وأهلي ومن الماء البارد", "O Allah, make Your love dearer to me than myself, my family, and cool water"],
    ["اللهم رحمتك أرجو فلا تكلني إلى نفسي طرفة عين", "O Allah, Your mercy I hope for, so do not leave me to myself even for a blink of an eye"],
    ["اللهم إني أسألك الثبات في الأمر والعزيمة على الرشد", "O Allah, I ask You for steadfastness in all affairs and determination upon right guidance"],
    ["اللهم إني أسألك شكر نعمتك وحسن عبادتك", "O Allah, I ask You for gratitude for Your blessings and excellence in worshipping You"],
    ["اللهم إني أسألك قلبًا سليمًا ولسانًا صادقًا", "O Allah, I ask You for a sound heart and a truthful tongue"],
    ["اللهم إني أسألك موجبات رحمتك وعزائم مغفرتك", "O Allah, I ask You for the means to Your mercy and the assurances of Your forgiveness"],
    ["اللهم إني أسألك السلامة من كل إثم والغنيمة من كل بر", "O Allah, I ask You for safety from every sin and a share in every righteousness"],
    ["اللهم إني أسألك الفوز بالجنة والنجاة من النار", "O Allah, I ask You for attainment of Paradise and deliverance from the Fire"],
    ["اللهم اجعل في قلبي نورًا وفي لساني نورًا وفي بصري نورًا", "O Allah, place light in my heart, light on my tongue, and light in my sight"],
    ["اللهم اجعل في سمعي نورًا وعن يميني نورًا وعن يساري نورًا", "O Allah, place light in my hearing, light on my right, and light on my left"],
    ["اللهم أعطني نورًا وزدني نورًا واجعل لي نورًا", "O Allah, grant me light, increase me in light, and surround me with light"],
    ["اللهم اجعل القرآن ربيع قلبي ونور صدري وجلاء حزني وذهاب همي", "O Allah, make the Quran the spring of my heart, light of my chest, remover of my grief, and reliever of my anxiety"],
    ["اللهم ذكرني منه ما نسيت وعلمني منه ما جهلت", "O Allah, remind me from the Quran what I forgot and teach me from it what I do not know"],
    ["اللهم ارزقني تلاوته آناء الليل وأطراف النهار على الوجه الذي يرضيك عني", "O Allah, grant me to recite the Quran by night and day in a manner that pleases You"],
    ["اللهم لا سهل إلا ما جعلته سهلًا وأنت تجعل الحزن إذا شئت سهلًا", "O Allah, nothing is easy except what You make easy, and You make hardship easy when You will"],
    ["اللهم ألهمني رشدي وأعذني من شر نفسي", "O Allah, inspire me with right guidance and protect me from the evil of my soul"],
    ["اللهم اهدني لأحسن الأخلاق لا يهدي لأحسنها إلا أنت", "O Allah, guide me to the finest character; none guides to the finest of it except You"],
    ["اللهم اصرف عني سيئ الأخلاق لا يصرف عني سيئها إلا أنت", "O Allah, turn away from me bad character; none turns it away except You"],
    ["اللهم قنعني بما رزقتني وبارك لي فيه واخلف علي كل غائبة لي بخير", "O Allah, make me content with what You provided me, bless it for me, and replace every loss with better"],
    ["اللهم اقسم لنا من خشيتك ما يحول بيننا وبين معاصيك", "O Allah, apportion to us such awe of You as stands between us and disobeying You"],
    ["اللهم اقسم لنا من طاعتك ما تبلغنا به جنتك", "O Allah, apportion to us such obedience to You as brings us to Your Paradise"],
    ["اللهم اقسم لنا من اليقين ما تهون به علينا مصيبات الدنيا", "O Allah, grant us such certainty as eases for us the afflictions of this world"],
    ["اللهم متعنا بأسماعنا وأبصارنا وقوتنا ما أحييتنا", "O Allah, let us enjoy our hearing, sight, and strength as long as You grant us life"],
    ["اللهم لا تجعل مصيبتنا في ديننا ولا تجعل الدنيا أكبر همنا", "O Allah, do not place our calamity in our religion, nor make this world our greatest concern"],
    ["اللهم لا تجعل الدنيا مبلغ علمنا ولا تسلط علينا من لا يرحمنا", "O Allah, do not make this world the extent of our knowledge, nor give authority over us to one who shows no mercy"],
    ["اللهم إني أسألك عيشة نقية وميتة سوية ومردًا غير مخزٍ ولا فاضح", "O Allah, I ask You for a pure life, a serene death, and a return free from disgrace or shame"],
    ["اللهم أحسن عاقبتنا في الأمور كلها وأجرنا من خزي الدنيا وعذاب الآخرة", "O Allah, make the outcome of all our affairs good, and protect us from worldly disgrace and punishment in the Hereafter"],
    ["اللهم إني أعوذ بك من منكرات الأخلاق والأعمال والأهواء", "O Allah, I seek refuge in You from reprehensible character, deeds, and desires"],
    ["اللهم إني أعوذ بك من البرص والجنون والجذام ومن سيئ الأسقام", "O Allah, I seek refuge in You from severe ailments and all evil diseases"],
    ["اللهم إني أعوذ بك من الفقر والقلة والذلة", "O Allah, I seek refuge in You from poverty, scarcity, and humiliation"],
    ["اللهم إني أعوذ بك من أن أظلم أو أُظلم", "O Allah, I seek refuge in You from wronging others or being wronged"],
    ["اللهم إني أعوذ بك من الشقاق والنفاق وسوء الأخلاق", "O Allah, I seek refuge in You from discord, hypocrisy, and bad character"],
    ["اللهم إني أعوذ بك من يوم السوء ومن ليلة السوء ومن ساعة السوء", "O Allah, I seek refuge in You from an evil day, an evil night, and an evil hour"],
    ["اللهم إني أعوذ بك من صاحب السوء ومن جار السوء في دار المقامة", "O Allah, I seek refuge in You from a bad companion and a bad neighbor in one's permanent abode"],
    ["اللهم إني أسألك إيمانًا لا يرتد ونعيمًا لا ينفد", "O Allah, I ask You for unwavering faith and unending bliss"],
    ["اللهم إني أسألك مرافقة نبيك محمد ﷺ في أعلى جنة الخلد", "O Allah, I ask You for the companionship of Your Prophet Muhammad ﷺ in the highest Garden of Eternity"],
    ["اللهم إني أسألك خشيتك في الغيب والشهادة", "O Allah, I ask You for reverence of You in private and in public"],
    ["اللهم إني أسألك كلمة الحق في الرضا والغضب", "O Allah, I ask You for the word of truth in contentment and in anger"],
    ["اللهم إني أسألك القصد في الفقر والغنى", "O Allah, I ask You for moderation in poverty and in wealth"],
    ["اللهم إني أسألك الرضا بعد القضاء وبرد العيش بعد الموت", "O Allah, I ask You for contentment after decree and cool serenity of life after death"],
    ["اللهم إني أسألك لذة النظر إلى وجهك والشوق إلى لقائك", "O Allah, I ask You for the delight of beholding Your Countenance and longing to meet You"],
    ["اللهم زينا بزينة الإيمان واجعلنا هداة مهتدين", "O Allah, adorn us with the beauty of faith and make us rightly guided guides"],
    ["اللهم انفعني بما علمتني وعلمني ما ينفعني وزدني علمًا", "O Allah, benefit me with what You taught me, teach me what benefits me, and increase me in knowledge"],
    ["اللهم فقهني في الدين وعلمني التأويل", "O Allah, grant me deep understanding of the religion and teach me wisdom"],
    ["اللهم حبب إلينا الإيمان وزينه في قلوبنا", "O Allah, make faith beloved to us and adorn it in our hearts"],
    ["اللهم كره إلينا الكفر والفسوق والعصيان واجعلنا من الراشدين", "O Allah, make disbelief, immorality, and disobedience hateful to us, and make us rightly guided"],
    ["اللهم ألف بين قلوبنا وأصلح ذات بيننا واهدنا سبل السلام", "O Allah, unite our hearts, mend our relations, and guide us to the paths of peace"],
    ["اللهم نجنا من الظلمات إلى النور وجنبنا الفواحش ما ظهر منها وما بطن", "O Allah, bring us from darkness into light and keep us away from open and hidden indecencies"],
    ["اللهم بارك لنا في أسماعنا وأبصارنا وقلوبنا وأزواجنا وذرياتنا", "O Allah, bless our hearing, sight, hearts, spouses, and offspring"],
    ["اللهم اجعلنا لك شاكرين، لك ذاكرين، لك مخبتين، إليك أواهين منيبين", "O Allah, make us ever grateful to You, remembering You, humble before You, and turning to You"],
    ["رب تقبل توبتي واغسل حوبتي وأجب دعوتي وثبت حجتي", "My Lord, accept my repentance, wash away my sin, answer my call, and strengthen my proof"],
    ["رب اهدِ قلبي وسدد لساني واسلل سخيمة صدري", "My Lord, guide my heart, keep my tongue upright, and remove any bitterness from my chest"],
    ["اللهم أعني ولا تعن علي وانصرني ولا تنصر علي", "O Allah, aid me and do not aid against me; grant me victory and do not grant victory against me"],
    ["اللهم امكر لي ولا تمكر علي واهدني ويسر الهدى إلي", "O Allah, plan in my favor and not against me, guide me, and make guidance easy for me"],
    ["اللهم إني أسألك عيش السعداء وموت الشهداء ومرافقة الأنبياء", "O Allah, I ask You for the life of the blessed, the death of the righteous, and the company of the prophets"],
    ["اللهم ارزقني حلالًا طيبًا مباركًا فيه", "O Allah, grant me lawful, pure, and blessed provision"],
    ["اللهم وسع لي في داري وبارك لي في رزقي", "O Allah, expand my home for me and bless my sustenance"],
    ["اللهم إني أعوذ بك من قلب لا يلين وعين لا تدمع", "O Allah, I seek refuge in You from a hardened heart and an eye that sheds no tears"],
    ["اللهم ارزقني الإخلاص في القول والعمل والسر والعلن", "O Allah, grant me sincerity in speech and action, in secret and in public"],
    ["اللهم إني أسألك حسن الخاتمة", "O Allah, I ask You for a blessed ending"],
    ["اللهم اجعل آخر كلامنا من الدنيا لا إله إلا الله", "O Allah, make our final words in this world 'La ilaha illa Allah'"],
    ["اللهم هون علينا سكرات الموت وشدائد يوم القيامة", "O Allah, ease for us the pangs of death and the hardships of the Day of Resurrection"],
    ["اللهم أظلنا في ظلك يوم لا ظل إلا ظلك", "O Allah, shade us under Your shade on the Day there is no shade but Yours"],
    ["اللهم ثبتنا بالقول الثابت في الحياة الدنيا وفي الآخرة", "O Allah, keep us steadfast with the firm word in this world and in the Hereafter"],
    ["اللهم ارزقنا لذة المناجاة وحلاوة الإيمان", "O Allah, grant us the sweetness of faith and the joy of intimate prayer"],
    ["اللهم استعملنا في طاعتك ولا تستبدلنا", "O Allah, employ us in Your obedience and do not replace us"],
    ["اللهم اغفر لنا ولوالدينا ولمن له حق علينا", "O Allah, forgive us, our parents, and all who have a right upon us"],
    ["اللهم اشفِ مرضانا ومرضى المسلمين شفاءً لا يغادر سقمًا", "O Allah, heal our sick and all ailing Muslims with a healing that leaves no illness behind"],
    ["اللهم ارحم موتانا وموتى المسلمين واغفر لهم", "O Allah, have mercy upon our deceased and all Muslim deceased, and forgive them"],
    ["اللهم فرج هم المهمومين ونفس كرب المكروبين", "O Allah, relieve the worries of the anxious and lift the distress of the burdened"],
    ["اللهم اقضِ الدين عن المدينين ووسع أرزاقنا", "O Allah, relieve the debts of the indebted and expand our provisions"],
    ["اللهم انصر المستضعفين في كل مكان وكن لهم وليًا ونصيرًا", "O Allah, aid the oppressed everywhere and be their Protector and Helper"],
    ["اللهم احفظ بلاد المسلمين وأدم عليها الأمن والإيمان", "O Allah, protect the lands of Muslims and sustain them in peace and faith"],
    ["اللهم وفقنا لما تحب وترضى من القول والعمل", "O Allah, guide us to every word and deed that You love and are pleased with"],
    ["اللهم اصرف عنا السوء بما شئت وكيف شئت", "O Allah, avert harm from us however You will"],
    ["اللهم ارزقنا القناعة والرضا والسكينة", "O Allah, grant us contentment, acceptance, and serene tranquility"],
    ["اللهم إني أسألك البركة في كل خطوة أخطوها", "O Allah, I ask You for blessings in every step I take"],
    ["يا الله، املأ قلبي بنورك ورضاك", "O Allah, fill my heart with Your light and Your pleasure"],
    ["يا رحمن، ارحمني برحمتك التي وسعت كل شيء", "O Ar-Rahman (Most Gracious), show me mercy through Your all-encompassing grace"],
    ["يا رحيم، الطف بي وبأهلي برحمتك الواسعة", "O Ar-Rahim (Most Merciful), be gentle with me and my family in Your vast mercy"],
    ["يا ملك، دبر لي أمري فإني لا أحسن التدبير", "O Al-Malik (The Sovereign), manage my affairs, for I know not how to manage them best"],
    ["يا قدوس، طهر قلبي وروحي من كل شائبة", "O Al-Quddus (The Most Holy), purify my heart and soul from every blemish"],
    ["يا سلام، أنزل السكينة والسلام على قلبي وبيتي", "O As-Salam (Source of Peace), send tranquility and peace upon my heart and home"],
    ["يا مؤمن، آمن روعي وطمئن نفسي بذكرك", "O Al-Mu'min (Giver of Security), calm my fears and reassure my soul with Your remembrance"],
    ["يا مهيمن، احفظني بعينك التي لا تنام", "O Al-Muhaymin (The Guardian), protect me with Your watchful care that never sleeps"],
    ["يا عزيز، أعزني بطاعتك ولا تذلني بمعصيتك", "O Al-Aziz (The Almighty), honor me through obedience to You and never humiliate me through sin"],
    ["يا جبار، اجبر كسري وضعفي برحمتك", "O Al-Jabbar (The Restorer), mend my brokenness and weakness with Your mercy"],
    ["يا متكبر، اجعل قلبي متواضعًا خاشعًا لجلالك", "O Al-Mutakabbir (The Supreme), keep my heart humble and reverent before Your majesty"],
    ["يا خالق، أصلح نفسي وخلقي كما أحسنت خلقي", "O Al-Khaliq (The Creator), beautify my character as You have perfected my creation"],
    ["يا بارئ، عافني في جسدي وروحي", "O Al-Bari' (The Evolver), grant sound health to my body and spirit"],
    ["يا مصور، جمل حياتي بالتقوى والإحسان", "O Al-Musawwir (The Fashioner), adorn my life with piety and excellence"],
    ["يا غفار، اغفر لي ذنوبي وإن عظمت", "O Al-Ghaffar (The Perpetual Forgiver), forgive my sins however great they may be"],
    ["يا قهار، اقهر هواي ونفسي الأمارة بالسوء", "O Al-Qahhar (The All-Prevailing), subdue my base desires and lower self"],
    ["يا وهاب، هب لي من لدنك خيرًا وبركة", "O Al-Wahhab (The Bestower), bestow upon me goodness and blessing from Yourself"],
    ["يا رزاق، ارزقني من واسع فضلك بغير حساب", "O Ar-Razzaq (The Provider), sustain me from Your vast bounty without measure"],
    ["يا فتاح، افتح لي أبواب الخير والتوفيق", "O Al-Fattah (The Opener), open for me the doors of goodness and success"],
    ["يا عليم، علمني ما ينفعني وبصرني بالحق", "O Al-Alim (The All-Knowing), teach me what benefits me and grant me clarity of truth"],
    ["يا قابض، اقبض قلبي عن التعلق بغيرك", "O Al-Qabid (The Withholder), detach my heart from clinging to anything besides You"],
    ["يا باسط، ابسط لي في رزقي وعافيتي وصدري", "O Al-Basit (The Expander), expand my provision, my well-being, and my chest"],
    ["يا خافض، اخفض جناح الذل والخشوع في قلبي لك", "O Al-Khafid (The Abaser), place humility and reverence for You in my heart"],
    ["يا رافع، ارفع ذكري وقدري بطاعتك", "O Ar-Rafi' (The Exalter), elevate my rank and honor through obedience to You"],
    ["يا معز، أعز الإسلام والمسلمين بعزك", "O Al-Mu'izz (The Bestower of Honor), honor Islam and the Muslims by Your might"],
    ["يا مذل، اكفني شر من أراد بي سوءًا", "O Al-Mudhill (The Humiliator), protect me from whoever intends harm against me"],
    ["يا سميع، اسمع دعائي ونجواي واستجب لي", "O As-Sami' (The All-Hearing), hear my call and private plea and answer me"],
    ["يا بصير، أنت ترى حالي فاكتب لي الخير حيث كان", "O Al-Basir (The All-Seeing), You see my state, so decree goodness for me wherever it lies"],
    ["يا حكم، احكم لي بالعدل والرضا في كل أمر", "O Al-Hakam (The Judge), decree justice and contentment for me in every matter"],
    ["يا عدل، ألهمني العدل والإنصاف في القول والعمل", "O Al-Adl (The Utterly Just), inspire me with fairness and justice in word and deed"],
    ["يا لطيف، الطف بي فيما جرت به المقادير", "O Al-Latif (The Subtle and Kind), be gentle with me in all that You decree"],
    ["يا خبير، أنت أعلم بمصلحتي فاختر لي ولا تخيرني", "O Al-Khabir (The All-Aware), You know what is best for me, so choose for me"],
    ["يا حليم، عاملني بحلمك وعفوك لا بعملي وتقصيري", "O Al-Halim (The Forbearing), treat me with Your forbearance and pardon, not my shortcomings"],
    ["يا عظيم، املأ قلبي بتعظيمك وإجلالك", "O Al-Azim (The Magnificent), fill my heart with awe and veneration of You"],
    ["يا غفور، تجاوز عن زلاتي وهفواتي", "O Al-Ghafur (The Most Forgiving), overlook my slips and mistakes"],
    ["يا شكور، تقبل يسير عملي وضاعف لي أجره", "O Ash-Shakur (The Appreciative), accept my modest deeds and multiply their reward"],
    ["يا علي، اجعل همتي عالية في طلب رضاك", "O Al-Aliyy (The Most High), make my aspiration lofty in seeking Your pleasure"],
    ["يا كبير، هون علي كل كبير من هموم الدنيا", "O Al-Kabir (The Most Great), make every heavy worldly worry light upon me"],
    ["يا حفيظ، احفظني وأحبتي من كل مكروه وسوء", "O Al-Hafiz (The Preserver), safeguard me and my loved ones from every harm"],
    ["يا مقيت، بارك لي في قوتي وعافيتي ورزقي", "O Al-Muqit (The Sustainer), bless my strength, vitality, and sustenance"],
    ["يا حسيب، حاسبني حسابًا يسيرًا يوم ألقاك", "O Al-Hasib (The Reckoner), grant me an easy reckoning on the Day I meet You"],
    ["يا جليل، ارزقني هيبتك وتوقير حدودك", "O Al-Jalil (The Majestic), grant me reverence for You and respect for Your limits"],
    ["يا كريم، أكرمني بعطائك وفضلك في الدارين", "O Al-Karim (The Most Generous), honor me with Your generosity in both worlds"],
    ["يا رقيب، ارزقني مراقبتك في السر والعلن", "O Ar-Raqib (The Watchful), grant me mindfulness of You in private and public"],
    ["يا مجيب، أجب دعائي وحقق رجائي بخير", "O Al-Mujib (The Responsive), answer my prayers and fulfill my hopes with good"],
    ["يا واسع، وسع علي من فضلك ورحمتك", "O Al-Wasi' (The All-Encompassing), expand Your bounty and mercy upon me"],
    ["يا حكيم، ارزقني الحكمة وحسن التدبير", "O Al-Hakim (The All-Wise), grant me wisdom and sound judgment"],
    ["يا ودود، ارزقني ودك وود عبادك الصالحين", "O Al-Wadud (The Most Loving), grant me Your love and the affection of Your righteous servants"],
    ["يا مجيد، أتمم علي نعمتك وأحسن خاتمتي", "O Al-Majid (The Most Glorious), complete Your favor upon me and beautify my ending"],
    ["يا باعث، ابعثني يوم القيامة آمنًا مطمئنًا", "O Al-Ba'ith (The Resurrector), raise me on the Day of Resurrection safe and serene"],
    ["يا شهيد، اشهد لي بالخير والإيمان يوم لقائك", "O Ash-Shahid (The Witness), bear witness to my faith and goodness on the Day I meet You"],
    ["يا حق، أرني الحق حقًا وارزقني اتباعه", "O Al-Haqq (The Absolute Truth), show me truth as truth and grant me to follow it"],
    ["يا وكيل، توكلت عليك فاكفني ما أهمني", "O Al-Wakil (The Trustee), I rely upon You, so suffice me in all that concerns me"],
    ["يا قوي، قوني على طاعتك وحمل أمانتك", "O Al-Qawiyy (The All-Strong), strengthen me to obey You and uphold my trusts"],
    ["يا متين، ثبت إيماني وعزيمتي على الخير", "O Al-Matin (The Firm), make my faith and resolve steadfast upon goodness"],
    ["يا ولي، تولني فيمن توليت ولا تكلني لسواك", "O Al-Waliyy (The Protecting Friend), take charge of my affairs and never leave me to another"],
    ["يا حميد، اجعل لساني رطبًا بحمدك وثنائك", "O Al-Hamid (The Praiseworthy), keep my tongue moist with Your praise"],
    ["يا محصي، بارك لي في حسناتي واعف عن سيئاتي", "O Al-Muhsi (The Accounter), bless my good deeds and pardon my faults"],
    ["يا مبدئ، بارك لي في كل بداية خير أقبل عليها", "O Al-Mubdi' (The Originator), bless every good beginning I embark upon"],
    ["يا معيد، ردني إليك ردًا جميلًا كلما غفلت", "O Al-Mu'id (The Restorer), return me gently to You whenever I grow heedless"],
    ["يا محيي، أحيِ قلبي بذكرك وتلاوة كتابك", "O Al-Muhyi (The Giver of Life), revive my heart with Your remembrance and Your Book"],
    ["يا مميت، أمتني على الإسلام والتوحيد الخالص", "O Al-Mumit (The Bringer of Death), let me depart this life upon pure Islam and monotheism"],
    ["يا حي، اجعل حياتي كلها في طاعتك ورضاك", "O Al-Hayy (The Ever-Living), make my entire life devoted to Your obedience and pleasure"],
    ["يا قيوم، أقم أموري كلها على الخير والاستقامة", "O Al-Qayyum (The Self-Subsisting), establish all my affairs upon goodness and uprightness"],
    ["يا واجد، أغنني بك عن كل ما سواك", "O Al-Wajid (The Finder), make You sufficient for me above all else"],
    ["يا ماجد، أنلني من كرمك ومجدك في الآخرة", "O Al-Majid (The Noble), grant me from Your nobility and grace in the Hereafter"],
    ["يا واحد، وحد قلبي على حبك والإخلاص لك", "O Al-Wahid (The One), unite my heart in love and pure devotion to You"],
    ["يا أحد، ارزقني صدق التوحيد وحسن التوكل", "O Al-Ahad (The Unique), grant me true monotheism and complete reliance upon You"],
    ["يا صمد، إليك أرفع حاجتي فأنت المقصود وحدك", "O As-Samad (The Eternal Refuge), to You alone I raise my needs"],
    ["يا قادر، يسر لي ما استصعبته نفسي", "O Al-Qadir (The All-Capable), make easy for me what my soul finds difficult"],
    ["يا مقتدر، أرني قدرتك في تيسير عسري وتفريج كربي", "O Al-Muqtadir (The All-Powerful), show Your power in easing my hardship and lifting my grief"],
    ["يا مقدم، قدمني إلى كل خير ورضوان", "O Al-Muqaddim (The Expediter), bring me forward toward every goodness and Your pleasure"],
    ["يا مؤخر، أخر عني كل شر وفتنة", "O Al-Mu'akhkhir (The Delayer), keep every harm and trial far away from me"],
    ["يا أول، اجعل رضاك أول مقاصدي وغاياتي", "O Al-Awwal (The First), make Your pleasure the foremost of my intentions"],
    ["يا آخر، اجعل آخر أيامي خير أيامي", "O Al-Akhir (The Last), make my final days the best of my days"],
    ["يا ظاهر، أظهر لي سبيل الرشد والصواب", "O Az-Zahir (The Manifest), make clear to me the path of guidance and right"],
    ["يا باطن، أصلح سريرتي وباطني كما أصلحت ظاهري", "O Al-Batin (The Hidden), purify my inner self as You have blessed my outward state"],
    ["يا والي، كن لي نصيرًا ومعينًا في كل شأن", "O Al-Wali (The Governor), be my supporter and helper in every affair"],
    ["يا متعالي، نزه قلبي عن كل ما لا يرضيك", "O Al-Muta'ali (The Most Exalted), elevate my heart above all that displeases You"],
    ["يا بر، ارزقني البر بوالدي والإحسان لخلقك", "O Al-Barr (The Source of Goodness), grant me dutifulness to my parents and kindness to Your creation"],
    ["يا تواب، اقبل توبتي ونقني من خطاياي", "O At-Tawwab (The Accepter of Repentance), accept my repentance and cleanse my sins"],
    ["يا منتقم، اكفني شر الظالمين بعدلك", "O Al-Muntaqim (The Avenger), shield me from the harm of wrongdoers by Your justice"],
    ["يا عفو، اعف عني عفوًا شاملًا يرضيك عني", "O Al-Afuww (The Pardoner), grant me complete pardon that brings Your pleasure"],
    ["يا رؤوف، أنزل رأفتك ورحمتك على قلبي", "O Ar-Ra'uf (The Most Compassionate), pour Your tenderness and compassion upon my heart"],
    ["يا مالك الملك، ارزقني الغنى بالنفس والبركة في الرزق", "O Malik Al-Mulk (Owner of Sovereignty), grant me richness of soul and blessed provision"],
    ["يا ذا الجلال والإكرام، أكرمني برضاك والجنة", "O Dhul-Jalali wal-Ikram (Lord of Majesty and Generosity), honor me with Your pleasure and Paradise"],
    ["يا مقسط، وفقني للعدل في نفسي وأهلي وعملي", "O Al-Muqsit (The Equitable), guide me to fairness with myself, my family, and my work"],
    ["يا جامع، اجمعني بأحبتي في جنات النعيم", "O Al-Jami' (The Gatherer), reunite me with my loved ones in the Gardens of Bliss"],
    ["يا غني، أغنني بحلالك وفضلك عن الناس أجمعين", "O Al-Ghaniyy (The Self-Sufficient), enrich me by Your lawful bounty over all people"],
    ["يا مغني، أغنِ قلبي بالقناعة ويدي بالكرم", "O Al-Mughni (The Enricher), enrich my heart with contentment and my hand with generosity"],
    ["يا مانع، امنع عني كل شر وسوء وبلاء", "O Al-Mani' (The Preventer), ward off from me every evil, harm, and affliction"],
    ["يا ضار، لا يضرني شيء إلا بإذنك فاحفظني برحمتك", "O Ad-Darr (The Distresser), nothing harms except by Your leave, so guard me by Your mercy"],
    ["يا نافع، انفعني وانفع بي عبادك الصالحين", "O An-Nafi' (The Benefactor), benefit me and make me a source of benefit to Your servants"],
    ["يا نور، أنر بصيرتي ودربي بنور هدايتك", "O An-Nur (The Light), illuminate my insight and my path with the light of Your guidance"],
    ["يا هادي، اهدني الصراط المستقيم ولا تضلني", "O Al-Hadi (The Guide), guide me to the straight path and never let me go astray"],
    ["يا بديع، أبدع لي في تيسير أمري ورزقي", "O Al-Badi' (The Incomparable Originator), ease my affairs and provision in wondrous ways"],
    ["يا باقي، ارزقني الباقيات الصالحات التي تبقى لي عندك", "O Al-Baqi (The Everlasting), grant me enduring righteous deeds that remain with You"],
    ["يا وارث، اجعلني من ورثة الفردوس الأعلى", "O Al-Warith (The Inheritor), make me among the inheritors of Al-Firdaws"],
    ["يا رشيد، أرشدني للصواب في كل قرار أختاره", "O Ar-Rashid (The Guide to the Right Path), direct me to what is right in every decision"],
    ["يا صبور، ارزقني الصبر الجميل والرضا بقضائك", "O As-Sabur (The Patient), grant me beautiful patience and serene acceptance of Your decree"],
    ["اللهم بارك لي في عملي واجعله خالصًا لوجهك", "O Allah, bless my work and make it sincere for Your sake"],
    ["اللهم ارزقني الإتقان والإحسان في كل عمل أقوم به", "O Allah, grant me excellence and diligence in every task I undertake"],
    ["اللهم أرني الباطل باطلًا وارزقني اجتنابه", "O Allah, show me falsehood as falsehood and grant me to avoid it"],
    ["اللهم اجعلني مباركًا أينما كنت", "O Allah, make me blessed wherever I may be"],
    ["اللهم ارزقني قلبًا شاكرًا ولسانًا ذاكرًا وبدنًا على البلاء صابرًا", "O Allah, grant me a grateful heart, a remembering tongue, and a body patient through trials"],
    ["اللهم إني أسألك نفسًا مطمئنة تؤمن بلقائك وترضى بقضائك", "O Allah, I ask You for a tranquil soul that believes in meeting You and is content with Your decree"],
    ["اللهم اجعلني مفتاحًا للخير مغلاقًا للشر", "O Allah, make me a key to goodness and a lock against evil"],
    ["اللهم ارزقني الصحبة الصالحة التي تعينني على طاعتك", "O Allah, bless me with righteous companions who help me obey You"],
    ["اللهم احفظ والديّ وبارك في أعمارهما وعافيتهما", "O Allah, protect my parents and bless their lives and well-being"],
    ["اللهم أصلح لي أهلي وذريتي واجعلهم قرة عين لي", "O Allah, rectify my family and offspring and make them the comfort of my eyes"],
    ["اللهم ارزقني حسن الظن بك في كل وقت وحين", "O Allah, grant me good thoughts of You at every moment"],
    ["اللهم لا تكلني إلى حولي وقوتي وكلني إلى حولك وقوتك", "O Allah, do not leave me to my own strength, but place me under Your might and power"],
    ["اللهم إن في تدبيرك ما يغني عن الحيل، فدبر لي أمري", "O Allah, Your planning surpasses all schemes, so arrange my affairs for me"],
    ["اللهم إني أسألك التوفيق والسداد في القول والعمل", "O Allah, I ask You for success and precision in speech and action"],
    ["اللهم اجعل صمتي فكرًا ونطقي ذكرًا ونظري عبرة", "O Allah, make my silence reflection, my speech remembrance, and my gaze a lesson"],
    ["اللهم اشرح صدري ويسر أمري واحلل عقدة من لساني", "O Allah, expand my chest, ease my affair, and untie the knot from my tongue"],
    ["اللهم ارزقني بركة الوقت وصفاء الذهن", "O Allah, grant me blessing in my time and clarity of mind"],
    ["اللهم اكفني ما أهمني وما لم أهتم له", "O Allah, suffice me in what worries me and what I have not even noticed"],
    ["اللهم يسر لي الخير حيث كان ثم رضني به", "O Allah, make good easy for me wherever it is, then make me pleased with it"],
    ["اللهم اصرف عني كل شر وظلم وحسد", "O Allah, turn away from me all evil, injustice, and envy"],
    ["اللهم حصن قلبي وبيتي بذكرك وآياتك", "O Allah, fortify my heart and home with Your remembrance and verses"],
    ["اللهم ارزقني الخشوع في الصلاة واللذة في الطاعة", "O Allah, grant me humility in prayer and delight in obedience"],
    ["اللهم أعني على صلاة الفجر وقيام الليل", "O Allah, assist me in observing Fajr prayer and standing in night prayer"],
    ["اللهم تقبل صلاتي وصيامي وصدقتي وسائر أعمالي", "O Allah, accept my prayers, fasting, charity, and all my righteous deeds"],
    ["اللهم بارك لي فيما أعطيتني وزدني من فضلك", "O Allah, bless what You have given me and increase me from Your bounty"],
    ["اللهم اجعل يدي عليا بالخير والعطاء", "O Allah, make my hand an upper hand of goodness and generosity"],
    ["اللهم ارزقني حسن الخلق ولين الجانب وطيب الكلام", "O Allah, grant me noble character, gentleness, and kind speech"],
    ["اللهم احفظ لساني من الغيبة والنميمة وفضول الكلام", "O Allah, guard my tongue from backbiting, gossip, and idle talk"],
    ["اللهم احفظ بصري وسمعي وقلبي عما حرمت", "O Allah, guard my sight, hearing, and heart from all You have forbidden"],
    ["اللهم ارزقني الحياء والعفة والستر في الدنيا والآخرة", "O Allah, grant me modesty, chastity, and covering in this world and the Hereafter"],
    ["اللهم لا تفضحني بين خلقك ولا يوم العرض عليك", "O Allah, do not expose my faults before Your creation nor on the Day I stand before You"],
    ["اللهم اكتب لي الأجر في كل تعب وسعي", "O Allah, record reward for me in every effort and endeavor"],
    ["اللهم أبدل تعبي راحة وهمي فرجًا وحزني سرورًا", "O Allah, turn my fatigue into rest, my worry into relief, and my sorrow into joy"],
    ["اللهم أنزل السكينة على قلبي عند الشدائد", "O Allah, send serenity upon my heart in times of hardship"],
    ["اللهم اجعلني من الذين لا خوف عليهم ولا هم يحزنون", "O Allah, make me among those upon whom there is no fear nor shall they grieve"],
    ["اللهم اجعلني من عبادك المحسنين المتقين", "O Allah, make me among Your righteous, God-conscious servants"],
    ["اللهم اجعلني من السابقين إلى الخيرات", "O Allah, make me among the foremost in good deeds"],
    ["اللهم ارزقني صبرًا عند البلاء وشكرًا عند الرخاء", "O Allah, grant me patience in adversity and gratitude in prosperity"],
    ["اللهم املأ بيتي مودة ورحمة وسكينة", "O Allah, fill my home with affection, mercy, and tranquility"],
    ["اللهم بارك لي في صحتي وعافيتي وقوتي", "O Allah, bless my health, wellness, and strength"],
    ["اللهم اجعل عافيتي عونًا لي على طاعتك", "O Allah, make my health an aid to me in obeying You"],
    ["اللهم اشفِ كل قلب متعب وكل جسد منهك", "O Allah, heal every weary heart and every exhausted body"],
    ["اللهم ارزقني البصيرة في الدين والفهم الصحيح", "O Allah, grant me insight in faith and sound understanding"],
    ["اللهم جنبني الفتن ما ظهر منها وما بطن", "O Allah, protect me from trials, both apparent and concealed"],
    ["اللهم ثبت قلبي إذا زاغت القلوب", "O Allah, keep my heart firm when hearts waver"],
    ["اللهم ارزقني حلاوة ذكرك في كل نفس", "O Allah, grant me the sweetness of Your remembrance with every breath"],
    ["اللهم اجعل خير أعمالي خواتيمها وخير أيامي يوم ألقاك", "O Allah, make the best of my deeds their conclusion and the best of my days the day I meet You"],
    ["اللهم ارزقني جوارك في جنات النعيم", "O Allah, grant me nearness to You in the Gardens of Bliss"],
    ["اللهم إني أسألك الجنة لي ولوالدي ولأحبتي أجمعين", "O Allah, I ask You for Paradise for myself, my parents, and all my loved ones"],
    ["اللهم أعتق رقابنا ورقاب آبائنا وأمهاتنا من النار", "O Allah, free us, our fathers, and our mothers from the Fire"],
    ["اللهم اجعل القرآن شفيعًا لنا يوم القيامة", "O Allah, make the Quran an intercessor for us on the Day of Resurrection"],
    ["اللهم اجعل الصدقة ظلًا لنا يوم القيامة", "O Allah, make charity a shade for us on the Day of Resurrection"],
    ["اللهم اكتب لنا أجر من دل على خير", "O Allah, write for us the reward of those who guide others to goodness"],
    ["اللهم اجعلنا سببًا في سعادة غيرنا وتفريج كربهم", "O Allah, make us a means of bringing joy and relief to others"],
    ["اللهم ارزقنا الصدق معك ومع أنفسنا ومع الناس", "O Allah, grant us truthfulness with You, with ourselves, and with people"],
    ["اللهم طهر قلبي من الكبر والحسد والبغضاء", "O Allah, cleanse my heart of arrogance, envy, and malice"],
    ["اللهم املأ قلبي رحمة ولينًا وتسامحًا", "O Allah, fill my heart with mercy, gentleness, and forgiveness"],
    ["اللهم أعني على كظم الغيظ والعفو عن الناس", "O Allah, help me restrain anger and pardon people"],
    ["اللهم ارزقني الرفق في كل أمر", "O Allah, grant me gentleness in every matter"],
    ["اللهم اجعلني بارًا بوالديّ في حياتهما وبعد مماتهما", "O Allah, make me dutiful to my parents in their lives and after their passing"],
    ["اللهم أقر عيني بصلاح ذريتي وهدايتهم", "O Allah, delight my eyes with the righteousness and guidance of my children"],
    ["اللهم احفظني في سفري وحضري وحلي وترحالي", "O Allah, protect me in travel and at home, wherever I stay or journey"],
    ["اللهم سخر لي الأرض ومن عليها وافتح لي أبواب رزقك", "O Allah, facilitate good for me across the earth and open Your doors of provision"],
    ["اللهم بارك لي في علمي وعملي ومالي", "O Allah, bless my knowledge, my work, and my wealth"],
    ["اللهم اصرف عني الكسل والفتور وضعف الهمة", "O Allah, keep away from me laziness, apathy, and weak resolve"],
    ["اللهم ارزقني همة عالية في الخير والعبادة", "O Allah, grant me high resolve in goodness and worship"],
    ["اللهم استجب لي ما في قلبي مما تعلم أنه خير لي", "O Allah, answer what is in my heart that You know is good for me"],
    ["اللهم اختر لي الخير حيث كان واصرف عني الشر حيث كان", "O Allah, choose good for me wherever it is and turn evil away from me wherever it is"],
    ["اللهم ارزقني التوكل الصادق واليقين التام بك", "O Allah, grant me sincere reliance and complete certainty in You"],
    ["اللهم لا تحرمني خير ما عندك بسوء ما عندي", "O Allah, do not deprive me of the good You hold because of my shortcomings"],
    ["اللهم اجعلني من الذاكرين الله كثيرًا والذاكرات", "O Allah, make me among those who remember Allah abundantly"],
    ["اللهم ارزقني قلبًا لا يغفل عن ذكرك", "O Allah, grant me a heart that never grows heedless of remembering You"],
    ["اللهم اجعل يومي هذا شاهدًا لي لا علي", "O Allah, make this day a witness in my favor, not against me"],
    ["اللهم اغمر حياتي بالبركة والرضا والتوفيق", "O Allah, immerse my life in blessing, contentment, and success"],
    ["اللهم ارزقني الفرج القريب والبشرى الجميلة", "O Allah, grant me near relief and joyful glad tidings"],
    ["اللهم تولَّ أمري ويسر عسري واشرح صدري", "O Allah, take charge of my affair, ease my difficulty, and expand my chest"],
    ["اللهم اكفني شر ما أخاف وأحذر", "O Allah, protect me from the evil of what I fear and guard against"],
    ["اللهم احفظ نعمك علي من الزوال وزدني شكرًا لها", "O Allah, preserve Your blessings upon me from fading and increase my gratitude for them"],
    ["اللهم إني أحبك فاجعلني ممن تحبهم وترضى عنهم", "O Allah, I love You, so make me among those whom You love and are pleased with"],
    ["الحمد لله على نعمة الإسلام وكفى بها نعمة", "Praise be to Allah for the blessing of Islam, and what a sufficient blessing it is"],
  ]);

  const REMINDER_DURATION_MS = 6500;
  const AUTO_ROTATE_MS = 45000;
  const TEXT_SWAP_MS = 150;

  // Fisher-Yates shuffled playback deck so all 500 Adhkar rotate cleanly without quick repeats.
  function createShuffledDeck(length) {
    const deck = Array.from({ length }, (_, i) => i);
    for (let i = deck.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  }

  let dhikrDeck = createShuffledDeck(ADHKAR.length);
  let deckCursor = 0;

  function getCurrentDhikr() {
    return ADHKAR[dhikrDeck[deckCursor]][LANG_INDEX];
  }

  function advanceDhikr() {
    deckCursor += 1;
    if (deckCursor >= dhikrDeck.length) {
      dhikrDeck = createShuffledDeck(ADHKAR.length);
      deckCursor = 0;
    }
    return getCurrentDhikr();
  }

  let isEnabled = true;
  let sessionHidden = false;
  let isExpanded = false;
  let isHovering = false;
  let isTemporaryPreview = false;

  let reminderTimerId = null;
  let rotateTimerId = null;
  let swapTimerId = null;
  let pulseTimerId = null;
  let progressAnimation = null;

  // Mount an isolated closed Shadow DOM host on documentElement.
  const host = document.createElement('div');
  host.id = 'wamda-island-host';
  host.setAttribute('data-wamda-extension', 'true');
  host.style.cssText =
    'all: initial !important; position: fixed !important; top: 0 !important; left: 0 !important; width: 0 !important; height: 0 !important; z-index: 2147483647 !important; pointer-events: none !important;';

  const shadow = host.attachShadow({ mode: 'closed' });

  const styles = document.createElement('style');
  styles.textContent = `
    :host {
      all: initial;
    }

    *,
    *::before,
    *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    .wamda-wrapper {
      position: fixed;
      top: 12px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 2147483647;
      pointer-events: none;
      display: flex;
      justify-content: center;
      align-items: flex-start;
      max-width: calc(100vw - 24px);
      font-family: ${IS_ARABIC
        ? "'Cairo', 'Tajawal', 'SF Pro Arabic', 'Segoe UI', 'Noto Sans Arabic', 'Geeza Pro', Tahoma, system-ui, sans-serif"
        : "'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Cairo', system-ui, sans-serif"};
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      transition: opacity 280ms ease, transform 380ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .wamda-wrapper.is-hidden {
      opacity: 0;
      transform: translateX(-50%) translateY(-18px) scale(0.92);
      visibility: hidden;
    }

    .wamda-pill {
      pointer-events: auto;
      position: relative;
      overflow: hidden;
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 34px;
      max-width: min(92vw, 520px);
      padding: 6px 14px;
      border-radius: 999px;
      background: rgba(16, 16, 20, 0.78);
      -webkit-backdrop-filter: blur(18px) saturate(160%);
      backdrop-filter: blur(18px) saturate(160%);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: #ffffff;
      text-align: center;
      cursor: pointer;
      user-select: none;
      -webkit-user-select: none;
      box-shadow:
        0 8px 28px rgba(0, 0, 0, 0.34),
        0 1px 2px rgba(0, 0, 0, 0.22),
        inset 0 1px 0 rgba(255, 255, 255, 0.08);
      transform-origin: top center;
      transition:
        transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1),
        padding 460ms cubic-bezier(0.34, 1.56, 0.64, 1),
        border-radius 420ms cubic-bezier(0.34, 1.56, 0.64, 1),
        border-color 300ms ease,
        background-color 300ms ease,
        box-shadow 420ms ease;
    }

    .wamda-pill::before {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: radial-gradient(
        ellipse 80% 115% at 50% 0%,
        rgba(245, 199, 107, 0.2) 0%,
        rgba(245, 199, 107, 0) 70%
      );
      opacity: 0;
      pointer-events: none;
      transition: opacity 420ms ease;
    }

    .wamda-pill:hover {
      transform: scale(1.032);
      border-color: rgba(255, 255, 255, 0.2);
      box-shadow:
        0 10px 32px rgba(0, 0, 0, 0.4),
        0 0 14px rgba(245, 199, 107, 0.08),
        inset 0 1px 0 rgba(255, 255, 255, 0.13);
    }

    .wamda-pill:active {
      transform: scale(0.985);
    }

    .wamda-pill:focus-visible {
      outline: 2px solid rgba(245, 199, 107, 0.78);
      outline-offset: 3px;
    }

    .wamda-wrapper.is-hidden .wamda-pill {
      pointer-events: none;
    }

    /* Dedicated Expanded Salawat Reminder State */
    .wamda-pill.is-expanded {
      padding: 10px 20px 14px;
      border-radius: 22px;
      background: rgba(16, 16, 20, 0.9);
      border-color: rgba(245, 199, 107, 0.46);
      transform: scale(1.02);
      animation: wamda-ambient-pulse 2.2s ease-in-out infinite;
    }

    .wamda-pill.is-expanded::before {
      opacity: 1;
    }

    .wamda-pill.is-expanded:hover {
      transform: scale(1.03);
      border-color: rgba(245, 199, 107, 0.62);
    }

    .wamda-pill.is-expanded:active {
      transform: scale(0.99);
    }

    /* Dedicated Salawat Header Badge (Visible Only in Expanded Reminder) */
    .wamda-salawat-header {
      position: relative;
      z-index: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      max-height: 0;
      opacity: 0;
      margin-bottom: 0;
      overflow: hidden;
      font-size: 11px;
      font-weight: 600;
      color: #f5c76b;
      letter-spacing: ${IS_ARABIC ? '0' : '0.02em'};
      transition:
        max-height 320ms cubic-bezier(0.34, 1.56, 0.64, 1),
        opacity 260ms ease,
        margin-bottom 320ms ease;
    }

    .wamda-pill.is-expanded .wamda-salawat-header {
      max-height: 24px;
      opacity: 1;
      margin-bottom: 4px;
    }

    /* Subtle Animated Audio Wave (When Salawat Voice Plays) */
    .wamda-audio-bars {
      display: none;
      align-items: flex-end;
      gap: 2px;
      height: 10px;
    }

    .wamda-pill.is-expanded.has-audio .wamda-audio-bars {
      display: inline-flex;
    }

    .wamda-audio-bars span {
      width: 2px;
      border-radius: 2px;
      background: #f5c76b;
      animation: wamda-wave 950ms ease-in-out infinite;
    }

    .wamda-audio-bars span:nth-child(1) {
      height: 4px;
      animation-delay: 0ms;
    }

    .wamda-audio-bars span:nth-child(2) {
      height: 9px;
      animation-delay: 180ms;
    }

    .wamda-audio-bars span:nth-child(3) {
      height: 6px;
      animation-delay: 360ms;
    }

    /* Main Content Row */
    .wamda-row {
      position: relative;
      z-index: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 9px;
      max-width: 100%;
    }

    /* Golden Wamda Spark Dot */
    .wamda-spark {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      flex-shrink: 0;
      background: #f5c76b;
      box-shadow:
        0 0 7px rgba(245, 199, 107, 0.9),
        0 0 14px rgba(245, 199, 107, 0.35);
      animation: wamda-spark-breathe 3.6s ease-in-out infinite;
      transition:
        width 360ms cubic-bezier(0.34, 1.56, 0.64, 1),
        height 360ms cubic-bezier(0.34, 1.56, 0.64, 1),
        transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1),
        box-shadow 300ms ease;
    }

    .wamda-spark.is-pulsing {
      transform: scale(1.55);
      box-shadow:
        0 0 12px rgba(245, 199, 107, 1),
        0 0 24px rgba(245, 199, 107, 0.72);
    }

    .wamda-pill.is-expanded .wamda-spark {
      width: 9px;
      height: 9px;
      background: #ffe3a3;
      box-shadow:
        0 0 10px rgba(245, 199, 107, 1),
        0 0 22px rgba(245, 199, 107, 0.68);
    }

    /* Dhikr / Salawat Text */
    .wamda-text {
      font-size: 13px;
      font-weight: 500;
      line-height: 1.48;
      color: #ffffff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: min(76vw, 440px);
      opacity: 1;
      transform: translateY(0);
      transition:
        opacity 150ms ease,
        transform 180ms ease,
        font-size 320ms ease;
    }

    .wamda-text.is-swapping {
      opacity: 0;
      transform: translateY(-4px);
    }

    .wamda-pill.is-expanded .wamda-text {
      font-size: 14.5px;
      font-weight: 600;
      color: #fffdf8;
      white-space: normal;
      overflow: visible;
      text-overflow: clip;
      max-width: min(84vw, 460px);
      text-shadow: 0 0 18px rgba(245, 199, 107, 0.26);
    }

    /* Quick Hide Button (Hover-Only in Idle State) */
    .wamda-close {
      appearance: none;
      -webkit-appearance: none;
      border: 0;
      background: transparent;
      color: rgba(255, 255, 255, 0.65);
      width: 0;
      height: 18px;
      margin-inline-start: -9px;
      padding: 0;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-family: inherit;
      font-size: 14px;
      line-height: 1;
      cursor: pointer;
      opacity: 0;
      overflow: hidden;
      pointer-events: none;
      flex-shrink: 0;
      transition:
        width 220ms cubic-bezier(0.22, 1, 0.36, 1),
        margin-inline-start 220ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 180ms ease,
        background-color 180ms ease,
        color 180ms ease;
    }

    .wamda-pill:not(.is-expanded):hover .wamda-close,
    .wamda-pill:not(.is-expanded):focus-within .wamda-close {
      width: 18px;
      margin-inline-start: 2px;
      opacity: 0.78;
      pointer-events: auto;
    }

    .wamda-close:hover {
      background: rgba(255, 255, 255, 0.14);
      color: #ffffff;
      opacity: 1;
    }

    .wamda-close:focus-visible {
      outline: 1.5px solid rgba(245, 199, 107, 0.85);
      outline-offset: 1px;
      opacity: 1;
    }

    /* Sleek Bottom Countdown Progress Bar */
    .wamda-progress {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 2.5px;
      background: rgba(255, 255, 255, 0.06);
      opacity: 0;
      pointer-events: none;
      transition: opacity 220ms ease;
    }

    .wamda-pill.is-expanded .wamda-progress {
      opacity: 1;
    }

    .wamda-progress-fill {
      width: 100%;
      height: 100%;
      transform-origin: ${IS_ARABIC ? 'right center' : 'left center'};
      transform: scaleX(1);
      background: linear-gradient(90deg, rgba(245, 199, 107, 0.5) 0%, #f5c76b 65%, #ffe6a8 100%);
      box-shadow: 0 0 10px rgba(245, 199, 107, 0.65);
      will-change: transform;
    }

    @keyframes wamda-spark-breathe {
      0%, 100% {
        opacity: 0.85;
        transform: scale(1);
      }
      50% {
        opacity: 1;
        transform: scale(1.16);
      }
    }

    @keyframes wamda-wave {
      0%, 100% {
        transform: scaleY(0.45);
        opacity: 0.65;
      }
      50% {
        transform: scaleY(1.15);
        opacity: 1;
      }
    }

    @keyframes wamda-ambient-pulse {
      0%, 100% {
        box-shadow:
          0 12px 36px rgba(0, 0, 0, 0.45),
          0 0 22px rgba(245, 199, 107, 0.22),
          0 0 0 1px rgba(245, 199, 107, 0.16),
          inset 0 1px 0 rgba(255, 255, 255, 0.12);
      }
      50% {
        box-shadow:
          0 16px 44px rgba(0, 0, 0, 0.5),
          0 0 34px rgba(245, 199, 107, 0.38),
          0 0 0 1px rgba(245, 199, 107, 0.3),
          inset 0 1px 0 rgba(255, 255, 255, 0.16);
      }
    }

    @media (max-width: 480px) {
      .wamda-pill.is-expanded {
        padding: 10px 16px 14px;
      }

      .wamda-pill.is-expanded .wamda-text {
        font-size: 13.5px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .wamda-wrapper,
      .wamda-pill,
      .wamda-spark,
      .wamda-text,
      .wamda-close,
      .wamda-audio-bars span {
        transition-duration: 120ms !important;
        animation: none !important;
      }
    }
  `;

  const wrapper = document.createElement('div');
  wrapper.className = 'wamda-wrapper is-hidden';

  const pill = document.createElement('div');
  pill.className = 'wamda-pill';
  pill.setAttribute('dir', I18N.dir);
  pill.setAttribute('lang', I18N.lang);
  pill.setAttribute('role', 'button');
  pill.setAttribute('tabindex', '0');
  pill.setAttribute('aria-live', 'polite');
  pill.setAttribute('aria-label', I18N.pillIdleLabel);

  const salawatHeader = document.createElement('div');
  salawatHeader.className = 'wamda-salawat-header';

  const salawatLabel = document.createElement('span');
  salawatLabel.textContent = I18N.salawatBadge;

  const audioBars = document.createElement('span');
  audioBars.className = 'wamda-audio-bars';
  audioBars.setAttribute('aria-hidden', 'true');
  audioBars.append(
    document.createElement('span'),
    document.createElement('span'),
    document.createElement('span')
  );

  salawatHeader.append(salawatLabel, audioBars);

  const row = document.createElement('div');
  row.className = 'wamda-row';

  const spark = document.createElement('span');
  spark.className = 'wamda-spark';
  spark.setAttribute('aria-hidden', 'true');

  const textEl = document.createElement('span');
  textEl.className = 'wamda-text';
  textEl.textContent = getCurrentDhikr();

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'wamda-close';
  closeBtn.setAttribute('aria-label', I18N.hideLabel);
  closeBtn.setAttribute('title', I18N.hideTitle);
  closeBtn.textContent = '×';

  const progressTrack = document.createElement('div');
  progressTrack.className = 'wamda-progress';
  progressTrack.setAttribute('aria-hidden', 'true');

  const progressFill = document.createElement('div');
  progressFill.className = 'wamda-progress-fill';
  progressTrack.appendChild(progressFill);

  row.append(spark, textEl, closeBtn);
  pill.append(salawatHeader, row, progressTrack);
  wrapper.appendChild(pill);
  shadow.append(styles, wrapper);
  document.documentElement.appendChild(host);

  // Guard against aggressive SPAs that clear or replace children of documentElement.
  const remountObserver = new MutationObserver(() => {
    if (!host.isConnected && document.documentElement) {
      document.documentElement.appendChild(host);
    }
  });
  remountObserver.observe(document.documentElement, { childList: true });

  window.addEventListener('pageshow', () => {
    if (!host.isConnected && document.documentElement) {
      document.documentElement.appendChild(host);
    }
    updateVisibility();
  });

  function updateVisibility() {
    const inFullscreen = Boolean(document.fullscreenElement);
    const shouldShow = !inFullscreen && (isTemporaryPreview || (isEnabled && !sessionHidden));

    requestAnimationFrame(() => {
      wrapper.classList.toggle('is-hidden', !shouldShow);
    });
  }

  function pulseSpark() {
    clearTimeout(pulseTimerId);
    spark.classList.add('is-pulsing');
    pulseTimerId = setTimeout(() => {
      spark.classList.remove('is-pulsing');
    }, 280);
  }

  function transitionText(nextText) {
    clearTimeout(swapTimerId);
    textEl.classList.add('is-swapping');
    swapTimerId = setTimeout(() => {
      textEl.textContent = nextText;
      requestAnimationFrame(() => {
        textEl.classList.remove('is-swapping');
      });
    }, TEXT_SWAP_MS);
  }

  function cycleDhikr({ feedback = false } = {}) {
    if (isExpanded) return;
    transitionText(advanceDhikr());
    if (feedback) {
      pulseSpark();
    }
  }

  function stopProgressAnimation() {
    if (progressAnimation) {
      progressAnimation.cancel();
      progressAnimation = null;
    }
  }

  function notifyStopSalawatAudio() {
    try {
      void chrome.runtime.sendMessage({ type: 'WAMDA_STOP_SALAWAT_AUDIO' }).catch(() => {});
    } catch {
      // Ignore if extension context was reloaded.
    }
  }

  function collapseReminder({ stopAudio = false } = {}) {
    clearTimeout(reminderTimerId);
    reminderTimerId = null;
    stopProgressAnimation();

    if (stopAudio) {
      notifyStopSalawatAudio();
    }

    if (!isExpanded) return;
    isExpanded = false;
    pill.classList.remove('is-expanded', 'has-audio');
    pill.setAttribute('aria-label', I18N.pillIdleLabel);
    transitionText(getCurrentDhikr());

    if (isTemporaryPreview) {
      isTemporaryPreview = false;
      updateVisibility();
    }
  }

  function triggerSalawatReminder({ isTest = false, withAudio = false, forceOverlay = false } = {}) {
    if (document.fullscreenElement) return;

    if (isTest) {
      sessionHidden = false;
      if (!isEnabled) {
        isTemporaryPreview = true;
      }
    } else if (sessionHidden) {
      return;
    } else if (!isEnabled) {
      if (!forceOverlay) return;
      isTemporaryPreview = true;
    }

    clearTimeout(reminderTimerId);
    clearTimeout(swapTimerId);
    stopProgressAnimation();

    isExpanded = true;
    textEl.classList.remove('is-swapping');
    textEl.textContent = I18N.salawatText;
    pill.setAttribute('aria-label', I18N.pillExpandedLabel);
    pill.classList.toggle('has-audio', Boolean(withAudio));

    updateVisibility();

    requestAnimationFrame(() => {
      pill.classList.add('is-expanded');
      pulseSpark();

      progressAnimation = progressFill.animate(
        [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }],
        {
          duration: REMINDER_DURATION_MS,
          easing: 'linear',
          fill: 'forwards',
        }
      );
    });

    reminderTimerId = setTimeout(() => {
      collapseReminder({ stopAudio: false });
    }, REMINDER_DURATION_MS);
  }

  function startAutoRotate() {
    clearInterval(rotateTimerId);
    rotateTimerId = setInterval(() => {
      if (
        document.visibilityState === 'visible' &&
        isEnabled &&
        !sessionHidden &&
        !isExpanded &&
        !isHovering
      ) {
        cycleDhikr({ feedback: false });
      }
    }, AUTO_ROTATE_MS);
  }

  // Interactive Event Listeners
  pill.addEventListener('mouseenter', () => {
    isHovering = true;
  });

  pill.addEventListener('mouseleave', () => {
    isHovering = false;
  });

  pill.addEventListener('click', (event) => {
    if (event.target === closeBtn) return;

    if (isExpanded) {
      collapseReminder({ stopAudio: true });
    } else {
      cycleDhikr({ feedback: true });
    }
  });

  pill.addEventListener('keydown', (event) => {
    if (event.target === closeBtn) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (isExpanded) {
        collapseReminder({ stopAudio: true });
      } else {
        cycleDhikr({ feedback: true });
      }
    } else if (event.key === 'Escape' && isExpanded) {
      event.preventDefault();
      collapseReminder({ stopAudio: true });
    }
  });

  closeBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    sessionHidden = true;
    isTemporaryPreview = false;
    collapseReminder({ stopAudio: true });
    updateVisibility();
  });

  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement && isExpanded) {
      collapseReminder({ stopAudio: true });
    }
    updateVisibility();
  });

  function applySettings(settings) {
    if (!settings || typeof settings.enabled !== 'boolean') return;

    const wasEnabled = isEnabled;
    isEnabled = settings.enabled;

    if (!isEnabled) {
      isTemporaryPreview = false;
      collapseReminder({ stopAudio: true });
    } else if (!wasEnabled) {
      sessionHidden = false;
    }

    updateVisibility();
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!message || typeof message.type !== 'string') return undefined;

    if (message.type === 'WAMDA_SETTINGS_UPDATED') {
      applySettings(message.settings);
      sendResponse({ ok: true });
      return undefined;
    }

    if (message.type === 'WAMDA_TRIGGER_REMINDER') {
      triggerSalawatReminder({
        isTest: Boolean(message.isTest),
        withAudio: Boolean(message.withAudio),
        forceOverlay: Boolean(message.forceOverlay),
      });
      sendResponse({ ok: true });
      return undefined;
    }

    return undefined;
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local') return;
    if ('enabled' in changes && typeof changes.enabled.newValue === 'boolean') {
      applySettings({ enabled: changes.enabled.newValue });
    }
  });

  async function init() {
    try {
      const stored = await chrome.storage.local.get({ enabled: true });
      isEnabled = typeof stored.enabled === 'boolean' ? stored.enabled : true;
    } catch {
      isEnabled = true;
    }

    updateVisibility();
    startAutoRotate();
  }

  void init();
})();
