
/* Dictionnaire Arabiyya — sources distingues :
 * Fragments de thèmes rappelés par les anciennes conversations ; pas de transcription exhaustive vérifiable ;
 * Les conversations complètes et documents Word n'ont pas été retrouvés.
 * Les formes de complément sont des propositions pédagogiques vérifiées ponctuellement, non des transcriptions. Certains pluriels
 * féminins de couleurs sont des formes rares ou contextuelles.
 * Les mots supplémentaires viennent exclusivement des contenus des cours Arabiyya.
 */
const DICT_LEGACY={"nouns":[["كِتَابٌ","كُتُبٌ","livre"],["قَلَمٌ","أَقْلَامٌ","stylo"],["مَكْتَبٌ","مَكَاتِبُ","bureau"],["طَالِبٌ","طُلَّابٌ","étudiant"],["مُدَرِّسٌ","مُدَرِّسُونَ","professeur"],["سَيَّارَةٌ","سَيَّارَاتٌ","voiture"],["بَيْتٌ","بُيُوتٌ","maison"],["طَاوِلَةٌ","طَاوِلَاتٌ","table"],["كُرْسِيٌّ","كَرَاسِيُّ","chaise"],["كَلْبٌ","كِلَابٌ","chien"],["قِطَّةٌ","قِطَطٌ","chat"],["صَدِيقٌ","أَصْدِقَاءُ","ami"],["أُسْتَاذٌ","أَسَاتِذَةٌ","enseignant"],["طَعَامٌ","أَطْعِمَةٌ","nourriture"],["كُوبٌ","أَكْوَابٌ","verre"],["مَاءٌ","مِيَاهٌ","eau"],["وَلَدٌ","أَوْلَادٌ","garçon"],["بِنْتٌ","بَنَاتٌ","fille"],["رَجُلٌ","رِجَالٌ","homme"],["اِمْرَأَةٌ","نِسَاءٌ","femme"],["قَلْبٌ","قُلُوبٌ","cœur"],["بَابٌ","أَبْوَابٌ","porte"],["شَجَرَةٌ","أَشْجَارٌ","arbre"],["زَهْرَةٌ","زُهُورٌ","fleur"],["مَسْجِدٌ","مَسَاجِدُ","mosquée"],["طَبِيبٌ","أَطِبَّاءُ","médecin"],["طَائِرٌ","طُيُورٌ","oiseau"],["بَحْرٌ","بِحَارٌ","mer"],["نَهْرٌ","أَنْهَارٌ","rivière"],["سُوقٌ","أَسْوَاقٌ","marché"],["كِيسٌ","أَكْيَاسٌ","sac"],["حَقِيبَةٌ","حَقَائِبُ","valise, sac"],["مَدِينَةٌ","مُدُنٌ","ville"],["قَرْيَةٌ","قُرًى","village"],["طَرِيقٌ","طُرُقٌ","chemin, route"],["شَاطِئٌ","شَوَاطِئُ","plage"]],"colors":[["أَبْيَضُ","بَيْضَاءُ","بِيضٌ","بَيْضَاوَاتٌ","blanc"],["أَسْوَدُ","سَوْدَاءُ","سُودٌ","سَوْدَاوَاتٌ","noir"],["أَحْمَرُ","حَمْرَاءُ","حُمْرٌ","حَمْرَاوَاتٌ","rouge"],["أَزْرَقُ","زَرْقَاءُ","زُرْقٌ","زَرْقَاوَاتٌ","bleu"],["أَخْضَرُ","خَضْرَاءُ","خُضْرٌ","خَضْرَاوَاتٌ","vert"],["أَصْفَرُ","صَفْرَاءُ","صُفْرٌ","صَفْرَاوَاتٌ","jaune"],["بُنِّيٌّ","بُنِّيَّةٌ","بُنِّيُّونَ","بُنِّيَّاتٌ","marron"]],"months":[["يَنَايِرُ","كَانُونُ الثَّانِي","janvier"],["فِبْرَايِرُ","شُبَاطُ","février"],["مَارِسُ","آذَارُ","mars"],["أَبْرِيلُ","نَيْسَانُ","avril"],["مَايُو","أَيَّارُ","mai"],["يُونْيُو","حَزِيرَانُ","juin"],["يُولْيُو","تَمُّوزُ","juillet"],["أَغُسْطُسُ","آبُ","août"],["سِبْتَمْبِرُ","أَيْلُولُ","septembre"],["أُكْتُوبَرُ","تِشْرِينُ الْأَوَّلِ","octobre"],["نُوفَمْبِرُ","تِشْرِينُ الثَّانِي","novembre"],["دِيسَمْبِرُ","كَانُونُ الْأَوَّلِ","décembre"]],"verbs":[["غَسَلَ","يَغْسِلُ","غَسْلٌ","laver"],["اِسْتَحَمَّ","يَسْتَحِمُّ","اِسْتِحْمَامٌ","se doucher"],["رَتَّبَ","يُرَتِّبُ","تَرْتِيبٌ","ranger"],["نَظَّفَ","يُنَظِّفُ","تَنْظِيفٌ","nettoyer"],["أَحَبَّ","يُحِبُّ","حُبٌّ","aimer"],["مَارَسَ","يُمَارِسُ","مُمَارَسَةٌ","pratiquer"],["ذَهَبَ","يَذْهَبُ","ذَهَابٌ","aller"],["اِسْتَيْقَظَ","يَسْتَيْقِظُ","اِسْتِيقَاظٌ","se réveiller"]]};
function dictStrip(ar){return String(ar||"").normalize("NFKD").replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,"").replace(/[إأآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ئ/g,"ي").replace(/ؤ/g,"و").replace(/\s+/g," ").trim();}
function dictSearchKey(s){return dictStrip(String(s||"")).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();}
function dictWordType(ar,fr){
 if(/\b(?:adj\.|adjectif|rouge|blanc|vert|bleu|jaune|noir|grand|petit)\b/i.test(fr))return "adjective";
 if(/\b(?:m\.|f\.)\s*,\s*pl\.|\bpl\.\s*[\u0600-\u06FF]/i.test(fr))return "noun";
 return "word";
}
function dictBuild(){
 const map=new Map();
 const add=(x)=>{
  if(!x?.ar)return;
  const key=x.type+":"+dictStrip(x.ar);
  const e=map.get(key);
  if(e){
   if(!e.plural&&x.plural)e.plural=x.plural;
   if(!e.gender&&x.gender)e.gender=x.gender;
   if(!e.feminine&&x.feminine)e.feminine=x.feminine;
   if(!e.pluralM&&x.pluralM)e.pluralM=x.pluralM;
   if(!e.pluralF&&x.pluralF)e.pluralF=x.pluralF;
   if(!e.past&&x.past)e.past=x.past;
   if(!e.present&&x.present)e.present=x.present;
   if(!e.masdar&&x.masdar)e.masdar=x.masdar;
   if(!e.fr&&x.fr)e.fr=x.fr;
   if(!e.sourceLabels.includes(x.sourceLabel))e.sourceLabels.push(x.sourceLabel);
   if(!e.levels.includes(x.level))e.levels.push(x.level);
   if(!e.lesson&&x.lesson)e.lesson=x.lesson;
   return;
  }
  map.set(key,{...x,sourceLabels:[x.sourceLabel],levels:[x.level]});
 };
 // Par défaut, tous les mots et verbes présents dans les cours.
 for(const l of (typeof lessons!=="undefined"?lessons:[])){
  const level=l.level||"A2",label="Cours Arabiyya";
  for(const [ar,gloss] of (l.words||[])){
   const m=String(gloss).match(/^([^()]*)\s*\(([mf])\.,\s*pl\.\s*([^()]+)\)/i);
   const fr=m?m[1].trim():String(gloss);
   const plural=m?m[3].replace(/[).\s]+$/g,"").trim():"";
   const type=m?"noun":dictWordType(ar,gloss);
   add({ar,fr,type,gender:m?(m[2].toLowerCase()==="m"?"masculin":"féminin"):"",plural,level,sourceLabel:label,lesson:l.id});
  }
  for(const v of (l.verbs||[])){
   if(!v.past||!v.present||!v.masdar)continue;
   add({ar:v.past,fr:v.fr||"",type:"verb",past:v.past,present:v.present,masdar:v.masdar,level,sourceLabel:label,lesson:l.id});
  }
 }
 // Compléments créés pour les thèmes retrouvés ; les tableaux originaux ne sont pas consultables.
 for(const [ar,plural,fr] of DICT_LEGACY.nouns)
  add({ar,plural,fr,type:"noun",level:"Compléments",sourceLabel:"Complément de substantifs (reconstitué, non transcrit)"});
 for(const [ar,feminine,pluralM,pluralF,fr] of DICT_LEGACY.colors)
  add({ar,feminine,pluralM,pluralF,fr,type:"adjective",level:"Archives",sourceLabel:"Complément des couleurs (reconstitué, non transcrit)",note:"Le féminin pluriel peut être rare ou spécialisé selon le nom qualifié ; l'accord courant mérite une étude de contexte."});
 for(const [ar,levant,fr] of DICT_LEGACY.months)
  add({ar,fr,type:"time",feminine:levant,level:"Archives",sourceLabel:"Complément des mois (reconstitué, non transcrit)",note:"Nom du mois international ; la forme complémentaire est le nom levantin, vocalisé pour faciliter la lecture."});
 for(const [past,present,masdar,fr] of DICT_LEGACY.verbs)
  add({ar:past,past,present,masdar,fr,type:"verb",level:"Archives",sourceLabel:"Complément de verbes (reconstitué, non transcrit)"});
 return [...map.values()].sort((a,b)=>dictSearchKey(a.fr).localeCompare(dictSearchKey(b.fr),"fr"));
}
const ARABIYYA_DICTIONARY=dictBuild();
window.ARABIYYA_DICTIONARY=ARABIYYA_DICTIONARY;
