
/* Arabiyya — interface du dictionnaire. */
let dictQuery="",dictType="all",dictLevel="all",dictSource="all",dictPage=0;
const DICT_PAGE_SIZE=48;
function dictCandidates(){
 const full=window.ARABIYYA_DICTIONARY||[];
 const search=dictSearchKey(dictQuery);
 return full.filter(e=>{
  if(dictType!=="all"&&e.type!==dictType)return false;
  if(dictLevel!=="all"&&!e.levels.includes(dictLevel))return false;
  if(dictSource==="archive"&&!e.sourceLabels.includes(DICT_ARCHIVE_SOURCE))return false;
  if(!search)return true;
  const terms=[e.ar,e.fr,e.archiveGloss,e.plural,e.pluralAlt,e.feminine,e.pluralM,e.pluralF,e.past,e.present,e.masdar,...(e.sourceLabels||[])].filter(Boolean).join(" ");
  return dictSearchKey(terms).includes(search);
 });
}
function dictTypes(){
 return [["all","Tout le vocabulaire"],["noun","Substantifs / pluriels"],["verb","Verbes / maṣdar"],["adjective","Adjectifs"],["time","Mois"],["word","Autres mots"]];
}
function dictField(label,value){
 return value?`<span class="dictionary-field"><small>${esc(label)}</small>${arabic(value,'arabic-md')}</span>`:"";
}
function dictCard(e){
 const infos=[];
 if(e.gender)infos.push(`<span class="dictionary-meta">${esc(e.gender)}</span>`);
 if(e.type==="noun")infos.push(dictField("Pluriel",e.plural),e.pluralAlt&&e.pluralAlt!==e.plural?dictField("Autre pluriel",e.pluralAlt):"");
 if(e.type==="verb"){
  infos.push(dictField("Inaccompli",e.present),dictField("Maṣdar",e.masdar));
 }
 if(e.type==="adjective"){
  infos.push(dictField("Féminin",e.feminine),dictField("Pl. masculin",e.pluralM),dictField("Pl. féminin",e.pluralF));
 }
 if(e.type==="time")infos.push(dictField("Nom levantin du mois",e.feminine));
 const source=(e.sourceLabels||[]).join(" · ");
 const fromCourse=(e.sourceLabels||[]).includes("Cours Arabiyya");
 const category={noun:"Nom",verb:"Verbe",adjective:"Adjectif",time:"Mois",word:"Vocabulaire"}[e.type]||"Mot";
 return `<article class="dictionary-card"><div class="dictionary-card-head"><span class="level">${category}</span><span class="small-muted">${e.levels.filter(l=>l!=="Compléments").join(", ")||"Complément"}</span></div>
 <div class="dictionary-arabic" lang="ar" dir="rtl">${esc(e.ar)}</div><strong class="dictionary-fr">${esc(e.fr)}</strong>
 ${infos.length?`<div class="dictionary-fields">${infos.join("")}</div>`:""}
 <p class="dictionary-source">${fromCourse?"📚":"✍️"} ${esc(source)}</p>
 ${e.note?`<p class="small-muted">${esc(e.note)}</p>`:""}
 ${e.lesson?`<button class="btn btn-text dictionary-see-lesson" data-lesson="${esc(e.lesson)}">Étudier dans le cours →</button>`:""}
 </article>`;
}
function dictResults(){
 const candidates=dictCandidates();
 const totalPages=Math.max(1,Math.ceil(candidates.length/DICT_PAGE_SIZE));
 dictPage=Math.min(Math.max(0,dictPage),totalPages-1);
 const visible=candidates.slice(dictPage*DICT_PAGE_SIZE,(dictPage+1)*DICT_PAGE_SIZE);
 return `<div class="dictionary-result-count"><strong>${candidates.length}</strong> entrée(s) trouvée(s) · Page ${dictPage+1}/${totalPages}</div>
 <div class="dictionary-grid">${visible.map(dictCard).join("")||'<div class="card empty"><h3>Aucun résultat</h3><p>Essaie un mot français, un mot arabe ou un autre filtre.</p></div>'}</div>
 <div class="dictionary-pager"><button type="button" class="btn btn-outline" data-dict-page="-1" ${dictPage===0?"disabled":""}>← Précédent</button>
 <span class="small-muted">${dictPage+1} / ${totalPages}</span>
 <button type="button" class="btn btn-outline" data-dict-page="1" ${dictPage>=totalPages-1?"disabled":""}>Suivant →</button></div>`;
}
function dictionaryPage(){
 const d=window.ARABIYYA_DICTIONARY||[],counts={};
 for(const e of d)counts[e.type]=(counts[e.type]||0)+1;
 return `<div class="section-heading" style="margin-top:0"><div><div class="eyebrow">Lexique personnel · Arabe littéraire vocalisé</div>
 <h1>Dictionnaire Arabiyya</h1><p class="muted">${d.length} entrées tirées des cours, d’un ancien tableau ou de compléments. Recherche en arabe sans avoir à taper les voyelles, ou en français.</p></div></div>
 <div class="notice"><strong>Origine des mots :</strong> 📚 « Cours Arabiyya » signifie extrait du catalogue existant ; ✍️ « Complément reconstitué » signifie ajouté pour enrichir un thème retrouvé dans les anciens échanges. « Ancien tableau » signale les noms et pluriels de l’extrait retrouvé, revus et dédoublonnés. La partie manquante n’a pas été reconstituée.</div>
 <div class="card mt-20"><label for="dictSearch">Rechercher un mot ou une traduction</label>
 <input type="search" id="dictSearch" class="answer-input" placeholder="Ex. livre, école, كِتَابٌ, يَكْتُبُ..." value="${esc(dictQuery)}" autocomplete="off" />
 <div class="dictionary-filters">
 <label>Catégorie<select id="dictType">${dictTypes().map(([value,label])=>`<option value="${value}" ${dictType===value?"selected":""}>${label}${value==="all"?"":` (${counts[value]||0})`}</option>`).join("")}</select></label>
 <label>Niveau<select id="dictLevel">${["all","A1","A2","B1","B2","Compléments"].map(level=>`<option value="${level}" ${dictLevel===level?"selected":""}>${level==="all"?"Tous les niveaux":level}</option>`).join("")}</select></label>
 <label>Source<select id="dictSource"><option value="all" ${dictSource==="all"?"selected":""}>Toutes les sources</option><option value="archive" ${dictSource==="archive"?"selected":""}>Ancien tableau</option></select></label>
 </div></div>
 <div id="dictResults">${dictResults()}</div>`;
}
function dictionaryHandleInput(e){
 if(e.target.id==="dictSearch"){dictQuery=e.target.value;dictPage=0;const el=document.getElementById("dictResults");if(el)el.innerHTML=dictResults();return true;}
 if(e.target.id==="dictType"){dictType=e.target.value;dictPage=0;const el=document.getElementById("dictResults");if(el)el.innerHTML=dictResults();return true;}
 if(e.target.id==="dictSource"){dictSource=e.target.value;dictPage=0;const el=document.getElementById("dictResults");if(el)el.innerHTML=dictResults();return true;}
 if(e.target.id==="dictLevel"){dictLevel=e.target.value;dictPage=0;const el=document.getElementById("dictResults");if(el)el.innerHTML=dictResults();return true;}
 return false;
}
function dictionaryHandleClick(target){
 if(target.dataset.dictPage!==undefined){
  dictPage=Math.max(0,dictPage+Number(target.dataset.dictPage));
  const el=document.getElementById("dictResults");if(el)el.innerHTML=dictResults();
  el?.scrollIntoView({behavior:"smooth",block:"start"});
  return true;
 }
 return false;
}
