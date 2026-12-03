const KEY='arabiyya-progress-v1';
const app=document.getElementById('app');
document.title='Arabiyya 4.5.1 — clavier arabe vocalisé, parcours A1 à B2';
const DEFAULT=()=>({completed:{},manualDone:{},xp:0,days:{},cards:{},study:{},writings:{},attempts:{},settings:{arabicScale:1,dark:false}});
let state=readStore();
let view='home',lessonID=null,quiz=null,review=null,installPrompt=null,voiceWarned=false;
const ESC={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>ESC[c]);}
function arabic(s,cls='arabic-lg'){return `<span class="${cls}" dir="rtl" lang="ar">${esc(s)}</span>`;}
function arabicText(t){return esc(t).replace(/([\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]+(?:\s+[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]+)*)/g,'<span class="arabic-inline" lang="ar" dir="rtl">$1</span>');}
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
function addDays(days){const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+days);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
function readStore(){try{let data=JSON.parse(localStorage.getItem(KEY)||'null');if(data && typeof data==='object' && !Array.isArray(data))return { ...DEFAULT(),...data,completed:data.completed||{},manualDone:data.manualDone||{},days:data.days||{},cards:data.cards||{},study:data.study||{},writings:data.writings||{},attempts:data.attempts||{},settings:{...DEFAULT().settings,...data.settings}};}catch{}return DEFAULT();}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch{alert('Le navigateur ne permet pas de sauvegarder la progression.');}}
function recordActivity(){state.days[today()]=true;}
function streak(){let d=new Date();d.setHours(12,0,0,0);const current=()=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;if(!state.days[current()])d.setDate(d.getDate()-1);let n=0;while(state.days[current()]){n++;d.setDate(d.getDate()-1);}return n;}
const selectedLesson=()=>lessons.find(l=>l.id===lessonID);
const completeCount=()=>lessons.filter(l=>moduleFinished(l.id)).length;
const quizCompleteCount=()=>lessons.filter(l=>Boolean(state.completed?.[l.id])).length;
const dueCount=()=>Object.entries(state.cards).filter(([id,c])=>c?.due<=today() && lessons.some(l=>id.startsWith(l.id+':'))).length;
function navigate(dest,id=null){view=dest;lessonID=id;quiz=null;review=null;render();pushRoute();window.scrollTo({top:0,behavior:'instant'});}
function goLesson(id){navigate('lesson',id);}
function moduleFinished(id){return Boolean(state.manualDone?.[id]||state.completed?.[id]);}

function manuallyFinished(id){return Boolean(state.manualDone?.[id]);}

function toggleModuleDone(id){
 if(!lessons.some(l=>l.id===id))return;
 state.manualDone ||= {};
 if(state.manualDone[id])delete state.manualDone[id];else state.manualDone[id]={date:today()};
 recordActivity();save();
 const scroll=window.scrollY;render();window.scrollTo(0,scroll);replaceRoute();
}

function routeSnapshot(){
 return {__arabiyya:true,view,lessonID,quiz,review,
  b1Exam:typeof b1ActiveExam==='undefined'?null:b1ActiveExam,
  foundationExam:typeof foundationExamID==='undefined'?null:foundationExamID};
}

function replaceRoute(){
 if(window.history?.replaceState)window.history.replaceState(routeSnapshot(),'',location.pathname+location.search+location.hash);
}

function pushRoute(){
 if(!window.history?.pushState)return;
 const old=window.history.state,next=routeSnapshot();
 if(old?.__arabiyya&&old.view===next.view&&old.lessonID===next.lessonID&&old.b1Exam===next.b1Exam&&old.foundationExam===next.foundationExam){replaceRoute();return;}
 window.history.pushState(next,'',location.pathname+location.search);
}

function restoreRoute(route){
 if(!route?.__arabiyya)return;
 view=route.view||'home';lessonID=route.lessonID??null;quiz=route.quiz??null;review=route.review??null;
 if(typeof b1ActiveExam!=='undefined')b1ActiveExam=route.b1Exam??null;
 if(typeof foundationExamID!=='undefined')foundationExamID=route.foundationExam??null;
 if((view==='quiz'||view==='result')&&!quiz)view='lesson';
 if(view==='lesson'&&!lessons.some(l=>l.id===lessonID))view='lessons';
 render();window.scrollTo({top:0,behavior:'instant'});
}
function navButton(k,ico,name){return `<button data-nav="${k}" class="${view===k?'active':''}"><span class="nav-ico">${ico}</span>${name}</button>`;}
function bottomButton(k,ico,name){return `<button data-nav="${k}" class="${view===k?'active':''}"><span class="ico">${ico}</span>${name}</button>`;}
function shell(inner){const arabicScale=Math.min(1.6,Math.max(.85,Number(state.settings.arabicScale)||1));document.documentElement.style.setProperty('--arabic-scale',arabicScale);document.documentElement.dataset.theme=state.settings.dark?'dark':'light';return `<div class="app-shell"><aside class="sidebar"><div class="brand"><div class="brand-icon" lang="ar">ع</div><div><div class="brand-name">arabiyya<span style="color:var(--gold)">.</span></div><div class="brand-sub">Mon arabe, chaque jour</div></div></div><nav class="nav" aria-label="Navigation">${navButton('home','⌂','Accueil')}${navButton('lessons','▦','Mes leçons ('+lessons.length+')')}${navButton('review','◈','Révisions')}${navButton('b1prep','🎓','Préparation B1')}${navButton('foundations','📚','Bilans A1 / A2')}${navButton('dictionary','📖','Dictionnaire')}${navButton('settings','⚙','Réglages')}</nav><div class="side-note"><strong>🌿 Un peu chaque jour</strong>Quatre séances de 25–35 minutes par module, puis des révisions espacées.</div></aside><main class="main"><div class="topline"><span class="eyebrow">الفُصْحَى + اللَّهْجَة الشَّامِيَّة</span><div class="top-stats"><span class="stat-pill">🔥 ${streak()} j</span><span class="stat-pill">✦ ${state.xp||0} XP</span></div></div>${inner}<p class="footnote mt-20">Arabiyya · Parcours A1–B2 · v4.4 · Les scores internes ne valent pas certification CECRL.</p></main><nav class="bottombar" aria-label="Navigation mobile">${bottomButton('home','⌂','Accueil')}${bottomButton('lessons','▦','Leçons ('+lessons.length+')')}${bottomButton('review','◈','Réviser')}${bottomButton('b1prep','🎓','B1')}${bottomButton('settings','⚙','Réglages')}</nav></div>`;}
function miniBar(n,t){return `<div class="mini-progress"><div class="progress-track"><div class="progress-fill" style="width:${Math.round(100*n/Math.max(1,t))}%"></div></div><span class="small-muted">${n}/${t}</span></div>`;}
function lessonCard(l){
 const done=moduleFinished(l.id),manual=manuallyFinished(l.id),quizResult=state.completed[l.id],step=Object.values(state.study?.[l.id]?.steps||{}).filter(Boolean).length;
 const sub=done?`<span class="completed">✓ ${manual?'Terminé':`Quiz validé · ${quizResult.score}/${quizResult.total}`}</span>${manual&&quizResult?`<span class="small-muted"> · Quiz ${quizResult.score}/${quizResult.total}</span>`:''}`:`<span class="muted">${l.minutes} min de travail guidé · ${l.level}</span>`;
 return `<article class="card lesson-card"><div class="emoji-square">${l.emoji}</div><div class="details"><span class="level">${l.level} · Mois ${displayMonth(l)}</span><h3>${esc(l.title)}</h3><p class="small-muted">${esc(l.goal)}</p><p class="small-muted mt-20">${step}/4 séances préparées</p><p style="margin-top:7px">${sub}</p><button class="btn btn-soft" data-lesson="${l.id}">${done?'Réviser ce module':'Étudier le module'} →</button></div></article>`;
}
function home(){
 const next=lessons.find(l=>!moduleFinished(l.id))||lessons[0];const done=completeCount();
 const totalWords=lessons.reduce((n,l)=>n+l.words.length,0);
 return `<section class="hero"><div><span class="eyebrow" style="color:#c1e8d6">الْعَرَبِيَّةُ خُطْوَةً خُطْوَةً</span><h1>Ton parcours complet<br>de A1 à B2.</h1><p>26 mois indicatifs, ${lessons.length} modules chargés, dialogues, rédaction, conjugaison, maṣdar et arabe levantin. Progresser par la pratique, pas par la simple lecture.</p><button class="btn btn-light" data-lesson="${next.id}">↗ ${done?'Reprendre là où j’en suis':'Démarrer au niveau A1'}</button></div><div class="hero-art" dir="rtl" lang="ar">تَعَلَّمْ</div></section>
 <div class="section-heading"><h2>Tableau de bord</h2><span class="small-muted">Sauvegarde locale</span></div><div class="cards"><div class="card"><div class="metric-val">${done}<span class="muted" style="font-size:15px">/${lessons.length}</span></div><div class="metric-name">Modules terminés</div>${miniBar(done,lessons.length)}<p class="small-muted">Dont ${quizCompleteCount()} quiz réussis (≥ 80 %) · fin manuelle ou quiz</p></div><div class="card"><div class="metric-val">${streak()} 🔥</div><div class="metric-name">Jours d’activité</div></div><div class="card"><div class="metric-val">${dueCount()}</div><div class="metric-name">Cartes à revoir</div><button class="btn btn-text" data-nav="review" style="padding:3px 0">Réviser →</button></div></div>
 <div class="notice mt-20"><strong>Rythme recommandé :</strong> un module toutes les deux semaines environ. Quatre séances accompagnées + lecture et écoute externes + répétition à voix haute. Compter environ 26 mois, ajustables selon tes résultats. ${totalWords} entrées de vocabulaire sont présentes dans le cursus.</div>
 <div class="notice mt-20" role="status"><strong>Catalogue chargé : ${lessons.length} modules.</strong> ${lessons.filter(l=>l.level==='A1').length} en A1, ${lessons.filter(l=>l.level==='A2').length} en A2, ${lessons.filter(l=>l.level==='B1').length} en B1, ${lessons.filter(l=>l.level==='B2').length} en B2. <button class="btn btn-soft" style="margin-top:10px" data-nav="lessons">Voir les ${lessons.length} modules →</button></div>
 <div class="section-heading"><h2>Préparation B1 / LILATE</h2></div><div class="card"><p>29 unités intensives supplémentaires et 4 simulations originales avec compréhension écrite, rédaction et interaction orale enregistrable. Aucun score interne n'atteste une certification.</p><button class="btn btn-primary mt-20" data-nav="b1prep">Accéder à la préparation B1 →</button></div><div class="section-heading"><h2>Évaluations A1 / A2</h2></div><div class="card"><p>10 bilans progressifs : lecture autocorrigée, rédaction personnelle et rôle oral à jouer. Les résultats aux QCM ne certifient pas le niveau CECRL.</p><button class="btn btn-primary mt-20" data-nav="foundations">Passer un bilan A1 ou A2 →</button></div><div class="section-heading"><h2>Dictionnaire personnel</h2></div><div class="card"><p>Recherche les mots arabes vocalisés, leurs pluriels, les verbes avec maṣdar, les couleurs et les mois. Les entrées indiquent leur provenance.</p><button class="btn btn-primary mt-20" data-nav="dictionary">Consulter le dictionnaire →</button></div><div class="section-heading"><h2>Prochain module</h2><button class="btn btn-text" data-nav="lessons">Voir le programme →</button></div><div class="course-grid">${lessonCard(next)}${lessonCard(lessons[Math.min(lessons.length-1,lessons.indexOf(next)+1)])}</div>
 <div class="section-heading"><h2>Les trois étapes</h2></div><div class="course-grid">${roadmap.map(r=>`<div class="card"><span class="level">${r.level}</span><p class="mt-20">${esc(r.goal)}</p></div>`).join('')}</div><p class="small-muted mt-20">Le niveau réel B1 ou B2 doit être évalué également par compréhension de documents authentiques, production écrite corrigée et échanges oraux avec un interlocuteur.</p>`;
}
function displayMonth(l){return l.track?l.month:l.month+10;}
function lessonList(){
 return `<div class="section-heading" style="margin-top:0"><div><div class="eyebrow">Programme complet · ${lessons.length} unités chargées</div><h1>Mon parcours A1 → B2</h1></div></div>
 <p class="muted">100 unités A1/A2 approfondies et 10 bilans de compétences ; 229 modules conservés au total. Un chapitre se travaille sur plusieurs séances ; tu peux avancer à ton rythme. Les mois sont un repère, pas un calendrier imposé.</p><div class="notice mt-20" role="status"><strong>${lessons.length} modules disponibles :</strong> A1 (${lessons.filter(l=>l.level==='A1').length}), A2 (${lessons.filter(l=>l.level==='A2').length}), B1 (${lessons.filter(l=>l.level==='B1').length}), B2 (${lessons.filter(l=>l.level==='B2').length}). Tu peux faire défiler cette page ou toucher un mois ci-dessous.</div>
 <div class="month-jump" aria-label="Accès rapide aux mois">${Array.from({length:26},(_,i)=>`<a href="#month-${i+1}">${i+1}</a>`).join('')}</div>
 ${Array.from({length:26},(_,i)=>{const num=i+1,ls=lessons.filter(l=>displayMonth(l)===num),lvl=ls[0]?.level;
 return `<section id="month-${num}"><div class="level-heading"><h2>Mois ${num} · ${lvl}</h2><span class="small-muted">${ls.length} module(s) · ${ls.filter(l=>moduleFinished(l.id)).length} terminé(s)</span></div><div class="course-grid">${ls.map(lessonCard).join('')}</div></section>`;}).join('')}`;
}
function playButton(s){return `<button class="listen" data-speak="${esc(s)}" aria-label="Écouter la phrase en arabe" title="Écouter">🔊</button>`;}
function analysisBlock(a){
 const draw=(items,name)=>items?.length?`<div><strong>${name} :</strong><div class="taglist">${items.map(([x,y])=>`<span class="tag">${arabic(x,'arabic-inline')} → ${arabic(y,'arabic-inline')}</span>`).join('')}</div></div>`:'';
 return `<details class="analysis-details"><summary>🔎 Repères lexicaux (sélection ciblée)</summary><div style="padding:8px 0">${draw(a.verbs,'Verbes → maṣdar')}${draw(a.nouns,'Formes nominales')}${draw(a.adjectives,'Adjectifs → base')}<p class="small-muted">Analyse ciblée, non exhaustive : tous les verbes et leurs maṣdar figurent dans la section Conjugaison.</p></div></details>`;
}
function examplesBlock(l){return `<div class="card"><div class="panel-title"><h2>Phrases commentées</h2><span class="small-muted">🔊 Écouter</span></div>${l.examples.map(e=>`<div class="example"><div class="exline"><div class="arabic-text-wrap">${arabic(e.ar,'arabic-xl')}</div>${playButton(e.ar)}</div><p>${esc(e.fr)}</p>${analysisBlock(e.analysis)}</div>`).join('')}</div>`;}
function verbBlock(l){if(!l.verbs.length)return '';return `<div class="card"><h2 class="mb-12">Conjugaison & maṣdar</h2><div class="small-muted mb-12">Verbes donnés à l’accompli (il), à l’inaccompli (il), puis au maṣdar.</div>${l.verbs.map(v=>`<div style="border-top:1px solid var(--edge);padding:16px 0"><div class="exline"><strong>${esc(v.fr)}</strong><a href="https://conjugator.reverso.net/conjugation-arabic-verb-${encodeURIComponent(v.lookup)}.html" target="_blank" rel="noopener noreferrer">↗ Conjuguer sur Reverso</a></div><div class="word-grid" style="margin-top:9px"><div class="word-card">${arabic(v.past,'arabic-lg')}<small>Accompli</small></div><div class="word-card">${arabic(v.present,'arabic-lg')}<small>Inaccompli</small></div></div><p><strong>Maṣdar :</strong> ${arabic(v.masdar,'arabic-inline')}</p>${v.forms?`<table class="small-table">${v.forms.map(([p,f])=>`<tr><td>${arabic(p,'arabic-inline')}</td><td>${arabic(f,'arabic-md')}</td><td>${playButton(f)}</td></tr>`).join('')}</table>`:''}</div>`).join('')}</div>`;}
function vocabularyBlock(l){return `<div class="card"><div class="panel-title"><h2>Vocabulaire</h2><span class="small-muted">Touchez une carte</span></div><div class="word-grid">${l.words.map(([ar,fr],i)=>`<button class="word-card" data-flip="${i}" data-lessonword="${l.id}" aria-label="Révéler la traduction de ${esc(ar)}">${arabic(ar,'arabic-lg')}<small>Voir la traduction</small></button>`).join('')}</div></div>`;}
function dialectBlock(l){return `<div class="card"><h2 class="mb-12">🇱🇧 🇸🇾 Côté levantin</h2><p class="small-muted">Parallèle oral, jamais confondu avec les règles de la fuṣḥā. Vocalisation dialectale indicative.</p>${l.dialect.map(d=>`<div class="dialect"><div class="small-muted"><strong>Arabe littéraire</strong></div><div class="exline">${arabic(d.msa,'arabic-lg')}${playButton(d.msa)}</div><div class="small-muted"><strong>Liban / Syrie</strong></div><div class="exline">${arabic(d.levant,'arabic-lg')}${playButton(d.levant)}</div><strong>${esc(d.fr)}</strong><p class="small-muted">${esc(d.note)}</p></div>`).join('')}</div>`;}

function sessionsBlock(l){
 const steps=state.study?.[l.id]?.steps||{};
 return `<section class="card" id="sessions"><h2>🗓️ Mon plan de travail</h2><p class="muted">Le chapitre se répartit sur deux semaines environ. Coche une séance quand tu l’as réellement effectuée.</p><div class="session-list">${l.sessions.map((x,i)=>`<label class="session-item"><input type="checkbox" data-study-step="${i}" data-study-lesson="${l.id}" ${steps[i]?'checked':''} /><span><strong>${esc(x.name)}</strong><small>${esc(x.task)}</small></span></label>`).join('')}</div><p class="small-muted">La progression des séances est enregistrée sur cet appareil, indépendamment du résultat au quiz.</p></section>`;
}
function dialogueBlock(l){
 return `<section class="card" id="dialogue"><h2>🗣️ Dialogue progressif</h2><p class="muted">Écoute chaque tour, lis à voix haute, puis cache la traduction et rejoue les deux rôles.</p><div class="dialogue-list">${l.dialogue.map((d,i)=>`<div class="dialogue-turn"><div class="dialogue-speaker">${esc(d.speaker)}</div><div class="exline"><div class="arabic-text-wrap">${arabic(d.ar,'arabic-lg')}</div>${playButton(d.ar)}</div><details class="analysis-details"><summary>Traduction française</summary><p>${esc(d.fr)}</p></details></div>`).join('')}</div></section>`;
}
function writingBlock(l){
 const draft=state.writings?.[l.id]||'';
 return `<section class="card" id="production"><h2>✍️ Atelier d’expression</h2><p class="writing-prompt">${esc(l.writing.prompt)}</p><label class="small-muted" for="personalWriting">Ton texte en arabe (enregistré automatiquement sur cet appareil)</label><textarea id="personalWriting" class="writing-area" data-writing-lesson="${l.id}" lang="ar" dir="rtl" placeholder="اُكْتُبْ هُنَا...">${esc(draft)}</textarea><p class="small-muted">Le modèle sert à comparer des structures, pas à corriger automatiquement ton texte ; cette version ne fait pas de correction IA.</p><details class="analysis-details"><summary>Afficher une réponse-modèle (indicative, plus courte que l’objectif)</summary><div class="reading">${arabic(l.writing.modelAr,'arabic-lg')}</div></details><div class="criteria"><h3>Avant de considérer la production comme terminée :</h3>${l.writing.criteria.map(c=>`<p>☐ ${esc(c)}</p>`).join('')}</div></section>`;
}
function readingBlock(l){
 if(!l.reading)return '';
 return `<section class="card" id="lecture"><div class="panel-title"><h2>📖 Lecture suivie</h2><span class="level">${l.level}</span></div><p class="muted mb-12">1. Lis sans traduire. 2. Cherche qui, où, quand et pourquoi. 3. Écoute lentement. 4. Vérifie ensuite la traduction.</p><div class="reading"><div class="exline">${arabic(l.reading.title,'arabic-lg')}${playButton(l.reading.ar)}</div><p class="arabic-reading" lang="ar" dir="rtl">${esc(l.reading.ar)}</p></div><details class="analysis-details"><summary>Afficher la traduction française</summary><p>${esc(l.reading.fr)}</p></details><p class="small-muted mt-20">La voix est synthétique : elle ne remplace pas des enregistrements réalisés par des locuteurs natifs.</p></section>`;
}
function lessonPage(){
 const l=selectedLesson();if(!l)return lessonList();
 const pos=lessons.indexOf(l),prior=lessons[pos-1],after=lessons[pos+1];
 return `<button class="back" data-nav="lessons">← Retour au programme</button><div class="lesson-head"><div class="emoji-square">${l.emoji}</div><div><span class="level">${l.level} · Mois ${displayMonth(l)} · Unité ${l.number}</span><h1>${esc(l.title)}</h1><p class="muted">${esc(l.goal)}</p><p class="small-muted mt-20">${l.minutes} minutes environ, réparties sur plusieurs séances</p><div class="module-done-controls"><button class="btn ${manuallyFinished(l.id)?'btn-outline':'btn-primary'}" data-markdone="${esc(l.id)}" aria-pressed="${manuallyFinished(l.id)?'true':'false'}">${manuallyFinished(l.id)?'✓ Terminé — annuler':'✓ Marquer comme terminé'}</button><span class="small-muted">Validation manuelle distincte du score du quiz</span></div></div></div>
 <nav class="lesson-toc" aria-label="Sommaire de la leçon"><a href="#sessions">Séances</a><a href="#lecture">Lecture</a><a href="#grammaire">Grammaire</a><a href="#dialogue">Dialogue</a><a href="#production">Rédaction</a><a href="#exercices">Quiz</a></nav>
 <div class="lesson-content"><div class="content-col">${sessionsBlock(l)}${readingBlock(l)}<section class="card" id="grammaire"><h2 class="mb-12">📐 Cours de grammaire approfondi</h2>${l.grammar.map((g,i)=>`<div class="grammar-point"><span class="small-muted">POINT ${i+1}</span><h3>${arabicText(g.title)}</h3><p class="rich-text">${arabicText(g.body)}</p></div>`).join('')}</section>
 ${examplesBlock(l)}${verbBlock(l)}${vocabularyBlock(l)}${dialogueBlock(l)}${foundationExtraPractice(l)}${writingBlock(l)}<div class="focus-bar" id="exercices"><div><strong>Exercices de vérification</strong><p class="small-muted">${l.quiz.length} questions corrigées · seuil du quiz 80 %</p></div><button class="btn btn-primary" data-startquiz="${l.id}">Passer le quiz →</button></div><div class="module-done-controls"><button class="btn ${manuallyFinished(l.id)?'btn-outline':'btn-primary'}" data-markdone="${esc(l.id)}" aria-pressed="${manuallyFinished(l.id)?'true':'false'}">${manuallyFinished(l.id)?'✓ Terminé — annuler':'✓ Marquer comme terminé'}</button><span class="small-muted">Validation manuelle distincte du score du quiz</span></div><div class="module-navigation">${prior?`<button class="btn btn-outline" data-lesson="${prior.id}">← ${esc(prior.title)}</button>`:''}${after?`<button class="btn btn-soft" data-lesson="${after.id}">${esc(after.title)} →</button>`:''}</div></div><aside class="side-panel">${dialectBlock(l)}<div class="card mt-20"><h3>🎓 Conseil du professeur</h3><p class="small-muted">Consulte les maṣdar et formes de base, lis le texte sans traduction, reformule puis reproduis le dialogue à voix haute.</p><p class="small-muted">Le dialecte est complémentaire : les formes orales ne sont pas des substitutions grammaticales de la fuṣḥā.</p></div></aside></div>`;
}


function normalize(s){return String(s||'').normalize('NFKD').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ئ/g,'ي').replace(/ؤ/g,'و').replace(/[\s\u200c\u200d\u200f\u061f\u060c.,!?؟،؛:;'"”“ـ]/g,'').trim().toLowerCase();}
function startQuiz(id){lessonID=id;quiz={index:0,score:0,answered:false,selected:null,typed:''};view='quiz';render();pushRoute();window.scrollTo({top:0,behavior:'instant'});}
function answerQuiz(selected,typed=''){if(!quiz || quiz.answered)return;const q=selectedLesson().quiz[quiz.index];if(q.type==='input'&&!typed.trim())return;quiz.selected=selected;quiz.typed=typed;const isRight=q.type==='choice'?selected===q.answer:[q.answer,...(q.accepted||[])].some(x=>normalize(x)===normalize(typed));quiz.correct=isRight;quiz.answered=true;if(isRight)quiz.score++;render();replaceRoute();}
function primeCards(l){l.words.forEach((_,i)=>{const id=`${l.id}:${i}`;if(!state.cards[id])state.cards[id]={box:0,due:today(),seen:false};});}
function finishQuiz(){
 const l=selectedLesson(),passed=quiz.score>=Math.ceil(l.quiz.length*.8),old=state.completed[l.id];
 state.attempts[l.id]=(state.attempts[l.id]||0)+1;
 if(passed && (!old || quiz.score>old.score))state.completed[l.id]={score:quiz.score,total:l.quiz.length,date:today()};
 state.xp=(state.xp||0)+quiz.score*10+5;recordActivity();primeCards(l);save();view='result';render();pushRoute();
}
function quizPage(){const l=selectedLesson();if(!l||!quiz)return lessonList();const q=l.quiz[quiz.index];let correctAnswer=q.type==='choice'?q.options[q.answer]:q.answer;return `<div class="quiz-wrap"><button class="back" data-lesson="${l.id}">← Revoir la leçon</button><div class="card"><div class="quiz-step">${esc(l.title)} · QUESTION ${quiz.index+1} / ${l.quiz.length}</div><div class="progress-track mt-20"><div class="progress-fill" style="width:${Math.round(100*quiz.index/l.quiz.length)}%"></div></div><h1 class="quiz-question">${esc(q.prompt)}</h1>${q.type==='choice'?q.options.map((o,i)=>`<button class="option ${quiz.answered?(i===q.answer?'good':i===quiz.selected?'bad':''):''}" data-answer="${i}" ${quiz.answered?'disabled':''}><span class="option-letter">${String.fromCharCode(65+i)}</span>${/[\u0600-\u06ff]/.test(o)?arabic(o,'arabic-lg'):esc(o)}</button>`).join(''):`<form id="answerForm"><label class="small-muted" for="arabicAnswer">Ta réponse en arabe (les voyelles sont facultatives)</label><input id="arabicAnswer" class="answer-input" lang="ar" dir="rtl" autocomplete="off" autocapitalize="off" placeholder="اكتب هنا…" value="${esc(quiz.typed)}" ${quiz.answered?'disabled':''} />${!quiz.answered?'<div class="quiz-controls"><button class="btn btn-outline" type="button" data-reveal="1">Voir la réponse</button><button class="btn btn-primary" type="submit">Vérifier →</button></div>':''}</form>`}${quiz.answered?`<div class="feedback" role="status"><strong>${quiz.correct?'✅ Excellent !':'📌 À retenir'}</strong><p>Bonne réponse : ${/[\u0600-\u06ff]/.test(correctAnswer)?arabic(correctAnswer,'arabic-lg'):esc(correctAnswer)}</p><p>${esc(q.why)}</p></div><div class="quiz-controls"><span class="small-muted">${quiz.score} bonne(s) réponse(s)</span><button class="btn btn-primary" data-nextquiz="1">${quiz.index===l.quiz.length-1?'Voir mon résultat':'Question suivante →'}</button></div>`:''}</div></div>`;}
function resultPage(){
 const l=selectedLesson();if(!l||!quiz)return home();
 const passed=quiz.score>=Math.ceil(l.quiz.length*.8),next=lessons[lessons.indexOf(l)+1];
 return `<div class="quiz-wrap"><div class="card center" style="padding:36px"><div style="font-size:55px">${passed?'🏆':'📚'}</div><h1>${passed?'Quiz réussi !':'Encore un peu de pratique'}</h1><p class="muted">${esc(l.title)}</p><div class="metric-val" style="margin:18px 0">${quiz.score} / ${l.quiz.length}</div><p>${passed?'Seuil de réussite du quiz atteint (80 %).':'Seuil de réussite du quiz : 80 %. Revois les points difficiles et retente le quiz.'}</p><p class="small-muted mt-20">+ ${quiz.score*10+5} XP · Vocabulaire ajouté aux révisions · tentative n° ${state.attempts[l.id]}</p><div class="review-buttons mt-20"><button class="btn btn-outline" data-lesson="${l.id}">Revoir / réessayer</button><button class="btn btn-primary" data-nav="review">Réviser les mots →</button>${passed&&next?`<button class="btn btn-soft" data-lesson="${next.id}">Module suivant →</button>`:''}</div></div></div>`;
}
function allDue(){let items=[];lessons.forEach(l=>l.words.forEach(([ar,fr],i)=>{let id=`${l.id}:${i}`,card=state.cards[id];if(card?.due<=today())items.push({id,ar,fr,lid:l.id,box:card.box||0});}));return items;}
function startReview(){const due=allDue();if(!due.length){review=null;render();return;}review={items:due.slice(0,20),at:0,revealed:false,done:0};view='review';render();pushRoute();}
function rateCard(success){if(!review)return;const item=review.items[review.at];if(!item)return;const old=state.cards[item.id]||{box:0};let box=success?Math.min(5,(old.box||0)+1):0;let interval=success?[0,1,3,7,14,30][box]:0;state.cards[item.id]={box,due:success?addDays(interval):today(),seen:true};state.xp=(state.xp||0)+(success?2:1);recordActivity();save();review.at++;review.revealed=false;if(review.at>=review.items.length)review={...review,finished:true};render();replaceRoute();}
function reviewPage(){if(!review){const n=dueCount();return `<div class="section-heading" style="margin-top:0"><div><div class="eyebrow">Mémorisation espacée</div><h1>Mes révisions</h1></div></div>${n?`<div class="card center"><div class="metric-val">${n}</div><h2>cartes prêtes à réviser</h2><p class="muted">Lis le mot arabe, devine le sens, révèle puis évalue ton souvenir.</p><button class="btn btn-primary mt-20" data-startreview="1">Commencer les révisions →</button></div>`:`<div class="card empty"><div class="emoji">🌱</div><h2>Rien à réviser pour l’instant</h2><p class="muted">Termine une leçon pour ajouter ses mots à ton programme de révision.</p><button class="btn btn-primary mt-20" data-nav="lessons">Explorer les leçons</button></div>`}<div class="notice mt-20">Le système propose des intervalles de 1, 3, 7, 14 puis 30 jours. Une séance est limitée à 20 cartes pour rester praticable. Une réponse difficile remet la carte dans la liste des révisions du jour.</div>`;}if(review.finished)return `<div class="card empty"><div class="emoji">🎉</div><h1>Révision terminée</h1><p>Tu as revu ${review.items.length} carte(s) pendant cette séance. Tu peux en refaire si d’autres sont dues.</p><button class="btn btn-primary mt-20" data-nav="home">Retour à l’accueil</button></div>`;const item=review.items[review.at];return `<div class="quiz-wrap"><button class="back" data-resetreview="1">← Quitter la séance</button><div class="center"><div class="eyebrow">CARTE ${review.at+1} / ${review.items.length}</div>${miniBar(review.at,review.items.length)}<div class="flashcard" data-revealreview="1" role="button" tabindex="0" aria-label="Retourner la carte"><div class="arabic-xl">${esc(item.ar)}</div><button class="listen" data-speak="${esc(item.ar)}" aria-label="Écouter">🔊</button>${review.revealed?`<div class="separator" style="width:70%"></div><h2>${esc(item.fr)}</h2><span class="small-muted">${esc(lessons.find(l=>l.id===item.lid)?.title||'')}</span>`:`<p class="small-muted">Touchez pour voir la traduction</p>`}</div>${review.revealed?`<div class="review-buttons"><button class="btn btn-outline" data-rate="0">🔁 À revoir</button><button class="btn btn-primary" data-rate="1">✓ Je maîtrise</button></div>`:`<button class="btn btn-primary" data-revealreview="1">Révéler la réponse</button>`}</div></div>`;}
function settingsPage(){return `<div class="section-heading" style="margin-top:0"><div><div class="eyebrow">Personnalisation</div><h1>Réglages</h1></div></div><div class="card"><div class="settings-row"><div><label for="ar-size">Taille du texte arabe</label><p class="small-muted">Agrandir les exemples et le vocabulaire pour faciliter la lecture.</p></div><input class="range" id="ar-size" type="range" min="0.85" max="1.6" step="0.05" value="${state.settings.arabicScale}" /></div><div class="settings-row"><div><label for="dark-toggle">Mode sombre</label><p class="small-muted">Un contraste plus doux en soirée.</p></div><input type="checkbox" id="dark-toggle" ${state.settings.dark?'checked':''}/></div><div class="settings-row"><div><strong>Exemple d’affichage</strong></div>${arabic('أُحِبُّ تَعَلُّمَ الْعَرَبِيَّةِ.','arabic-xl')}</div></div>${voiceSettingsBlock()}<div class="section-heading"><h2>Sauvegarde des progrès</h2></div><div class="card"><p>Le progrès est conservé <strong>sur cet appareil</strong>. Pour le transférer manuellement vers un autre appareil, exporte puis importe le fichier de sauvegarde.</p><div class="review-buttons" style="justify-content:flex-start;margin-top:15px"><button class="btn btn-primary" data-export="1">↓ Exporter mes progrès</button><button class="btn btn-outline" data-import="1">↑ Importer un fichier</button></div><input class="import-input" id="importFile" type="file" accept="application/json,.json" /><p class="small-muted mt-20">Attention : l’import remplace la sauvegarde de cet appareil. Une synchronisation automatique nécessitera un compte et un serveur dans une future version.</p></div><div class="section-heading"><h2>Installer l’application</h2></div><div class="card"><p><strong>Sur PC :</strong> ouvrir l’application par une adresse HTTPS ou localhost, puis choisir « Installer l’application » dans Chrome ou Edge.</p><p><strong>Sur Android :</strong> ouvrir l’adresse de l’application dans Chrome, puis choisir « Installer l’application » / « Ajouter à l’écran d’accueil ».</p><p><strong>Sur iPhone :</strong> ouvrir l’adresse dans Safari, puis Partager → « Sur l’écran d’accueil ».</p><div id="installBox" class="install-info"><p class="small-muted">Le bouton d’installation apparaît seulement si le navigateur le permet. Une page ouverte directement depuis un fichier local ne peut pas être installée comme une PWA.</p><button class="btn btn-soft" data-install="1" ${installPrompt?'':'disabled'}>Installer sur cet appareil</button></div></div><p class="footnote mt-20">Texte à voix haute : la synthèse vocale dépend des voix arabes installées sur le téléphone ou l’ordinateur. Les liens Reverso nécessitent Internet.</p></div>`;}
function render(){let content={home,lessons:lessonList,lesson:lessonPage,quiz:quizPage,result:resultPage,review:reviewPage,b1prep:b1PrepPage,foundations:foundationPage,dictionary:dictionaryPage,settings:settingsPage}[view]||home;app.innerHTML=shell(content());if(typeof mountArabicKeyboards==='function')mountArabicKeyboards(app);}
let activeUtterance=null, voiceStartTimer=null;
function arabicVoices(){
 if(!('speechSynthesis' in window))return [];
 try{return window.speechSynthesis.getVoices().filter(v=>/^ar(?:[-_]|$)/i.test(v.lang||''));}catch{return [];}
}
function voiceId(v){return v.lang+'||'+v.name;}
function voiceHelp(){return 'Sur Android : cherche « Synthèse vocale » dans les Paramètres, choisis le moteur vocal et installe une voix arabe. Sur Windows : Paramètres → Heure et langue → Langue et région → ajouter l’arabe et ses composants vocaux, puis redémarrer Chrome ou Edge.';}
function voiceSettingsBlock(){
 const supported=('speechSynthesis' in window),voices=arabicVoices(),selected=state.settings.voiceId||'';
 return '<div class="section-heading"><h2>🔊 Lecture audio en arabe</h2></div><div class="card"><p>Arabiyya utilise les voix de synthèse disponibles sur cet appareil. Elle ne télécharge pas encore de fichiers audio préenregistrés.</p>'+
 `<p id="voice-diagnostic" class="small-muted" role="status">${supported?(voices.length?voices.length+' voix arabe(s) détectée(s).':'Aucune voix arabe détectée actuellement.'):'Ce navigateur ne prend pas en charge la synthèse vocale.'}</p>`+
 '<label for="arabic-voice">Voix arabe utilisée</label>'+
 `<select id="arabic-voice" style="width:100%;padding:10px;border:1px solid var(--edge);border-radius:10px;background:var(--surface);color:var(--ink)"><option value="">Automatique (arabe)</option>${voices.map(v=>`<option value="${esc(voiceId(v))}" ${selected===voiceId(v)?'selected':''}>${esc(v.name)} (${esc(v.lang)})${v.localService?' · locale':' · en ligne'}</option>`).join('')}</select>`+
 `<div class="review-buttons" style="justify-content:flex-start;margin-top:14px"><button class="btn btn-primary" data-testvoice="1">🔊 Tester la voix arabe</button><button class="btn btn-outline" data-refreshvoices="1">Actualiser les voix</button></div>`+
 `<p class="small-muted mt-20">${esc(voiceHelp())}</p><p class="small-muted">Vérifie aussi le volume multimédia et le mode silencieux. Si la voix est absente, l’icône 🔊 seule ne peut pas créer un enregistrement arabe.</p></div>`;
}
function showVoiceStatus(message,isError=false){
 let el=document.getElementById('voice-status');
 if(!el){
  el=document.createElement('div');el.id='voice-status';el.setAttribute('role','status');el.setAttribute('aria-live','polite');
  Object.assign(el.style,{position:'fixed',left:'16px',right:'16px',bottom:'78px',maxWidth:'620px',margin:'auto',padding:'13px 18px',borderRadius:'12px',boxShadow:'0 8px 26px #0003',zIndex:'9999',fontSize:'14px',lineHeight:'1.6',pointerEvents:'none'});
  document.body.appendChild(el);
 }
 el.textContent=message;el.style.background=isError?'#8b2c35':'#0f594e';el.style.color='#ffffff';
}
function refreshVoiceSettings(){if(view==='settings')render();}
function speak(text){
 if(!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined'){
  showVoiceStatus('Lecture indisponible dans ce navigateur. Essaie Chrome ou Edge.',true);return;
 }
 const synth=window.speechSynthesis,voices=arabicVoices();
 const chosen=voices.find(v=>voiceId(v)===(state.settings.voiceId||''))||voices.find(v=>v.localService)||voices[0];
 if(voiceStartTimer)clearTimeout(voiceStartTimer);
 try{synth.cancel();}catch{}
 const utter=new SpeechSynthesisUtterance(text);
 utter.lang=chosen?.lang||'ar-SA';utter.rate=0.82;utter.pitch=1;
 if(chosen)utter.voice=chosen;
 activeUtterance=utter;
 let started=false;
 utter.onstart=()=>{if(activeUtterance!==utter)return;started=true;clearTimeout(voiceStartTimer);showVoiceStatus('🔊 Lecture arabe en cours…');};
 utter.onend=()=>{if(activeUtterance===utter){clearTimeout(voiceStartTimer);showVoiceStatus('Lecture terminée.');activeUtterance=null;}};
 utter.onerror=e=>{if(activeUtterance!==utter)return;clearTimeout(voiceStartTimer);showVoiceStatus('Impossible de lire le texte ('+(e.error||'erreur vocale')+'). Ouvre Réglages → Lecture audio en arabe pour vérifier les voix.',true);activeUtterance=null;};
 showVoiceStatus(chosen?'Lecture demandée avec '+chosen.name+'…':'Aucune voix arabe détectée. Tentative avec la langue ar-SA ; consulte Réglages si aucun son ne sort.',!chosen);
 try{
  synth.speak(utter);
  if(synth.paused)synth.resume();
 }catch(err){showVoiceStatus('Lecture impossible : '+(err.message||'erreur')+'. Vérifie les réglages audio.',true);activeUtterance=null;return;}
 voiceStartTimer=setTimeout(()=>{if(activeUtterance===utter&&!started){showVoiceStatus('Aucun démarrage audio détecté. Vérifie dans Réglages → Lecture audio en arabe qu’une voix arabe est installée et sélectionnée.',true);}},3200);
}
if('speechSynthesis' in window){window.speechSynthesis.addEventListener?.('voiceschanged',refreshVoiceSettings);try{window.speechSynthesis.getVoices();}catch{}}
function handleClick(e){let target=e.target.closest('button,[data-revealreview]');if(!target)return;if(typeof b1HandleClick==='function'&&b1HandleClick(target,e))return;if(foundationHandleClick(target))return;if(dictionaryHandleClick(target))return;if(target.dataset.markdone){toggleModuleDone(target.dataset.markdone);return;}if(target.dataset.speak!==undefined){e.stopPropagation();speak(target.dataset.speak);return;}if(target.dataset.testvoice){speak('السَّلَامُ عَلَيْكُمْ. أَنَا أَتَعَلَّمُ اللُّغَةَ الْعَرَبِيَّةَ.');return;}if(target.dataset.refreshvoices){refreshVoiceSettings();return;}if(target.dataset.nav){navigate(target.dataset.nav);return;}if(target.dataset.lesson){goLesson(target.dataset.lesson);return;}if(target.dataset.startquiz){startQuiz(target.dataset.startquiz);return;}if(target.dataset.answer!==undefined){answerQuiz(Number(target.dataset.answer));return;}if(target.dataset.nextquiz){if(quiz.index===selectedLesson().quiz.length-1)finishQuiz();else{quiz.index++;quiz.answered=false;quiz.selected=null;quiz.typed='';render();replaceRoute();}return;}if(target.dataset.reveal){answerQuiz(null,'[réponse non fournie]');return;}if(target.dataset.flip!==undefined){const id=Number(target.dataset.flip),l=lessons.find(l=>l.id===target.dataset.lessonword);const word=l?.words[id];if(!word)return;const isFlipped=target.dataset.flipped==='1';target.dataset.flipped=isFlipped?'0':'1';target.innerHTML=isFlipped?`${arabic(word[0],'arabic-lg')}<small>Voir la traduction</small>`:`<strong>${esc(word[1])}</strong><small>${arabic(word[0],'arabic-inline')}</small>`;return;}if(target.dataset.startreview){startReview();return;}if(target.dataset.resetreview){review=null;render();replaceRoute();return;}if(target.dataset.revealreview){if(review&&!review.revealed){review.revealed=true;render();replaceRoute();}return;}if(target.dataset.rate!==undefined){rateCard(target.dataset.rate==='1');return;}if(target.dataset.export){const blob=new Blob([JSON.stringify({app:'Arabiyya',version:1,exportedAt:new Date().toISOString(),data:state},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`arabiyya-sauvegarde-${today()}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);return;}if(target.dataset.import){document.getElementById('importFile')?.click();return;}if(target.dataset.install){if(installPrompt){installPrompt.prompt();installPrompt=null;render();}return;}}
app.addEventListener('click',handleClick);
app.addEventListener('submit',e=>{if(e.target.id==='answerForm'){e.preventDefault();answerQuiz(null,document.getElementById('arabicAnswer')?.value||'');}});
app.addEventListener('input',e=>{if(typeof b1HandleInput==='function'&&b1HandleInput(e))return;if(foundationHandleInput(e))return;if(dictionaryHandleInput(e))return;if(e.target.dataset.writingLesson){state.writings[e.target.dataset.writingLesson]=e.target.value;save();return;}if(e.target.id==='ar-size'){state.settings.arabicScale=Number(e.target.value);document.documentElement.style.setProperty('--arabic-scale',state.settings.arabicScale);save();}});
app.addEventListener('change',async e=>{if(typeof b1HandleInput==='function'&&b1HandleInput(e))return;if(foundationHandleInput(e))return;if(dictionaryHandleInput(e))return;if(e.target.dataset.studyStep!==undefined){const id=e.target.dataset.studyLesson;state.study[id]=state.study[id]||{steps:{}};state.study[id].steps[e.target.dataset.studyStep]=e.target.checked;recordActivity();save();return;}if(e.target.id==='arabic-voice'){state.settings.voiceId=e.target.value;save();return;}if(e.target.id==='dark-toggle'){state.settings.dark=e.target.checked;save();render();}else if(e.target.id==='importFile'){let f=e.target.files?.[0];if(!f)return;try{const obj=JSON.parse(await f.text());if(obj.app!=='Arabiyya'||obj.version!==1||!obj.data||typeof obj.data!=='object'||!obj.data.completed||!obj.data.cards||!obj.data.days)throw Error('Format non reconnu');if(!confirm('Remplacer la progression de cet appareil par celle du fichier ?'))return;state={...DEFAULT(),...obj.data,settings:{...DEFAULT().settings,...obj.data.settings}};save();navigate('home');alert('Progression importée.');}catch(err){alert(`Impossible d’importer : ${err.message}`);}}});
app.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target?.dataset?.revealreview){e.preventDefault();e.target.click();}});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;if(view==='settings')render();});
if('serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js?build=4.5.1').catch(console.warn));}
if (typeof lessons === 'undefined' || !Array.isArray(lessons) || lessons.length < 86 || !lessons.every(l=>l.month && l.sessions && l.dialogue)) {
  app.innerHTML = `<main style="max-width:800px;margin:4rem auto;padding:2rem;font-family:system-ui"><h1>Le nouveau catalogue n’est pas encore chargé</h1><p>Arabiyya attend au moins 86 modules A1 à B2, mais le navigateur a reçu ${typeof lessons==='undefined'?'aucun fichier courses.js':lessons.length+' module(s)'}.</p><p>Vérifie que le fichier <strong>courses.js</strong> du catalogue mis à jour a été extrait <strong>dans le même dossier que index.html</strong>. Puis recharge avec <strong>Ctrl + Maj + R</strong>, ou ouvre <a href="./index.html?version=3.0">la version actualisée</a>.</p><p><a href="./VERIFIER_MODULES.html">Vérifier mes modules</a></p></main>`;
} else render();

// Arabiyya — ateliers A1/A2 et bilans progressifs (aucune certification automatique).
let foundationExamID=null;
function foundationData(){return window.ARABIYYA_A1A2_CHECKPOINTS||[];}

function foundationState(){
 state.foundations ||= {};
 return state.foundations;
}

function foundationRecord(id){
 const data=foundationState();
 data[id] ||= {answers:{},writing:"",oralRehearsed:false};
 return data[id];
}

function foundationScore(x,record){
 return x.questions.reduce((n,q,i)=>n+(Number(record.answers?.[i])===q.answer?1:0),0);
}

function foundationPage(){
 const tests=foundationData();
 if(foundationExamID)return foundationExamPage();
 if(!tests.length)return '<div class="card"><h1>Les bilans ne sont pas chargés.</h1><p>Vérifie le fichier courses.js, puis actualise la page.</p></div>';
 const list=level=>tests.filter(t=>t.level===level).map(t=>{
  const data=foundationRecord(t.id),n=Object.keys(data.answers||{}).length,passed=n===t.questions.length&&foundationScore(t,data)>=3;
  return `<article class="card"><span class="level">${t.level} · ${n}/${t.questions.length} question(s)</span><h3>${esc(t.title)}</h3><p class="small-muted">Compréhension écrite, rédaction et interaction orale guidée.</p><p>${passed?'✅ Lecture : réussite interne':'Lecture : non validée ou à revoir'}</p><button class="btn btn-soft mt-20" data-foundation-open="${esc(t.id)}">${n?'Reprendre le bilan':'Commencer le bilan'} →</button></article>`;
 }).join('');
 const finished=tests.filter(t=>Object.keys(foundationRecord(t.id).answers||{}).length===t.questions.length).length;
 return `<div class="section-heading" style="margin-top:0"><div><div class="eyebrow">Évaluations progressives · entraînement non officiel</div><h1>Bilans A1 et A2</h1><p class="muted">${tests.length} bilans, chacun avec 4 questions sur un texte original, une rédaction et un jeu de rôle.</p></div></div>
 <div class="notice"><strong>Résultats distincts :</strong> les questions vérifient seulement une partie de la compréhension écrite. Les textes produits, la prononciation et la compréhension orale nécessitent une évaluation indépendante. Aucun résultat de cette page n'atteste un niveau CECRL ou LILATE.</div>
 <div class="card mt-20"><strong>${finished} / ${tests.length} bilans de lecture terminés</strong>${miniBar(finished,tests.length)}<p class="small-muted">Les réponses et brouillons sont conservés dans ta sauvegarde locale et exportables depuis Réglages.</p></div>
 <div class="section-heading"><h2>A1 · Bases communicatives</h2></div><div class="course-grid">${list("A1")}</div>
 <div class="section-heading"><h2>A2 · Autonomie quotidienne</h2></div><div class="course-grid">${list("A2")}</div>`;
}

function foundationExamPage(){
 const x=foundationData().find(t=>t.id===foundationExamID);
 if(!x){foundationExamID=null;return foundationPage();}
 const d=foundationRecord(x.id),n=Object.keys(d.answers||{}).length,total=x.questions.length,done=n===total,question=x.questions[Math.min(n,total-1)];
 const questionHTML=done?`<div class="card mt-20"><h2>Résultats de compréhension écrite</h2><div class="metric-val">${foundationScore(x,d)} / ${total}</div><p><strong>${foundationScore(x,d)>=3?'Seuil interne de lecture atteint.':'Texte à relire et questions à reprendre.'}</strong> Ce résultat n'évalue ni ton expression ni ton écoute.</p>
 ${x.questions.map((q,i)=>`<div class="grammar-point"><strong>Question ${i+1} :</strong> ${esc(q.prompt)}<p>Ta réponse : ${esc(q.options[d.answers[i]]||'—')} ${d.answers[i]===q.answer?'✓':'✗'}</p><p>Attendu : ${esc(q.options[q.answer])}. ${esc(q.why)}</p></div>`).join('')}
 <button class="btn btn-outline mt-20" data-foundation-retry="1">Recommencer les 4 questions</button></div>`:
 `<div class="card mt-20"><div class="eyebrow">QUESTION ${n+1} / ${total}</div><h2>${esc(question.prompt)}</h2>${question.options.map((option,i)=>`<button class="option" data-foundation-answer="${i}"><span class="option-letter">${String.fromCharCode(65+i)}</span>${esc(option)}</button>`).join('')}<p class="small-muted">Réponds sans afficher la traduction. La correction apparaît après la quatrième question.</p></div>`;
 const writing=done?`<div class="card mt-20"><h2>✍️ Production écrite</h2><p>${esc(x.writing)}</p><label class="small-muted" for="foundationWriting">Rédige en arabe. Les voyelles sont recommandées pour les mots nouveaux.</label><textarea id="foundationWriting" class="writing-area" data-foundation-writing="${esc(x.id)}" lang="ar" dir="rtl" placeholder="اُكْتُبْ هُنَا...">${esc(d.writing||"")}</textarea><details class="analysis-details"><summary>Comparer avec un exemple de réponse</summary><p class="arabic-lg" lang="ar" dir="rtl">${esc(x.model)}</p></details><p class="small-muted">Le modèle est une aide, pas une correction automatique de ton propre texte.</p></div>
 <div class="card mt-20"><h2>🗣️ Expression orale et interaction</h2><p>${esc(x.oral)}</p><p class="small-muted">Parle sans lire, reformule et réponds à une relance. Pour enregistrer ta voix, utilise le parcours « Préparation B1 » ou ton enregistreur local ; cet exercice ne note pas la prononciation.</p><label class="session-item"><input type="checkbox" data-foundation-oral="${esc(x.id)}" ${d.oralRehearsed?'checked':''}/><span><strong>J’ai pratiqué à voix haute</strong><small>Auto-déclaration, non évaluée automatiquement</small></span></label><div class="notice mt-20"><strong>Autoévaluation :</strong> ${x.skillGoals.map(y=>esc(y)).join(" · ")}. Si un point reste difficile, reprends les unités correspondantes.</div></div>`:'';
 return `<button class="back" data-foundation-back="1">← Tous les bilans A1/A2</button>
 <div class="lesson-head"><div class="emoji-square">🎓</div><div><span class="level">${esc(x.level)} · Bilan progressif</span><h1>${esc(x.title)}</h1><p class="muted">Lecture, rédaction et conversation guidée, sans certification.</p></div></div>
 <section class="card"><h2>📖 Document de compréhension écrite</h2><p class="arabic-reading" dir="rtl" lang="ar">${esc(x.reading)}</p><p class="small-muted">Lis le texte deux fois, puis réponds aux 4 questions sans consulter de traduction.</p></section>
 ${questionHTML}${writing}`;
}

function foundationExtraPractice(l){
 const p=l.practice;if(!p)return "";
 return `<section class="card" id="pratique-active"><h2>🗣️ Atelier d'interaction et de conjugaison</h2><p class="small-muted">${esc(p.focus)}</p>
 <p>${esc(p.exerciseGuide)}</p>
 ${p.roleplay.map((d,i)=>`<div class="grammar-point"><h3>Situation ${i+1} — réponds puis reformule</h3><p>${esc(d.instruction)}</p><p class="arabic-lg" dir="rtl" lang="ar">${esc(d.cue)}</p><details class="analysis-details"><summary>Afficher une réponse possible</summary><p class="arabic-lg" dir="rtl" lang="ar">${esc(d.example)}</p><p>${esc(d.translation)}</p></details></div>`).join('')}
 <div class="grammar-point"><h3>Verbes à conjuguer</h3><p>Recopie l'accompli, l'inaccompli et le maṣdar, puis cache une colonne et reconstruis-la.</p>
 <div style="overflow-x:auto"><table class="small-table"><tr><th>Sens</th><th>Accompli</th><th>Inaccompli</th><th>Maṣdar</th>${l.level==="A2"?"<th>Futur</th>":""}</tr>
 ${p.conjugation.map(v=>`<tr><td>${esc(v.fr)}</td><td>${arabic(v.past,'arabic-md')}</td><td>${arabic(v.present,'arabic-md')}</td><td>${arabic(v.masdar,'arabic-md')}</td>${l.level==="A2"?"<td>"+arabic('سَ'+v.present,'arabic-md')+"</td>":""}</tr>`).join('')}</table></div></div>
 <p class="small-muted">${esc(p.teacherCheck)}</p></section>`;
}

function foundationHandleClick(target){
 if(target.dataset.foundationOpen){foundationExamID=target.dataset.foundationOpen;view='foundations';render();pushRoute();return true;}
 if(target.dataset.foundationBack){foundationExamID=null;view='foundations';render();pushRoute();return true;}
 if(target.dataset.foundationAnswer!==undefined&&foundationExamID){
  const x=foundationData().find(t=>t.id===foundationExamID);
  if(!x)return true;
  const d=foundationRecord(x.id),next=Object.keys(d.answers||{}).length;
  if(next<x.questions.length){d.answers[next]=Number(target.dataset.foundationAnswer);recordActivity();save();render();}
  return true;
 }
 if(target.dataset.foundationRetry&&foundationExamID){
  const d=foundationRecord(foundationExamID);d.answers={};recordActivity();save();render();return true;
 }
 return false;
}

function foundationHandleInput(e){
 if(e.target.dataset.foundationWriting){
  const d=foundationRecord(e.target.dataset.foundationWriting);d.writing=e.target.value;save();return true;
 }
 if(e.target.dataset.foundationOral){
  const d=foundationRecord(e.target.dataset.foundationOral);d.oralRehearsed=e.target.checked;recordActivity();save();return true;
 }
 return false;
}

// Navigation interne : retour arrière (souris / navigateur) et reprise après actualisation.
if(window.history?.state?.__arabiyya)restoreRoute(window.history.state);else replaceRoute();
window.addEventListener('popstate',event=>restoreRoute(event.state));
