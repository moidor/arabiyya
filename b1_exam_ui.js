/* Arabiyya — préparation B1 / LILATE. Évaluations d'entraînement, non certifiantes. */
let b1ActiveExam = null;
let b1MicrophoneRecorder = null;
let b1MicrophoneStream = null;
let b1MicrophoneChunks = [];
let b1AudioUrl = null;

function b1GetState(){
  state.b1Drafts ||= {};
  state.b1Scores ||= {};
  state.b1SelfChecks ||= {};
  state.b1Answers ||= {};
}
function b1ExamById(id){return (window.ARABIYYA_B1_EXAMS||[]).find(x=>x.id===id);}
function b1ExamCount(){return lessons.filter(x=>x.track==='b1-intensif').length;}
function b1PrepPage(){
 b1GetState();
 const exams=window.ARABIYYA_B1_EXAMS||[];
 const intensive=lessons.filter(x=>x.track==='b1-intensif');
 const chosen=b1ExamById(b1ActiveExam);
 if(chosen)return b1ExamDetail(chosen);
 const passed=exams.filter(x=>(state.b1Scores[x.id]?.score||0)>=3).length;
 return `<div class="section-heading" style="margin-top:0"><div><div class="eyebrow">Préparation CECRL B1 / LILATE · non officielle</div><h1>Parcours intensif B1</h1><p class="muted">${intensive.length} nouvelles situations, ${exams.length} simulations de communication. Révisions, lecture, rédaction et interaction guidée.</p></div></div>
 <div class="notice"><strong>Ta progression réelle reste à valider.</strong> Un score aux QCM vérifie une partie de la compréhension écrite, pas ton niveau B1 global. L'expression écrite nécessite une correction qualifiée ; l'oral doit être évalué en interaction et sur de l'audio authentique.</div>
 <div class="cards mt-20"><div class="card"><div class="metric-val">${intensive.length}</div><div class="metric-name">Modules B1 intensifs</div></div><div class="card"><div class="metric-val">${passed}/${exams.length}</div><div class="metric-name">Lectures réussies (≥ 3/4)</div></div><div class="card"><div class="metric-val">${exams.filter(x=>(state.b1Drafts[x.id]||'').trim()).length}</div><div class="metric-name">Rédactions commencées</div></div></div>
 <div class="section-heading"><h2>Simulations B1 — travail autonome</h2></div><div class="course-grid">${exams.map(x=>`<article class="card"><span class="level">${esc(x.domain)}</span><h3 class="mt-20">${esc(x.title)}</h3><p class="small-muted">${esc(x.canDo)}</p><p class="small-muted">Lecture : ${state.b1Scores[x.id]?.score??'—'}/4 · Rédaction : ${state.b1Drafts[x.id]?.trim()?'brouillon enregistré':'non commencée'}</p><button class="btn btn-primary mt-20" data-b1-exam-open="${esc(x.id)}">Ouvrir la simulation →</button></article>`).join('')}</div>
 <div class="section-heading"><h2>Les ${intensive.length} nouveaux modules intensifs</h2></div><div class="course-grid">${intensive.map(l=>lessonCard(l)).join('')}</div>
 <div class="notice mt-20"><strong>Critères à préparer :</strong> comprendre l'idée principale, trouver des informations précises, raconter, expliquer une difficulté, justifier un choix, reformuler et demander une clarification. La compréhension orale n'est pas notée sans véritable document audio indépendant.</div>`;
}
function b1ExamDetail(x){
 b1GetState();
 const draft=state.b1Drafts[x.id]||'';
 const score=state.b1Scores[x.id];
 const marked=state.b1SelfChecks[x.id]||{};
 const answers=state.b1Answers[x.id]||{};
 const wordCount=draft.trim()?draft.trim().split(/\s+/).length:0;
 return `<button class="back" data-b1-back="1">← Retour aux simulations B1</button>
 <div class="section-heading"><div><div class="eyebrow">Évaluation de préparation — non officielle</div><h1>${esc(x.title)}</h1><p class="muted">${esc(x.canDo)} · Prévois 45 à 60 minutes.</p></div></div>
 <section class="card"><h2>1. Compréhension écrite · 4 questions</h2><p class="small-muted">Lis le document sans traduction. La lecture est la seule partie notée automatiquement.</p><div class="reading"><p class="arabic-reading" lang="ar" dir="rtl" style="white-space:pre-line">${esc(x.document)}</p></div><details class="analysis-details"><summary>Contexte en français (à ouvrir après la lecture)</summary><p>${esc(x.contextFr)}</p></details>
 ${x.reading.map((q,i)=>`<div class="grammar-point"><h3>${i+1}. ${esc(q.q)}</h3><label for="b1q-${i}">Choisis une réponse</label><select id="b1q-${i}" data-b1-question="${i}" style="display:block;width:100%;max-width:620px;padding:12px;margin-top:6px;border:1px solid var(--edge);border-radius:10px;background:var(--surface);color:var(--ink)"><option value="">— Sélectionner —</option>${q.options.map((o,j)=>`<option value="${j}" ${String(answers[i]??'')===String(j)?'selected':''}>${esc(o)}</option>`).join('')}</select>${score?`<p class="small-muted">${esc(q.why)}</p>`:''}</div>`).join('')}
 <div class="review-buttons" style="justify-content:flex-start"><button class="btn btn-primary" data-b1-checkreading="1">Vérifier ma compréhension →</button></div>
 ${score?`<div class="notice" role="status"><strong>Compréhension écrite : ${score.score}/4.</strong> ${score.score>=3?'Lecture réussie au seuil pédagogique de cet exercice.':'Relis les passages concernés puis essaie une autre simulation.'} Ce résultat ne prouve pas le niveau B1 global.</div>`:''}</section>
 <section class="card mt-20"><h2>2. Expression écrite · rédaction personnelle</h2><p>${esc(x.writing)}</p><label for="b1writing">Ton texte arabe (sauvegardé sur cet appareil)</label><textarea id="b1writing" data-b1-writing="${esc(x.id)}" lang="ar" dir="rtl" class="writing-area" placeholder="اُكْتُبْ هُنَا...">${esc(draft)}</textarea><p class="small-muted" id="b1wordcount">${wordCount} mot(s) estimés · le texte n'est <strong>pas</strong> corrigé automatiquement. Demande une correction détaillée à un enseignant ou dans ChatGPT.</p><button class="btn btn-outline" data-b1-copywriting="1">Copier ma rédaction pour la corriger</button></section>
 <section class="card mt-20"><h2>3. Expression et interaction orales</h2><p>${esc(x.oral)}</p><div class="reading"><p class="arabic-lg" dir="rtl" lang="ar">${esc(x.followup)}</p></div><p class="small-muted">Prépare 90 secondes à 3 minutes. Réponds spontanément, puis imagine une relance de l'interlocuteur. Tu peux t'enregistrer et t'écouter : la reconnaissance vocale et la correction de prononciation ne sont pas disponibles ici.</p><div class="review-buttons" style="justify-content:flex-start"><button class="btn btn-primary" data-b1-start-record="1">🎙️ Enregistrer ma réponse</button><button class="btn btn-outline" data-b1-stop-record="1">■ Arrêter l'enregistrement</button></div><p id="b1-record-status" class="small-muted" role="status">L'enregistrement reste temporaire sur ton appareil et peut être téléchargé. Autorise le microphone lorsque le navigateur le demande.</p><div id="b1-record-output"></div></section>
 <section class="card mt-20"><h2>4. Grille de relecture (auto-évaluation uniquement)</h2><p class="small-muted">Coche seulement les compétences que tu estimes avoir montrées. Cette auto-évaluation n'est pas une notation CECRL.</p>${x.criteria.map((c,i)=>`<label class="session-item"><input type="checkbox" data-b1-self="${i}" ${marked[i]?'checked':''}/><span>${esc(c)}</span></label>`).join('')}<div class="notice mt-20"><strong>Compréhension orale :</strong> non évaluée dans cette simulation. Un entraînement B1 valide doit inclure des dialogues et annonces enregistrés avec des voix fiables, puis une interaction avec un interlocuteur qualifié.</div></section>`;
}
function b1HandleClick(target,e){
 if(target.dataset.b1ExamOpen){b1ActiveExam=target.dataset.b1ExamOpen;render();pushRoute();window.scrollTo(0,0);return true;}
 if(target.dataset.b1Back){b1ActiveExam=null;render();pushRoute();return true;}
 if(target.dataset.b1Checkreading){
  b1GetState();const x=b1ExamById(b1ActiveExam);if(!x)return true;
  const a=state.b1Answers[x.id]||{};const answered=x.reading.filter((_,i)=>a[i]!==undefined).length;
  if(answered!==x.reading.length){alert('Réponds aux quatre questions avant de vérifier.');return true;}
  const score=x.reading.reduce((n,q,i)=>n+(Number(a[i])===q.answer?1:0),0);
  state.b1Scores[x.id]={score,total:4,date:today()};recordActivity();save();render();return true;
 }
 if(target.dataset.b1Copywriting){
  const x=b1ExamById(b1ActiveExam);if(!x)return true;
  const text='Évalue cette production d’arabe littéraire B1 selon le CECRL (contenu, cohérence, vocabulaire, morphosyntaxe), corrige les erreurs précisément et propose un exercice de remédiation. Sujet : '+x.writing+'\n\n'+(state.b1Drafts?.[x.id]||'');
  if(!state.b1Drafts?.[x.id]?.trim()){alert('Rédige un texte avant de le copier.');return true;}
  if(navigator.clipboard?.writeText){navigator.clipboard.writeText(text).then(()=>alert('Rédaction copiée : colle-la dans ton chat avec ton professeur.')).catch(()=>alert('La copie a échoué. Sélectionne le texte manuellement.'));}
  else alert('Fonction de copie indisponible : sélectionne le texte manuellement.');return true;
 }
 if(target.dataset.b1StartRecord){b1StartRecording();return true;}
 if(target.dataset.b1StopRecord){b1StopRecording();return true;}
 return false;
}
function b1HandleInput(e){
 if(e.target.dataset.b1Writing!==undefined){b1GetState();const id=e.target.dataset.b1Writing;state.b1Drafts[id]=e.target.value;save();const n=e.target.value.trim()?e.target.value.trim().split(/\s+/).length:0;const label=document.getElementById('b1wordcount');if(label)label.textContent=n+' mot(s) estimés · rédaction non corrigée automatiquement.';return true;}
 if(e.target.dataset.b1Question!==undefined){b1GetState();state.b1Answers[b1ActiveExam]||={};state.b1Answers[b1ActiveExam][e.target.dataset.b1Question]=Number(e.target.value);if(e.target.value==='')delete state.b1Answers[b1ActiveExam][e.target.dataset.b1Question];save();return true;}
 if(e.target.dataset.b1Self!==undefined){b1GetState();state.b1SelfChecks[b1ActiveExam]||={};state.b1SelfChecks[b1ActiveExam][e.target.dataset.b1Self]=!!e.target.checked;save();return true;}
 return false;
}
function b1MicMessage(message){const el=document.getElementById('b1-record-status');if(el)el.textContent=message;}
async function b1StartRecording(){
 if(b1MicrophoneRecorder?.state==='recording'){b1MicMessage('Enregistrement déjà en cours.');return;}
 if(!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder==='undefined'){b1MicMessage('Enregistrement non pris en charge sur ce navigateur. Essaie Chrome sur HTTPS.');return;}
 try{
  b1MicrophoneStream=await navigator.mediaDevices.getUserMedia({audio:true});
  b1MicrophoneChunks=[];
  b1MicrophoneRecorder=new MediaRecorder(b1MicrophoneStream);
  b1MicrophoneRecorder.ondataavailable=e=>{if(e.data.size)b1MicrophoneChunks.push(e.data);};
  b1MicrophoneRecorder.onstop=()=>{
   b1MicrophoneStream?.getTracks().forEach(t=>t.stop());
   const blob=new Blob(b1MicrophoneChunks,{type:b1MicrophoneRecorder.mimeType||'audio/webm'});
   if(b1AudioUrl)URL.revokeObjectURL(b1AudioUrl);
   b1AudioUrl=URL.createObjectURL(blob);
   const out=document.getElementById('b1-record-output');
   if(out){out.textContent='';const audio=document.createElement('audio');audio.controls=true;audio.src=b1AudioUrl;audio.style.width='100%';const a=document.createElement('a');a.href=b1AudioUrl;a.download='arabiyya-b1-oral-'+new Date().toISOString().slice(0,10)+'.webm';a.textContent='Télécharger mon enregistrement';a.style.display='block';a.style.margin='12px 0';out.append(audio,a);}
   b1MicMessage('Enregistrement terminé. Écoute la réponse ou télécharge-la. L’application ne la note pas.');
  };
  b1MicrophoneRecorder.start();b1MicMessage('🔴 Enregistrement en cours… parle en arabe puis appuie sur Arrêter.');
 }catch(err){b1MicMessage('Microphone inaccessible : '+(err.name||'erreur')+'. Vérifie les autorisations du navigateur.');}
}
function b1StopRecording(){if(b1MicrophoneRecorder?.state==='recording')b1MicrophoneRecorder.stop();else b1MicMessage('Aucun enregistrement en cours.');}
