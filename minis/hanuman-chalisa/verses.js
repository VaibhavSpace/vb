// The two lines in each script or translation are separated by |.
// Topics, explanations and everyday examples are paired in English and Hindi.
// The source identifies an episode and its transcript lines. A dash marks a
// reflection on a verse that the conversation skips or merges with another.
const chalisa = [];
function verse(art, text, roman, english, hindi, topics, notes, examples, source) {
  const lines = [text, roman, english, hindi].map(pair => pair.split('|'));
  chalisa.push({art, lines, topics, notes, examples, source});
}

verse("prayer",
  "श्रीगुरु चरन सरोज रज, निज मनु मुकुरु सुधार।|बरनऊँ रघुबर बिमल जसु, जो दायकु फल चार।।",
  "Shri Guru charan saroj raj, nij manu mukuru sudhaar,|Baranaun Raghubar bimal jasu, jo daayaku phal chaar.",
  "With the dust of my guru’s lotus feet, I polish the mirror of my own mind.|I sing the pure glory of Rama, which brings the four fruits of life.",
  "गुरु के कमल जैसे चरणों की धूल से मैं अपने मन का दर्पण साफ़ करता हूँ।|मैं श्रीराम का निर्मल यश गाता हूँ, जिससे धर्म, अर्थ, काम और मोक्ष मिलते हैं।",
  ["Why clean a mirror with dust?", "धूल से दर्पण कैसे साफ़ होगा?"],
  ["Have you ever stood in front of a curved mirror at a fair? In one you look unusually tall, in another very short. You move from one to the next in a few seconds. What changed? The mirror. Now listen to the word nij, “my own”. Before Tulsidas says a word about Rama, he asks whether he can trust the way he sees.\n\nSaroj means lotus, raj means dust and mukur means mirror. Would you throw a handful of earth on a glass mirror to clean it? In the podcast, Eshan Mahesh asks us to picture a metal mirror instead. Rub a dull sheet of metal with fine earth, polish it patiently, and little by little you can see your face in it.\n\nNow comes a harder question. How much dust could you gather from a lotus? The poet calls the guru’s feet lotus flowers. To take their dust is to sit at the teacher’s feet with enough humility to accept correction. A teacher might help me see where jealousy has coloured my judgement. I still have to do the polishing.\n\nThink of driving with a dirty windscreen. Even on a clear road, you might miss a turn. What needs cleaning first? This is why the prayer begins with the mind. Only then does Tulsidas turn to Raghubar, Rama, and his bimal jas, a reputation without a stain.\n\nWhat are the four fruits? Dharma is the right way to live. Artha is the means to support life. Kama is the fulfilment of desire. Moksha is freedom from bondage. Mahesh asks us to notice the contradiction in hurting people all day, then sitting down to pray for all four blessings.", "मेले में कभी ऐसे शीशों के सामने खड़े हुए हैं जिनमें कहीं आप बहुत लंबे दिखते हैं और कहीं बहुत छोटे? दो कदम चलने में आपकी लंबाई तो बदली नहीं। फिर बदला क्या? दर्पण। अब दोहे का एक शब्द सुनिए, ‘निज’। तुलसीदास जी राम की बात करने से पहले अपने ही मन का दर्पण देखते हैं।\n\n‘सरोज’ यानी कमल, ‘रज’ यानी धूल और ‘मुकुर’ यानी दर्पण। अब आपसे कोई कहे कि शीशा साफ़ करना है, तो क्या आप बाहर से मिट्टी लाकर उस पर डाल देंगे? ईशान महेश यहाँ धातु के पुराने दर्पण की मिसाल देते हैं। धातु को महीन मिट्टी या रेत से माँजते थे। धीरे-धीरे सतह इतनी चमक उठती थी कि उसमें अपना चेहरा दिखने लगता था।\n\nअब एक और सवाल। कमल पर भला कितनी धूल मिलेगी? गुरु के चरण कमल जैसे हैं, तो उनकी रज कहाँ से लाएँ? यहीं से बात भीतर की ओर मुड़ती है। गुरु के पास बैठकर इतनी विनम्रता से सीखना कि वे मेरी ईर्ष्या या मेरा कपट दिखाएँ, तो मैं उसे मान सकूँ। फिर अपनी उस आदत को बदलूँ। यही मन के दर्पण को माँजना है।\n\nमान लीजिए आप गाड़ी चला रहे हैं। सड़क बिल्कुल साफ़ है, लेकिन सामने के शीशे पर मैल जमी है। मोड़ कैसे दिखेगा? पहले शीशा साफ़ करना पड़ेगा। उसी तरह ‘रघुबर’ यानी श्रीराम का ‘बिमल जसु’ गाने से पहले कवि अपने देखने का ढंग सुधारते हैं। ‘बिमल’ यानी जिसमें कोई मैल न हो।\n\n‘फल चार’ क्या हैं? धर्म यानी उचित आचरण, अर्थ यानी जीवन चलाने के साधन, काम यानी इच्छाओं की पूर्ति और मोक्ष यानी बंधनों से मुक्ति। ईशान महेश पूछते हैं कि दिन भर किसी का हक़ मारें और शाम को भगवान के सामने बैठकर चारों फल माँगें, तो भक्ति में निष्कपटता कहाँ रही?"],
  ["A colleague gets the promotion you wanted. Your first thought is that someone must have favoured them. A teacher asks, “If your name had been announced, would you have doubted the decision as quickly?” You can still examine whether it was fair. Now you can also see your own disappointment in the reflection.", "जिस पद की आपको चाह थी, वह आपके साथी को मिला। मन ने तुरंत कहा, “ज़रूर सिफ़ारिश लगी होगी।” गुरु पूछते हैं, “इसी जगह तुम्हारा नाम आता, तब भी इतनी जल्दी शक करते?” फ़ैसला सही था या गलत, इसकी जाँच अब भी हो सकती है। फ़र्क इतना है कि अब आपको अपनी निराशा भी दिखाई दे रही है।"],
  "1:64-101");

verse("scribe",
  "बुद्धिहीन तनु जानिके, सुमिरौं पवन-कुमार।|बल बुद्धि बिद्या देहु मोहिं, हरहु कलेस बिकार॥",
  "Buddhiheen tanu jaanike, sumiraun Pavan Kumaar,|Bal buddhi bidyaa dehu mohin, harahu kales bikaar.",
  "Aware of the limits of my understanding, I remember you, son of the wind.|Give me strength, discernment and learning. Lift my troubles and clear my faults.",
  "अपनी समझ को सीमित जानकर मैं पवनपुत्र का स्मरण करता हूँ।|मुझे बल, बुद्धि और विद्या दीजिए। मेरे दुख और मन के विकार दूर कीजिए।",
  ["Why would a poet ask for wisdom?", "इतने विद्वान कवि बुद्धि क्यों माँगते हैं?"],
  ["Tulsidas calls himself buddhihin. Whose judgement does he question first? His own. Mahesh asks us to imagine an officer who knows the rules inside out. An applicant’s papers are in order. The officer dislikes the applicant and starts looking for a reason to delay the file. All his learning is now working for his resentment.\n\nListen to the three gifts in the second line. Learning helps me understand the facts. Discernment helps me decide what is right. Strength helps me do it even when I would rather settle a score. The poet also asks Hanuman to remove the faults that could put all three gifts to the wrong use.", "तुलसीदास जी अपने लिए ‘बुद्धिहीन’ कहते हैं। सबसे पहले किसकी समझ पर सवाल उठा रहे हैं? अपनी। ईशान महेश एक अधिकारी की मिसाल देते हैं। उसे हर नियम मालूम है। सामने वाले के काग़ज़ भी पूरे हैं। पर उस आदमी से चिढ़ है, इसलिए अब वही बुद्धि उसकी फ़ाइल रोकने का बहाना ढूँढ़ रही है।\n\nदूसरी पंक्ति में तीन चीज़ें माँगी गई हैं। विद्या से तथ्य समझ में आते हैं। बुद्धि से सही निर्णय होता है। बल चाहिए उस निर्णय पर चलने के लिए, ख़ासकर तब जब मन बदला लेना चाहता हो। इसीलिए साथ में प्रार्थना भी है कि मेरे दुख और वे विकार दूर कीजिए जो इन तीनों को गलत दिशा में लगा देते हैं।"],
  ["You have to mark a paper written by a student who argued with you yesterday. Cover the name. Would the very same answer receive a different mark? That small pause is a way of asking for a clearer mind.", "कल जिस विद्यार्थी ने आपसे बहस की थी, आज उसकी कॉपी जाँचनी है। नाम ढककर वही उत्तर पढ़िए। क्या अब आप उसे अलग अंक देंगे? निर्णय के पहले इतना ठहरना भी इस प्रार्थना का अभ्यास है।"],
  "1:103-119");

verse("summit",
  "जय हनुमान ज्ञान गुन सागर।|जय कपीस तिहुँ लोक उजागर॥",
  "Jai Hanuman gyaan gun saagar,|Jai Kapees tihun lok ujaagar.",
  "Glory to Hanuman, an ocean of knowledge and virtue.|Glory to the lord of the vanaras, whose light reaches all three worlds.",
  "ज्ञान और गुणों के सागर हनुमान जी की जय हो।|तीनों लोकों में जिनकी कीर्ति फैली है, उन वानरों के स्वामी की जय हो।",
  ["Why does knowledge need a companion?", "ज्ञान के साथ गुण क्यों?"],
  ["The line calls Hanuman an ocean twice over. He has knowledge, and he has the qualities to use it well. Mahesh compares a trained intellect to a finely sharpened sword. The better the edge, the more it matters who holds it and what they intend to do.\n\nA corrupt official may understand the law exceptionally well. That is exactly how he knows where to hide a bribe. In Hanuman the same quick intelligence serves others. The second line widens the picture. The reputation of Kapees, lord of the vanaras, shines through all three worlds.", "हनुमान जी किसके सागर हैं? ज्ञान के भी और गुणों के भी। ईशान महेश पढ़ी-लिखी बुद्धि की तुलना एक ऐसी तलवार से करते हैं जिसकी धार खूब तेज़ कर दी गई है। अब सवाल है कि वह तलवार किसके हाथ में है और वह उससे क्या करेगा।\n\nकिसी भ्रष्ट अधिकारी को नियम खूब मालूम हैं। तभी तो उसे यह भी मालूम है कि रिश्वत कहाँ छिपाई जा सकती है। हनुमान जी में उसी तेज़ बुद्धि के साथ सद्गुण हैं, इसलिए उनकी समझ दूसरों के काम आती है। आगे ‘कपीस’ यानी वानरों के स्वामी की इसी कीर्ति को तीनों लोकों में फैला बताया है।"],
  ["Two accountants spot the same mistake on a pension form. One turns it into a chance to demand money. The other circles the box and shows the pensioner how to correct it. Their knowledge is identical. You can see their character in the next thirty seconds.", "दोनों बाबुओं ने पेंशन के फ़ॉर्म में एक ही गलती पकड़ी। एक ने कहा, “अब तो पैसे लगेंगे।” दूसरे ने उस खाने पर गोला बनाकर बुज़ुर्ग को समझा दिया कि क्या भरना है। जानकारी दोनों की एक थी। गुण का पता अगले आधे मिनट में चल गया।"],
  "1:120-145");

verse("crossing",
  "राम दूत अतुलित बल धामा।|अंजनि पुत्र पवनसुत नामा॥",
  "Raam doot atulit bal dhaamaa,|Anjani putra Pavansut naamaa.",
  "You carry Rama’s message and hold strength beyond measure.|Born to Anjani, you are called Pavansut, son of the wind.",
  "आप श्रीराम के दूत और अतुलनीय बल के धाम हैं।|आप माता अंजनी के पुत्र हैं और पवनसुत कहलाते हैं।",
  ["Which name comes first?", "सबसे पहला परिचय क्या है?"],
  ["Ask someone immensely powerful to introduce himself. What might he say first? Here the poet begins with two words, Ram doot. Hanuman carries a message on someone else’s behalf. Only after that do we hear that his strength is beyond comparison.\n\nMahesh sees a clue to Hanuman’s humility in that order. The task comes first. His strength is available for whatever the task requires. Then we hear two names of affection, Anjani’s son and the son of the wind. Even the strongest figure in the story is someone’s child.", "इतने बलशाली व्यक्ति से आप परिचय पूछें तो वह सबसे पहले क्या बताएगा? यहाँ शुरुआत दो शब्दों से होती है, ‘राम दूत’। किसी का संदेश लेकर आया हूँ। उसके बाद पता चलता है कि इस दूत के बल की तो किसी से तुलना ही नहीं हो सकती।\n\nईशान महेश इस क्रम में हनुमान जी की विनम्रता देखते हैं। सामने राम का काम है, और जितना बल चाहिए वह उस काम में लग जाएगा। फिर दो आत्मीय नाम आते हैं, अंजनी के पुत्र और पवनसुत। इतने बड़े वीर को कवि किसी का बेटा कहकर भी पुकारते हैं।"],
  ["Imagine what Sita needs to hear in Lanka. A stranger could spend an hour describing his strength. The news that Rama has sent him, and the ring that proves it, tell her what she has been longing to know.", "लंका में बैठी सीता जी क्या सुनना चाहती होंगी? सामने आया व्यक्ति घंटे भर अपने बल की बातें कर सकता है। लेकिन “मुझे राम ने भेजा है” और साथ में राम की अँगूठी, इनसे उन्हें उस सवाल का जवाब मिल जाता है जो इतने दिनों से मन में था।"],
  "1:161-165");

verse("guardian",
  "महाबीर बिक्रम बजरंगी।|कुमति निवार सुमति के संगी॥",
  "Mahaabeer bikram Bajrangi,|Kumati nivaar sumati ke sangi.",
  "Great hero, brave and strong as the thunderbolt.|You drive out harmful thoughts and stand beside those who choose wisely.",
  "हे महावीर, आप पराक्रमी हैं और आपका शरीर वज्र जैसा दृढ़ है।|आप बुरी बुद्धि दूर करते हैं और अच्छी समझ वालों का साथ देते हैं।",
  ["Where does courage begin?", "वीरता की ज़रूरत भीतर कब पड़ती है?"],
  ["Bajrangi evokes a body as firm as a thunderbolt. So what does this hero take on in the very next line? Kumati, the tendency to see or choose badly. Sumati is the good sense that can take its place. In the conversation, a suspicious Sugriva needs a friend who can help him examine his fear.\n\nMahesh brings that struggle closer. Suppose another person’s success makes you unhappy. It takes courage to say, even privately, “I am jealous.” As long as you insist the entire fault lies with the other person, what can a friend help you change?", "‘बजरंगी’ सुनते ही वज्र जैसा दृढ़ शरीर सामने आता है। अब अगली पंक्ति में इस वीर का सामना किससे होता है? कुमति से, यानी उस सोच से जो हमें गलत निर्णय की ओर ले जाती है। सुमति है सही समझ। बातचीत में शंका से घिरे सुग्रीव का प्रसंग आता है, जिन्हें अपना डर समझने में एक मित्र की ज़रूरत थी।\n\nईशान महेश इसे हमारे घर तक ले आते हैं। दूसरे की तरक्की देखकर मन दुखी हुआ। अकेले में भी यह मान लेना कि मुझे ईर्ष्या हो रही है, कितने साहस की बात है। जब तक सारा दोष दूसरे में दिखेगा, कोई मित्र मेरी किस आदत को बदलने में मदद कर पाएगा?"],
  ["Your friend wins a prize. You start composing a message about the judges being biased. Put the phone down. Can you name one thing your friend did well? That is a small opening for sumati.", "दोस्त को पुरस्कार मिला। आप लिखने लगे कि निर्णायकों ने पक्षपात किया है। ज़रा फ़ोन रखिए। दोस्त ने कौन सा एक काम सचमुच अच्छा किया था? उसे याद करने से सुमति के लिए थोड़ी जगह बनती है।"],
  "1:179-205");

verse("prayer",
  "कंचन बरन बिराज सुबेसा।|कानन कुंडल कुंचित केसा॥",
  "Kanchan baran biraaj subesaa,|Kaanan kundal kunchit kesaa.",
  "Your complexion shines like gold and your clothing is beautiful.|Earrings adorn your ears. Your hair falls in curls.",
  "आपका रंग सोने सा दमकता है और आपकी वेशभूषा सुंदर है।|कानों में कुंडल हैं और बाल घुँघराले हैं।",
  ["A portrait in four details", "चार संकेतों से बनता एक चित्र"],
  ["Kanchan is gold and baran is colour. The poet begins with the warmth of Hanuman’s complexion, then notices how beautifully he is dressed. In the second line the gaze moves closer. Kaanan here refers to the ears, kundal to earrings, and kunchit kes to curling hair.\n\nAfter the words about immense power, the pace changes. Try saying the line slowly enough to see each detail before the next one appears. For a few moments the poem gives you the pleasure of looking closely at a face you love.", "‘कंचन’ सोना है और ‘बरन’ रंग। पहले हनुमान जी की सुनहरी आभा दिखती है। फिर ‘सुबेसा’ कहकर कवि उनकी सुंदर वेशभूषा की ओर ध्यान ले जाते हैं। अब ज़रा पास आइए। यहाँ ‘कानन’ का अर्थ है कानों में, ‘कुंडल’ कानों के आभूषण हैं और ‘कुंचित केसा’ घुँघराले बाल।\n\nअभी तक हम उनके अपार बल की बात कर रहे थे। यहाँ पाठ की चाल बदल जाती है। एक-एक शब्द इतनी धीरे बोलकर देखिए कि अगला शब्द आने से पहले पिछला दृश्य मन में उतर जाए। जैसे किसी प्रिय चेहरे को जी भरकर देख रहे हों।"],
  ["Try drawing the verse with a child. Ask what colour to choose, what to draw beside each cheek and whether the hair should be straight. By the end the child has quietly explained most of the verse to you.", "किसी बच्चे के साथ चौपाई का चित्र बनाइए। पूछिए, कौन सा रंग उठाएँ? दोनों गालों के पास क्या बनाएँ? बाल सीधे रखें या घुँघराले? चित्र पूरा होते-होते बच्चा आपको पूरी चौपाई समझा चुका होगा।"],
  "-");

verse("summit",
  "हाथ बज्र औ ध्वजा बिराजै।|काँधे मूँज जनेऊ साजै॥",
  "Haath bajra au dhvajaa biraajai,|Kaandhe moonj janeu saajai.",
  "In your hands shine the thunderbolt and the banner.|A sacred thread of munja grass rests on your shoulder.",
  "आपके हाथों में वज्र और ध्वजा शोभा पाते हैं।|आपके कंधे पर मूँज की घास का बना जनेऊ है।",
  ["The thread on his shoulder", "कंधे पर किस चीज़ का जनेऊ है?"],
  ["The first line gives us two public signs of strength, the vajra or thunderbolt and the dhvaja or banner. The second asks us to look at something easily missed beside them, a sacred thread made of munja grass.\n\nMahesh observes how readily devotees imagine a gold crown, earrings and garlands for Hanuman. We like to offer what we find beautiful. Yet the poet takes care to name the humble material of the thread. It lets us see the discipline and simple habits of a lifelong student beneath the ornaments.", "पहली पंक्ति में हाथों का वज्र और ध्वजा दिखाई देते हैं। दोनों दूर से नज़र आते हैं। दूसरी पंक्ति में कवि कंधे की एक ऐसी चीज़ दिखाते हैं जो आसानी से छूट सकती थी। जनेऊ किसका है? मूँज का, एक तरह की घास का।\n\nईशान महेश बताते हैं कि भक्त बड़े प्रेम से हनुमान जी को सोने का मुकुट, कुंडल और मालाएँ पहनाते हैं। हमें जो सुंदर लगता है, हम वही अपने आराध्य को अर्पित करते हैं। फिर भी कवि ने जनेऊ की साधारण घास का नाम तक याद रखा। उसमें ब्रह्मचारी के संयम और सादगी की झलक मिलती है।"],
  ["You give a favourite teacher an expensive pen at a farewell. Years later you find her marking notebooks with the same inexpensive pencil. The pen tells you how much her students loved her. The pencil tells you how she lived.", "विदाई पर बच्चों ने अपनी शिक्षिका को महँगा पेन दिया। वर्षों बाद मिले तो वे उसी साधारण पेंसिल से कॉपियाँ जाँच रही थीं। पेन देखकर बच्चों के प्रेम का पता चलता है। पेंसिल देखकर शिक्षिका के स्वभाव का।"],
  "1:206-213");

verse("guardian",
  "संकर सुवन केसरीनंदन।|तेज प्रताप महा जग बंदन॥",
  "Sankar suvan Kesari nandan,|Tej prataap mahaa jag bandan.",
  "You are revered as a son of Shiva and the joy of Kesari.|The world bows before your extraordinary radiance and might.",
  "आप शंकर के सुवन और केसरी के आनंद, उनके पुत्र हैं।|आपके महान तेज और प्रताप को सारा जग नमन करता है।",
  ["Who is Kesari’s joy?", "केसरी के आनंद कौन हैं?"],
  ["Sankara is a name of Shiva. Suvan means son. The first expression honours Hanuman’s sacred connection with Shiva. The next name, Kesari Nandan, brings us into a family. Nandan is a son, one who gives joy.\n\nNotice the change in scale. A father takes delight in his child. A moment later the whole world bows to that child’s tej and prataap, his radiant presence and the power evident in his deeds. The affection of a family and the reverence of countless people fit into two short lines.", "‘संकर’ शिव का नाम है और ‘सुवन’ का अर्थ पुत्र है। पहले नाम में हनुमान जी का शिव से दिव्य संबंध याद किया गया है। फिर आता है ‘केसरीनंदन’। नंदन यानी पुत्र, जिसके होने से पिता को आनंद मिलता है।\n\nअब देखिए, दो पंक्तियों में दृश्य कितना बड़ा हो गया। एक ओर पिता अपने बेटे को देखकर प्रसन्न हैं। अगले ही पल उसी बेटे के तेज और प्रताप को सारा जग प्रणाम कर रहा है। तेज उनकी चमकती हुई उपस्थिति है और प्रताप उनके कामों से प्रकट होने वाला प्रभाव।"],
  ["A whole town gathers to honour a rescuer. Someone in the front row whispers, “That’s my son.” Everyone else has a story about his courage. His father can still picture the small hand that once held his finger.", "किसी की जान बचाने वाले वीर के सम्मान में पूरा नगर खड़ा है। पहली पंक्ति में बैठे पिता पास वाले से कहते हैं, “यह मेरा बेटा है।” सबको उस दिन की वीरता याद है। पिता को वह छोटी सी हथेली भी याद है जो कभी उनकी उँगली पकड़ती थी।"],
  "-");

verse("meeting",
  "विद्यावान गुनी अति चातुर।|राम काज करिबे को आतुर॥",
  "Vidyaavaan guni ati chaatur,|Raam kaaj karibe ko aatur.",
  "You are learned, full of good qualities and quick to understand.|You are eager to take up Rama’s work.",
  "आप विद्वान, गुणी और बहुत चतुर हैं।|आप श्रीराम का काम करने के लिए उत्सुक रहते हैं।",
  ["What comes after being clever?", "चतुर होने के बाद भी क्या बाकी है?"],
  ["Listen to the rhyme of chaatur and aatur. A man may be learned, capable and very clever. Give him a letter from someone in distress. What becomes of that letter?\n\nMahesh pictures an official who lets people plead, then tosses their applications into the bin. Now read aatur, eager. For Hanuman, knowing how to help and wanting to get up and do it go together. The work already waiting on our desk can be Ram kaj.", "‘चातुर’ के साथ तुक किसकी मिलाई? ‘आतुर’ की। कोई बड़े विद्वान हैं, गुणी भी हैं, खूब चतुर भी। अब किसी दुखी आदमी की अर्ज़ी उनके हाथ में देकर देखिए। उस अर्ज़ी का हुआ क्या?\n\nईशान महेश ऐसे अधिकारी की बात करते हैं जिसके सामने लोग गिड़गिड़ाते रहे और अर्ज़ियाँ कूड़ेदान में चली गईं। हनुमान जी में काम करने की योग्यता भी है और उसे कर देने की बेचैनी भी। अपने हिस्से की ज़िम्मेदारी निभाने में भी रामकाज मिल सकता है।"],
  ["A widow has come back three times for her pension. You spot a missing signature. You could send her home with another slip. The officer who can sign is sitting two doors away.", "पेंशन के लिए एक बुज़ुर्ग महिला तीन चक्कर लगा चुकी हैं। आप देखते हैं कि एक दस्तख़त रह गया है। फिर से कल आने को कहें? दस्तख़त करने वाले साहब तो दो कमरे छोड़कर बैठे हैं।"],
  "1:214-235");

verse("family",
  "प्रभु चरित्र सुनिबे को रसिया।|राम लखन सीता मन बसिया॥",
  "Prabhu charitra sunibe ko rasiyaa,|Raam Lakhan Seetaa man basiyaa.",
  "You delight in hearing the stories of your Lord.|Rama, Lakshmana and Sita dwell in your heart.",
  "आपको प्रभु की कथा सुनने में बड़ा आनंद आता है।|आपके मन में श्रीराम, लक्ष्मण और सीता बसते हैं।",
  ["Which story makes you forget the time?", "किस बात में समय का पता नहीं चलता?"],
  ["Think of the hours two friends can spend discussing a cricket match. They both watched it. They know who won. Why talk about it again? For the sheer pleasure of going over every ball.\n\nThat pleasure is ras. A rasiya is someone who savours it. When Rama’s deeds are being told, Hanuman wants to stay and listen. In the second line we discover who lives in his thoughts even after the storytelling ends.", "दो दोस्त घंटों क्रिकेट की बात कर सकते हैं। मैच दोनों ने देखा है। जीता कौन, यह भी मालूम है। फिर एक-एक गेंद का ज़िक्र दोबारा क्यों? उस बात में रस आता है।\n\nजिसे यह रस मिले, वह रसिया। कहीं रामकथा चल रही हो तो हनुमान जी का मन वहीं रम जाता है। दूसरी पंक्ति बताती है कि कथा समाप्त होने पर भी मन में कौन रह गए। राम, लक्ष्मण और सीता।"],
  ["At a family gathering your grandmother starts telling the story of her wedding again. Someone interrupts. You ask her to finish because you love the way her eyes light up at that one moment.", "दादी फिर अपनी शादी का किस्सा सुना रही हैं। किसी ने बीच में टोक दिया। आप कहते हैं, “दादी, फिर क्या हुआ?” आगे की बात याद है। बस उस मोड़ पर उनकी आँखों की चमक फिर देखनी है।"],
  "1:236-260");

verse("ring",
  "सूक्ष्म रूप धरि सियहिं दिखावा।|बिकट रूप धरि लंक जरावा॥",
  "Sookshma roop dhari Siyahin dikhaavaa,|Bikat roop dhari Lank jaraavaa.",
  "You made yourself small to appear before Sita.|You took on a fearsome form to set Lanka ablaze.",
  "आपने छोटा सा रूप धरकर सीता जी को दर्शन दिए।|फिर विकराल रूप धरकर लंका जलाई।",
  ["How small should a messenger be?", "संदेश देने कौन से रूप में जाएँ?"],
  ["Imagine the first meeting from Sita’s side. She is far from home in the Ashoka grove, surrounded by strangers. What would she feel if a huge figure came crashing through the branches claiming to be Rama’s friend?\n\nThe poem puts two very different forms side by side. The tiny visitor who approaches Sita can also terrify Lanka. The change tells us how closely Hanuman attends to the person in front of him.", "अशोक वाटिका का दृश्य सीता जी की ओर से देखिए। घर से दूर हैं, चारों ओर अनजाने लोग। अब पेड़ों को हिलाता हुआ कोई विशालकाय व्यक्ति आए और कहे कि मुझे राम ने भेजा है। पहले भरोसा होगा या डर लगेगा?\n\nकवि दो रूप पास-पास रखते हैं। सीता जी के पास आने के लिए नन्हा सा रूप और लंका को हिलाने के लिए विकट रूप। किसके सामने कैसे जाना है, हनुमान जी को इसका कितना ध्यान है।"],
  ["A rescuer forces open a jammed door. Inside, a little girl is hiding under a table. He puts his tools down, kneels and quietly tells her his name.", "बचाव दल का एक आदमी ज़ोर लगाकर फँसा दरवाज़ा खोलता है। अंदर मेज़ के नीचे एक बच्ची दुबकी है। वह औज़ार रख देता है, घुटनों के बल बैठता है और धीरे से अपना नाम बताता है।"],
  "-");

verse("lanka",
  "भीम रूप धरि असुर सँहारे।|रामचंद्र के काज सँवारे॥",
  "Bheem roop dhari asur sanhaare,|Raamchandra ke kaaj sanvaare.",
  "In a mighty form you defeated the demons.|You brought Rama’s work to fulfilment.",
  "आपने विशाल रूप धारण करके असुरों का संहार किया।|इस तरह आपने श्रीराम के काम पूरे किए।",
  ["When does strength become a duty?", "बल का प्रयोग कब कर्तव्य है?"],
  ["In the story, Hanuman takes a fearsome form to defeat the demons. The next line gives the purpose of his action. There was work Rama had entrusted to him.\n\nMahesh brings the question to anyone who holds authority. Suppose you know someone is deliberately hurting a weaker person. If you have the power to stop it and look away, what use is your position to the person being hurt?", "कथा में हनुमान जी भीम रूप धरकर असुरों का संहार करते हैं। अगली पंक्ति में कवि यह भी बता देते हैं कि इतना बल किस काम में लगा। श्रीराम का सौंपा हुआ काम सँवारने में।\n\nईशान महेश इस बात को अधिकार रखने वाले व्यक्ति तक लाते हैं। आपकी आँखों के सामने कोई जानबूझकर एक कमज़ोर को सता रहा है। आप उसे रोक सकते हैं। आपने मुँह फेर लिया तो उस पीड़ित के किस काम आया आपका अधिकार?"],
  ["A teacher sees older pupils taking a younger child’s lunch every day. She stops them, sits with the child and checks the next week that he can eat in peace.", "बड़े बच्चे रोज़ एक छोटे बच्चे का टिफ़िन छीन लेते हैं। अध्यापिका उन्हें रोकती हैं, बच्चे के पास बैठती हैं और अगले हफ़्ते भी पता करती हैं कि अब वह चैन से खाना खा पा रहा है या नहीं।"],
  "1:264-266");

verse("mountain",
  "लाय सजीवन लखन जियाये।|श्रीरघुबीर हरषि उर लाये॥",
  "Laay sajeevan Lakhan jiyaaye,|Shri Raghubeer harashi ur laaye.",
  "You brought the Sanjeevani herb and revived Lakshmana.|Overjoyed, Rama drew you to his heart.",
  "आप संजीवनी बूटी लाकर लक्ष्मण जी के प्राण बचा लाए।|आनंद से भरकर श्रीराम ने आपको हृदय से लगा लिया।",
  ["How much time is left?", "अब कितना समय बचा है?"],
  ["Lakshmana lies unconscious. The herb that could revive him grows far away. Count the hours needed to go, find it and return. By the time you finish explaining why the journey is impossible, more time has gone.\n\nHanuman sets out. Notice where Tulsidas ends the scene. The herb has done its work, Lakshmana lives, and a relieved elder brother draws the one who brought it close to his heart.", "लक्ष्मण जी मूर्छित पड़े हैं। जिस बूटी से प्राण बच सकते हैं, वह बहुत दूर है। वहाँ जाने, बूटी खोजने और लौटने का समय जोड़िए। हिसाब लगाने वाले बता रहे हैं कि यह हो ही नहीं सकता। इतनी देर में कुछ समय और निकल गया।\n\nहनुमान जी चल पड़ते हैं। अब देखिए, तुलसीदास जी दृश्य कहाँ पूरा करते हैं। लक्ष्मण जी को होश आ गया। बड़े भाई की जान में जान आई और उन्होंने बूटी लाने वाले को छाती से लगा लिया।"],
  ["A student’s scholarship application closes tonight. One certificate is still at school. While everyone is counting the hours until the office reopens, a classmate calls the teacher who has a scanned copy.", "छात्रवृत्ति की आख़िरी तारीख़ आज है। एक प्रमाणपत्र स्कूल में रह गया। सब हिसाब लगा रहे हैं कि दफ़्तर अब कल खुलेगा। तभी एक दोस्त उस अध्यापक को फ़ोन लगाता है जिनके पास उसकी स्कैन की हुई प्रति है।"],
  "1:267-272");

verse("embrace",
  "रघुपति कीन्ही बहुत बड़ाई।|तुम मम प्रिय भरतहि सम भाई॥",
  "Raghupati keenhi bahut badaai,|Tum mam priya Bharatahi sam bhaai.",
  "Rama praised you with all his heart.|“Brother, you are as dear to me as Bharata.”",
  "श्रीराम ने आपकी बहुत प्रशंसा की।|उन्होंने कहा, “भाई, तुम मुझे भरत के समान प्रिय हो।”",
  ["Why did Rama say “like Bharata”?", "राम ने भरत से ही तुलना क्यों की?"],
  ["Why not say “as dear as Lakshmana”? Lakshmana left home and walked into exile with Rama. To understand the comparison, look at the brother who stayed behind.\n\nBharata was offered a kingdom. He placed Rama’s sandals on the throne and lived simply while governing on his brother’s behalf. A whole kingdom was in his care and he never mistook it for his own. Think of what Rama is saying about Hanuman when he chooses Bharata’s name.", "राम यह भी तो कह सकते थे कि तुम मुझे लक्ष्मण जैसे प्रिय हो। लक्ष्मण जी घर छोड़कर उनके साथ वन में चले आए थे। फिर यहाँ भरत का नाम ही क्यों लिया?\n\nभरत जी के सामने तो अयोध्या का राजपाट रखा था। उन्होंने सिंहासन पर भैया की खड़ाऊँ रखीं, स्वयं कुटिया में रहे और उन्हीं के प्रतिनिधि बनकर राज्य सँभाला। पूरा राज्य हाथ में था, फिर भी मन में यह भाव रहा कि यह भैया का है। भरत का नाम लेकर राम ने हनुमान जी की कितनी बड़ी बड़ाई कर दी।"],
  ["Your brother falls ill and leaves you the shop keys. A year later the business has doubled. When he returns, the accounts, the earnings and his old seat are all waiting for him.", "भाई बीमार पड़े तो दुकान की चाबी आपके हाथ में दे गए। साल भर में कारोबार दोगुना हो गया। भाई लौटे तो हिसाब, कमाई और उनकी पुरानी गद्दी, सब उनके लिए तैयार थे।"],
  "1:273-292");

verse("embrace",
  "सहस बदन तुम्हरो जस गावैं।|अस कहि श्रीपति कंठ लगावैं॥",
  "Sahas badan tumharo jas gaavain,|As kahi Shripati kanth lagaavain.",
  "“A thousand mouths shall sing your praise.”|With these words, Rama, Lord of Shri, embraced you.",
  "“हज़ार मुख तुम्हारा यश गाएँगे।”|ऐसा कहकर लक्ष्मीपति श्रीराम ने आपको गले से लगा लिया।",
  ["Who are the thousand voices?", "हज़ार मुख कहाँ हैं?"],
  ["Lakshmana has just been saved and Rama has already embraced Hanuman. Now he speaks of a thousand mouths singing Hanuman’s praise and embraces him again. Why repeat the embrace? Imagine trying to thank the person who gave you your brother back.\n\nMahesh hears a blessing in Rama’s words. Centuries later, when you sit down to sing this very line, whose voice has just joined that chorus?", "लक्ष्मण जी के प्राण बचे तो राम हनुमान जी को गले लगा चुके हैं। अब कहते हैं कि हज़ारों मुख तुम्हारा यश गाएँ और फिर गले लगा लेते हैं। सोचिए, जिसने आपका भाई लौटा दिया हो, उसे एक बार धन्यवाद कहकर मन भर जाएगा?\n\nईशान महेश इसे श्रीराम का आशीर्वाद मानते हैं। अब इतने समय बाद आप बैठकर यही चौपाई गा रहे हैं। हनुमान जी का यश गाने वाले मुखों में एक मुख किसका हुआ?"],
  ["A mother tells her children about the stranger who carried her to safety in a flood. Years later, her grandchildren tell the same story. One grateful voice has become a whole family’s memory.", "बाढ़ से बचाकर ले जाने वाले अनजान आदमी की कहानी माँ ने बच्चों को सुनाई। बरसों बाद नाती-पोते भी वह किस्सा सुनाते हैं। एक की कृतज्ञता को अब पूरे परिवार की आवाज़ मिल गई।"],
  "1:293-295");

verse("devotion",
  "सनकादिक ब्रह्मादि मुनीसा।|नारद सारद सहित अहीसा॥",
  "Sanakaadik Brahmaadi muneesaa,|Naarad Saarad sahit Aheesaa.",
  "The sages beginning with Sanaka, Brahma and the great seers sing of you.|So do Narada, Saraswati and Shesha, king of serpents.",
  "सनक आदि ऋषि, ब्रह्मा जी और बड़े मुनि आपका यश गाते हैं।|नारद, सरस्वती और नागराज शेष भी आपकी स्तुति करते हैं।",
  ["Why so many names in one breath?", "इतने नाम एक साथ क्यों आए?"],
  ["Read this line with the one before it. Rama has spoken of a thousand voices. Now listen for who has come to sing. There are the sages beginning with Sanaka, Brahma, Narada, Saraswati and Shesha, lord of serpents.\n\nSarad is Saraswati, the goddess of learning and speech. Even she is among those trying to find words for Hanuman. Keep the sentence open as you turn the page.", "पिछली चौपाई से जोड़कर पढ़िए। राम ने कहा कि हज़ारों मुख तुम्हारा यश गाएँ। अब कौन-कौन गाने आए? सनक आदि ऋषि, ब्रह्मा जी, नारद जी, शारदा और अहीसा यानी सर्पों के स्वामी शेषनाग।\n\n‘सारद’ हैं माँ सरस्वती, वाणी की देवी। जिनसे बोलने की शक्ति मिलती है, वे स्वयं हनुमान जी का गुणगान करने वालों में हैं। अभी वाक्य पूरा कहाँ हुआ? अगली चौपाई भी साथ पढ़िए।"],
  ["At a beloved teacher’s farewell, the poet speaks, the singer sings and an old pupil simply folds her hands. The list of speakers tells you something about their teacher.", "प्रिय गुरुजी की विदाई में कवि कविता पढ़ते हैं, गायक गीत गाते हैं और एक पुरानी छात्रा बस हाथ जोड़ लेती है। बोलने वालों की सूची से ही गुरुजी का कुछ परिचय मिल गया।"],
  "1:296-297");

verse("scribe",
  "जम कुबेर दिगपाल जहाँ ते।|कबि कोबिद कहि सके कहाँ ते॥",
  "Jam Kuber digpaal jahaan te,|Kabi kobid kahi sake kahaan te.",
  "Even Yama, Kubera and all the guardians of the directions praise you.|How could poets or scholars ever describe your glory in full?",
  "यमराज, कुबेर और सभी दिशाओं के रक्षक भी आपका गुणगान करते हैं।|फिर कवि और विद्वान आपकी पूरी महिमा कैसे कह पाएँगे?",
  ["Can anyone finish the story?", "क्या कोई पूरा यश कह सकता है?"],
  ["Yama, Kubera and the guardians of the directions join the names on the previous page. Then comes a question. If even they cannot describe the full extent of Hanuman’s greatness, how far can a poet or scholar get?\n\nThere is something tender about a poet admitting this in the middle of his own poem. He has more to sing, even while he knows his song will leave something unsaid.", "पिछली सूची में यमराज, कुबेर और दिशाओं के रक्षक भी जुड़ गए। फिर प्रश्न आया। ये सब मिलकर भी हनुमान जी के यश का पार नहीं पा सके तो कवि और विद्वान कहाँ तक कह पाएँगे?\n\nज़रा देखिए, यह कह कौन रहे हैं। स्वयं एक कवि, अपनी रचना के बीच में। उन्हें अभी बहुत कुछ गाना है और यह भी मालूम है कि कितना ही गा लें, कुछ कहना शेष रह जाएगा।"],
  ["You write a tribute to your father. A visitor then tells you how he quietly paid her school fees for years. A whole chapter of his life was missing from your account.", "आपने पिता के बारे में बड़ी मेहनत से संस्मरण लिखा। तभी एक महिला आकर बताती हैं कि उनकी स्कूल की फ़ीस कई साल तक पिताजी भरते रहे। पिता के जीवन का यह पूरा अध्याय तो आपको मालूम ही नहीं था।"],
  "1:297-298");

verse("meeting",
  "तुम उपकार सुग्रीवहिं कीन्हा।|राम मिलाय राज पद दीन्हा॥",
  "Tum upkaar Sugreevahin keenhaa,|Raam milaay raaj pad deenhaa.",
  "You came to Sugriva’s aid.|By bringing him to Rama, you helped him regain his throne.",
  "आपने सुग्रीव पर बड़ा उपकार किया।|उन्हें राम से मिलवाकर उनका राजपद वापस दिलाया।",
  ["What if Hanuman had sent them away?", "हनुमान जी उन्हें लौटा देते तो?"],
  ["Driven away by Vali, Sugriva lives in fear on Mount Rishyamukha. Two armed strangers appear below. From where Sugriva stands, even a traveller could be someone sent to kill him.\n\nHanuman goes down to find out who they are. Suppose he had merely reported that two princes were passing through. Instead he brings Rama and Sugriva together. Tulsidas traces the return of a kingdom back to that introduction.", "बालि के डर से सुग्रीव ऋष्यमूक पर्वत पर रह रहे हैं। नीचे दो धनुषधारी दिखाई दिए। जिस पर जान का ख़तरा हो, उसे तो राहगीर भी अपने पीछे भेजे हुए लग सकते हैं।\n\nहनुमान जी पता लगाने जाते हैं। मान लीजिए लौटकर इतना ही कह देते कि दो राजकुमार हैं, रास्ते से जा रहे हैं। बात वहीं समाप्त हो जाती। उन्होंने सुग्रीव को श्रीराम से मिला दिया। तुलसीदास जी राजपद वापस मिलने का सिरा उस पहली मुलाक़ात से जोड़ते हैं।"],
  ["A tailor loses her shop. You know a school looking for someone to stitch uniforms. You take her there with a sample and introduce her to the headmistress. She gets her first order.", "एक दर्ज़ी की दुकान छूट गई। आपको मालूम है कि पास के स्कूल में वर्दियाँ सिलवानी हैं। आप उन्हें नमूने के साथ प्रधानाचार्या से मिलवा देते हैं। वहीं से उन्हें पहला काम मिलता है।"],
  "1:299-300");

verse("family",
  "तुम्हरो मंत्र बिभीषन माना।|लंकेश्वर भए सब जग जाना॥",
  "Tumharo mantra Bibheeshan maanaa,|Lankeshwar bhaye sab jag jaanaa.",
  "Vibhishana took your counsel to heart.|The whole world knows how he became lord of Lanka.",
  "विभीषण ने आपकी सलाह मान ली।|वे लंका के राजा बने, यह सारा संसार जानता है।",
  ["What was the mantra?", "विभीषण को कौन सा मंत्र मिला?"],
  ["Here mantra means counsel. Vibhishana has spoken against Ravana’s conduct and his own brother has driven him out. Can he really go to Rama’s camp and expect to be trusted?\n\nHe acts on Hanuman’s advice. Others suspect an enemy’s trick, yet Rama receives him and addresses him as the lord of Lanka. Think of the timing. The battle for Lanka has yet to be won.", "यहाँ ‘मंत्र’ का अर्थ है सलाह। विभीषण ने रावण के आचरण पर आपत्ति की और सगे भाई ने ही निकाल दिया। अब क्या सीधे राम के पास चले जाएँ? शत्रु का भाई सामने खड़ा हो तो कौन विश्वास करेगा?\n\nविभीषण हनुमान जी की बात मानकर शरण में आए। साथियों को संदेह था, फिर भी राम ने अपनाया और लंकेश कहकर सम्मान दिया। समय पर ध्यान दीजिए। अभी तो लंका जीतनी बाकी थी।"],
  ["You advise a friend to tell the truth about a costly mistake. The hardest moment is the walk to the manager’s door. Good advice asks for courage from the person who follows it.", "आपने मित्र को सलाह दी कि बड़े नुकसान की बात खुद जाकर सच-सच बता दो। सबसे कठिन हैं वे दस कदम जो उसे दफ़्तर के दरवाज़े तक चलने हैं। सलाह मानने में भी साहस लगता है।"],
  "1:301-309");

verse("sun",
  "जुग सहस्र जोजन पर भानू।|लील्यो ताहि मधुर फल जानू॥",
  "Jug sahasra jojan par bhaanoo,|Leelyo taahi madhur phal jaanoo.",
  "The sun shone at a vast distance in the sky.|You mistook it for a sweet fruit and swallowed it.",
  "सूर्य आकाश में बहुत दूर थे।|आपने उन्हें मीठा फल समझकर निगल लिया।",
  ["What did the child see at dawn?", "बालक को सुबह क्या दिखाई दिया?"],
  ["First the poet stretches our imagination across the enormous distance to the sun. Then he gives the whole sky to a child. What does little Hanuman see? A sweet fruit within reach.\n\nFor a moment hold both pictures together. We see the vastness of the leap. The child sees breakfast. That little word madhur, sweet, lets us smile at the innocence of someone so immensely strong.", "पहले कवि हमें सूर्य की अपार दूरी का ध्यान दिलाते हैं। फिर वही आकाश एक बालक की आँखों से दिखाते हैं। बाल हनुमान को क्या दिखाई दिया? एक मीठा सा फल जिसे लपककर खा लें।\n\nदोनों चित्र एक साथ मन में रखिए। हम छलाँग की विशालता देख रहे हैं। बालक को भूख लगी है। ‘मधुर’ शब्द में इतने बड़े पराक्रम के साथ बचपन की कैसी प्यारी झलक मिलती है।"],
  ["A little boy on a terrace asks his mother to lift him just a bit higher so he can pick the moon. For him the only distance left is the length of her arms.", "छत पर बच्चा कहता है, “माँ, थोड़ा और ऊपर उठाओ, मैं चाँद तोड़ लूँ।” उसके हिसाब से बस माँ के हाथ जितनी दूरी और बची है।"],
  "-");

verse("crossing",
  "प्रभु मुद्रिका मेलि मुख माहीं।|जलधि लाँघि गए अचरज नाहीं॥",
  "Prabhu mudrikaa meli mukh maaheen,|Jaladhi laanghi gaye acharaj naaheen.",
  "You kept Rama’s signet ring safe in your mouth.|That you crossed the ocean in a leap comes as no surprise.",
  "आपने प्रभु की अँगूठी अपने मुख में रख ली।|फिर समुद्र लाँघ गए, इसमें आश्चर्य कैसा?",
  ["Why is no one surprised?", "इतनी बड़ी छलाँग पर अचरज क्यों नहीं?"],
  ["Hanuman puts Rama’s ring in his mouth for safekeeping and leaps across the sea. Surely this is the moment to express amazement. Tulsidas says acharaj naahin, no wonder at all.\n\nMahesh takes us back to the second chaupai. What did the poet call Hanuman there? Atulit bal dhaama, the abode of strength beyond measure. We agreed to those words so easily. Now we get to see what we agreed to.", "श्रीराम की अँगूठी मुँह में रखी और समुद्र लाँघ गए। यहाँ तो कहना चाहिए था कि कितना बड़ा आश्चर्य हुआ। तुलसीदास जी कहते हैं, ‘अचरज नाहीं’।\n\nईशान महेश हमें दूसरी चौपाई पर वापस ले जाते हैं। वहाँ आपने हनुमान जी को क्या कहा था? ‘अतुलित बल धामा’। ऐसा बल जिसकी तुलना ही नहीं हो सकती। तब तो बड़े आराम से बोल गए। अब उसी बल का काम देखा तो आश्चर्य कैसा?"],
  ["You have always called your aunt generous. One day you learn that she gave away the money she had saved for a holiday. Suddenly you understand the size of a word you often used.", "आप हमेशा कहते थे कि बुआ बहुत उदार हैं। एक दिन पता चला कि घूमने जाने के लिए जो पैसे जोड़े थे, वे किसी की फ़ीस में दे दिए। रोज़ बोले जाने वाले शब्द का अर्थ आज खुला।"],
  "1:324-334");

verse("mountain",
  "दुर्गम काज जगत के जेते।|सुगम अनुग्रह तुम्हरे तेते॥",
  "Durgam kaaj jagat ke jete,|Sugam anugrah tumhare tete.",
  "All the tasks in the world that seem so difficult|become easier through your grace.",
  "संसार में जितने भी कठिन काम हैं,|वे आपकी कृपा से सरल हो जाते हैं।",
  ["How can a difficult task become easy?", "कठिन काम सुगम कैसे होता है?"],
  ["Mahesh remembers the effort it took him to copy just a few pages by hand. Then he tells us of a reader who copied a whole work running to thousands of pages. Did the number of pages shrink for the second man?\n\nListen to the move from durgam to sugam, from a hard path to one we can travel. Sometimes we recognise grace in the willingness to sit down again tomorrow and take up the pen.", "ईशान महेश बताते हैं कि कुछ पन्ने हाथ से उतारने में ही उन्हें कितना श्रम लगा। फिर एक ऐसे पाठक का ज़िक्र करते हैं जिन्होंने हज़ारों पन्नों की पूरी रचना हाथ से लिख डाली। क्या उनके लिए पन्ने कम हो गए थे?\n\n‘दुर्गम’ और ‘सुगम’ में रास्ते का भाव है। जिस राह पर चलना मुश्किल लग रहा था, उसी पर अब पाँव उठ रहे हैं। कभी अनुग्रह इस रूप में भी समझ आता है कि कल फिर बैठकर कलम उठा लेने का मन बन गया।"],
  ["Your grandfather’s letters fill an entire trunk. You want to preserve them. Every Sunday you and your sister read and scan five. Soon you find yourself looking forward to opening the trunk.", "दादाजी की चिट्ठियों से पूरी पेटी भरी है। उन्हें सहेजना है। हर रविवार आप और बहन पाँच चिट्ठियाँ पढ़कर उनकी प्रतियाँ बना लेते हैं। कुछ ही हफ़्तों में रविवार का इंतज़ार होने लगता है।"],
  "1:335-337,472-495");

verse("guardian",
  "राम दुआरे तुम रखवारे।|होत न आज्ञा बिनु पैसारे॥",
  "Raam duaare tum rakhvaare,|Hot na aagyaa binu paisaare.",
  "You stand guard at Rama’s door.|No one enters without your leave.",
  "आप श्रीराम के द्वार के रखवाले हैं।|आपकी आज्ञा के बिना वहाँ प्रवेश नहीं मिलता।",
  ["What do we carry to Rama’s door?", "राम के द्वार तक क्या ले आए?"],
  ["Picture a senior official used to everyone standing up when he enters. He sits down to learn and the teacher points out a mistake. Why does the same correction that helps a child feel like an insult to him?\n\nMahesh asks what happens to our rank at Rama’s door. Hanuman himself holds extraordinary power and calls himself a servant. At his gate, can I put my title down long enough to be taught?", "किसी बड़े अधिकारी के कमरे में आते ही सब खड़े हो जाते हैं। अब वही अधिकारी कुछ सीखने बैठे। गुरु ने एक ग़लती बता दी। वही बात जिससे बच्चे को सीख मिलती है, इन्हें अपमान क्यों लग गई?\n\nईशान महेश पूछते हैं कि राम के द्वार पर हमारे पद का क्या होगा। द्वार के रखवाले हनुमान जी के पास इतना बल है और वे स्वयं को सेवक कहते हैं। क्या मैं थोड़ी देर अपना पद बाहर रखकर शिष्य बन सकता हूँ?"],
  ["A principal enrols in a music class. The young teacher stops her halfway through a song. Can she smile, listen to the note again and ask to try once more?", "स्कूल की प्रधानाचार्या संगीत सीखने गईं। उम्र में छोटी शिक्षिका ने आधे गीत में रोक दिया। क्या वे मुस्कुराकर कह सकेंगी, “वह सुर एक बार फिर सुनाइए, मैं दोबारा गाती हूँ”?"],
  "1:338-374");

verse("meeting",
  "सब सुख लहै तुम्हारी सरना।|तुम रक्षक काहू को डर ना॥",
  "Sab sukh lahai tumhaari sarnaa,|Tum rakshak kaahoo ko dar naa.",
  "Those who seek shelter in you find every joy.|With you as their protector, whom need they fear?",
  "आपकी शरण में आने वाले को सब सुख मिलते हैं।|आप रक्षक हों तो किसी से क्या डरना?",
  ["What changes when someone stands by you?", "किसी का साथ मिलते ही क्या बदलता है?"],
  ["Return to Sugriva on the mountain, living on fruit and leaves, watching for danger. Think also of Vibhishana, turned out of his own home. Both men later become kings. But when would relief have begun for them?\n\nPerhaps well before the coronation, the moment someone trustworthy stood beside them. In the word sarna, refuge, we can hear the relief of no longer having to face a frightening future alone.", "पहाड़ पर पत्ते और फल खाकर दिन काटते सुग्रीव को याद कीजिए। फिर अपने घर से निकाले गए विभीषण को। दोनों आगे चलकर राजा बने। लेकिन इनके मन को पहली बार चैन कब मिला होगा?\n\nशायद राजतिलक से बहुत पहले, उसी क्षण जब कोई भरोसे का साथी पास आकर खड़ा हो गया। ‘सरना’ यानी शरण। जो आगे होने वाला है उसका सामना अब मुझे अकेले नहीं करना पड़ेगा। दूसरे चरण में डर की बात इसीलिए आती है।"],
  ["Tomorrow you must speak at a difficult hearing. A friend calls to say she will meet you outside and go in with you. The hearing is still tomorrow. Tonight you can sleep.", "कल एक कठिन सुनवाई है। सहेली का फ़ोन आता है, “बाहर मिलूँगी, दोनों साथ अंदर चलेंगे।” सुनवाई अब भी कल ही है। फ़र्क बस इतना है कि आज रात नींद आ जाएगी।"],
  "1:375-386");

verse("summit",
  "आपन तेज सम्हारो आपै।|तीनों लोक हाँक तें काँपै॥",
  "Aapan tej samhaaro aapai,|Teenon lok haank ten kaanpai.",
  "Only you can contain your own immense power.|A single roar from you makes the three worlds tremble.",
  "अपने प्रचंड तेज को आप ही सँभाल सकते हैं।|आपकी एक हुँकार से तीनों लोक काँप उठते हैं।",
  ["Who can hold back such power?", "इतने तेज को सँभाले कौन?"],
  ["Mahesh tells of a quiet Hanuman absorbed in learning. Vali taunts him for never fighting. Anyone watching might wonder whether he can fight at all. Then imagine the same Hanuman in Lanka.\n\nRead the two lines in reverse order. A single roar can shake the three worlds. Who keeps that force in check all the rest of the time? The word aapai puts the responsibility in Hanuman’s own hands.", "ईशान महेश एक प्रसंग सुनाते हैं। हनुमान जी शांत भाव से अध्ययन में लगे रहते हैं। बालि ताना मारते हैं कि तुमने कभी लड़ाई भी की है? देखने वाले को सचमुच संदेह हो जाए। अब उन्हीं हनुमान जी को लंका में देखिए।\n\nदोनों पंक्तियाँ उलटे क्रम में सोचिए। जिनकी एक हाँक से तीनों लोक काँप सकते हैं, बाकी समय उस तेज को सँभालकर कौन रखता है? ‘आपै’ यानी स्वयं हनुमान जी।"],
  ["A senior lawyer can silence a nervous trainee with one sentence. During an argument she waits, lets him finish, then asks him to show her the page she missed.", "वरिष्ठ वकील एक वाक्य में घबराए हुए सहायक को चुप करा सकती हैं। बहस के बीच वे रुकती हैं, उसकी पूरी बात सुनती हैं और कहती हैं, “जो पन्ना मुझसे छूट गया, ज़रा वह दिखाओ।”"],
  "2:66-79");

verse("lanka",
  "भूत पिसाच निकट नहिं आवै।|महाबीर जब नाम सुनावै॥",
  "Bhoot pisaach nikat nahin aavai,|Mahaabeer jab naam sunaavai.",
  "Ghosts and malevolent spirits keep their distance|when the name of the great hero rings out.",
  "भूत और पिशाच पास नहीं आते,|जब महावीर हनुमान का नाम सुनाई देता है।",
  ["When do we remember to call?", "हम कब पुकारते हैं?"],
  ["The verse speaks of spirits fleeing at the sound of Hanuman’s name. Mahesh also asks us to recognise the terror that a living person can create by acting with cruelty.\n\nThen he turns the question around. How often do we remember Hanuman on a day when nothing frightens us? A name we speak with affection in quiet moments is already familiar to us on a frightening night.", "चौपाई में महावीर का नाम सुनकर भूत-पिशाचों के दूर रहने की बात है। ईशान महेश एक और अर्थ खोलते हैं। कभी जीता-जागता मनुष्य भी अपने क्रूर व्यवहार से किसी के भीतर ऐसा ही आतंक पैदा कर देता है।\n\nफिर सवाल हमारी तरफ़ आता है। जिस दिन कोई डर नहीं लगा, उस दिन कितनी बार हनुमान जी याद आए? शांति के समय जिसे प्रेम से पुकारा है, डर की रात में उसका नाम कितना अपना लगता है।"],
  ["Think of the cousin you call every Sunday, even when there is no news. One night you need help. You already know whose number to dial and how to begin.", "हर रविवार आप अपने भाई को फ़ोन करते हैं, भले ही बताने को कोई ख़ास बात न हो। एक रात मदद की ज़रूरत पड़ी। आपको सोचना नहीं पड़ा कि किसे फ़ोन करें और बात कहाँ से शुरू करें।"],
  "2:80-89");

verse("ring",
  "नासै रोग हरै सब पीरा।|जपत निरंतर हनुमत बीरा॥",
  "Naasai rog harai sab peeraa,|Japat nirantar Hanumat beeraa.",
  "The verse prays for illness to fade and pain to be lifted|through constant remembrance of brave Hanuman.",
  "रोग दूर हों और पीड़ा मिटे, यही प्रार्थना है,|जब हम वीर हनुमान का नाम निरंतर जपते हैं।",
  ["What changed when Sita saw the ring?", "अँगूठी देखते ही क्या बदल गया?"],
  ["The verse is a prayer for relief from illness and pain. To understand the pain of the mind, Mahesh takes us to the Ashoka grove. Hanuman has placed Rama’s ring before Sita. Is she already free? She is still in Lanka.\n\nYet now she knows Rama has been looking for her. Someone has crossed the sea to reach her. Picture the weight that lifts with that one assurance, even while the wait continues.", "यह रोग और पीड़ा से राहत की प्रार्थना है। मन की पीड़ा समझाने के लिए ईशान महेश अशोक वाटिका में ले जाते हैं। हनुमान जी ने राम की मुद्रिका सीता जी को दिखाई। क्या उसी क्षण वे मुक्त हो गईं? अभी तो लंका में ही हैं।\n\nलेकिन एक बात पक्की हो गई। राम उन्हें खोज रहे हैं। कोई समुद्र पार करके उन तक पहुँचा है। प्रतीक्षा अभी बाकी है, फिर भी इस एक भरोसे से मन का कितना बोझ उतर गया होगा।"],
  ["A patient far from home gets a message saying, “I’m on the train. I’ll be there in the morning.” Treatment continues. The long night ahead already feels less lonely.", "घर से दूर अस्पताल में भर्ती किसी को संदेश मिलता है, “ट्रेन में बैठ गया हूँ। सुबह तुम्हारे पास होऊँगा।” इलाज अपनी जगह चल रहा है। अब रात का अकेलापन कुछ कम लगने लगा।"],
  "2:111-119");

verse("devotion",
  "संकट तें हनुमान छुड़ावै।|मन क्रम बचन ध्यान जो लावै॥",
  "Sankat ten Hanuman chhudaavai,|Man kram bachan dhyaan jo laavai.",
  "Hanuman guides out of trouble those|who turn to him in thought, action and speech.",
  "हनुमान जी उन्हें संकट से उबारते हैं,|जो मन, कर्म और वचन से उनका ध्यान करते हैं।",
  ["Do all three agree?", "क्या तीनों की बात एक है?"],
  ["Put a point on paper for each word, man, kram, bachan. One is what I hold in my mind, one is what I do, one is what I say. Now join them into a triangle.\n\nMahesh asks us to bring all three to our remembrance of Hanuman. If my lips praise his eagerness to serve, what is my mind planning while I pray? Where will my feet take me afterwards?", "काग़ज़ पर तीन बिंदु बनाइए। एक ‘मन’, जो भीतर सोच रहा हूँ। दूसरा ‘क्रम’ यानी कर्म, जो कर रहा हूँ। तीसरा ‘बचन’, जो बोल रहा हूँ। तीनों को मिलाया तो त्रिकोण बन गया।\n\nईशान महेश ध्यान में इन तीनों को एक साथ लाने की बात करते हैं। मुख से मैं सेवा के लिए आतुर हनुमान जी का गुण गा रहा हूँ। उस समय मन में क्या चल रहा है? पाठ के बाद मेरे क़दम किधर उठेंगे?"],
  ["You want your neighbour’s daughter to keep studying. You tell her you will teach her maths on Saturdays. At ten on Saturday she opens the door and finds you there, notebook in hand.", "मन में इच्छा हुई कि पड़ोस की बच्ची की पढ़ाई चलती रहे। उससे कहा कि शनिवार को गणित पढ़ाऊँगा। शनिवार को दस बजे उसने दरवाज़ा खोला तो आप कॉपी लिए सामने खड़े थे।"],
  "2:124-129");

verse("family",
  "सब पर राम तपस्वी राजा।|तिन के काज सकल तुम साजा॥",
  "Sab par Raam tapasvee raajaa,|Tin ke kaaj sakal tum saajaa.",
  "Rama, the ascetic king, rules over all.|You saw every task of his through to completion.",
  "तपस्वी राजा श्रीराम सबके स्वामी हैं।|आपने उनके सभी कार्य सँवारे।",
  ["How can a king be an ascetic?", "राजा भी और तपस्वी भी?"],
  ["What comes to mind when you hear the word king? A palace, a throne, a meal set before him. Now picture Rama walking through the forest in bark garments and gathering food. Mahesh asks us to hold those two pictures together.\n\nA ruler who has known hardship can hear a hungry person differently. And even this king, whom the poet places above all, relies on Hanuman to find Sita. Whose work is greater here, the king’s or the servant’s?", "राजा सुनते ही क्या याद आया? महल, सिंहासन, परोसा हुआ भोजन। अब उन्हीं राम को वल्कल पहने वन में चलते और कंद-मूल खोजते देखिए। ईशान महेश ‘तपस्वी राजा’ के दोनों शब्दों पर ध्यान दिलाते हैं।\n\nजिसने स्वयं अभाव देखा हो, वह भूखे की बात किस तरह सुनेगा? फिर जिन राम को कवि सबसे ऊपर रखते हैं, उन्हें भी सीता जी का पता लगाने के लिए हनुमान जी का सहारा है। यहाँ राजा का काम बड़ा हुआ या सेवक का?"],
  ["An officer who once walked six kilometres to school reads a request for a village bus. She notices something the timetable misses. The first bus arrives after the school bell.", "जो अधिकारी कभी छह किलोमीटर पैदल स्कूल जाती थीं, उनके पास गाँव में बस चलाने की अर्ज़ी आई। समय देखकर उन्होंने पूछा, “पहली बस तो घंटी बजने के बाद पहुँचेगी। बच्चे पहली कक्षा कैसे पढ़ेंगे?”"],
  "2:140-179");

verse("prayer",
  "और मनोरथ जो कोइ लावै।|सोइ अमित जीवन फल पावै॥",
  "Aur manorath jo koi laavai,|Soi amit jeevan phal paavai.",
  "Whoever comes to you with a wish in the heart|receives the immeasurable fruit of life.",
  "जो भी मन में कोई इच्छा लेकर आपके पास आता है,|उसे जीवन का असीम फल मिलता है।",
  ["Which wish has a limitless fruit?", "किस इच्छा का फल अनंत है?"],
  ["Say I ask for a house and receive one. I can measure every wall and count every room. Why then does Tulsidas use amit, something that cannot be measured?\n\nMahesh draws a distinction between the wish that first brings us to Hanuman and what we may find in his company. A particular wish has an end. The love for Rama that grows through devotion can keep bearing fruit throughout a life.", "मान लीजिए मैंने घर माँगा और घर मिल गया। उसकी एक-एक दीवार नाप सकता हूँ, कमरे गिन सकता हूँ। फिर तुलसीदास जी ने ‘अमित’ क्यों कहा, जिसकी कोई माप ही न हो?\n\nईशान महेश ध्यान दिलाते हैं कि हम जिस इच्छा को लेकर हनुमान जी के पास पहुँचे थे, उनके संग में उससे भी अधिक कुछ मिल सकता है। उस इच्छा की तो एक सीमा है। राम की भक्ति मिल जाए तो उसका फल जीवन भर मिलता रह सकता है।"],
  ["You visit a teacher hoping to pass one exam. You pass, but you also acquire a love of reading. Twenty years later you are still borrowing books. How would you mark that on a scorecard?", "गुरुजी के पास एक परीक्षा पास करने गए थे। परीक्षा निकल गई, साथ ही पढ़ने का चाव लग गया। बीस साल बाद भी पुस्तकालय से किताबें ला रहे हैं। अंकपत्र में इस फल को कहाँ लिखेंगे?"],
  "2:180-184");

verse("devotion",
  "चारों जुग परताप तुम्हारा।|है परसिद्ध जगत उजियारा॥",
  "Chaaron jug partaap tumhaaraa,|Hai parsiddh jagat ujiyaaraa.",
  "Your glory endures through all four ages.|Your fame spreads light throughout the world.",
  "चारों युगों में आपका प्रताप बना रहता है।|आपकी कीर्ति संसार भर में प्रकाश फैलाती है।",
  ["How long does a light last?", "एक दीपक कितनी देर उजाला देगा?"],
  ["A moment ago we were considering one person’s wish. Suddenly the poet asks us to look across all four ages, Satya, Treta, Dvapara and Kali. What can travel so far?\n\nIn the podcast Hanuman’s presence is spoken of as a living one. When the poet says ujiyara, light, imagine what it means for someone in difficulty today to find a way by the light of a deed told long ago.", "अभी एक व्यक्ति के मनोरथ की बात थी। अचानक कवि चारों युग सामने रख देते हैं। सतयुग, त्रेता, द्वापर और कलियुग। ऐसा क्या है जो इतनी दूर तक पहुँचता है?\n\nईशान महेश हनुमान जी की उपस्थिति को आज भी जीवंत मानकर बात करते हैं। अब ‘उजियारा’ शब्द पर रुकिए। बहुत पहले की किसी सेवा का प्रसंग सुनकर यदि आज संकट में खड़े व्यक्ति को राह सूझ गई, तो वह प्रकाश कहाँ तक पहुँचा?"],
  ["Your grandmother told you how Hanuman went looking for Sita. Years later, a child in your class feels forgotten. Remembering the story, you go and sit beside him. Where did that story end?", "नानी ने आपको सुनाया था कि हनुमान जी सीता जी को खोजने गए। बरसों बाद आपकी कक्षा में एक बच्चा खुद को अकेला समझ रहा है। वही कथा याद आई और आप उसके पास जाकर बैठ गए। कथा कहाँ समाप्त हुई?"],
  "2:184-191");

verse("guardian",
  "साधु संत के तुम रखवारे।|असुर निकंदन राम दुलारे॥",
  "Saadhu sant ke tum rakhvaare,|Asur nikandan Raam dulaare.",
  "You watch over sages and saints.|You vanquish demons and are dearly loved by Rama.",
  "आप साधु-संतों की रक्षा करते हैं।|आप असुरों का नाश करने वाले और श्रीराम के दुलारे हैं।",
  ["What makes Hanuman so dear to Rama?", "हनुमान जी राम के दुलारे क्यों हैं?"],
  ["The last two words are Ram dulare, beloved of Rama. Where would you look for the reason? Mahesh points back to the first line, where Hanuman stands guard over saints.\n\nImagine someone peaceful being tormented precisely because they will not strike back. Who is willing to stand beside them when doing so may bring trouble? In this reading, the answer to that question tells us whom Rama holds dear.", "अंत के दो शब्द हैं ‘राम दुलारे’। अब कोई पूछे कि राम को इतने प्यारे क्यों हैं, तो उत्तर कहाँ खोजेंगे? ईशान महेश पहली पंक्ति की ओर लौटाते हैं। हनुमान जी साधु-संतों की रक्षा करते हैं।\n\nकोई शांत स्वभाव का व्यक्ति है। लोग इसीलिए उसे सताते हैं कि यह पलटकर वार नहीं करेगा। उसके साथ खड़े होने में अपने ऊपर भी आफ़त आ सकती है। तब कौन आगे आएगा? इसी में राम के दुलारे होने का कारण दिखाई देता है।"],
  ["A supervisor blames a new employee for an error. You were in the meeting and know she warned the team. You say so while she is still in the room.", "अधिकारी ने ग़लती का सारा दोष नई कर्मचारी पर डाल दिया। आप बैठक में थे। आपने उसे पहले ही सबको सावधान करते सुना था। उसके कमरे से जाने से पहले ही आप यह बात सबके सामने कह देते हैं।"],
  "2:192-202");

verse("ring",
  "अष्ट सिद्धि नौ निधि के दाता।|अस बर दीन जानकी माता॥",
  "Ashta siddhi nau nidhi ke daataa,|As bar deen Jaanaki maataa.",
  "You can bestow the eight spiritual powers and the nine treasures.|Mother Janaki, Sita, gave you this blessing.",
  "आप आठ सिद्धियाँ और नौ निधियाँ देने में समर्थ हैं।|यह वरदान आपको माता जानकी ने दिया।",
  ["What do you give someone who wants nothing?", "जिसे कुछ नहीं चाहिए उसे क्या दें?"],
  ["The eight siddhis are extraordinary powers, the nine nidhis forms of treasure. Now listen for the word daata. Who has the power to give them away?\n\nIn Mahesh’s telling, Sita asks Hanuman what he wants for himself. He has no request. How can a mother send him away empty-handed? She finds a gift suited to him. He may give to others. Compare that with Ravana’s wish to make himself impossible to defeat.", "आठ सिद्धियाँ यानी असाधारण सामर्थ्य और नौ निधियाँ यानी नौ प्रकार के खज़ाने। अब ध्यान दीजिए, इनके आगे कौन सा शब्द लगाया? ‘दाता’।\n\nईशान महेश के सुनाए प्रसंग में जानकी माता पूछती हैं कि अपने लिए क्या चाहिए। हनुमान जी की कोई माँग ही नहीं। अब माँ उन्हें खाली हाथ कैसे जाने दें? उनकी रुचि का ही वर खोज लिया। दूसरों को देने का अधिकार दे दिया। एक ओर रावण की इच्छा थी कि मुझे कोई हरा न सके। यहाँ अपने लिए कुछ माँगना ही शेष नहीं है।"],
  ["A retired teacher refuses a personal reward. Her former students start a scholarship and ask her to choose a child each year. Now she accepts the gift with delight.", "सेवानिवृत्त अध्यापिका अपने लिए उपहार लेने से मना कर देती हैं। पुराने विद्यार्थी छात्रवृत्ति शुरू करके कहते हैं, “हर साल एक बच्चा आप चुनेंगी।” इस बार उन्होंने ख़ुशी से उपहार स्वीकार कर लिया।"],
  "2:207-221");

verse("devotion",
  "राम रसायन तुम्हरे पासा।|सदा रहो रघुपति के दासा॥",
  "Raam rasaayan tumhare paasaa,|Sadaa raho Raghupati ke daasaa.",
  "You hold the life-giving elixir of devotion to Rama.|You remain forever in his service.",
  "रामभक्ति का अमृत आपके पास है।|आप सदा श्रीराम के सेवक बने रहते हैं।",
  ["What does Hanuman keep with him?", "हनुमान जी के पास कौन सा रसायन है?"],
  ["Rasayan suggests an elixir. The next line tells us how Hanuman lives with this treasure, always in Rama’s service. How might he prepare us to approach Rama?\n\nMahesh pictures an airport. You have a ticket and a visa, yet your bags must still go through a scanner. Now imagine a scanner that could reveal deceit. What am I carrying inside when I call myself a servant? Would I be willing to open that bag?", "‘रसायन’ सुनकर अमृत जैसी किसी औषधि का ध्यान आता है। अगली पंक्ति में देखिए, इस धन को पास रखने वाले स्वयं कैसे रहते हैं। सदा रघुपति के सेवक बनकर। वे हमें राम तक कैसे ले जाएँगे?\n\nईशान महेश हवाई अड्डे की मिसाल देते हैं। टिकट है, वीज़ा भी है, फिर भी सामान जाँच की मशीन से गुज़रेगा। सोचिए, भीतर का कपट भी किसी मशीन में दिख जाए। सेवा की बात करते समय मन में क्या-क्या बाँध लाया हूँ? क्या वह गठरी खोल सकूँगा?"],
  ["You volunteer to distribute blankets. On arrival you find there will be no photographs or public thanks. If your enthusiasm suddenly fades, you have just discovered something in your bag.", "कंबल बाँटने के लिए नाम लिखाया। पहुँचे तो पता चला कि न तस्वीर खिंचेगी, न मंच से नाम पुकारा जाएगा। यदि अचानक उत्साह उतर गया तो अपनी गठरी में रखी एक चीज़ दिखाई दे गई।"],
  "2:235-239");

verse("embrace",
  "तुम्हरे भजन राम को पावै।|जनम जनम के दुख बिसरावै॥",
  "Tumhare bhajan Raam ko paavai,|Janam janam ke dukh bisraavai.",
  "Through devotion to you, one finds Rama.|The sorrows of lifetime after lifetime fade from memory.",
  "आपका भजन करने से श्रीराम मिलते हैं।|जन्म-जन्म के दुख भूल जाते हैं।",
  ["Where does the old account go?", "पुराने हिसाब का क्या हुआ?"],
  ["You set out singing Hanuman’s name. Whom does the first line say you will meet? Rama. Hanuman keeps leading the singer towards the one he loves.\n\nFor the second line Mahesh imagines a ledger filled with the sorrows of birth after birth. What balance is left at the moment of meeting Rama? Zero. The poet describes that moment with bisaraavai, when grief slips from memory in the joy of meeting.", "भजन करने बैठे थे हनुमान जी का। पहली पंक्ति कहती है कि मिलेंगे कौन? राम। हनुमान जी अपने भजन करने वाले को भी अपने प्रिय तक पहुँचा देते हैं।\n\nदूसरी पंक्ति के लिए ईशान महेश बहीखाते का चित्र खींचते हैं। जन्म-जन्म के दुख लिखे हैं। राम मिल गए तो अब खाते में कितना बकाया रहा? शून्य। कवि ने ‘बिसरावै’ कहा है। मिलने के आनंद में दुख का हिसाब ही याद नहीं रहा।"],
  ["After hours waiting at the station you have a long list of complaints about the delay. Then your daughter steps off the train after a year away. Which complaint do you remember as you hug her?", "स्टेशन पर घंटों इंतज़ार में देरी की कितनी शिकायतें मन में जोड़ लीं। फिर साल भर बाद बेटी ट्रेन से उतरी। उसे गले लगाते समय कौन सी शिकायत याद रही?"],
  "2:297-305");

verse("family",
  "अंत काल रघुबर पुर जाई।|जहाँ जन्म हरि-भक्त कहाई॥",
  "Ant kaal Raghubar pur jaai,|Jahaan janma Hari bhakt kahaai.",
  "At life’s end, one goes to Rama’s abode.|Wherever one is born, one is known as a devotee of Hari.",
  "जीवन के अंत में भक्त श्रीराम के धाम जाता है।|जहाँ भी जन्म लेता है, हरि का भक्त कहलाता है।",
  ["How would you like to be introduced?", "आपका परिचय क्या दिया जाए?"],
  ["Imagine someone arriving at Rama’s home at the end of life. The person at the door asks who has come. Which of our many titles would we want announced inside?\n\nMahesh imagines a simple introduction. A devotee has arrived. Then Tulsidas looks beyond even that welcome. Wherever another birth may take place, may that same relationship with Hari be the thing by which the person is known.", "जीवन के अंत में कोई रघुबर के नगर पहुँचा। द्वार पर पूछा गया कि कौन आया है। जीवन भर में जितनी उपाधियाँ कमाई हैं, उनमें से कौन सी भीतर कहलवाना चाहेंगे?\n\nईशान महेश एक सहज परिचय की कल्पना करते हैं। कह दीजिए, एक भक्त आया है। तुलसीदास जी की दृष्टि इससे भी आगे जाती है। फिर जहाँ कहीं जन्म हो, वहाँ भी पहचान इसी नाते से हो कि ये हरि के भक्त हैं।"],
  ["You return to your old neighbourhood after thirty years. A woman calls out, “You’re the one who used to read to my mother every evening.” How much of your résumé would you trade for that introduction?", "तीस साल बाद पुरानी गली में लौटे। एक महिला ने पहचान लिया, “आप वही हैं न, जो मेरी माँ को रोज़ शाम किताब पढ़कर सुनाते थे?” इस एक परिचय के सामने अपनी कितनी उपाधियाँ याद रहेंगी?"],
  "2:306-316");

verse("prayer",
  "और देवता चित्त न धरई।|हनुमत सेइ सर्व सुख करई॥",
  "Aur devataa chitta na dharai,|Hanumat sei sarva sukh karai.",
  "The heart need seek no other deity.|In serving Hanuman it finds every joy.",
  "मन को किसी और देवता की ओर भटकने की ज़रूरत नहीं।|हनुमान जी की सेवा में सारे सुख मिलते हैं।",
  ["Where does the mind keep going?", "चित्त बार-बार कहाँ जाता है?"],
  ["Does this line ask us to look down on other deities? Mahesh recalls Rama’s own reverence for Shiva. Then he asks us to look at the people we treat like gods when we want a favour.\n\nHow many times a day do I think about pleasing someone powerful? What shall I say, what gift shall I take, will they remember me? In this reading, Tulsidas invites that restless attention back to the service of Hanuman.", "क्या इस पंक्ति का अर्थ है कि दूसरे देवताओं का अनादर करें? ईशान महेश याद दिलाते हैं कि राम स्वयं शिव की पूजा करते हैं। फिर वे उन लोगों की ओर ध्यान खींचते हैं जिन्हें अपना काम निकलवाने के लिए हम देवता बना लेते हैं।\n\nदिन भर में कितनी बार उनका ख़याल आता है? क्या बोलूँ, क्या भेंट ले जाऊँ, कहीं मुझे भूल तो नहीं गए? इस अर्थ में तुलसीदास जी उस भटकते चित्त को हनुमान जी की सेवा में लगाने को कहते हैं।"],
  ["An hour goes by as you rewrite a flattering birthday message to your boss. A colleague beside you is struggling to finish a task you know well. Where could ten minutes of that attention go?", "साहब के जन्मदिन पर तारीफ़ भरा संदेश लिखने और मिटाने में घंटा निकल गया। बगल में बैठा साथी एक ऐसे काम में अटका है जो आपको अच्छी तरह आता है। उसी ध्यान के दस मिनट कहाँ लग सकते हैं?"],
  "2:319-326");

verse("guardian",
  "संकट कटै मिटै सब पीरा।|जो सुमिरै हनुमत बलबीरा॥",
  "Sankat katai mitai sab peeraa,|Jo sumirai Hanumat balbeeraa.",
  "Troubles pass and suffering falls away|for one who remembers the mighty, courageous Hanuman.",
  "उसके संकट कटते हैं और पीड़ा मिटती है,|जो बलवान और वीर हनुमान का स्मरण करता है।",
  ["Haven’t we heard this before?", "यह बात पहले भी तो आई थी?"],
  ["Look back at the verses about fear, illness and trouble. Why return to them? Say the word sumirai slowly. It means to remember. The poem gives us another chance to do exactly what it asks.\n\nThis time there are whole scenes to remember. Sugriva looking down from the mountain. Sita holding the ring. Hanuman setting out for the herb. Which picture comes to you when you say Balbeera?", "डर की बात आ गई, रोग और पीड़ा की भी, संकट की भी। फिर यही बात दोबारा क्यों? ‘सुमिरै’ धीरे से बोलिए। अर्थ है स्मरण करे। चौपाई जो कह रही है, उसे करने का एक और अवसर मिल गया।\n\nइस बार स्मरण के लिए कितने दृश्य हैं। पहाड़ से नीचे देखते सुग्रीव। हाथ में मुद्रिका लिए सीता जी। बूटी लेने निकले हनुमान जी। ‘बलबीरा’ कहते ही आपकी आँखों के सामने कौन सा चित्र आया?"],
  ["A friend calls in distress. You cannot fix the problem tonight. Remembering the ring in Sita’s hand, you send a small assurance, “I heard you. I’m coming over.”", "मित्र ने परेशानी में फ़ोन किया। आज रात पूरी समस्या हल करना आपके हाथ में नहीं है। सीता जी की हथेली पर रखी मुद्रिका याद आती है। आप संदेश भेजते हैं, “तुम्हारी बात सुनी है। आ रहा हूँ।”"],
  "2:337-340");

verse("scribe",
  "जै जै जै हनुमान गोसाईं।|कृपा करहु गुरुदेव की नाईं॥",
  "Jai jai jai Hanuman Gosaain,|Kripaa karahu Gurudev ki naain.",
  "Three times I hail you, Lord Hanuman.|Show me the grace a teacher shows a pupil.",
  "हे हनुमान गोसाईं, आपकी जय, जय, जय हो।|मुझ पर गुरु के समान कृपा कीजिए।",
  ["Why ask for a teacher’s kindness?", "गुरु जैसी कृपा ही क्यों माँगी?"],
  ["Three cries of victory, and then a very precise request. Please be kind to me as a guru would be. What is special about a teacher’s kindness?\n\nMahesh asks us to consider what would happen if everything we asked for were granted. A teacher knows both what the student wants today and what the student needs to learn. Sometimes the kind answer is a correction. Think back to the mirror in the opening doha.", "तीन बार जय बोलने के बाद बड़ी सोचकर एक बात माँगी। कृपा कीजिए, लेकिन गुरु की तरह। गुरु की कृपा में ऐसी क्या विशेषता है?\n\nईशान महेश पूछते हैं कि हम जो कुछ माँगते जाएँ, वह सब मिलता जाए तो क्या होगा? गुरु जानते हैं कि आज शिष्य क्या चाहता है और उसे अभी क्या सीखना है। कभी ग़लती दिखा देना भी कृपा है। पहले दोहे में गुरु के पास मन का दर्पण लेकर आए थे, याद है?"],
  ["A child asks you to solve the last sum so she can go out to play. You point to the one sign she copied wrongly. A minute later she has solved it herself.", "बच्ची ने कहा कि आख़िरी सवाल आप कर दो, मुझे खेलने जाना है। आपने बस उस जगह उँगली रख दी जहाँ उसने चिह्न ग़लत उतारा था। एक मिनट बाद उसने खुद सवाल कर लिया।"],
  "2:343-349");

verse("devotion",
  "जो सत बार पाठ कर कोई।|छूटहि बंदि महा सुख होई॥",
  "Jo sat baar paath kar koi,|Chhootahi bandi mahaa sukh hoi.",
  "Whoever recites this hymn a hundred times|is freed from bondage and finds great joy.",
  "जो इस चालीसा का सौ बार पाठ करता है,|वह बंधनों से छूटता है और बड़ा सुख पाता है।",
  ["Why read what we already know?", "जो याद है उसे फिर क्यों पढ़ें?"],
  ["Sat baar literally gives us a hundred recitations. Mahesh also hears a familiar turn of speech. When a parent says, “I’ve told you a hundred times,” did anyone keep a tally? He hears an invitation to return regularly.\n\nThink of the Ramleela. Everyone knows which scene is coming. Some have watched it every year since childhood. Yet the moment Rama leaves for the forest, tears come again. Knowing the ending leaves us free to feel the story anew.", "‘सत बार’ का सीधा अर्थ सौ बार पाठ करना है। ईशान महेश बोलचाल का एक प्रयोग भी याद दिलाते हैं। माँ कहती हैं, “तुम्हें सौ बार कहा है।” क्या किसी ने बैठकर गिनती रखी थी? वे इसमें बार-बार, नियम से लौटने का भाव सुनते हैं।\n\nरामलीला देखिए। सब जानते हैं कि अब कौन सा दृश्य आएगा। बचपन से हर साल देख रहे हैं। फिर राम वन को चलने लगते हैं तो आँखें आज भी भर आती हैं। कथा याद हो गई, पर उस क्षण का अनुभव आज फिर हुआ।"],
  ["You drank water yesterday. When you are thirsty today, would the memory of yesterday’s glass be enough? Try returning to a line you know by heart and listening to it today.", "कल पानी पिया था। आज प्यास लगी तो कल के गिलास की याद से काम चल जाएगा? जिस चौपाई को आप कंठस्थ जानते हैं, उसे आज एक बार अपने कानों से फिर सुनकर देखिए।"],
  "2:350-363");

verse("scribe",
  "जो यह पढ़ै हनुमान चालीसा।|होय सिद्धि साखी गौरीसा॥",
  "Jo yah padhai Hanuman Chaaleesaa,|Hoy siddhi saakhee Gaureesaa.",
  "For one who reads this Hanuman Chalisa,|the hymn promises fulfilment, with Shiva, lord of Gauri, as witness.",
  "जो इस हनुमान चालीसा का पाठ करता है,|उसे सिद्धि मिलती है। इसके साक्षी गौरी के स्वामी शिव हैं।",
  ["How fast should a pilgrimage be?", "तीर्थयात्रा कितनी तेज़ होनी चाहिए?"],
  ["Gaurisa means Shiva, the lord of Gauri. Tulsidas calls him as witness to the fulfilment spoken of here. What sort of attention shall we bring to this reading?\n\nMahesh compares the recitation to a pilgrimage. From a speeding train the fields and trees blur together. We may reach the last station and have seen very little on the way. Let each word be audible long enough for its meaning to catch up.", "‘गौरीसा’ यानी गौरी के ईश, भगवान शिव। चालीसा के पाठ से सिद्धि मिलने की बात में तुलसीदास जी उन्हें साक्षी बनाते हैं। अब सोचिए, यह पाठ कैसे करें?\n\nईशान महेश पाठ की तुलना तीर्थयात्रा से करते हैं। तेज़ चलती रेल से बाहर देखिए, खेत और पेड़ एक लकीर जैसे निकल जाते हैं। अंतिम स्टेशन आ गया, पर रास्ते में देखा क्या? एक-एक शब्द इतना साफ़ सुनाई दे कि उसका अर्थ भी साथ चल सके।"],
  ["Try the first doha once at your usual pace. Now pause after nij, “my own”. Whose mirror am I about to clean? One extra breath can change the question you take away.", "पहला दोहा अपनी रोज़ की गति से पढ़िए। अब ‘निज’ पर ज़रा ठहरिए। दर्पण किसका साफ़ करने चला हूँ? बस एक साँस का विराम और मन में एक नया सवाल आ गया।"],
  "2:53-64,364-367");

verse("prayer",
  "तुलसीदास सदा हरि चेरा।|कीजै नाथ हृदय महँ डेरा॥",
  "Tulsidaas sadaa Hari cheraa,|Keejai Naath hriday mahan deraa.",
  "Tulsidas is forever a servant of Hari.|O Lord, make your home in my heart.",
  "तुलसीदास सदा हरि के सेवक हैं।|हे नाथ, मेरे हृदय में अपना घर बना लीजिए।",
  ["What does the poet ask for himself?", "कवि अपने लिए क्या माँगते हैं?"],
  ["After telling us what others may receive, Tulsidas finally signs his name. How does he introduce himself? Chera, a servant of Hari. And what does he ask Hanuman to do? Make a home in my heart.\n\nDera gives us a picture of someone settling in. Imagine a child asking how anyone could possibly live inside a heart. What might that child notice about us tomorrow if Hanuman really did come to stay?", "सबको क्या-क्या मिल सकता है, यह कहने के बाद अंत में तुलसीदास जी अपना नाम लिखते हैं। साथ में परिचय क्या दिया? ‘चेरा’, यानी हरि का सेवक। और अपने लिए हनुमान जी से क्या माँगा? मेरे हृदय में डेरा डाल दीजिए।\n\n‘डेरा’ शब्द में टिककर रहने का भाव है। कोई बच्चा पूछ बैठे कि हृदय में कोई कैसे रह सकता है? यदि हनुमान जी सचमुच वहाँ आकर रहने लगे तो कल हमारे व्यवहार में उस बच्चे को क्या दिखाई देगा?"],
  ["Your son watches you stop on the way home to help a stranger push a stalled scooter. Later he asks why you stopped. That is a good moment to explain what you prayed for this morning.", "घर लौटते समय आपने रुककर एक अनजान आदमी का बंद स्कूटर धकेला। साथ चल रहा बेटा पूछता है, “आप क्यों रुके थे?” सुबह पाठ में क्या माँगा था, उसे समझाने का कितना अच्छा अवसर है।"],
  "2:368-370");

verse("family",
  "पवनतनय संकट हरन, मंगल मूरति रूप।|राम लखन सीता सहित, हृदय बसहु सुर भूप॥",
  "Pavan tanay sankat haran, mangal moorati roop,|Raam Lakhan Seetaa sahit, hriday basahu sur bhoop.",
  "Son of the wind, remover of distress, embodiment of goodness,|O lord among the gods, dwell in my heart with Rama, Lakshmana and Sita.",
  "हे पवनपुत्र, संकट हरने वाले, कल्याण की साकार मूर्ति,|हे देवों के स्वामी, राम, लक्ष्मण और सीता सहित मेरे हृदय में बसिए।",
  ["Who else is coming home?", "साथ में और कौन आ रहा है?"],
  ["Didn’t Tulsidas just ask Hanuman to live in his heart? What was left to say? Mahesh hears the warmth of someone who has invited a dear friend and then remembers to add, “Bring the whole family.”\n\nListen to the names. Rama, Lakshmana and Sita. In the eighth chaupai we heard that these three live in Hanuman’s heart. Now the poet asks Hanuman to come with them into his own. The heart we began by polishing is ready to receive its guests.", "अभी तो तुलसीदास जी ने कह दिया कि हृदय में डेरा डालिए। अब क्या कहना रह गया? ईशान महेश को इसमें किसी अपने को घर बुलाने की आत्मीयता सुनाई देती है। जाते-जाते याद आया, “सुनिए, अकेले मत आइएगा। पूरे परिवार को साथ लाइएगा।”\n\nनाम सुनिए। राम, लक्ष्मण और सीता। आठवीं चौपाई में पढ़ा था कि ये तीनों हनुमान जी के मन में बसते हैं। अब कवि उन्हीं को साथ लेकर अपने हृदय में आने को कह रहे हैं। शुरुआत में जिस मन का दर्पण माँजा था, वहाँ आज अतिथियों के स्वागत की तैयारी है।"],
  ["When you invite someone you love, you clear a place, bring out extra plates and leave the door open. As the prayer ends, what could you make a little more room for today?", "किसी अपने को बुलाते हैं तो जगह बनाते हैं, दो थालियाँ ज़्यादा निकालते हैं और दरवाज़ा खुला रखते हैं। पाठ पूरा हुआ। आज अपने मन में किसके लिए थोड़ी और जगह बनाएँगे?"],
  "2:372-374,383");
