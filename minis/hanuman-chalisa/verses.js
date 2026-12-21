// Each | separates the two corresponding lines. Notes are paraphrases, never quotations.
// "source" lists the episode and line range in the working transcripts. A dash marks
// an editorial reading of the verse where the conversation skips or merges lines.
const chalisa = [];
function verse(art, text, roman, english, hindi, enNote, hiNote, source) {
  const lines = [text, roman, english, hindi].map(pair => pair.split('|'));
  chalisa.push({art, lines, notes: [enNote, hiNote], source});
}

verse('prayer',
  'श्रीगुरु चरन सरोज रज, निज मनु मुकुरु सुधारि।|बरनऊँ रघुबर बिमल जसु, जो दायकु फल चारि॥',
  'Shri Guru charan saroj raj, nij manu mukuru sudhaari,|Baranaun Raghubar bimal jasu, jo daayaku phal chaari.',
  'With dust from my teacher’s lotus feet, I polish the mirror of my mind.|I sing the pure glory of Rama, who grants life’s four fruits.',
  'गुरु के कमल जैसे चरणों की धूल से मैं अपने मन का दर्पण साफ़ करता हूँ।|मैं श्रीराम का निर्मल यश गाता हूँ, जिससे धर्म, अर्थ, काम और मोक्ष मिलते हैं।',
  'How can dust clean a mirror? Think of a tarnished brass plate rubbed bright with fine earth. A teacher’s guidance can clear the mind just as gently. The four fruits are right conduct, prosperity, fulfilment and liberation.',
  'धूल से दर्पण कैसे साफ़ होगा? याद कीजिए, पीतल के बर्तन को महीन मिट्टी से माँजने पर वह कैसे चमक उठता है। गुरु के मार्गदर्शन में मन की मैल भी ऐसे ही उतरती है।', '1:75-101');

verse('scribe',
  'बुद्धिहीन तनु जानिके, सुमिरौं पवन-कुमार।|बल बुद्धि बिद्या देहु मोहिं, हरहु कलेस बिकार॥',
  'Buddhiheen tanu jaanike, sumiraun Pavan Kumaar,|Bal buddhi bidyaa dehu mohin, harahu kales bikaar.',
  'Aware of the limits of my understanding, I remember you, son of the wind.|Give me strength, discernment and learning. Lift my troubles and clear my faults.',
  'अपनी समझ को सीमित जानकर मैं पवनपुत्र का स्मरण करता हूँ।|मुझे बल, बुद्धि और विद्या दीजिए। मेरे दुख और मन के विकार दूर कीजिए।',
  'Tulsidas begins with his own limits. Think of a time when envy made it hard to admit that someone else was right. This prayer asks for the clarity to recognise that moment.',
  'तुलसीदास पहले अपनी कमी देखते हैं। कभी ईर्ष्या में किसी की सही बात भी मानना कठिन हो जाता है। उस पल अपने ही मन को पहचानने की बुद्धि यहाँ माँगी गई है।', '1:103-119');

verse('summit',
  'जय हनुमान ज्ञान गुन सागर।|जय कपीस तिहुँ लोक उजागर॥',
  'Jai Hanuman gyaan gun saagar,|Jai Kapees tihun lok ujaagar.',
  'Glory to Hanuman, an ocean of knowledge and virtue.|Glory to the lord of the vanaras, whose light reaches all three worlds.',
  'ज्ञान और गुणों के सागर हनुमान जी की जय हो।|तीनों लोकों में जिनकी कीर्ति फैली है, उन वानरों के स्वामी की जय हो।',
  'Why put knowledge and virtue side by side? A clever person can find a hundred ways to cheat. Hanuman’s integrity decides how he uses what he knows.',
  'ज्ञान के साथ गुण क्यों? चतुर इंसान बेईमानी के सौ रास्ते ढूँढ़ सकता है। हनुमान जी के गुण तय करते हैं कि उनका ज्ञान किसके काम आएगा।', '1:120-145');

verse('crossing',
  'राम दूत अतुलित बल धामा।|अंजनि पुत्र पवनसुत नामा॥',
  'Raam doot atulit bal dhaamaa,|Anjani putra Pavansut naamaa.',
  'You carry Rama’s message and hold strength beyond measure.|Born to Anjani, you are called Pavansut, son of the wind.',
  'आप श्रीराम के दूत और अतुलनीय बल के धाम हैं।|आप माता अंजनी के पुत्र हैं और पवनसुत कहलाते हैं।',
  'The first title is messenger. Even with all that strength, Hanuman introduces himself through the work Rama has entrusted to him.',
  'पहला परिचय है रामदूत। इतना बल होते हुए भी हनुमान जी अपनी पहचान उस काम से देते हैं जो श्रीराम ने उन्हें सौंपा है।', '1:161-165');

verse('guardian',
  'महाबीर बिक्रम बजरंगी।|कुमति निवार सुमति के संगी॥',
  'Mahaabeer bikram Bajrangi,|Kumati nivaar sumati ke sangi.',
  'Great hero, brave and strong as the thunderbolt.|You drive out harmful thoughts and stand beside those who choose wisely.',
  'हे महावीर, आप पराक्रमी हैं और आपका शरीर वज्र जैसा दृढ़ है।|आप बुरी बुद्धि दूर करते हैं और अच्छी समझ वालों का साथ देते हैं।',
  'The speaker imagines admitting, “I envy your success.” Saying it honestly takes courage. Once a fault has a name, we can begin to work on it.',
  'किसी से साफ़ कहना कि मुझे तुम्हारी तरक्की से ईर्ष्या होती है, साहस माँगता है। अपनी कमी पहचान लेने से ही उसे बदलने की शुरुआत होती है।', '1:179-205');

verse('prayer',
  'कंचन बरन बिराज सुबेसा।|कानन कुंडल कुंचित केसा॥',
  'Kanchan baran biraaj subesaa,|Kaanan kundal kunchit kesaa.',
  'Your complexion shines like gold and your clothing is beautiful.|Earrings adorn your ears. Your hair falls in curls.',
  'आपका रंग सोने सा दमकता है और आपकी वेशभूषा सुंदर है।|कानों में कुंडल हैं और बाल घुँघराले हैं।',
  'Pause on the details as if you were painting a portrait. The verse gives us a colour first, then the glint of an earring and the curve of a lock of hair.',
  'मानो कोई चित्र बन रहा हो। पहले सुनहरा रंग दिखता है, फिर कानों में कुंडलों की चमक और अंत में बालों की घुँघराली लटें।', '-');

verse('summit',
  'हाथ बज्र औ ध्वजा बिराजै।|काँधे मूँज जनेऊ साजै॥',
  'Haath bajra au dhvajaa biraajai,|Kaandhe moonj janeu saajai.',
  'In your hands shine the thunderbolt and the banner.|A sacred thread of munja grass rests on your shoulder.',
  'आपके हाथों में वज्र और ध्वजा शोभा पाते हैं।|आपके कंधे पर मूँज की घास का बना जनेऊ है।',
  'Among all the ornaments devotees love to give Hanuman, the speaker notices a thread of ordinary grass. It recalls the simplicity of a student’s life.',
  'भक्त हनुमान जी को मुकुट और आभूषण पहनाते हैं। यहाँ ध्यान जाता है साधारण घास के जनेऊ पर, जो उनके ब्रह्मचारी जीवन की सादगी याद दिलाता है।', '1:206-213');

verse('guardian',
  'संकर सुवन केसरीनंदन।|तेज प्रताप महा जग बंदन॥',
  'Sankar suvan Kesari nandan,|Tej prataap mahaa jag bandan.',
  'You are revered as a son of Shiva and the joy of Kesari.|The world bows before your extraordinary radiance and might.',
  'आप शंकर के सुवन और केसरी के आनंद, उनके पुत्र हैं।|आपके महान तेज और प्रताप को सारा जग नमन करता है।',
  'Anjani, the wind, Shiva and Kesari. Each name gives the singer another way to remember Hanuman, through a bond of affection.',
  'अंजनी, पवन, शिव और केसरी। हर नाम किसी आत्मीय संबंध की याद दिलाता है। केसरीनंदन में बेटे को देखकर पिता के आनंद की झलक है।', '-');

verse('meeting',
  'विद्यावान गुनी अति चातुर।|राम काज करिबे को आतुर॥',
  'Vidyaavaan guni ati chaatur,|Raam kaaj karibe ko aatur.',
  'You are learned, full of good qualities and quick to understand.|You are eager to take up Rama’s work.',
  'आप विद्वान, गुणी और बहुत चतुर हैं।|आप श्रीराम का काम करने के लिए उत्सुक रहते हैं।',
  'Listen to the rhyme of chaatur and aatur, clever and eager. Imagine a plea for help arriving at your desk. How soon do you act on it?',
  'चातुर के बाद आतुर शब्द सुनिए। मान लीजिए आपकी मेज़ पर किसी दुखी व्यक्ति की अर्ज़ी आती है। आप उसकी मदद के लिए कितनी जल्दी उठते हैं?', '1:214-235');

verse('family',
  'प्रभु चरित्र सुनिबे को रसिया।|राम लखन सीता मन बसिया॥',
  'Prabhu charitra sunibe ko rasiyaa,|Raam Lakhan Seetaa man basiyaa.',
  'You delight in hearing the stories of your Lord.|Rama, Lakshmana and Sita dwell in your heart.',
  'आपको प्रभु की कथा सुनने में बड़ा आनंद आता है।|आपके मन में श्रीराम, लक्ष्मण और सीता बसते हैं।',
  'Which conversation could keep you up for hours? A match, an election, a film? That same delight in listening is what Hanuman feels whenever someone tells Rama’s story.',
  'मैच, चुनाव या फ़िल्म, किसकी चर्चा में आपको घंटों का पता ही नहीं चलता? वही रस हनुमान जी को हर बार रामकथा सुनने में मिलता है।', '1:236-260');

verse('ring',
  'सूक्ष्म रूप धरि सियहिं दिखावा।|बिकट रूप धरि लंक जरावा॥',
  'Sookshma roop dhari Siyahin dikhaavaa,|Bikat roop dhari Lank jaraavaa.',
  'You made yourself small to appear before Sita.|You took on a fearsome form to set Lanka ablaze.',
  'आपने छोटा सा रूप धरकर सीता जी को दर्शन दिए।|फिर विकराल रूप धरकर लंका जलाई।',
  'Sita is alone in a strange garden. Imagine how different that first meeting would feel if the mighty figure who shook Lanka came thundering through the trees.',
  'अनजान वाटिका में सीता जी अकेली हैं। सोचिए, अगर लंका को हिला देने वाला विशाल रूप ही पेड़ों के बीच से उनके सामने आता, तो उस पहली भेंट का भाव कितना अलग होता।', '-');

verse('lanka',
  'भीम रूप धरि असुर सँहारे।|रामचंद्र के काज सँवारे॥',
  'Bheem roop dhari asur sanhaare,|Raamchandra ke kaaj sanvaare.',
  'In a mighty form you defeated the demons.|You brought Rama’s work to fulfilment.',
  'आपने विशाल रूप धारण करके असुरों का संहार किया।|इस तरह आपने श्रीराम के काम पूरे किए।',
  'What should someone in a position of power do when they see deliberate cruelty? The speaker sees a duty here to step in and protect those being harmed.',
  'अधिकार मिलने पर कोई जानबूझकर दूसरों को दुख देता दिखे तो क्या करें? वक्ता के अनुसार ऐसे समय अन्याय रोकना और पीड़ित की रक्षा करना उस पद की ज़िम्मेदारी है।', '1:264-266');

verse('mountain',
  'लाय सजीवन लखन जियाये।|श्रीरघुबीर हरषि उर लाये॥',
  'Laay sajeevan Lakhan jiyaaye,|Shri Raghubeer harashi ur laaye.',
  'You brought the Sanjeevani herb and revived Lakshmana.|Overjoyed, Rama drew you to his heart.',
  'आप संजीवनी बूटी लाकर लक्ष्मण जी के प्राण बचा लाए।|आनंद से भरकर श्रीराम ने आपको हृदय से लगा लिया।',
  'The distance is immense and time is running out. Everyone can explain why the herb cannot arrive in time. Hanuman sets out to bring it.',
  'रास्ता लंबा है और समय कम। सबको लग रहा है कि इतनी जल्दी बूटी लाना असंभव है। उसी घड़ी हनुमान जी उसे लाने के लिए निकल पड़ते हैं।', '1:267-272');

verse('embrace',
  'रघुपति कीन्ही बहुत बड़ाई।|तुम मम प्रिय भरतहि सम भाई॥',
  'Raghupati keenhi bahut badaai,|Tum mam priya Bharatahi sam bhaai.',
  'Rama praised you with all his heart.|“Brother, you are as dear to me as Bharata.”',
  'श्रीराम ने आपकी बहुत प्रशंसा की।|उन्होंने कहा, “भाई, तुम मुझे भरत के समान प्रिय हो।”',
  'Why Bharata? Offered the kingdom, he placed Rama’s sandals on the throne and governed on his behalf. That is the love Rama recognises in Hanuman.',
  'भरत ही क्यों? राज्य सामने था, फिर भी भरत ने सिंहासन पर राम की खड़ाऊँ रखीं और सेवक बनकर राज सँभाला। वही प्रेम राम को हनुमान में दिखाई देता है।', '1:273-292');

verse('embrace',
  'सहस बदन तुम्हरो जस गावैं।|अस कहि श्रीपति कंठ लगावैं॥',
  'Sahas badan tumharo jas gaavain,|As kahi Shripati kanth lagaavain.',
  '“A thousand mouths shall sing your praise.”|With these words, Rama, Lord of Shri, embraced you.',
  '“हज़ार मुख तुम्हारा यश गाएँगे।”|ऐसा कहकर लक्ष्मीपति श्रीराम ने आपको गले से लगा लिया।',
  'The speaker hears a blessing in Rama’s words. Each new voice that sings these lines becomes one of those thousand voices.',
  'वक्ता इन शब्दों में श्रीराम का आशीर्वाद सुनते हैं। जब भी कोई यह चौपाई गाता है तो उन हज़ारों स्वरों में एक स्वर और जुड़ जाता है।', '1:293-295');

verse('devotion',
  'सनकादिक ब्रह्मादि मुनीसा।|नारद सारद सहित अहीसा॥',
  'Sanakaadik Brahmaadi muneesaa,|Naarad Saarad sahit Aheesaa.',
  'The sages beginning with Sanaka, Brahma and the great seers sing of you.|So do Narada, Saraswati and Shesha, king of serpents.',
  'सनक आदि ऋषि, ब्रह्मा जी और बड़े मुनि आपका यश गाते हैं।|नारद, सरस्वती और नागराज शेष भी आपकी स्तुति करते हैं।',
  'The promise of a thousand voices opens into a roll call. Listen for the sage who carries music, the goddess of learning and the many-headed Shesha.',
  'पिछली चौपाई के हज़ार मुखों में अब अलग-अलग स्वर सुनाई देते हैं। वीणा लिए नारद, विद्या की देवी सरस्वती और अनेक फनों वाले शेषनाग।', '1:296-297');

verse('scribe',
  'जम कुबेर दिगपाल जहाँ ते।|कबि कोबिद कहि सके कहाँ ते॥',
  'Jam Kuber digpaal jahaan te,|Kabi kobid kahi sake kahaan te.',
  'Even Yama, Kubera and all the guardians of the directions praise you.|How could poets or scholars ever describe your glory in full?',
  'यमराज, कुबेर और सभी दिशाओं के रक्षक भी आपका गुणगान करते हैं।|फिर कवि और विद्वान आपकी पूरी महिमा कैसे कह पाएँगे?',
  'After naming so many singers, the poet pauses. However much they say, something of Hanuman will still escape their words.',
  'इतने नाम गिनाने के बाद कवि ठहरते हैं। सब मिलकर कितना भी कह लें, हनुमान जी की महिमा का कुछ अंश शब्दों से फिर भी छूट जाएगा।', '1:297-298');

verse('meeting',
  'तुम उपकार सुग्रीवहिं कीन्हा।|राम मिलाय राज पद दीन्हा॥',
  'Tum upkaar Sugreevahin keenhaa,|Raam milaay raaj pad deenhaa.',
  'You came to Sugriva’s aid.|By bringing him to Rama, you helped him regain his throne.',
  'आपने सुग्रीव पर बड़ा उपकार किया।|उन्हें राम से मिलवाकर उनका राजपद वापस दिलाया।',
  'To a frightened exile on Mount Rishyamukha, two strangers might mean danger. Hanuman goes to meet the travellers. His introduction changes Sugriva’s life.',
  'ऋष्यमूक पर्वत पर डरे हुए सुग्रीव को दो अनजान यात्रियों से खतरा लगता है। हनुमान उनसे बात करने जाते हैं। उस एक परिचय से सुग्रीव का जीवन बदल जाता है।', '1:299-300');

verse('family',
  'तुम्हरो मंत्र बिभीषन माना।|लंकेश्वर भए सब जग जाना॥',
  'Tumharo mantra Bibheeshan maanaa,|Lankeshwar bhaye sab jag jaanaa.',
  'Vibhishana took your counsel to heart.|The whole world knows how he became lord of Lanka.',
  'विभीषण ने आपकी सलाह मान ली।|वे लंका के राजा बने, यह सारा संसार जानता है।',
  'Here mantra means advice. Driven away by his own brother, Vibhishana follows Hanuman’s counsel and seeks refuge with Rama.',
  'यहाँ मंत्र का अर्थ है सलाह। अपने ही भाई से अपमानित होकर निकले विभीषण ने हनुमान जी की बात मानी और श्रीराम की शरण ली।', '1:301-309');

verse('sun',
  'जुग सहस्र जोजन पर भानू।|लील्यो ताहि मधुर फल जानू॥',
  'Jug sahasra jojan par bhaanoo,|Leelyo taahi madhur phal jaanoo.',
  'The sun shone at a vast distance in the sky.|You mistook it for a sweet fruit and swallowed it.',
  'सूर्य आकाश में बहुत दूर थे।|आपने उन्हें मीठा फल समझकर निगल लिया।',
  'See the dawn through a child’s eyes. A round orange fruit hangs just above the trees. Little Hanuman reaches for it, and suddenly the whole sky is within his grasp.',
  'बाल हनुमान की आँखों से भोर को देखिए। पेड़ों के ऊपर एक गोल, नारंगी फल टँगा दिखता है। उसे पकड़ने के लिए वे उछलते हैं और पूरा आकाश उनकी पहुँच में आ जाता है।', '-');

verse('crossing',
  'प्रभु मुद्रिका मेलि मुख माहीं।|जलधि लाँघि गए अचरज नाहीं॥',
  'Prabhu mudrikaa meli mukh maaheen,|Jaladhi laanghi gaye acharaj naaheen.',
  'You kept Rama’s signet ring safe in your mouth.|That you crossed the ocean in a leap comes as no surprise.',
  'आपने प्रभु की अँगूठी अपने मुख में रख ली।|फिर समुद्र लाँघ गए, इसमें आश्चर्य कैसा?',
  'Why does the poet sound so unsurprised? Remember how he introduced Hanuman, as the home of immeasurable strength. Now we see what those words meant.',
  'कवि को अचरज क्यों नहीं हुआ? याद कीजिए, आरंभ में ही उन्होंने हनुमान जी को अतुलित बल धामा कहा था। अब उन शब्दों का अर्थ आँखों के सामने है।', '1:324-334');

verse('mountain',
  'दुर्गम काज जगत के जेते।|सुगम अनुग्रह तुम्हरे तेते॥',
  'Durgam kaaj jagat ke jete,|Sugam anugrah tumhare tete.',
  'All the tasks in the world that seem so difficult|become easier through your grace.',
  'संसार में जितने भी कठिन काम हैं,|वे आपकी कृपा से सरल हो जाते हैं।',
  'The speaker remembers a reader who copied a long book entirely by hand. What seemed overwhelming as a whole became possible, one page at a time.',
  'वक्ता को एक पाठक याद आते हैं जिन्होंने एक लंबी पुस्तक पूरी हाथ से लिख डाली। एक साथ सोचने पर जो काम असंभव सा लगता था, वह पन्ना दर पन्ना पूरा हो गया।', '1:335-337,472-495');

verse('guardian',
  'राम दुआरे तुम रखवारे।|होत न आज्ञा बिनु पैसारे॥',
  'Raam duaare tum rakhvaare,|Hot na aagyaa binu paisaare.',
  'You stand guard at Rama’s door.|No one enters without your leave.',
  'आप श्रीराम के द्वार के रखवाले हैं।|आपकी आज्ञा के बिना वहाँ प्रवेश नहीं मिलता।',
  'Imagine arriving at this door still wearing your badge of office. Can you leave your rank outside and enter with the curiosity of a student?',
  'सोचिए, आप अपने पद का तमगा लगाकर इस द्वार तक पहुँचे हैं। क्या उसे बाहर छोड़कर एक जिज्ञासु विद्यार्थी की तरह भीतर जा सकेंगे?', '1:338-374');

verse('meeting',
  'सब सुख लहै तुम्हारी सरना।|तुम रक्षक काहू को डर ना॥',
  'Sab sukh lahai tumhaari sarnaa,|Tum rakshak kaahoo ko dar naa.',
  'Those who seek shelter in you find every joy.|With you as their protector, whom need they fear?',
  'आपकी शरण में आने वाले को सब सुख मिलते हैं।|आप रक्षक हों तो किसी से क्या डरना?',
  'Remember Sugriva living on fruit and leaves, afraid for his life. When Hanuman stands by him, the hunted exile can imagine a future again.',
  'सुग्रीव को याद कीजिए, जो जंगल में फल-पत्ते खाकर जान बचाते फिर रहे थे। हनुमान जी का साथ मिला तो उन्हें फिर से अपना भविष्य दिखाई देने लगा।', '1:375-386');

verse('summit',
  'आपन तेज सम्हारो आपै।|तीनों लोक हाँक तें काँपै॥',
  'Aapan tej samhaaro aapai,|Teenon lok haank ten kaanpai.',
  'Only you can contain your own immense power.|A single roar from you makes the three worlds tremble.',
  'अपने प्रचंड तेज को आप ही सँभाल सकते हैं।|आपकी एक हुँकार से तीनों लोक काँप उठते हैं।',
  'The speaker pictures a quiet student who once bore taunts about never fighting. That very stillness gives us a measure of the force Hanuman holds in reserve.',
  'वक्ता उस शांत विद्यार्थी की छवि दिखाते हैं जिसे कभी युद्ध न करने के ताने मिलते थे। उसकी शांति से अंदाज़ होता है कि हनुमान जी कितने बल को अपने भीतर सँभाले हुए थे।', '2:66-79');

verse('lanka',
  'भूत पिसाच निकट नहिं आवै।|महाबीर जब नाम सुनावै॥',
  'Bhoot pisaach nikat nahin aavai,|Mahaabeer jab naam sunaavai.',
  'Ghosts and malevolent spirits keep their distance|when the name of the great hero rings out.',
  'भूत और पिशाच पास नहीं आते,|जब महावीर हनुमान का नाम सुनाई देता है।',
  'The speaker also hears an everyday danger in these words, the fear created by people who act cruelly. He asks what it means to build trust in Hanuman during peaceful times too.',
  'वक्ता इन शब्दों में उन लोगों का डर भी देखते हैं जिनका व्यवहार क्रूर है। वे पूछते हैं कि जब सब ठीक चल रहा हो, तब हनुमान जी से हमारा कितना अपनापन रहता है?', '2:80-89');

verse('ring',
  'नासै रोग हरै सब पीरा।|जपत निरंतर हनुमत बीरा॥',
  'Naasai rog harai sab peeraa,|Japat nirantar Hanumat beeraa.',
  'The verse prays for illness to fade and pain to be lifted|through constant remembrance of brave Hanuman.',
  'रोग दूर हों और पीड़ा मिटे, यही प्रार्थना है,|जब हम वीर हनुमान का नाम निरंतर जपते हैं।',
  'Think of the moment Rama’s ring rests in Sita’s hand. At last she knows he has been looking for her. Imagine the relief of discovering that someone remembers you.',
  'वह पल सोचिए जब राम की अँगूठी सीता जी की हथेली में आई। उन्हें पता चला कि राम को मेरी सुध है, वे मुझे खोज रहे हैं। इस एक भरोसे से मन को कितनी ठंडक मिली होगी।', '2:111-119');

verse('devotion',
  'संकट तें हनुमान छुड़ावै।|मन क्रम बचन ध्यान जो लावै॥',
  'Sankat ten Hanuman chhudaavai,|Man kram bachan dhyaan jo laavai.',
  'Hanuman guides out of trouble those|who turn to him in thought, action and speech.',
  'हनुमान जी उन्हें संकट से उबारते हैं,|जो मन, कर्म और वचन से उनका ध्यान करते हैं।',
  'If I say I will help, do I mean it? Do I turn up? The three words ask for the same intention in the mind, on the lips and in the hands.',
  'मैंने कह दिया कि मदद करूँगा। क्या मन से ऐसा चाहता भी हूँ? क्या समय पर पहुँचा? मन, वचन और कर्म में एक ही भाव लाने की बात है।', '2:124-129');

verse('family',
  'सब पर राम तपस्वी राजा।|तिन के काज सकल तुम साजा॥',
  'Sab par Raam tapasvee raajaa,|Tin ke kaaj sakal tum saajaa.',
  'Rama, the ascetic king, rules over all.|You saw every task of his through to completion.',
  'तपस्वी राजा श्रीराम सबके स्वामी हैं।|आपने उनके सभी कार्य सँवारे।',
  'What does a forest exile teach a king? The speaker lingers on tapasvi. A ruler who has known hardship can understand the troubles of the people in his care.',
  'वनवास एक राजा को क्या सिखाता है? वक्ता तपस्वी शब्द पर ठहरते हैं। जिसने खुद कठिनाई देखी हो, वह अपनी प्रजा का दुख बेहतर समझ सकता है।', '2:140-179');

verse('prayer',
  'और मनोरथ जो कोइ लावै।|सोइ अमित जीवन फल पावै॥',
  'Aur manorath jo koi laavai,|Soi amit jeevan phal paavai.',
  'Whoever comes to you with a wish in the heart|receives the immeasurable fruit of life.',
  'जो भी मन में कोई इच्छा लेकर आपके पास आता है,|उसे जीवन का असीम फल मिलता है।',
  'What wish could have a result without limit? The speaker understands amit, immeasurable, as the lasting gift of devotion to Rama.',
  'किस इच्छा का फल असीम हो सकता है? वक्ता अमित शब्द में श्रीराम की भक्ति का संकेत देखते हैं। ऐसी भक्ति जिसका सुख किसी एक इच्छा के पूरे होने पर समाप्त नहीं होता।', '2:180-184');

verse('devotion',
  'चारों जुग परताप तुम्हारा।|है परसिद्ध जगत उजियारा॥',
  'Chaaron jug partaap tumhaaraa,|Hai parsiddh jagat ujiyaaraa.',
  'Your glory endures through all four ages.|Your fame spreads light throughout the world.',
  'चारों युगों में आपका प्रताप बना रहता है।|आपकी कीर्ति संसार भर में प्रकाश फैलाती है।',
  'The poem opens out from one person’s wish to a span of four ages. The speaker pictures Hanuman still at work, wherever there are lives to touch.',
  'एक व्यक्ति की इच्छा से बात अचानक चार युगों तक फैल जाती है। वक्ता की भावना है कि जहाँ भी जीवन है, वहाँ हनुमान जी का काम आज भी चल रहा है।', '2:184-191');

verse('guardian',
  'साधु संत के तुम रखवारे।|असुर निकंदन राम दुलारे॥',
  'Saadhu sant ke tum rakhvaare,|Asur nikandan Raam dulaare.',
  'You watch over sages and saints.|You vanquish demons and are dearly loved by Rama.',
  'आप साधु-संतों की रक्षा करते हैं।|आप असुरों का नाश करने वाले और श्रीराम के दुलारे हैं।',
  'What makes Hanuman so dear to Rama? The speaker finds the answer in the first line. A hero is someone willing to stand between a vulnerable person and danger.',
  'हनुमान जी राम के दुलारे क्यों हैं? वक्ता को उत्तर पहली पंक्ति में मिलता है। वीर वह है जो किसी असहाय व्यक्ति की रक्षा के लिए खुद खतरे के सामने खड़ा हो जाए।', '2:192-202');

verse('ring',
  'अष्ट सिद्धि नौ निधि के दाता।|अस बर दीन जानकी माता॥',
  'Ashta siddhi nau nidhi ke daataa,|As bar deen Jaanaki maataa.',
  'You can bestow the eight spiritual powers and the nine treasures.|Mother Janaki, Sita, gave you this blessing.',
  'आप आठ सिद्धियाँ और नौ निधियाँ देने में समर्थ हैं।|यह वरदान आपको माता जानकी ने दिया।',
  'In the telling here, Sita asks Hanuman what he wants. He asks for nothing. Moved by that freedom from desire, she gives him the power to give to others.',
  'इस कथा में सीता जी पूछती हैं कि तुम्हें क्या चाहिए। हनुमान जी अपने लिए कुछ नहीं माँगते। उनकी निष्कामता देखकर माँ उन्हें दूसरों को देने की शक्ति दे देती हैं।', '2:207-221');

verse('devotion',
  'राम रसायन तुम्हरे पासा।|सदा रहो रघुपति के दासा॥',
  'Raam rasaayan tumhare paasaa,|Sadaa raho Raghupati ke daasaa.',
  'You hold the life-giving elixir of devotion to Rama.|You remain forever in his service.',
  'रामभक्ति का अमृत आपके पास है।|आप सदा श्रीराम के सेवक बने रहते हैं।',
  'How does Hanuman guide someone towards Rama? The speaker imagines him seeing through every pretence until we can approach with an honest heart.',
  'हनुमान जी किसी को राम तक कैसे ले जाते हैं? वक्ता के अनुसार वे मन का छिपा हुआ छल भी पहचान लेते हैं और हमें सच्चे मन से राम के पास जाना सिखाते हैं।', '2:235-239');

verse('embrace',
  'तुम्हरे भजन राम को पावै।|जनम जनम के दुख बिसरावै॥',
  'Tumhare bhajan Raam ko paavai,|Janam janam ke dukh bisraavai.',
  'Through devotion to you, one finds Rama.|The sorrows of lifetime after lifetime fade from memory.',
  'आपका भजन करने से श्रीराम मिलते हैं।|जन्म-जन्म के दुख भूल जाते हैं।',
  'The speaker pictures an old account book. At the moment of meeting Rama, the balance of grief carried across so many lives falls to zero.',
  'कल्पना कीजिए कि जन्मों से चले आ रहे दुखों का एक बहीखाता है। वक्ता के शब्दों का भाव है कि राम को पाते ही उसका पूरा हिसाब शून्य हो जाता है।', '2:297-305');

verse('family',
  'अंत काल रघुबर पुर जाई।|जहाँ जन्म हरि-भक्त कहाई॥',
  'Ant kaal Raghubar pur jaai,|Jahaan janma Hari bhakt kahaai.',
  'At life’s end, one goes to Rama’s abode.|Wherever one is born, one is known as a devotee of Hari.',
  'जीवन के अंत में भक्त श्रीराम के धाम जाता है।|जहाँ भी जन्म लेता है, हरि का भक्त कहलाता है।',
  'Imagine arriving at Rama’s home. How would you wish to be introduced? The speaker pictures the simple welcome, “A devotee has come.”',
  'कल्पना कीजिए कि आप राम के धाम पहुँचे हैं। वहाँ आपका परिचय कैसे हो? वक्ता को यह सुनने की चाह है कि देखो, एक भक्त आया है।', '2:306-316');

verse('prayer',
  'और देवता चित्त न धरई।|हनुमत सेइ सर्व सुख करई॥',
  'Aur devataa chitta na dharai,|Hanumat sei sarva sukh karai.',
  'The heart need seek no other deity.|In serving Hanuman it finds every joy.',
  'मन को किसी और देवता की ओर भटकने की ज़रूरत नहीं।|हनुमान जी की सेवा में सारे सुख मिलते हैं।',
  'The speaker offers a worldly reading too. Think of flattering someone powerful for a small favour. What if that attention were given freely, in service?',
  'वक्ता एक रोज़मर्रा का अर्थ भी बताते हैं। छोटी सी सुविधा पाने के लिए हम किसी प्रभावशाली व्यक्ति की कितनी खुशामद करते हैं। वही ध्यान निस्वार्थ सेवा में लगे तो कैसा हो?', '2:319-326');

verse('guardian',
  'संकट कटै मिटै सब पीरा।|जो सुमिरै हनुमत बलबीरा॥',
  'Sankat katai mitai sab peeraa,|Jo sumirai Hanumat balbeeraa.',
  'Troubles pass and suffering falls away|for one who remembers the mighty, courageous Hanuman.',
  'उसके संकट कटते हैं और पीड़ा मिटती है,|जो बलवान और वीर हनुमान का स्मरण करता है।',
  'This is a refrain in spirit. The poet brings us back to the word sumirai, to remember. Let one image of Hanuman from the story return to mind.',
  'यहाँ पहले कही बात फिर लौटती है। सुमिरै यानी याद करे। थोड़ी देर ठहरकर कथा में देखी हनुमान जी की किसी एक छवि को मन में आने दीजिए।', '2:337-340');

verse('scribe',
  'जै जै जै हनुमान गोसाईं।|कृपा करहु गुरुदेव की नाईं॥',
  'Jai jai jai Hanuman Gosaain,|Kripaa karahu Gurudev ki naain.',
  'Three times I hail you, Lord Hanuman.|Show me the grace a teacher shows a pupil.',
  'हे हनुमान गोसाईं, आपकी जय, जय, जय हो।|मुझ पर गुरु के समान कृपा कीजिए।',
  'Why ask for the kindness of a teacher? A teacher can hear what a student asks for and still see that the student needs something quite different.',
  'गुरु जैसी कृपा ही क्यों? गुरु शिष्य की माँग सुनते हैं और साथ ही यह भी देखते हैं कि उस समय उसके लिए वास्तव में क्या उचित है।', '2:343-349');

verse('devotion',
  'जो सत बार पाठ कर कोई।|छूटहि बंदि महा सुख होई॥',
  'Jo sat baar paath kar koi,|Chhootahi bandi mahaa sukh hoi.',
  'Whoever recites this hymn a hundred times|is freed from bondage and finds great joy.',
  'जो इस चालीसा का सौ बार पाठ करता है,|वह बंधनों से छूटता है और बड़ा सुख पाता है।',
  'The speaker hears “a hundred times” as an invitation to return regularly. Like an audience moved to tears by a familiar scene in the Ramleela, we can know every word and still feel it afresh.',
  'वक्ता सौ बार में निरंतरता पर ज़ोर सुनते हैं। रामलीला में दर्शक जानते हैं कि आगे क्या होगा। फिर भी वनवास का दृश्य आते ही आँखें भर आती हैं। पाठ में भी हर बार ऐसा नया भाव जाग सकता है।', '2:350-363');

verse('scribe',
  'जो यह पढ़ै हनुमान चालीसा।|होय सिद्धि साखी गौरीसा॥',
  'Jo yah padhai Hanuman Chaaleesaa,|Hoy siddhi saakhee Gaureesaa.',
  'For one who reads this Hanuman Chalisa,|the hymn promises fulfilment, with Shiva, lord of Gauri, as witness.',
  'जो इस हनुमान चालीसा का पाठ करता है,|उसे सिद्धि मिलती है। इसके साक्षी गौरी के स्वामी शिव हैं।',
  'From a speeding train, trees and fields blur into a single line. The speaker compares this reading to a pilgrimage. Slow down enough to see what lies along the way.',
  'बहुत तेज़ चलती रेल से खेत और पेड़ एक लकीर जैसे दिखते हैं। वक्ता इस पाठ को तीर्थयात्रा कहते हैं। इतनी धीमी गति से चलिए कि रास्ते की सुंदरता दिखाई दे।', '2:53-64,364-367');

verse('prayer',
  'तुलसीदास सदा हरि चेरा।|कीजै नाथ हृदय महँ डेरा॥',
  'Tulsidaas sadaa Hari cheraa,|Keejai Naath hriday mahan deraa.',
  'Tulsidas is forever a servant of Hari.|O Lord, make your home in my heart.',
  'तुलसीदास सदा हरि के सेवक हैं।|हे नाथ, मेरे हृदय में अपना घर बना लीजिए।',
  'Chera means servant. The poet signs his name with that one word, then asks a deeply personal question. Will you come and stay?',
  'चेरा का अर्थ है सेवक। तुलसीदास अपने नाम के साथ यही परिचय देते हैं। फिर बड़ी आत्मीयता से कहते हैं कि अब आप यहीं मेरे हृदय में बस जाइए।', '2:368-370');

verse('family',
  'पवनतनय संकट हरन, मंगल मूरति रूप।|राम लखन सीता सहित, हृदय बसहु सुर भूप॥',
  'Pavan tanay sankat haran, mangal moorati roop,|Raam Lakhan Seetaa sahit, hriday basahu sur bhoop.',
  'Son of the wind, remover of distress, embodiment of goodness,|O lord among the gods, dwell in my heart with Rama, Lakshmana and Sita.',
  'हे पवनपुत्र, संकट हरने वाले, कल्याण की साकार मूर्ति,|हे देवों के स्वामी, राम, लक्ष्मण और सीता सहित मेरे हृदय में बसिए।',
  'The speaker smiles at this last invitation. Tulsidas has already asked Hanuman to stay. Now he adds what we say to a dear friend, “Bring the whole family.”',
  'वक्ता इस अंतिम निमंत्रण में प्यारा सा आग्रह सुनते हैं। तुलसीदास पहले हनुमान जी को बुला चुके हैं। अब जैसे किसी अपने से कहते हैं, “अकेले मत आइएगा, पूरे परिवार को साथ लाइएगा।”', '2:372-374,383');
