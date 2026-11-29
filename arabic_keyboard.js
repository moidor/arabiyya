/* Arabiyya 4.4 — clavier arabe virtuel : lettres et tashkīl, sans service externe. */
const vkLetterRows=[["ض","ص","ث","ق","ف","غ","ع","ه","خ","ح","ج"],["ش","س","ي","ب","ل","ا","ت","ن","م","ك","ط"],["ئ","ء","ؤ","ر","لا","ى","ة","و","ز","ظ","ذ","د"],["أ","إ","آ","ٱ"]];
const vkDiacritics=[{"char":"َ","name":"Fatḥa","hint":"a"},{"char":"ِ","name":"Kasra","hint":"i"},{"char":"ُ","name":"Ḍamma","hint":"u"},{"char":"ْ","name":"Sukūn","hint":"sans voyelle"},{"char":"ّ","name":"Shadda","hint":"consonne doublée"},{"char":"ً","name":"Tanwīn fatḥ","hint":"an"},{"char":"ٍ","name":"Tanwīn kasr","hint":"in"},{"char":"ٌ","name":"Tanwīn ḍamm","hint":"un"},{"char":"ٰ","name":"Alif suscrit","hint":"ā"}];
const vkCarets=new WeakMap();
let vkFieldCounter=0;
function vkTransform(value,start,end,key,kind) {
  const prefix=value.slice(0,start), suffix=value.slice(end);
  if(kind==="delete"){
    if(start!==end)return {value:prefix+suffix,caret:start};
    if(start===0)return {value,caret:0};
    const last=Array.from(prefix).at(-1);
    const previous=prefix.slice(0,-last.length);
    return {value:previous+suffix,caret:previous.length};
  }
  if(kind==="mark"){
    // Poser le diacritique juste après la sélection ou au niveau du curseur.
    const result=value.slice(0,end)+key+value.slice(end);
    return {value:result,caret:end+key.length};
  }
  const token=kind==="space"?" ":kind==="newline"?"\n":key;
  return {value:prefix+token+suffix,caret:prefix.length+token.length};
}

function vkRemember(field){
  if(typeof field.selectionStart!=="number")return;
  vkCarets.set(field,{start:field.selectionStart,end:field.selectionEnd});
}

function vkInsert(field,key,kind){
 if(field.disabled||field.readOnly)return;
 const selection=vkCarets.get(field);
 const start=selection?.start??field.selectionStart??field.value.length;
 const end=selection?.end??field.selectionEnd??start;
 const result=vkTransform(field.value,start,end,key,kind);
 field.value=result.value;
 try{field.focus({preventScroll:true});}catch{field.focus();}
 if(typeof field.setSelectionRange==="function")field.setSelectionRange(result.caret,result.caret);
 vkRemember(field);
 field.dispatchEvent(new Event("input",{bubbles:true}));
}

function vkBuildButton(key,kind,description){
 const button=document.createElement("button");
 button.type="button";
 button.className="arabic-vk-key "+(kind==="mark"?"arabic-vk-mark":(kind==="delete"||kind==="space"||kind==="newline"?"arabic-vk-control":""));
 button.dataset.vkKey=key;
 button.dataset.vkKind=kind;
 button.setAttribute("aria-label",description||("Insérer "+key));
 button.title=description||("Insérer "+key);
 if(kind==="mark"){
   const sym=document.createElement("span");
   sym.className="arabic-vk-symbol";
   sym.lang="ar";sym.dir="rtl";
   sym.textContent="◌"+key;
   const sub=document.createElement("small");
   sub.textContent=description||"Voyelle";
   button.append(sym,sub);
 }else{
   button.textContent=kind==="delete"?"⌫ Effacer":kind==="space"?"Espace":kind==="newline"?"↵ Ligne":key;
   if(kind==="letter")button.lang="ar";
 }
 return button;
}

function mountArabicKeyboards(root=document){
 const fields=root.querySelectorAll('textarea[lang^="ar"],input[lang^="ar"]:not([type="hidden"]):not([type="file"]):not([type="checkbox"]):not([type="radio"])');
 fields.forEach(field=>{
  if(field.dataset.arabicVirtualKeyboard==="1"&&field.nextElementSibling?.classList.contains("arabic-keyboard"))return;
  if(!field.id)field.id="arabic-vk-field-"+(++vkFieldCounter);
  field.dataset.arabicVirtualKeyboard="1";
  field.addEventListener("click",()=>vkRemember(field));
  field.addEventListener("keyup",()=>vkRemember(field));
  field.addEventListener("select",()=>vkRemember(field));
  field.addEventListener("focus",()=>vkRemember(field));
  field.addEventListener("blur",()=>vkRemember(field));
  field.addEventListener("input",()=>vkRemember(field));

  const keyboard=document.createElement("section");
  keyboard.className="arabic-keyboard";
  keyboard.setAttribute("role","group");
  keyboard.setAttribute("aria-label","Clavier arabe virtuel et signes de vocalisation");
  const toolbar=document.createElement("div");
  toolbar.className="arabic-vk-toolbar";
  const title=document.createElement("strong");
  title.textContent="⌨ Clavier arabe";
  const toggle=document.createElement("button");
  toggle.type="button";toggle.className="arabic-vk-toggle";
  toggle.textContent="Masquer";
  toggle.setAttribute("aria-expanded","true");
  toggle.setAttribute("aria-controls",field.id+"-keyboard-keys");
  toolbar.append(title,toggle);
  const content=document.createElement("div");
  content.className="arabic-vk-content";
  content.id=field.id+"-keyboard-keys";
  for(const row of vkLetterRows){
    const line=document.createElement("div");line.className="arabic-vk-row";
    for(const key of row)line.appendChild(vkBuildButton(key,"letter","Insérer la lettre "+key));
    content.append(line);
  }
  const markHeading=document.createElement("div");
  markHeading.className="arabic-vk-hint";
  markHeading.textContent="Voyelles et signes : clique sur la lettre dans ton texte, puis sur le signe souhaité.";
  content.append(markHeading);
  const marks=document.createElement("div");marks.className="arabic-vk-row";
  for(const mark of vkDiacritics)marks.appendChild(vkBuildButton(mark.char,"mark",mark.name+" ("+mark.hint+")"));
  content.append(marks);
  const controls=document.createElement("div");controls.className="arabic-vk-row arabic-vk-actions";
  controls.append(vkBuildButton(" ","space","Insérer un espace"),vkBuildButton("","delete","Effacer le caractère précédent"));
  if(field.tagName==="TEXTAREA")controls.appendChild(vkBuildButton("\n","newline","Passer à la ligne"));
  for(const p of ["،","؟","."])controls.appendChild(vkBuildButton(p,"punctuation","Insérer "+p));
  content.append(controls);
  const tip=document.createElement("p");
  tip.className="arabic-vk-hint";
  tip.textContent="Le texte est enregistré comme si tu écrivais au clavier. Les signes se placent au niveau du curseur.";
  content.append(tip);
  toggle.addEventListener("click",()=>{
    content.hidden=!content.hidden;
    toggle.textContent=content.hidden?"Afficher":"Masquer";
    toggle.setAttribute("aria-expanded",content.hidden?"false":"true");
  });
  keyboard.addEventListener("mousedown",e=>{
    if(e.target.closest("button[data-vk-key]"))e.preventDefault();
  });
  keyboard.addEventListener("click",e=>{
    const key=e.target.closest("button[data-vk-key]");
    if(!key)return;
    e.preventDefault();
    vkInsert(field,key.dataset.vkKey||"",key.dataset.vkKind||"letter");
  });
  keyboard.append(toolbar,content);
  field.insertAdjacentElement("afterend",keyboard);
  vkRemember(field);
 });
}
