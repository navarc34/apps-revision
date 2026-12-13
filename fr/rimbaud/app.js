/* Rimbaud · interface V1.0.0 · sans saisie libre */
(function(){
"use strict";
const h=React.createElement;
const {useState}=React;
const E=window.RevisionEngine;
const groups=window.RIMBAUD_DATA.groups;
const entries=groups.flatMap(g=>g.items);
const PORTRAIT="https://commons.wikimedia.org/wiki/Special:FilePath/Rimbaud-Carjat-02.jpg?width=640";
function rich(value){return String(value||"").split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part,i)=>part.startsWith("**")?h("strong",{key:i},part.slice(2,-2)):part.startsWith("*")?h("em",{key:i},part.slice(1,-1)):part)}
function Extra({item}){return item.more||item.image?h("aside",{className:"rimbaud-extra"},h("h3",{},"Pour aller plus loin"),item.more?h("p",{},rich(item.more)):null,item.image?h("figure",{},h("img",{src:item.image.url,alt:item.image.alt,loading:"lazy",referrerPolicy:"no-referrer",onError:e=>{e.currentTarget.hidden=true}}),h("figcaption",{},item.image.alt," · ",h("a",{href:item.image.source,target:"_blank",rel:"noopener noreferrer"},"Source et droits"))):null):null}
function CurrentExercise({item,onAnswer}){
 const [choice,setChoice]=useState(null);
 const [options]=useState(()=>item.type==="quiz"?shuffle(item.choices.map((label,i)=>({label,correct:i===item.correct}))):[]);
 const [revealed,setRevealed]=useState(false);
 const [selected,setSelected]=useState(null);
 function Feedback({correctLabel}){return h("div",{},h("div",{role:"status",className:"rimbaud-result "+(choice?"is-right":"is-wrong")},choice?"✓ Bonne réponse !":"✗ Réponse incorrecte"),h("div",{className:"v2-feedback"},!choice?h("p",{className:"rimbaud-correction"},h("strong",{},"Bonne réponse : "),rich(correctLabel)):null,rich(item.why)),h(Extra,{item}))}
 function optionClass(isCorrect,isSelected){return choice===null?"":isCorrect?"v2-correct":isSelected?"rimbaud-wrong":""}
 function mark(isCorrect,isSelected){return choice===null?null:isCorrect?h("span",{className:"rimbaud-mark","aria-label":"Bonne réponse"},"✓"):isSelected?h("span",{className:"rimbaud-mark","aria-label":"Réponse incorrecte"},"✗"):null}
 const answer=ok=>{if(choice!==null)return;setChoice(ok);onAnswer(ok)};
 if(item.type==="flash"||item.type==="cit"){
   return h("div",{className:"v2-question"},
     h("div",{className:"v2-question-label"},item.type==="flash"?"Flashcard":item.source||"Citation"),
     h("p",{className:"v2-question-text"},rich(item.type==="flash"?item.q:item.texte)),
     item.type==="cit"?h("p",{className:"v2-prompt"},rich(item.consigne)):null,
     !revealed?h("button",{className:"v2-primary",onClick:()=>setRevealed(true)},"J’ai cherché, voir la réponse"):
      h("div",{},h("div",{className:"v2-feedback"},item.type==="flash"?rich(item.a):h("div",{},...(item.reponse||[]).map((r,i)=>h("p",{key:i},rich(r))),h("p",{},rich(item.tip)))),
        h(Extra,{item}),choice===null?h("div",{className:"v2-actions"},h("button",{onClick:()=>answer(true)},"✓ Je savais"),h("button",{onClick:()=>answer(false)},"↻ À revoir")):null)
   );
 }
 if(item.type==="quiz")return h("div",{className:"v2-question"},
   h("div",{className:"v2-question-label"},"Quiz"),
   h("p",{className:"v2-question-text",style:{whiteSpace:"pre-line"}},rich(item.q)),
   item.hint?h("p",{className:"v2-prompt"},h("strong",{},"Indice : "),rich(item.hint)):null,
   h("div",{className:"v2-options"},...options.map((o,i)=>h("button",{key:i,disabled:choice!==null,onClick:()=>{setSelected(i);answer(o.correct)},className:optionClass(o.correct,selected===i)},h("span",{},rich(o.label)),mark(o.correct,selected===i)))),
   choice!==null?h(Feedback,{correctLabel:item.choices[item.correct]}):null
 );
 return h("div",{className:"v2-question"},
   h("div",{className:"v2-question-label"},"Vrai ou faux"),
   h("p",{className:"v2-question-text"},rich(item.s)),
   h("div",{className:"v2-options"},...[true,false].map(v=>h("button",{key:String(v),disabled:choice!==null,onClick:()=>{setSelected(v);answer(v===item.v)},className:optionClass(v===item.v,selected===v)},h("span",{},v?"Vrai":"Faux"),mark(v===item.v,selected===v)))),
   choice!==null?h(Feedback,{correctLabel:item.v?"Vrai":"Faux"}):null
 );
}
function Daily({items,record,exit,title}){
 const [index,setIndex]=useState(0);
 const [result,setResult]=useState(null);
 const [correct,setCorrect]=useState(0);
 const [finished,setFinished]=useState(false);
 if(!items.length)return h("div",{className:"v2-hero"},h("p",{},"Aucune question disponible."),h("button",{className:"v2-primary",onClick:exit},"Retour"));
 const current=items[index];
 const next=()=>{if(index===items.length-1)setFinished(true);else{setIndex(index+1);setResult(null)}window.scrollTo(0,0)};
 if(finished)return h("div",{className:"v2-hero"},h("div",{className:"v2-eyebrow"},title),h("h2",{},"Révision terminée"),
   h("p",{},correct+" activités réussies sur "+items.length+". Les erreurs reviendront en priorité dans les prochaines sessions."),
   h("button",{className:"v2-primary",onClick:exit},"Revenir à la rubrique"));
 return h("div",{},
   h("div",{className:"v2-session-top"},h("button",{onClick:exit},"← Retour"),h("span",{},(index+1)+" / "+items.length+" activités")),
   h("h2",{className:"rimbaud-current-topic"},title),
   h("div",{className:"v2-progressbar"},h("div",{style:{width:((index+(result!==null?1:0))/items.length*100)+"%"}})),
   h(CurrentExercise,{key:current.id,item:current,onAnswer:ok=>{if(result!==null)return;record(current.id,ok);if(ok)setCorrect(n=>n+1);if(current.type==="flash"||current.type==="cit"){next()}else setResult(ok)}}),
   result!==null?h("div",{className:"v2-next"},h("button",{className:"v2-primary",onClick:next},index+1===items.length?"Voir mon bilan":"Activité suivante")):null);
}

function shuffle(items){
 const copy=[...items];for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}return copy;
}
function selectItems(progress,pool){
 const now=Date.now();
 function rank(x){const p=progress.items[x.id];return !p?0:!p.lastCorrect?0:p.dueAt<=now?1:2}
 return shuffle(pool).sort((a,b)=>rank(a)-rank(b));
}
function Home({progress,open}){
 return h("section",{className:"v2-section"},
   h("h2",{},"Menu des révisions"),
   h("div",{className:"rimbaud-grid"},...groups.map(g=>{
     const stats=E.stats(progress,g.items);
     return h("button",{key:g.id,className:"rimbaud-topic",onClick:()=>open(g.id)},
       h("div",{className:"rimbaud-topic-top"},h("span",{className:"v2-eyebrow"},g.items.length+(g.optionalItems?.length?" activités essentielles":" activités")),h("span",{className:"v2-percent"},stats.mastery+" %")),
       h("h3",{},g.title),h("p",{},g.description),
       h("span",{className:"rimbaud-link"},"Réviser"));
   }))
 );
}
function Topic({group,progress,home,start}){
 const stats=E.stats(progress,group.items);
 return h("section",{className:"v2-section"},
   h("div",{className:"v2-session-top"},h("button",{onClick:home},"← Toutes les rubriques"),null),
   h("div",{className:"v2-hero"},h("h2",{},group.title),group.optionalItems?.length?h("h3",{},"Révision essentielle"):null,h("p",{},group.description),
     h("div",{className:"v2-metrics"},h("div",{},h("strong",{},stats.seen+" / "+stats.total),h("span",{},"activités réalisées")),h("div",{},h("strong",{},stats.due),h("span",{},"à revoir")),h("div",{},h("strong",{},stats.mastery+" %"),h("span",{},"maîtrise estimée"))),
     h("button",{className:"v2-primary",onClick:()=>start(group.items,group.title)},group.optionalItems?.length?"Commencer la révision essentielle":group.themes?"Réviser l’intégralité du recueil":"Commencer la révision")),
   group.optionalItems?.length?h("section",{className:"v2-section","aria-labelledby":"optional-title"},h("button",{className:"rimbaud-topic",style:{width:"100%",textAlign:"left"},onClick:()=>start(group.optionalItems,group.title+" · Vérifier ses connaissances")},h("div",{className:"rimbaud-topic-top"},h("span",{className:"v2-eyebrow"},group.optionalItems.length+" QCM facultatifs"),h("span",{className:"v2-percent"},E.stats(progress,group.optionalItems).mastery+" %")),h("h3",{id:"optional-title"},"Vérifier ses connaissances"),h("p",{},"Retrouver les titres des poèmes à partir de leur sujet."),h("span",{className:"rimbaud-link"},"S’entraîner"))):null,
   group.themes?h("section",{className:"v2-section","aria-labelledby":"themes-title"},h("h2",{id:"themes-title"},"Réviser par thème"),h("div",{className:"rimbaud-grid"},...group.themes.map(t=>{const pool=group.items.filter(x=>x.themeIds?.includes(t.id));const st=E.stats(progress,pool);return h("button",{key:t.id,className:"rimbaud-topic",onClick:()=>start(pool,group.title+" · "+t.title)},h("div",{className:"rimbaud-topic-top"},h("span",{className:"v2-eyebrow"},pool.length+" activités"),h("span",{className:"v2-percent"},st.mastery+" %")),h("h3",{},t.title),h("p",{},t.description),h("span",{className:"rimbaud-link"},"Réviser"))}))):null
 );
}
function App(){
 const [progress,setProgress]=useState(()=>E.load());
 const [topic,setTopic]=useState(null);
 const [session,setSession]=useState(null);
 const group=groups.find(g=>g.id===topic);
 const overview=E.stats(progress,entries);
 function scroll(){window.scrollTo(0,0)}
 function record(id,ok){setProgress(prev=>E.record(prev,id,ok))}
 function home(){setSession(null);setTopic(null);scroll()}
 function open(id){setSession(null);setTopic(id);scroll()}
 function start(pool,title){setSession({items:selectItems(progress,pool),title});scroll()}
 function end(){setSession(null);scroll()}
 function reset(){if(!confirm("Effacer la progression Rimbaud enregistrée sur cet appareil ?"))return;const d={version:2,items:{},history:[],legacyScores:{}};E.save(d);setProgress(d);home()}
 return h("div",{className:"v2-page"},h("header",{className:"fr-top"},h("div",{className:"fr-top-in"},h("a",{href:"../",className:"fr-back"},"← Français"),h("span",{className:"fr-brand"},"Révisions de français"))),h("main",{className:"v2-shell"},
   session?null:h("header",{className:"v2-header"},
     h("div",{className:"fr-cover","aria-hidden":"true"},
       h("span",{className:"fr-cover-t"},"Cahiers de Douai"),
       h("img",{src:PORTRAIT,alt:"",referrerPolicy:"no-referrer",decoding:"async",onError:e=>e.currentTarget.remove()})),
     h("div",{},h("h1",{},h("em",{},"Cahiers de Douai")),h("p",{className:"fr-author"},"Arthur Rimbaud"),h("p",{className:"fr-parcours"},"Parcours « Émancipations créatrices »")),
     h("div",{className:"v2-header-ring"},h("div",{className:"fr-ring",style:{"--p":overview.mastery}},h("strong",{},overview.mastery+" %")),h("small",{},"maîtrise globale"))),
   session?h(Daily,{items:session.items,record,exit:end,title:session.title}):group?h(Topic,{group,progress,home,start}):h(Home,{progress,open}),
   h("footer",{className:"v2-footer"},h("span",{},"Révision autonome. Progression conservée sur cet appareil."),h("button",{onClick:reset},"Réinitialiser ma progression"))
 ));
}
try{
 ReactDOM.createRoot(document.getElementById("root")).render(h(App));
 document.getElementById("fallback")?.remove();
}catch(err){document.getElementById("fallback").textContent="Erreur au démarrage : "+err.message;console.error(err)}
})();
