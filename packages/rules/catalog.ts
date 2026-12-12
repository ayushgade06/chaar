// The SWM Rules 2026 four-stream rules pack, as data. Seeded into Postgres
// (rules_packs / catalog_items) and imported directly by the client so the
// provisional verdict works offline. One source of truth.

export const STREAMS = ["wet", "dry", "sanitary", "special_care"] as const;
export type Stream = (typeof STREAMS)[number];
export const LANGS = ["en", "hi", "mr"] as const;
export type Lang = (typeof LANGS)[number];
export type L10n = Record<Lang, string>;

export type CatalogItem = {
  label: string;
  stream: Stream;
  recyclable: boolean;
  avgMassG: number;
  rateInrPerKg: number;
  name: L10n;
  explain: L10n;
  fix: L10n;
};

export type Penalties = {
  special_care_elsewhere: number;
  sanitary_in_wet_or_dry: number;
  wet_in_dry: number;
  dry_in_wet: number;
  other: number;
};

export type RulesPack = {
  id: string;
  name: string;
  version: string;
  effectiveFrom: string;
  sourceUrls: string[];
  rateSource: string;
  rateDate: string;
  translationStatus: string;
  penalties: Penalties;
  streams: Record<Stream, { name: L10n; examples: L10n }>;
  items: CatalogItem[];
};

const i = (
  label: string,
  stream: Stream,
  recyclable: boolean,
  avgMassG: number,
  rateInrPerKg: number,
  name: L10n,
  explain: L10n,
  fix: L10n,
): CatalogItem => ({ label, stream, recyclable, avgMassG, rateInrPerKg, name, explain, fix });

const RINSE_DRY: L10n = {
  en: "Rinse, dry and put it in the DRY bag.",
  hi: "धोकर, सुखाकर सूखे (DRY) थैले में डालें।",
  mr: "धुवून, वाळवून सुक्या (DRY) पिशवीत टाका.",
};
const TO_WET: L10n = {
  en: "Put it in the WET bin. It can be composted.",
  hi: "गीले (WET) डिब्बे में डालें। इसकी खाद बन सकती है।",
  mr: "ओल्या (WET) डब्यात टाका. याचे खत होऊ शकते.",
};
const TO_SANITARY: L10n = {
  en: "Wrap it in newspaper, mark it with a red dot, and hand it over separately as SANITARY waste.",
  hi: "अखबार में लपेटें, लाल निशान लगाएँ और सैनिटरी कचरे के रूप में अलग से दें।",
  mr: "वर्तमानपत्रात गुंडाळा, लाल खूण करा आणि सॅनिटरी कचरा म्हणून वेगळा द्या.",
};
const TO_SPECIAL: L10n = {
  en: "Keep it aside in a separate box and hand it over as SPECIAL CARE waste. Never mix it with other bags.",
  hi: "अलग डिब्बे में रखें और विशेष देखभाल (SPECIAL CARE) कचरे के रूप में दें। कभी दूसरे थैलों में न मिलाएँ।",
  mr: "वेगळ्या डब्यात ठेवा आणि विशेष काळजी (SPECIAL CARE) कचरा म्हणून द्या. इतर पिशव्यांमध्ये कधीही मिसळू नका.",
};

export const IN_SWM_2026: RulesPack = {
  id: "IN-SWM-2026",
  name: "India Solid Waste Management Rules 2026 (four-stream segregation)",
  version: "1.0.0",
  effectiveFrom: "2026-04-01",
  sourceUrls: [
    "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2246814",
    "https://www.newsonair.gov.in/government-notifies-solid-waste-management-rules-2026",
  ],
  rateSource: "scraprates.in (Maharashtra aggregator, unverified)",
  rateDate: "2026-12-10",
  translationStatus: "Hindi and Marathi drafted with AI assistance; pending native-speaker review",
  penalties: {
    special_care_elsewhere: 40,
    sanitary_in_wet_or_dry: 30,
    wet_in_dry: 20,
    dry_in_wet: 10,
    other: 10,
  },
  streams: {
    wet: {
      name: { en: "Wet", hi: "गीला", mr: "ओला" },
      examples: {
        en: "Food scraps, peels, tea leaves, eggshells, puja flowers",
        hi: "बचा खाना, छिलके, चाय पत्ती, अंडे के छिलके, पूजा के फूल",
        mr: "उरलेले अन्न, साली, चहापत्ती, अंड्याची टरफले, पूजेची फुले",
      },
    },
    dry: {
      name: { en: "Dry", hi: "सूखा", mr: "सुका" },
      examples: {
        en: "Plastic bottles, milk pouches, paper, cardboard, glass, cans",
        hi: "प्लास्टिक बोतलें, दूध की थैलियाँ, कागज़, गत्ता, काँच, डिब्बे",
        mr: "प्लास्टिक बाटल्या, दुधाच्या पिशव्या, कागद, पुठ्ठा, काच, डबे",
      },
    },
    sanitary: {
      name: { en: "Sanitary", hi: "सैनिटरी", mr: "सॅनिटरी" },
      examples: {
        en: "Pads, diapers, used tissues, masks (wrapped)",
        hi: "पैड, डायपर, इस्तेमाल किए टिश्यू, मास्क (लपेटकर)",
        mr: "पॅड, डायपर, वापरलेले टिश्यू, मास्क (गुंडाळून)",
      },
    },
    special_care: {
      name: { en: "Special care", hi: "विशेष देखभाल", mr: "विशेष काळजी" },
      examples: {
        en: "Batteries, CFLs, medicines, syringes, paint and pesticide cans, small e-waste",
        hi: "बैटरी, सीएफएल, दवाइयाँ, सिरिंज, पेंट व कीटनाशक के डिब्बे, छोटा ई-कचरा",
        mr: "बॅटरी, सीएफएल, औषधे, सिरिंज, रंग व कीटकनाशकांचे डबे, लहान ई-कचरा",
      },
    },
  },
  items: [
    // ---- wet
    i("fruit_veg_peel", "wet", false, 150, 0,
      { en: "Fruit / vegetable peels", hi: "फल / सब्ज़ी के छिलके", mr: "फळे / भाज्यांच्या साली" },
      { en: "Peels rot and soak dry recyclables.", hi: "छिलके सड़ते हैं और सूखे कचरे को गीला कर देते हैं।", mr: "साली कुजतात आणि सुका कचरा ओला करतात." },
      TO_WET),
    i("food_waste", "wet", false, 200, 0,
      { en: "Food waste", hi: "बचा हुआ खाना", mr: "उरलेले अन्न" },
      { en: "Leftover food is wet waste.", hi: "बचा खाना गीला कचरा है।", mr: "उरलेले अन्न ओला कचरा आहे." },
      TO_WET),
    i("tea_coffee_grounds", "wet", false, 50, 0,
      { en: "Tea leaves / coffee grounds", hi: "चाय पत्ती / कॉफ़ी", mr: "चहापत्ती / कॉफी" },
      { en: "Used tea leaves are compostable wet waste.", hi: "इस्तेमाल की गई चाय पत्ती गीला कचरा है।", mr: "वापरलेली चहापत्ती ओला कचरा आहे." },
      TO_WET),
    i("eggshell", "wet", false, 30, 0,
      { en: "Eggshells", hi: "अंडे के छिलके", mr: "अंड्याची टरफले" },
      { en: "Eggshells are wet waste.", hi: "अंडे के छिलके गीला कचरा हैं।", mr: "अंड्याची टरफले ओला कचरा आहेत." },
      TO_WET),
    i("flowers_puja", "wet", false, 80, 0,
      { en: "Flowers / puja waste", hi: "फूल / पूजा सामग्री", mr: "फुले / पूजेचे निर्माल्य" },
      { en: "Flowers and leaves are wet waste. Remove plastic and thread first.", hi: "फूल-पत्ते गीला कचरा हैं। पहले प्लास्टिक और धागा निकालें।", mr: "फुले-पाने ओला कचरा आहेत. आधी प्लास्टिक व दोरा काढा." },
      TO_WET),
    i("bones", "wet", false, 80, 0,
      { en: "Bones", hi: "हड्डियाँ", mr: "हाडे" },
      { en: "Bones are wet waste.", hi: "हड्डियाँ गीला कचरा हैं।", mr: "हाडे ओला कचरा आहेत." },
      TO_WET),
    // ---- dry
    i("pet_bottle", "dry", true, 25, 20,
      { en: "PET bottle", hi: "प्लास्टिक (PET) बोतल", mr: "प्लास्टिक (PET) बाटली" },
      { en: "PET bottles are valuable dry recyclables.", hi: "PET बोतलें कीमती सूखा कचरा हैं।", mr: "PET बाटल्या मौल्यवान सुका कचरा आहेत." },
      RINSE_DRY),
    i("milk_pouch", "dry", true, 5, 15,
      { en: "Milk pouch", hi: "दूध की थैली", mr: "दुधाची पिशवी" },
      { en: "Milk pouches recycle well when rinsed.", hi: "धुली हुई दूध की थैलियाँ अच्छी तरह रीसायकल होती हैं।", mr: "धुतलेल्या दुधाच्या पिशव्या चांगल्या रिसायकल होतात." },
      RINSE_DRY),
    i("plastic_carry_bag", "dry", true, 5, 8,
      { en: "Plastic bag / film", hi: "प्लास्टिक थैली / फ़िल्म", mr: "प्लास्टिक पिशवी / फिल्म" },
      { en: "Clean plastic bags are dry waste.", hi: "साफ़ प्लास्टिक थैलियाँ सूखा कचरा हैं।", mr: "स्वच्छ प्लास्टिक पिशव्या सुका कचरा आहेत." },
      RINSE_DRY),
    i("multilayer_wrapper", "dry", false, 5, 0,
      { en: "Snack wrapper (multilayer)", hi: "चिप्स/बिस्किट रैपर", mr: "चिप्स/बिस्किट रॅपर" },
      { en: "Multilayer wrappers are dry waste but hard to recycle.", hi: "मल्टीलेयर रैपर सूखा कचरा है, पर रीसायकल करना कठिन है।", mr: "मल्टीलेयर रॅपर सुका कचरा आहे, पण रिसायकल करणे कठीण आहे." },
      RINSE_DRY),
    i("cardboard", "dry", true, 100, 8,
      { en: "Cardboard / carton", hi: "गत्ता / कार्टन", mr: "पुठ्ठा / कार्टन" },
      { en: "Cardboard is a dry recyclable. Keep it dry.", hi: "गत्ता सूखा रीसायकल कचरा है। उसे सूखा रखें।", mr: "पुठ्ठा सुका रिसायकल कचरा आहे. तो कोरडा ठेवा." },
      { en: "Flatten it and keep it in the DRY bag.", hi: "चपटा करके सूखे थैले में रखें।", mr: "चपटा करून सुक्या पिशवीत ठेवा." }),
    i("paper_newspaper", "dry", true, 50, 15,
      { en: "Paper / newspaper", hi: "कागज़ / अखबार", mr: "कागद / वर्तमानपत्र" },
      { en: "Clean paper is a dry recyclable.", hi: "साफ़ कागज़ सूखा रीसायकल कचरा है।", mr: "स्वच्छ कागद सुका रिसायकल कचरा आहे." },
      { en: "Keep paper clean and dry, in the DRY bag.", hi: "कागज़ को साफ़-सूखा रखकर सूखे थैले में डालें।", mr: "कागद स्वच्छ-कोरडा ठेवून सुक्या पिशवीत टाका." }),
    i("glass_bottle", "dry", true, 250, 2,
      { en: "Glass bottle / jar", hi: "काँच की बोतल / जार", mr: "काचेची बाटली / बरणी" },
      { en: "Unbroken glass is dry waste.", hi: "साबुत काँच सूखा कचरा है।", mr: "न फुटलेली काच सुका कचरा आहे." },
      RINSE_DRY),
    i("metal_can", "dry", true, 15, 100,
      { en: "Metal can", hi: "धातु का डिब्बा", mr: "धातूचा डबा" },
      { en: "Aluminium and tin cans are high-value dry recyclables.", hi: "एल्युमिनियम व टिन के डिब्बे कीमती सूखा कचरा हैं।", mr: "अॅल्युमिनियम व टिनचे डबे मौल्यवान सुका कचरा आहेत." },
      RINSE_DRY),
    i("tetra_pak", "dry", true, 25, 5,
      { en: "Tetra Pak carton", hi: "टेट्रा पैक", mr: "टेट्रा पॅक" },
      { en: "Juice and milk cartons are dry recyclables.", hi: "जूस/दूध के कार्टन सूखा कचरा हैं।", mr: "ज्यूस/दुधाचे कार्टन सुका कचरा आहेत." },
      RINSE_DRY),
    i("thermocol", "dry", false, 10, 0,
      { en: "Thermocol / foam", hi: "थर्मोकोल", mr: "थर्माकोल" },
      { en: "Thermocol is dry waste.", hi: "थर्मोकोल सूखा कचरा है।", mr: "थर्माकोल सुका कचरा आहे." },
      RINSE_DRY),
    i("plastic_container", "dry", true, 30, 15,
      { en: "Plastic container / cup / lid", hi: "प्लास्टिक डिब्बा / कप / ढक्कन", mr: "प्लास्टिक डबा / कप / झाकण" },
      { en: "Rigid plastic is a dry recyclable.", hi: "कड़ा प्लास्टिक सूखा रीसायकल कचरा है।", mr: "कडक प्लास्टिक सुका रिसायकल कचरा आहे." },
      RINSE_DRY),
    i("paper_cup", "dry", false, 10, 0,
      { en: "Paper cup", hi: "कागज़ का कप", mr: "कागदी कप" },
      { en: "Paper cups are plastic-lined dry waste.", hi: "कागज़ के कप प्लास्टिक-परत वाला सूखा कचरा हैं।", mr: "कागदी कप प्लास्टिक-थर असलेला सुका कचरा आहे." },
      RINSE_DRY),
    // ---- sanitary
    i("sanitary_pad_diaper", "sanitary", false, 40, 0,
      { en: "Sanitary pad / diaper", hi: "सैनिटरी पैड / डायपर", mr: "सॅनिटरी पॅड / डायपर" },
      { en: "Sanitary waste is a health risk for waste pickers and ruins dry recyclables.", hi: "सैनिटरी कचरा सफ़ाईकर्मियों के लिए ख़तरा है और सूखे कचरे को ख़राब करता है।", mr: "सॅनिटरी कचरा कचरावेचकांसाठी धोकादायक आहे आणि सुका कचरा खराब करतो." },
      TO_SANITARY),
    i("soiled_tissue", "sanitary", false, 5, 0,
      { en: "Used tissue / napkin", hi: "इस्तेमाल किया टिश्यू", mr: "वापरलेला टिश्यू" },
      { en: "Soiled tissues are sanitary waste.", hi: "गंदे टिश्यू सैनिटरी कचरा हैं।", mr: "खराब टिश्यू सॅनिटरी कचरा आहेत." },
      TO_SANITARY),
    i("mask", "sanitary", false, 5, 0,
      { en: "Face mask", hi: "मास्क", mr: "मास्क" },
      { en: "Used masks are sanitary waste.", hi: "इस्तेमाल किए मास्क सैनिटरी कचरा हैं।", mr: "वापरलेले मास्क सॅनिटरी कचरा आहेत." },
      TO_SANITARY),
    // ---- special care
    i("battery", "special_care", false, 25, 0,
      { en: "Battery", hi: "बैटरी", mr: "बॅटरी" },
      { en: "Batteries leak toxic metals and can start fires in trucks.", hi: "बैटरी से ज़हरीली धातुएँ रिसती हैं और गाड़ियों में आग लग सकती है।", mr: "बॅटरीतून विषारी धातू गळतात आणि गाड्यांमध्ये आग लागू शकते." },
      TO_SPECIAL),
    i("cfl_tubelight", "special_care", false, 100, 0,
      { en: "CFL / tube light", hi: "सीएफएल / ट्यूबलाइट", mr: "सीएफएल / ट्यूबलाईट" },
      { en: "CFLs contain mercury.", hi: "सीएफएल में पारा होता है।", mr: "सीएफएलमध्ये पारा असतो." },
      TO_SPECIAL),
    i("medicine_strip_bottle", "special_care", false, 15, 0,
      { en: "Medicines / blister strip", hi: "दवाइयाँ / गोलियों की पट्टी", mr: "औषधे / गोळ्यांची पट्टी" },
      { en: "Expired medicines are special-care waste.", hi: "एक्सपायर दवाइयाँ विशेष देखभाल कचरा हैं।", mr: "मुदत संपलेली औषधे विशेष काळजी कचरा आहेत." },
      TO_SPECIAL),
    i("syringe_thermometer", "special_care", false, 10, 0,
      { en: "Syringe / thermometer", hi: "सिरिंज / थर्मामीटर", mr: "सिरिंज / थर्मामीटर" },
      { en: "Needles injure waste pickers; mercury thermometers are toxic.", hi: "सुइयाँ सफ़ाईकर्मियों को घायल करती हैं; पारे वाले थर्मामीटर ज़हरीले हैं।", mr: "सुया कचरावेचकांना इजा करतात; पाऱ्याचे थर्मामीटर विषारी आहेत." },
      TO_SPECIAL),
    i("paint_pesticide_container", "special_care", false, 100, 0,
      { en: "Paint / pesticide container", hi: "पेंट / कीटनाशक डिब्बा", mr: "रंग / कीटकनाशक डबा" },
      { en: "Chemical residues are hazardous.", hi: "रसायनों के अवशेष ख़तरनाक हैं।", mr: "रसायनांचे अवशेष धोकादायक आहेत." },
      TO_SPECIAL),
    i("small_e_waste", "special_care", false, 80, 0,
      { en: "Small e-waste (cable, charger)", hi: "छोटा ई-कचरा (तार, चार्जर)", mr: "लहान ई-कचरा (वायर, चार्जर)" },
      { en: "E-waste must go to an authorised recycler.", hi: "ई-कचरा अधिकृत रीसायक्लर को ही जाना चाहिए।", mr: "ई-कचरा अधिकृत रिसायकलरकडेच गेला पाहिजे." },
      TO_SPECIAL),
  ],
};

export const RULES_PACKS: Record<string, RulesPack> = { [IN_SWM_2026.id]: IN_SWM_2026 };

export function itemFor(pack: RulesPack, label: string): CatalogItem | undefined {
  return pack.items.find((x) => x.label === label);
}

/** Display name of a label in a language (falls back to the label itself). Shared by server and client code. */
export const itemName = (label: string, lang: Lang, pack: RulesPack = IN_SWM_2026) =>
  itemFor(pack, label)?.name[lang] ?? label.replaceAll("_", " ");
