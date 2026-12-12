/* Rimbaud · interface V1.0.0 · sans saisie libre */
(function(){
"use strict";
const h=React.createElement;
const {useState}=React;
const E=window.RevisionEngine;
const groups=window.RIMBAUD_DATA.groups;
const entries=groups.flatMap(g=>g.items);
const MODULES=[["flash","Flashcards"],["quiz","Quiz"],["vf","Vrai / Faux"],["cit","Citations"]];
function CurrentExercise({item,onAnswer}){
 const [choice,setChoice]=useState(null);
 const [revealed,setRevealed]=useState(false);
 const answer=ok=>{if(choice!==null)return;setChoice(ok);onAnswer(ok)};
 if(item.type==="flash"||item.type==="cit"){
   return h("div",{className:"v2-question"},
     h("div",{className:"v2-question-label"},item.type==="flash"?"FLASHCARD":item.source||"CITATION"),
     h("p",{className:"v2-question-text"},item.type==="flash"?item.q:item.texte),
     item.type==="cit"?h("p",{className:"v2-prompt"},item.consigne):null,
     !revealed?h("button",{className:"v2-primary",onClick:()=>setRevealed(true)},"J'ai cherché · Voir la réponse"):
      h("div",{},h("div",{className:"v2-feedback"},item.type==="flash"?item.a:h("div",{},...(item.reponse||[]).map((r,i)=>h("p",{key:i},r)),h("p",{},item.tip||""))),
        choice===null?h("div",{className:"v2-actions"},h("button",{onClick:()=>answer(true)},"✓ Je savais"),h("button",{onClick:()=>answer(false)},"↻ À revoir")):null)
   );
 }
 if(item.type==="quiz")return h("div",{className:"v2-question"},
   h("div",{className:"v2-question-label"},"QUIZ"),
   h("p",{className:"v2-question-text"},item.q),
   h("div",{className:"v2-options"},...(item.choices||[]).map((o,i)=>h("button",{key:i,disabled:choice!==null,onClick:()=>answer(i===item.correct),className:choice!==null&&i===item.correct?"v2-correct":""},o))),
   choice!==null?h("div",{className:"v2-feedback"},item.why):null
 );
 return h("div",{className:"v2-question"},
   h("div",{className:"v2-question-label"},"VRAI / FAUX"),
   h("p",{className:"v2-question-text"},item.s),
   h("div",{className:"v2-options"},...[true,false].map(v=>h("button",{key:String(v),disabled:choice!==null,onClick:()=>answer(v===item.v),className:choice!==null&&v===item.v?"v2-correct":""},v?"Vrai":"Faux"))),
   choice!==null?h("div",{className:"v2-feedback"},item.why):null
 );
}
function Daily({items,record,exit,title}){
 const [index,setIndex]=useState(0);
 const [result,setResult]=useState(null);
 const [correct,setCorrect]=useState(0);
 const [finished,setFinished]=useState(false);
 if(!items.length)return h("div",{className:"v2-hero"},h("p",{},"Aucune question disponible."),h("button",{className:"v2-primary",onClick:exit},"Retour"));
 const current=items[index];
 const next=()=>{if(index===items.length-1)setFinished(true);else{setIndex(index+1);setResult(null)}};
 if(finished)return h("div",{className:"v2-hero"},h("div",{className:"v2-eyebrow"},"SESSION TERMINÉE"),h("h2",{},"Révision terminée"),
   h("p",{},correct+" réponses réussies sur "+items.length+". Les erreurs reviendront en priorité dans les prochaines sessions."),
   h("button",{className:"v2-primary",onClick:exit},"Revenir à la rubrique"));
 return h("div",{},
   h("div",{className:"v2-session-top"},h("button",{onClick:exit},"← Rubrique"),h("span",{},title+" · "+(index+1)+" / "+items.length)),
   h("div",{className:"v2-progressbar"},h("div",{style:{width:((index+(result!==null?1:0))/items.length*100)+"%"}})),
   h(CurrentExercise,{key:current.id,item:current,onAnswer:ok=>{if(result!==null)return;record(current.id,ok);setResult(ok);if(ok)setCorrect(n=>n+1)}}),
   result!==null?h("div",{className:"v2-next"},h("span",{},result?"✓ Réussi":"↻ À retravailler"),h("button",{className:"v2-primary",onClick:next},index+1===items.length?"Voir mon bilan":"Question suivante →")):null);
}

function shuffle(items){
 const copy=[...items];for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}return copy;
}
function selectItems(progress,pool,limit){
 const size=Math.min(limit,pool.length);
 const preferred=E.daily(progress,pool,size);
 const used=new Set(preferred.map(x=>x.id));
 return shuffle([...preferred,...shuffle(pool.filter(x=>!used.has(x.id))).slice(0,Math.max(0,size-preferred.length))]);
}
function Home({progress,open}){
 return h("section",{className:"v2-section"},
   h("h2",{},"Que veux-tu réviser ?"),
   h("p",{className:"v2-hint"},"Choisis une rubrique. Tu peux les travailler dans l’ordre que tu souhaites."),
   h("div",{className:"rimbaud-grid"},...groups.map(g=>{
     const stats=E.stats(progress,g.items);
     return h("button",{key:g.id,className:"rimbaud-topic",onClick:()=>open(g.id)},
       h("div",{className:"rimbaud-topic-top"},h("span",{className:"v2-eyebrow"},g.items.length+" ACTIVITÉS"),h("span",{className:"v2-percent"},stats.mastery+" %")),
       h("h3",{},g.title),h("p",{},g.description),
       h("span",{className:"rimbaud-link"},"Réviser →"));
   })),
   h("p",{className:"v2-hint",style:{marginTop:"20px"}},"La progression indique une maîtrise estimée, et non une note. Cherche toujours la réponse avant de la dévoiler.")
 );
}
function Topic({group,progress,home,start}){
 const stats=E.stats(progress,group.items);
 const modes=MODULES.map(([id,label])=>({id,label,items:group.items.filter(x=>x.type===id)})).filter(x=>x.items.length);
 return h("section",{className:"v2-section"},
   h("div",{className:"v2-session-top"},h("button",{onClick:home},"← Toutes les rubriques"),h("span",{},group.items.length+" activités")),
   h("div",{className:"v2-hero"},h("h2",{},group.title),h("p",{},group.description),
     h("div",{className:"v2-metrics"},h("div",{},h("strong",{},stats.seen+" / "+stats.total),h("span",{},"activités vues")),h("div",{},h("strong",{},stats.due),h("span",{},"à revoir")),h("div",{},h("strong",{},stats.mastery+" %"),h("span",{},"maîtrise estimée"))),
     h("button",{className:"v2-primary",onClick:()=>start(group.items,12,"Entraînement mixte")},"Commencer · "+Math.min(12,group.items.length)+" questions →"),
     h("p",{className:"v2-hint"},"Une série adaptée à ta progression, avec plusieurs types d’activités.")),
   h("h2",{},"Choisir un type d’activité"),
   h("div",{className:"v2-module-grid"},...modes.map(m=>h("button",{key:m.id,onClick:()=>start(m.items,m.items.length,m.label)},m.label+" · "+m.items.length)))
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
 function start(pool,limit,title){setSession({items:selectItems(progress,pool,limit),title});scroll()}
 function end(){setSession(null);scroll()}
 function reset(){if(!confirm("Effacer la progression Rimbaud enregistrée sur cet appareil ?"))return;const d={version:2,items:{},history:[],legacyScores:{}};E.save(d);setProgress(d);home()}
 return h("div",{className:"v2-page"},h("main",{className:"v2-shell"},
   h("header",{className:"v2-header"},h("div",{},h("div",{className:"v2-eyebrow"},"1ʳᵉ · FRANÇAIS"),
     h("a",{href:"../",style:{fontSize:"13px",color:"#0d766f"}},"← Français"),h("h1",{},"Cahiers de Douai"),h("p",{},"Arthur Rimbaud · Émancipations créatrices")),
     h("div",{className:"v2-header-ring"},h("strong",{className:"v2-percent"},overview.mastery+" %"),h("small",{},"maîtrise globale"))),
   session?h(Daily,{items:session.items,record,exit:end,title:session.title}):group?h(Topic,{group,progress,home,start}):h(Home,{progress,open}),
   h("footer",{className:"v2-footer"},h("span",{},"Révision autonome · Progression conservée sur cet appareil"),h("button",{onClick:reset},"Réinitialiser ma progression"))
 ));
}
try{
 ReactDOM.createRoot(document.getElementById("root")).render(h(App));
 document.getElementById("fallback")?.remove();
}catch(err){document.getElementById("fallback").textContent="Erreur au démarrage : "+err.message;console.error(err)}
})();
