"use strict";
/* CEO do MEI 2027 — Meu CNPJ, Minhas Regras (versão do domínio)
   Arquivo único e autossuficiente para renatajoin.com/ceo-do-mei.
   Sem login e sem senha: acesso por código único do comprador e
   histórico salvo NESTE aparelho, com backup exportável.
   Nada é enviado para servidor nenhum. */
var SALT = "renatajoin-ceo-mei-2027-pensamento-execucao";
var STATE_KEY = "ceo-mei-2027-v1";
var ACCESS_KEY = "ceo-mei-2027-acesso-v1";
var WHATS = "https://wa.me/5561992191272?text=" +
  encodeURIComponent("Oi, Rê! Quero o CEO do MEI 2027 por R$ 20. Como faço o Pix para receber meu código de acesso?");

/* ── Números legais conferidos em 17/12/2026 (único lugar p/ atualizar) ── */
var LEI = {
  conferidoEm: "17/12/2026",
  tetoPorAno: { 2026: 8100000, 2027: 11000000, 2028: 14000000 },
  nanoLimiteCents: 5500000,
  das2026: { comercio: 8205, servicos: 8605, misto: 8705 },
  icmsCents: 100, issCents: 500, ibsCbsMeiCents: 100,
  aliquotasCpf: [
    { id: "padrao", label: "Padrão — 10,5%", pct: 10.5 },
    { id: "saude", label: "Saúde — 4,20%", pct: 4.2 },
    { id: "regulamentada", label: "Profissão regulamentada — 7,35%", pct: 7.35 }
  ],
  fraseSegura: "Teto de R$ 110 mil em 2027, previsto na LC 238/2026, com a renúncia de receita incluída no Orçamento de 2027 aprovado pelo Congresso em 17/12/2026. Números conferidos em 17/12/2026; a confirmação final vem com a sanção da LOA."
};
var ATIVIDADES = [
  { id: "servicos", label: "Serviços em geral", mei: "sim" },
  { id: "comercio", label: "Comércio / vendas", mei: "sim" },
  { id: "beleza", label: "Beleza e estética", mei: "sim" },
  { id: "alimentacao", label: "Alimentação / delivery", mei: "sim" },
  { id: "digital", label: "Digital / conteúdo", mei: "sim" },
  { id: "transporte", label: "Transporte", mei: "sim" },
  { id: "saude", label: "Saúde (clínica, terapia, nutrição…)", mei: "nao" },
  { id: "regulamentada", label: "Profissão regulamentada (advocacia, contabilidade, educação física…)", mei: "nao" },
  { id: "outra", label: "Outra atividade", mei: "nao_sei" }
];
var CASO_INFO = {
  mei: { rotulo: "MEI", titulo: "Você é MEI — e não paga 10,5%",
    texto: "Em 2027 e 2028, o MEI paga IBS e CBS em valor fixo dentro do DAS: R$ 1,00 por mês. Os 10,5% que aparecem nos vídeos são para quem trabalha no CPF sem ser MEI nem nanoempreendedor. Seu trabalho aqui é manter o DAS em dia, emitir nota e vigiar o teto.",
    proximo: "Confira o valor do seu DAS 2027 na página DAS e obrigações e comece a lançar seus recebimentos no Controle." },
  nano: { rotulo: "Nanoempreendedor", titulo: "Você se encaixa como nanoempreendedor",
    texto: "Receita anual menor que R$ 55 mil e ocupação permitida ao MEI: você fica dispensado do CNPJ da pessoa física e da nota de IBS/CBS até 31/12/2028, salvo se optar pelo regime regular. Atenção: faturar pouco, sozinho, não dispensa ninguém — as duas condições precisam andar juntas, e se a receita passar do limite, o caso muda.",
    proximo: "Use o Controle para acompanhar sua receita mês a mês e não passar de R$ 55 mil no ano sem perceber." },
  cpf: { rotulo: "Contribuinte no CPF", titulo: "Você é contribuinte no CPF",
    texto: "A partir de 01/01/2027, quem trabalha por conta própria fora do MEI e do nano precisa do CNPJ da pessoa física (cadastro gratuito no Gov.br, conta prata ou ouro — não vira empresa), emitir nota fiscal e apurar IBS/CBS: 10,5% no padrão de 2027, 4,20% na saúde e 7,35% em profissões regulamentadas, com créditos sobre suas compras. Sem inscrição, a multa prevista é de 10 UPF (cerca de R$ 2.000); vender sem nota pode custar 100% do tributo de referência da operação.",
    proximo: "Veja o passo a passo do cadastro na página Nota fiscal e simule MEI × CPF em Enquadramento — às vezes abrir o MEI sai bem mais barato." }
};
var DEFAULT_CATEGORIES = [
  { kind: "receita", name: "Serviços para pessoa física" },
  { kind: "receita", name: "Serviços para empresa" },
  { kind: "receita", name: "Produtos e vendas" },
  { kind: "receita", name: "Outras receitas" },
  { kind: "despesa", name: "Ferramentas e assinaturas" },
  { kind: "despesa", name: "Impostos e DAS" },
  { kind: "despesa", name: "Marketing e divulgação" },
  { kind: "despesa", name: "Equipamentos e materiais" },
  { kind: "despesa", name: "Transporte e deslocamento" },
  { kind: "despesa", name: "Outras despesas" }
];
var MESES = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
var MESES_LONGOS = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];

/* ── Ícones de linha fina (SVG próprio, sem biblioteca) ── */
var ICON_PATHS = {
  home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
  painel:'<rect x="3" y="3" width="7.5" height="9" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="5" rx="1.5"/><rect x="13.5" y="11" width="7.5" height="10" rx="1.5"/><rect x="3" y="15" width="7.5" height="6" rx="1.5"/>',
  wallet:'<path d="M3 7a2 2 0 0 1 2-2h13a1 1 0 0 1 1 1v2"/><path d="M3 7v11a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2Z"/><circle cx="16.5" cy="15" r="1" fill="currentColor"/>',
  landmark:'<path d="M3 21h18"/><path d="M5 21v-9M9.7 21v-9M14.3 21v-9M19 21v-9"/><path d="M2.5 12 12 4l9.5 8Z"/>',
  receipt:'<path d="M5 3h14v18l-2.3-1.6L14.4 21l-2.4-1.6L9.6 21l-2.3-1.6L5 21Z"/><path d="M8.5 8h7M8.5 12h7"/>',
  scale:'<path d="M12 3v18M7 21h10"/><path d="M12 6H5m7 0h7"/><path d="M5 6l-2.5 6a3.6 3.6 0 0 0 5 0L5 6Zm14 0-2.5 6a3.6 3.6 0 0 0 5 0L19 6Z"/>',
  book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5Z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  clipboard:'<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4a3 3 0 0 1 6 0"/><path d="m9 13 2 2 4-4.5"/>',
  gauge:'<path d="M4 15a8 8 0 1 1 16 0"/><path d="M12 15l4.5-5.5"/><circle cx="12" cy="15" r="1.4"/>',
  check:'<path d="m4.5 12.5 5 5 10-11"/>',
  checkCircle:'<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5.5"/>',
  alert:'<path d="M12 3.5 2.8 20h18.4Z"/><path d="M12 10v4.5"/><circle cx="12" cy="17.4" r=".6" fill="currentColor"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  pencil:'<path d="M16.5 4.5 19.5 7.5 8 19H5v-3Z"/><path d="m14.5 6.5 3 3"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6.5 7l1 14h9l1-14M10 11v6M14 11v6"/>',
  x:'<path d="M5 5l14 14M19 5 5 19"/>',
  chevL:'<path d="m14.5 5-7 7 7 7"/>',
  chevR:'<path d="m9.5 5 7 7-7 7"/>',
  arrowR:'<path d="M4 12h15M13.5 5.5 20 12l-6.5 6.5"/>',
  copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
  calendar:'<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="m9 15.5 2 2 4-4"/>',
  calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01"/>',
  file:'<path d="M6 2.5h8L19 7.5v14H6Z"/><path d="M13.5 2.5v5.5H19"/><path d="M9 13h6M9 16.5h6"/>',
  sparkles:'<path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7Z"/><path d="M19 16.5l.8 2.2L22 19.5l-2.2.8L19 22.5l-.8-2.2L16 19.5l2.2-.8Z"/>',
  download:'<path d="M12 3v12M6.5 10 12 15.5 17.5 10"/><path d="M4 20h16"/>',
  upload:'<path d="M12 15V3M6.5 8 12 2.5 17.5 8"/><path d="M4 20h16"/>',
  key:'<circle cx="8" cy="15" r="4.5"/><path d="m11.2 11.8 8.3-8.3M16 7l3 3M13.5 9.5l2 2"/>',
  phone:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  shield:'<path d="M12 3 5 5.5v6c0 4.5 3 7.7 7 9.5 4-1.8 7-5 7-9.5v-6Z"/><path d="m9 11.5 2 2 4-4.5"/>'
};
function icon(name, size){
  return '<svg width="'+(size||19)+'" height="'+(size||19)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICON_PATHS[name]||"")+'</svg>';
}

/* ── Utilidades ── */
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){
  return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function fmt(cents){return (cents/100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});}
function fmtShort(cents){var v=cents/100;
  if(Math.abs(v)>=1000)return "R$ "+(v/1000).toLocaleString("pt-BR",{maximumFractionDigits:1})+" mil";
  return fmt(cents);}
function parseMoney(s){
  if(typeof s!=="string")return null;
  var clean=s.replace(/[^\d,.-]/g,"").replace(/\.(?=\d{3}(\D|$))/g,"").replace(",",".");
  var v=Number(clean);
  if(!isFinite(v)||v<=0)return null;
  return Math.round(v*100);
}
function moneyInput(cents){return (cents/100).toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2});}
function compLabel(comp){var p=String(comp).split("-");return (MESES[Number(p[1])-1]||"")+"/"+p[0];}
function compLongo(comp){var p=String(comp).split("-");return (MESES_LONGOS[Number(p[1])-1]||"")+" de "+p[0];}
function todayStr(){var d=new Date();
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function currentComp(){return todayStr().slice(0,7);}
function dasVencimento(comp){
  var p=comp.split("-").map(Number);
  var d=new Date(p[0],p[1],20);
  while(d.getDay()===0||d.getDay()===6)d.setDate(d.getDate()+1);
  return String(d.getDate()).padStart(2,"0")+"/"+String(d.getMonth()+1).padStart(2,"0")+"/"+d.getFullYear();
}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8);}

/* ── Código de acesso (checksum, sem servidor) ── */
function checksum(body){
  var ALPH="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  var h=5381, s=SALT+":"+body, i;
  for(i=0;i<s.length;i++){ h=((h*33)^s.charCodeAt(i))>>>0; }
  return ALPH[h%36];
}
function validCode(raw){
  var code=String(raw||"").toUpperCase().replace(/\s+/g,"");
  var m=code.match(/^CEO-([A-Z0-9]{6})-([A-Z0-9])$/);
  if(m&&checksum(m[1])===m[2])return {ok:true,code:code};
  return {ok:false,code:code};
}

/* ── Estado salvo neste aparelho ── */
function defaultState(){
  return {
    profile:null, revenues:[], expenses:[], das:{}, checklist:{},
    categories:DEFAULT_CATEGORIES.map(function(c,i){return {id:"cat"+i,kind:c.kind,name:c.name};}),
    settings:{reservePct:10,salarioMinimoCents:174300,dasOverrideCents:null,tetoCents:11000000},
    meta:{createdAt:new Date().toISOString(),lastBackupAt:null}
  };
}
function loadState(){
  try{
    var raw=localStorage.getItem(STATE_KEY);
    if(!raw)return defaultState();
    var s=JSON.parse(raw), d=defaultState();
    if(!s||typeof s!=="object")return d;
    s.profile=s.profile||null;
    s.revenues=Array.isArray(s.revenues)?s.revenues:[];
    s.expenses=Array.isArray(s.expenses)?s.expenses:[];
    s.das=s.das&&typeof s.das==="object"?s.das:{};
    s.checklist=s.checklist&&typeof s.checklist==="object"?s.checklist:{};
    s.categories=Array.isArray(s.categories)&&s.categories.length?s.categories:d.categories;
    s.settings=Object.assign({},d.settings,s.settings||{});
    s.meta=Object.assign({},d.meta,s.meta||{});
    return s;
  }catch(e){return defaultState();}
}
var state=loadState();
var STORAGE_MSG="Este aparelho não conseguiu salvar seu histórico (armazenamento indisponível ou cheio). "+
  "O que você lançar agora pode sumir ao fechar a página — copie ou exporte um backup e, se abriu o link "+
  "dentro de outro aplicativo, abra também no navegador do celular.";
var storageError="";
function save(){
  try{localStorage.setItem(STATE_KEY,JSON.stringify(state));storageError="";return true;}
  catch(e){storageError=STORAGE_MSG;return false;}
}
function loadAccess(){
  try{
    var raw=localStorage.getItem(ACCESS_KEY);
    if(!raw)return null;
    var a=JSON.parse(raw);
    var v=validCode(a&&a.code);
    return v.ok?v:null;
  }catch(e){return null;}
}
var access=loadAccess();
try{
  localStorage.setItem("__ceo-mei-teste__","1");
  localStorage.removeItem("__ceo-mei-teste__");
}catch(e){storageError=STORAGE_MSG;}
function rememberAccess(v){
  access=v;
  try{localStorage.setItem(ACCESS_KEY,JSON.stringify({code:v.code}));}
  catch(e){storageError=STORAGE_MSG;}
}
function forgetAccess(){
  access=null;
  try{localStorage.removeItem(ACCESS_KEY);}catch(e){}
}

/* ── Cálculos (idênticos ao sistema-mestre) ── */
function dasValor(year){
  var s=state.settings;
  if(s.dasOverrideCents!=null)return s.dasOverrideCents;
  var tipo=(state.profile&&state.profile.meiType)||"servicos";
  if(year<=2026)return LEI.das2026[tipo];
  var inss=Math.round(s.salarioMinimoCents*0.05);
  var extra=tipo==="comercio"?LEI.icmsCents:tipo==="servicos"?LEI.issCents:LEI.icmsCents+LEI.issCents;
  return inss+extra+LEI.ibsCbsMeiCents;
}
function tetoAno(year){
  if(year===2027&&state.settings.tetoCents!==LEI.tetoPorAno[2027])return state.settings.tetoCents;
  return LEI.tetoPorAno[year]||state.settings.tetoCents;
}
function tetoAplicavel(year){
  var teto=tetoAno(year);
  var opened=state.profile&&state.profile.openedYm;
  if(opened&&opened.indexOf(year+"-")===0){
    var meses=13-Number(opened.slice(5,7));
    return {teto:Math.round(teto/12*meses),proporcional:true,meses:meses};
  }
  return {teto:teto,proporcional:false,meses:12};
}
function monthTotals(comp){
  var year=Number(comp.slice(0,4));
  var faturamento=state.revenues.filter(function(r){return r.competence===comp;})
    .reduce(function(a,r){return a+r.amountCents;},0);
  var exps=state.expenses.filter(function(e){return e.competence===comp;});
  var despesasImpostos=exps.filter(function(e){return e.category==="Impostos e DAS";})
    .reduce(function(a,e){return a+e.amountCents;},0);
  var despesas=exps.reduce(function(a,e){return a+e.amountCents;},0);
  var isMei=state.profile&&state.profile.caseType==="mei";
  var row=state.das[comp];
  var dasDevido=isMei?dasValor(year):0;
  var dasPago=isMei&&row&&row.paid?(row.amountCents!=null?row.amountCents:dasDevido):0;
  /* Trava anti-dupla-contagem: o DAS entra uma vez só, pela página DAS. */
  var lucro=isMei?faturamento-(despesas-despesasImpostos)-dasPago:faturamento-despesas;
  return {faturamento:faturamento,despesas:despesas,despesasImpostos:despesasImpostos,
    dasPago:dasPago,dasDevido:dasDevido,lucro:lucro,
    nfPendente:state.revenues.filter(function(r){return r.competence===comp&&r.nfStatus==="pendente";}).length};
}
function resultadoTriagem(hasMei,occupationAllowed,monthlyRevenueCents){
  if(hasMei)return "mei";
  if(monthlyRevenueCents*12<LEI.nanoLimiteCents&&occupationAllowed==="sim")return "nano";
  return "cpf";
}
/* ── Interface ── */
var NAV=[
  {page:"painel",label:"Painel",icon:"painel"},
  {page:"controle",label:"Controle",icon:"wallet"},
  {page:"das",label:"DAS e obrigações",icon:"landmark"},
  {page:"nota",label:"Nota fiscal",icon:"receipt"},
  {page:"enquadramento",label:"Enquadramento",icon:"scale"},
  {page:"aprenda",label:"Aprenda",icon:"book"},
  {page:"checklist",label:"Checklist",icon:"clipboard"}
];
var ui={
  mode: access ? (state.profile ? "sistema" : "triagem") : "vitrine",
  page:"painel", year:2027,
  codeError:"", notice:"",
  tri:null,
  comp:currentComp(), form:null, formError:"", confirmDelete:null,
  showCats:false, newCat:null, renameCat:null, catError:"",
  summaryYear:null, settingsMsg:"",
  calc:{fat:"4.500,00",aliquota:"10.5",comprasPct:"20",folha:"1.500,00",projecao:"96.000,00",ocupacao:"servicos"},
  preco:{liquido:"100,00",aliquota:"10.5"}, copiado:"",
  importError:"", importMsg:"", confirmImport:null, showImportText:false, importText:"", backupText:""
};
function badge(tone,text){return '<span class="badge '+tone+'">'+text+'</span>';}
function secTitle(ic,title,hint){
  return '<h2 class="sec-title">'+icon(ic,20)+esc(title)+'</h2>'+
    (hint?'<p class="sec-hint">'+hint+'</p>':'');
}
function avisoEducativo(){
  return '<p class="notice">Material educativo: ajuda você a se organizar, mas não substitui um contador. '+
    'Fontes: LC 214/2025 (reforma tributária), LC 123/2006 (MEI e nanoempreendedor), LC 238/2026 (teto de 2027) '+
    'e Resolução CGSN 190/2026 (IBS/CBS no DAS). '+esc(LEI.fraseSegura)+'</p>';
}
function headerHtml(){
  var inSystem=ui.mode==="sistema"||ui.mode==="triagem";
  var h='<header class="top"><div class="wrap"><div class="top-row">'+
    '<button type="button" class="brand" data-act="brand" aria-label="'+
      (inSystem?"Voltar ao início (triagem Qual é o meu caso?)":"CEO do MEI 2027 — voltar ao topo da página")+'">'+
      '<span class="r" aria-hidden="true">R</span><span><b>CEO do MEI 2027</b><small>Meu CNPJ, minhas regras</small></span></button>'+
    '<div class="top-actions">';
  if(inSystem&&state.profile){
    h+=badge("on-black",esc(CASO_INFO[state.profile.caseType].rotulo)+(state.profile.hasClt?" + CLT":""));
  }
  if(ui.mode==="vitrine"){
    h+='<button type="button" class="btn on-black" data-act="go-code">'+icon("key",17)+' '+
      (access?"Entrar no meu sistema":"Já comprei — entrar com meu código")+'</button>';
  }
  h+='</div></div>';
  if(inSystem&&state.profile){
    h+='<nav class="pages" aria-label="Páginas do sistema">'+
      '<button type="button" data-act="go-inicio"'+(ui.mode==="triagem"?' aria-current="page"':'')+'>'+
        icon("home",18)+'Início</button>'+
      NAV.map(function(n){
        var cur=ui.mode==="sistema"&&ui.page===n.page;
        return '<button type="button" data-act="go-page" data-arg="'+n.page+'"'+
          (cur?' aria-current="page"':'')+'>'+icon(n.icon,18)+esc(n.label)+'</button>';
      }).join("")+'</nav>';
  }
  return h+'</div></header>';
}
function footerHtml(){
  return '<footer class="site"><p class="sig" style="font-size:1.05rem">Pensamento &amp; Execução</p>'+
    '<p class="mt-s">CEO do MEI 2027 — material educativo, não substitui contador. Números conferidos em '+
    LEI.conferidoEm+'.</p></footer>';
}

/* ── 1. Vitrine de venda (modo público): educar antes do preço ── */
function vitrineHtml(){
  var pagesList=[
    ["home","Triagem “Qual é o meu caso?”","Em 1 minuto: MEI, nanoempreendedor ou contribuinte no CPF — e o próximo passo de cada caso."],
    ["painel","Painel","Medidor do teto de R$ 110 mil, resumo do mês e quanto você pode retirar com segurança."],
    ["wallet","Controle","Recebimentos com status de nota fiscal, despesas e lucro real — sem contar o DAS duas vezes."],
    ["landmark","DAS e obrigações","O DAS certo para o seu tipo de MEI, mês a mês, e o resumo anual pronto para a DASN-SIMEI."],
    ["receipt","Nota fiscal","NFS-e nacional em 2 minutos e o passo a passo do CNPJ da pessoa física."],
    ["scale","Enquadramento","Calculadoras MEI × CPF e MEI × ME (fator R) com os seus números, sem achismo."],
    ["book","Aprenda","O que muda em 2027 em linguagem simples, como embutir o imposto no preço e mensagens prontas para o cliente."],
    ["clipboard","Checklist 2027","De dezembro/2026 a dezembro/2027: o que fazer, mês a mês, com marcação salva."]
  ];
  return '<div class="stack">'+
  '<section class="hero">'+
    '<p class="sig" style="font-size:1.15rem;color:var(--accent)">Meu CNPJ, minhas regras</p>'+
    '<h1 class="mt-s">Em 2027, você é MEI, nano ou contribuinte no CPF?</h1>'+
    '<p class="dim mt" style="font-size:1.08rem;line-height:1.6;max-width:38rem">A reforma tributária muda a regra para quem trabalha por conta própria a partir de 01/01/2027 — e os vídeos estão misturando tudo. Este sistema separa os casos, mostra o seu número certo e organiza seu dinheiro mês a mês, no seu celular, sem planilha e sem aplicativo para instalar.</p>'+
    '<p class="quote mt">“Se você é CNPJ e não está se organizando para as taxas e reformas de 2027, tá sendo CNPJ errado.”</p>'+
    '<div class="btn-row mt">'+
      '<a class="btn primary" href="#casos-2027">Quero descobrir meu caso</a>'+
      '<button type="button" class="btn on-black" data-act="go-code">'+icon("key",17)+' Já comprei — entrar com meu código</button>'+
    '</div>'+
    '<p class="dim small mt-s">Pagamento por Pix no WhatsApp. Você recebe um código de acesso só seu — sem login, sem senha para esquecer.</p>'+
  '</section>'+

  '<section class="card" id="casos-2027">'+secTitle("sparkles","O que muda em 01/01/2027",
    "Começa a cobrança de IBS e CBS, os impostos novos sobre consumo. O que muda para você depende do seu caso — são três, bem diferentes:")+
    '<div class="case-grid">'+
      '<div class="case">'+badge("good","MEI não paga 10,5%")+'<h3>Você é MEI</h3>'+
        '<p>IBS e CBS entram em valor fixo no DAS: <strong>R$ 1,00 por mês</strong> em 2027–28. DAS de 2027: comércio R$ 89,15 · serviços R$ 93,15 · misto R$ 94,15. E o teto sobe para <strong>R$ 110 mil</strong> no ano. Seu trabalho: DAS em dia, nota emitida e olho no teto.</p></div>'+
      '<div class="case">'+badge("warn","Duas condições juntas")+'<h3>Você é nanoempreendedor</h3>'+
        '<p>Receita anual <strong>menor que R$ 55 mil</strong> <em>e</em> ocupação permitida ao MEI: dispensado do CNPJ da pessoa física e da nota de IBS/CBS até 31/12/2028. Faturar pouco, sozinho, não dispensa ninguém.</p></div>'+
      '<div class="case">'+badge("alert","Aqui moram os 10,5%")+'<h3>Você trabalha no CPF</h3>'+
        '<p>Fora do MEI e do nano, vem o <strong>CNPJ da pessoa física</strong> (gratuito, no Gov.br — não vira empresa), nota fiscal em cada venda e IBS/CBS: <strong>10,5%</strong> no padrão, 4,20% na saúde, 7,35% em profissões regulamentadas. Sem inscrição, multa de 10 UPF (cerca de R$ 2.000).</p></div>'+
    '</div>'+
    '<p class="small dim mt">'+esc(LEI.fraseSegura)+'</p>'+
  '</section>'+

  '<section class="card">'+secTitle("clipboard","O que você recebe",
    "Um sistema em páginas por assunto — o mesmo jeito de se organizar de quem já trata o CNPJ como empresa:")+
    '<ul class="pages-list">'+pagesList.map(function(p){
      return '<li>'+icon(p[0],20)+'<div><strong>'+esc(p[1])+'</strong><p>'+esc(p[2])+'</p></div></li>';
    }).join("")+'</ul>'+
    '<div class="notice goodbox mt"><strong>Seu histórico, sem conta:</strong> tudo que você lança fica salvo <strong>neste aparelho</strong> — sem login, sem senha, sem servidor guardando seu dinheiro. Fechou a página, abriu de novo: está tudo lá. E tem botão de <strong>exportar backup</strong> para levar seu histórico se trocar de celular.</div>'+
  '</section>'+

  '<section class="card">'+secTitle("wallet","Para quem é")+
    '<div class="prose">'+
    '<p>Para o trabalhador que é o próprio chefe: MEI de serviços, comércio, beleza, alimentação, digital, transporte — e também para quem ainda trabalha no CPF, com ou sem CLT, e precisa descobrir onde se encaixa antes de janeiro.</p>'+
    '<p>Não é contabilidade completa nem substitui contador. É organização: saber seu caso, seu DAS, seu teto e quanto pode retirar sem o CNPJ te dar susto.</p>'+
    '</div></section>'+

  '<section class="card black"><div class="flex-between"><div>'+
    '<p class="sig" style="color:var(--accent);font-size:1.1rem">CEO do MEI 2027</p>'+
    '<p class="mt-s" style="font-size:1.15rem;max-width:26rem">Triagem, 7 páginas, checklist e mensagens prontas. Acesso pelo seu código, direto no navegador.</p>'+
    '<p class="dim small mt-s">Pagamento único por Pix. Sem mensalidade.</p></div>'+
    '<div><p class="price">R$ 20</p><p class="dim small">uma vez só</p></div></div>'+
    '<div class="btn-row mt"><a class="btn primary" href="'+WHATS+'" target="_blank" rel="noopener">Pedir meu código por R$ 20 no WhatsApp</a>'+
    '<button type="button" class="btn on-black" data-act="go-code">Já comprei — entrar com meu código</button></div>'+
  '</section>'+

  '<section class="card">'+secTitle("book","Perguntas de quem trabalha")+
    '<details class="faq"><summary>Precisa instalar algum aplicativo?</summary><p>Não. Abre no navegador do celular ou do computador, pelo link que você recebe. Se quiser, adicione à tela inicial e use como aplicativo — o sistema ensina o caminho.</p></details>'+
    '<details class="faq"><summary>Precisa de login e senha?</summary><p>Não. Você recebe um código de acesso só seu, digita uma vez e o aparelho lembra. Guarde o código: ele é a sua chave. Perdeu? É só pedir de novo no WhatsApp.</p></details>'+
    '<details class="faq"><summary>Meus dados ficam onde?</summary><p>No seu aparelho, e só nele. Não há servidor guardando seus lançamentos, nem rastreadores. Privacidade de verdade: nem eu vejo o seu dinheiro.</p></details>'+
    '<details class="faq"><summary>E se eu trocar de celular?</summary><p>Você exporta seu histórico em um arquivo de backup (um toque) e importa no aparelho novo. Seu histórico inteiro vai junto — lançamentos, DAS marcados, checklist.</p></details>'+
    '<details class="faq"><summary>Isso substitui um contador?</summary><p>Não — e desconfie de quem promete isso por R$ 20. O sistema organiza e educa com os números conferidos; decisões como migrar para ME merecem um contador do lado.</p></details>'+
  '</section>'+
  avisoEducativo()+
  '</div>';
}

/* ── Importar histórico (arquivo ou texto colado) ── */
function importControlsHtml(){
  return '<div class="btn-row">'+
      '<label class="btn ghost" style="cursor:pointer">'+icon("upload",17)+' Importar meu histórico'+
        '<input type="file" id="import-file" accept=".json,application/json" class="sr-only" aria-label="Importar arquivo de histórico" /></label>'+
      '<button type="button" class="btn ghost" data-act="toggle-import-text" aria-expanded="'+ui.showImportText+'">'+
        icon("copy",17)+' Colar texto do backup</button>'+
    '</div>'+
    (ui.showImportText?
      '<label class="field mt"><span>Texto do backup</span>'+
      '<textarea class="input" id="import-text" rows="5" placeholder="Cole aqui o texto do backup que você copiou no outro aparelho" aria-label="Texto do backup para importar">'+esc(ui.importText)+'</textarea></label>'+
      '<div class="btn-row mt-s"><button type="button" class="btn dark" data-act="import-text">Importar texto colado</button></div>':'')+
    (ui.importMsg?'<p class="notice goodbox mt" role="status">'+esc(ui.importMsg)+'</p>':'')+
    (ui.importError?'<p class="error mt-s" role="alert">'+esc(ui.importError)+'</p>':'')+
    (ui.confirmImport?'<div class="notice warnbox mt"><p><strong>Importar este histórico?</strong> Ele substitui o que está neste aparelho agora ('+
      ui.confirmImport.revenues.length+' recebimento(s), '+ui.confirmImport.expenses.length+' despesa(s)). Não dá para desfazer — se quiser, exporte o atual antes.</p>'+
      '<div class="btn-row mt-s"><button type="button" class="btn dark" data-act="confirm-import">Sim, importar</button>'+
      '<button type="button" class="btn ghost" data-act="cancel-import">Cancelar</button></div></div>':'');
}
function importBlockHtml(title,hint){
  return '<section class="card no-print">'+secTitle("upload",title,hint)+importControlsHtml()+'</section>';
}

/* ── Tela do código de acesso ── */
function codigoHtml(){
  return '<div class="wrap-narrow" style="padding:0"><div class="stack">'+
  '<div><p class="sig dim" style="font-size:1.1rem">Meu CNPJ, minhas regras</p>'+
  '<h1 style="font-size:1.9rem" class="mt-s">Entrar com meu código</h1>'+
  '<p class="dim mt-s" style="line-height:1.6">Sem login e sem senha: o código que você recebeu na compra é a sua chave. Digite uma vez — este aparelho lembra de você.</p></div>'+
  '<form id="code-form" class="card stack" style="gap:.9rem">'+
    '<label class="field"><span>Seu código de acesso</span>'+
    '<input class="input code-input" id="code-input" autocomplete="off" autocapitalize="characters" '+
      'placeholder="CEO-XXXXXX-C" aria-label="Seu código de acesso" /></label>'+
    (ui.codeError?'<p class="error" id="code-error" role="alert">'+esc(ui.codeError)+'</p>':'')+
    '<button type="submit" class="btn primary" style="width:100%">'+icon("key",18)+' Entrar no meu sistema</button>'+
    '<p class="notice" style="margin:0">Seu histórico fica salvo <strong>neste aparelho</strong>, sem login e sem senha. Guarde seu código: ele é a sua chave.</p>'+
  '</form>'+
  importBlockHtml("Trocou de celular?",
    "Importe seu histórico aqui mesmo, pelo arquivo ou colando o texto do backup. Depois de digitar seu código, você entra direto no sistema, sem refazer a triagem.")+
  '<div class="btn-row"><button type="button" class="btn ghost" data-act="go-vitrine">Voltar</button>'+
  '<a class="btn ghost" href="'+WHATS+'" target="_blank" rel="noopener">Perdi meu código / ainda não comprei</a></div>'+
  '</div></div>';
}

/* ── Triagem “Qual é o meu caso?” ── */
function newTri(){
  var p=state.profile;
  return {step:0,
    hasClt:p?p.hasClt:null, hasMei:p?p.hasMei:null,
    activity:p?p.activity:"servicos",
    occupationAllowed:p?p.occupationAllowed:"sim",
    meiType:p&&p.meiType?p.meiType:"servicos",
    openedYm:p&&p.openedYm?p.openedYm:"",
    revenue:p&&p.monthlyRevenueCents>0?moneyInput(p.monthlyRevenueCents):"",
    error:""};
}
function choiceBtn(act,arg,selected,title,hint){
  return '<button type="button" class="choice" data-act="'+act+'" data-arg="'+esc(arg)+'" aria-pressed="'+(!!selected)+'">'+
    (selected?'<span class="tick" aria-hidden="true">✓</span>':'')+'<b>'+esc(title)+'</b>'+
    (hint?'<small>'+esc(hint)+'</small>':'')+'</button>';
}
function triagemHtml(){
  var t=ui.tri||(ui.tri=newTri());
  var revenueCents=parseMoney(t.revenue)||0;
  var caso=resultadoTriagem(t.hasMei===true,t.occupationAllowed,revenueCents);
  var steps=t.hasMei?5:4;
  var atividadeInfo=ATIVIDADES.filter(function(a){return a.id===t.activity;})[0];
  var h='<div class="wrap-narrow" style="padding:0">';
  if(state.profile){
    h+='<div class="btn-row mb"><button type="button" class="btn ghost" data-act="voltar-sistema">'+
      icon("chevL",17)+' Voltar ao sistema</button>'+
      '<span class="small dim">Refazer a triagem não apaga seus lançamentos.</span></div>';
  }
  h+='<p class="sig dim" style="font-size:1.1rem">Meu CNPJ, minhas regras</p>'+
    '<h1 style="font-size:2rem" class="mt-s">Qual é o meu caso?</h1>'+
    '<p class="dim mt-s" style="line-height:1.6">Um minuto para descobrir se você é MEI, nanoempreendedor ou contribuinte no CPF — e qual é o próximo passo antes de 2027.</p>'+
    '<div class="mt">'+importBlockHtml("Já tem histórico? Importe aqui",
      "Trocou de celular? Importe seu backup pelo arquivo ou colando o texto e entre direto no sistema, sem refazer a triagem.")+'</div>'+
    '<div style="display:flex;gap:.4rem;margin-top:1rem" aria-hidden="true">'+
      Array.from({length:steps},function(_,i){
        return '<span style="height:.4rem;flex:1;border-radius:999px;background:'+
          (i<=t.step?'var(--accent)':'var(--border)')+'"></span>';
      }).join("")+'</div>'+
    '<div class="stack mt" style="gap:.7rem">';

  if(t.step===0){
    h+='<h2 style="font-size:1.15rem;font-weight:500">Você trabalha com carteira assinada (CLT) e faz renda extra por conta própria?</h2>'+
      choiceBtn("tri-clt","sim",t.hasClt===true,"Sim, tenho CLT e renda extra",
        "Seu salário fica fora do imposto novo; só a renda por conta própria entra nesta triagem.")+
      choiceBtn("tri-clt","nao",t.hasClt===false,"Não, trabalho só por conta própria")+
      '<div><button type="button" class="btn dark" data-act="tri-next" data-arg="1"'+
        (t.hasClt===null?" disabled":"")+'>Continuar '+icon("arrowR",17)+'</button></div>';
  }
  if(t.step===1){
    h+='<h2 style="font-size:1.15rem;font-weight:500">Você já tem MEI ou empresa aberta nessa atividade?</h2>'+
      choiceBtn("tri-mei","sim",t.hasMei===true,"Sim, já sou MEI",
        "Então o DAS fixo continua sendo o seu imposto — sem os 10,5%.")+
      choiceBtn("tri-mei","nao",t.hasMei===false,"Não, trabalho no CPF",
        "Vamos ver se você é nanoempreendedor ou contribuinte no CPF.")+
      '<div class="btn-row"><button type="button" class="btn ghost" data-act="tri-next" data-arg="0">Voltar</button>'+
      '<button type="button" class="btn dark" data-act="tri-next" data-arg="2"'+
        (t.hasMei===null?" disabled":"")+'>Continuar '+icon("arrowR",17)+'</button></div>';
  }
  if(t.step===2){
    h+='<h2 style="font-size:1.15rem;font-weight:500">Qual é a sua atividade?</h2>'+
      ATIVIDADES.map(function(a){
        return choiceBtn("tri-atividade",a.id,t.activity===a.id,a.label);
      }).join("");
    if(atividadeInfo&&atividadeInfo.mei==="nao"){
      h+='<p class="notice warnbox" style="display:flex;gap:.5rem">'+icon("alert",18)+
        '<span>Essa atividade, em regra, não cabe no MEI — por isso o nanoempreendedor também não se aplica. O caminho costuma ser o CNPJ da pessoa física.</span></p>';
    }
    h+='<div class="btn-row"><button type="button" class="btn ghost" data-act="tri-next" data-arg="1">Voltar</button>'+
      '<button type="button" class="btn dark" data-act="tri-next" data-arg="3">Continuar '+icon("arrowR",17)+'</button></div>';
  }
  if(t.step===3){
    h+='<h2 style="font-size:1.15rem;font-weight:500">Quanto você fatura por mês, em média, nessa atividade?</h2>'+
      '<label class="field"><span>Faturamento mensal médio (R$)</span>'+
      '<input class="input" id="tri-revenue" inputmode="decimal" placeholder="Ex.: 3.500,00" value="'+esc(t.revenue)+'" aria-label="Faturamento mensal médio em reais" /></label>'+
      '<p class="small dim" id="tri-annual">'+(revenueCents>0?
        'Isso dá cerca de <strong>'+fmt(revenueCents*12)+'</strong> por ano. O limite do nanoempreendedor é receita anual menor que R$ 55.000 — e a ocupação precisa ser permitida ao MEI.':'')+'</p>';
    if(t.hasMei){
      h+='<h3 style="font-size:1rem;font-weight:500;padding-top:.4rem">Seu MEI é de quê?</h3>'+
        '<div class="grid3">'+
        choiceBtn("tri-tipo","servicos",t.meiType==="servicos","Serviços","DAS 2027: R$ 93,15")+
        choiceBtn("tri-tipo","comercio",t.meiType==="comercio","Comércio","DAS 2027: R$ 89,15")+
        choiceBtn("tri-tipo","misto",t.meiType==="misto","Os dois","DAS 2027: R$ 94,15")+
        '</div>'+
        '<label class="field"><span>Quando você abriu o MEI? (mês/ano — opcional)</span>'+
        '<input class="input" type="month" id="tri-opened" value="'+esc(t.openedYm)+'" aria-label="Mês e ano de abertura do MEI" /></label>'+
        '<p class="small dim">Quem abre em 2027 tem teto proporcional ao teto de R$ 110 mil previsto na LC 238/2026: R$ 9.166,67 por mês de atividade.</p>';
    }
    if(t.error)h+='<p class="error" role="alert">'+esc(t.error)+'</p>';
    h+='<div class="btn-row"><button type="button" class="btn ghost" data-act="tri-next" data-arg="2">Voltar</button>'+
      '<button type="button" class="btn dark" data-act="tri-result">Ver meu caso '+icon("arrowR",17)+'</button></div>';
  }
  if(t.step===4){
    h+='<section class="card black">'+badge("on-black",esc(CASO_INFO[caso].rotulo)+(t.hasClt?" + CLT":""))+
      '<h2 style="font-size:1.55rem" class="mt-s">'+esc(CASO_INFO[caso].titulo)+'</h2>'+
      '<p class="dim mt-s" style="line-height:1.65">'+esc(CASO_INFO[caso].texto)+'</p>'+
      '<p class="mt" style="border-top:1px solid rgba(255,255,255,.2);padding-top:.8rem;line-height:1.6"><strong>Próximo passo:</strong> '+esc(CASO_INFO[caso].proximo)+'</p></section>'+
      '<div class="btn-row"><button type="button" class="btn ghost" data-act="tri-next" data-arg="3">Voltar</button>'+
      '<button type="button" class="btn primary" data-act="tri-finish">Entrar no meu sistema</button></div>'+
      avisoEducativo();
  }
  return h+'</div></div>';
}
/* ── 2. Sistema do comprador — Painel ── */
function yearSelector(){
  return '<div class="yearsel" role="group" aria-label="Ano">'+[2026,2027,2028].map(function(y){
    return '<button type="button" data-act="set-year" data-arg="'+y+'" aria-pressed="'+(ui.year===y)+'">'+y+'</button>';
  }).join("")+'</div>';
}
function backupWarning(){
  var hasData=state.revenues.length||state.expenses.length||Object.keys(state.checklist).length;
  if(!hasData)return "";
  var last=state.meta.lastBackupAt;
  if(!last||(Date.now()-new Date(last).getTime())>30*24*3600*1000){
    return '<p class="notice warnbox mt" style="display:flex;gap:.5rem">'+icon("alert",18)+
      '<span>Seu histórico vive neste aparelho. Exporte um backup para não perder nada se trocar de celular.'+
      (last?' Último backup: '+new Date(last).toLocaleDateString("pt-BR")+'.':' Você ainda não exportou nenhum backup.')+'</span></p>';
  }
  return "";
}
function historyCard(){
  var last=state.meta.lastBackupAt;
  return '<section class="card no-print">'+secTitle("shield","Seu histórico, sem conta",
    "Tudo que você lança fica salvo <strong>neste aparelho</strong> — nada sai daqui, sem servidor e sem rastreadores. Fechou e abriu de novo, está tudo lá. O backup é o seu cofre para trocar de celular.")+
    backupWarning()+
    '<div class="btn-row mt">'+
      '<button type="button" class="btn primary" data-act="export-backup">'+icon("download",17)+' Exportar meu histórico</button>'+
      '<button type="button" class="btn ghost" data-act="copy-backup">'+icon("copy",17)+' Copiar backup</button>'+
      '<button type="button" class="btn ghost" data-act="go-vitrine">Ver a vitrine</button>'+
      '<button type="button" class="btn ghost" data-act="sair">Sair deste aparelho</button>'+
    '</div>'+
    '<p class="small dim mt-s" style="line-height:1.6">Se o download não funcionar (acontece ao abrir o link dentro do WhatsApp ou do Instagram), use <strong>Copiar backup</strong>: o texto copiado importa no aparelho novo colando na tela do código.</p>'+
    (ui.backupText?
      '<label class="field mt"><span>Texto do seu backup — copie e guarde</span>'+
      '<textarea class="input" id="backup-text" rows="5" readonly aria-label="Texto do backup para copiar">'+esc(ui.backupText)+'</textarea></label>':'')+
    (last?'<p class="small dim mt-s">Último backup exportado em '+new Date(last).toLocaleDateString("pt-BR")+'.</p>':'')+
    '<div class="mt">'+importControlsHtml()+'</div>'+
    '<p class="small dim mt" style="display:flex;gap:.5rem">'+icon("phone",18)+
      '<span><strong>Use como aplicativo:</strong> no navegador do celular, toque em “Adicionar à tela inicial” (menu ⋮ no Android, Compartilhar no iPhone). O CEO do MEI vira um ícone na sua tela, com seu histórico guardado.</span></p>'+
    '<p class="small dim mt-s">“Sair deste aparelho” remove o código lembrado, mas <strong>não apaga seu histórico</strong> — ao entrar de novo com o código, tudo volta como estava.</p>'+
  '</section>';
}
function painelHtml(){
  var profile=state.profile, year=ui.year, comp=currentComp();
  var mes=monthTotals(comp);
  var fatAno=state.revenues.filter(function(r){return r.competence.indexOf(year+"-")===0;})
    .reduce(function(a,r){return a+r.amountCents;},0);
  var ta=tetoAplicavel(year), teto=ta.teto;
  var pct=teto>0?fatAno/teto*100:0;
  var reserva=Math.round(mes.faturamento*state.settings.reservePct/100);
  var dasPendente=profile.caseType==="mei"&&!(state.das[comp]&&state.das[comp].paid)?mes.dasDevido:0;
  var retirada=mes.lucro-reserva-dasPendente;
  var semLancamentos=!state.revenues.length&&!state.expenses.length;
  var tone=pct>=90?"alert":pct>=70?"warn":"good";
  var tetoTexto=pct>120?"Acima de +20% do teto: desenquadramento retroativo. Procure um contador agora.":
    pct>100?"Acima do teto, dentro da tolerância de 20%: você segue MEI até 31/12 pagando a diferença sobre o excesso e vira ME em 01/01 do ano seguinte.":
    pct>=90?"Perto do teto (90%+). Planeje os próximos meses: crescer é bom, estourar sem plano é que custa caro.":
    pct>=70?"Você já passou de 70% do teto. Hora de olhar a projeção do ano em Enquadramento.":
    "Dentro do teto, com folga. Continue lançando todo mês.";
  var tetoBadge=pct>120?badge("alert","Acima de +20%"):pct>100?badge("alert","Na tolerância de 20%"):
    pct>=90?badge("alert","Perto do teto"):pct>=70?badge("warn","Atenção: 70%+"):badge("good","Dentro do teto");
  var hint=profile.caseType==="nano"?
    "Seu limite de nanoempreendedor é receita anual menor que R$ 55.000. O medidor abaixo usa o teto do MEI de "+year+" como referência.":
    ta.proporcional?"Teto proporcional: você abriu em "+compLabel(profile.openedYm)+", então são "+ta.meses+" meses × "+fmt(Math.round(tetoAno(year)/12))+".":
    esc(LEI.fraseSegura);

  var h='<div class="stack">'+
  '<div class="flex-between"><div><p class="sig dim" style="font-size:1.1rem">Meu CNPJ, minhas regras</p>'+
  '<h1 style="font-size:1.7rem">Como estou?</h1></div>'+yearSelector()+'</div>'+
  (ui.notice?'<p class="notice goodbox" role="status">'+esc(ui.notice)+'</p>':'')+

  '<section class="card black"><div class="flex-between">'+
    badge("on-black",esc(CASO_INFO[profile.caseType].rotulo)+(profile.hasClt?" + CLT":""))+
    '<button type="button" class="btn on-black" data-act="go-inicio">Refazer a triagem</button></div>'+
    '<p class="mt-s" style="font-size:1.25rem;font-weight:600;line-height:1.35">'+esc(CASO_INFO[profile.caseType].titulo)+'</p>'+
    '<p class="dim small mt-s" style="line-height:1.6">'+esc(CASO_INFO[profile.caseType].proximo)+'</p></section>'+

  '<section class="card">'+secTitle("gauge","Medidor do teto "+year,hint)+
    '<div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:.6rem">'+
      '<span style="font-size:1.9rem;font-weight:600">'+fmt(fatAno)+'</span>'+
      '<span class="dim">de '+fmt(teto)+' ('+pct.toLocaleString("pt-BR",{maximumFractionDigits:1})+'%)</span>'+tetoBadge+'</div>'+
    '<div class="progress mt-s" role="progressbar" aria-valuenow="'+Math.round(pct)+'" aria-valuemin="0" aria-valuemax="120" aria-label="Faturamento de '+year+': '+pct.toFixed(0)+'% do teto">'+
      '<i class="'+tone+'" style="width:'+Math.min(100,pct/120*100)+'%"></i>'+
      [70,90,100].map(function(m){return '<span class="mark" style="left:'+(m/120*100)+'%"></span>';}).join("")+'</div>'+
    '<div class="scale"><span>0</span><span>70%</span><span>90%</span><span>teto</span><span>+20% ('+fmtShort(Math.round(teto*1.2))+')</span></div>'+
    '<p class="small dim mt-s">'+esc(tetoTexto)+'</p>'+
    (fatAno===0?'<p class="small dim mt-s">Ainda sem faturamento lançado em '+year+'. Lance o primeiro recebimento no Controle e o medidor ganha vida.</p>':'')+
  '</section>'+

  '<div class="grid2">'+
  '<section class="card">'+secTitle("wallet","Quanto posso retirar com segurança?","Resumo de "+compLongo(comp))+
    '<p style="font-size:1.9rem;font-weight:600" class="'+(retirada>=0?'':'alert-t')+'">'+fmt(Math.max(0,retirada))+'</p>'+
    '<ul class="rows mt-s small dim">'+
      '<li><span>Lucro do mês</span><strong style="color:var(--text)">'+fmt(mes.lucro)+'</strong></li>'+
      '<li><span>Reserva guardada ('+state.settings.reservePct+'%)</span><strong style="color:var(--text)">− '+fmt(reserva)+'</strong></li>'+
      (profile.caseType==="mei"?'<li><span>DAS do mês '+(dasPendente>0?"(pendente)":"(pago)")+'</span><strong style="color:var(--text)">− '+fmt(dasPendente)+'</strong></li>':'')+
    '</ul>'+
    '<p class="small dim mt-s" style="line-height:1.6">Dinheiro da empresa não é dinheiro da pessoa: retire o que sobra depois da reserva e do DAS, e o CNPJ para de te dar susto.</p>'+
    (retirada<0?'<p class="small alert-t mt-s" style="display:flex;gap:.45rem">'+icon("alert",17)+'<span>Este mês não sobra para retirar sem mexer na reserva. Veja as despesas no Controle.</span></p>':'')+
  '</section>'+

  '<section class="card">'+secTitle("calendar","Próximos vencimentos")+
    '<ul class="rows" style="gap:.8rem">'+
    (profile.caseType==="mei"?
      '<li><span>DAS de '+compLabel(comp)+' — '+fmt(mes.dasDevido)+
        '<span class="small dim" style="display:block">Vence em '+dasVencimento(comp)+'</span></span>'+
        (dasPendente>0?badge("warn","Pendente"):badge("good","Pago"))+'</li>':
      '<li class="small dim">Sem DAS no seu caso. '+(profile.caseType==="cpf"?
        "Sua obrigação é nota fiscal em cada venda/serviço e a apuração do IBS/CBS.":
        "Sua obrigação é vigiar a receita anual para continuar nanoempreendedor.")+'</li>')+
      '<li><span>Fechamento do mês<span class="small dim" style="display:block">Dia 15: confira lançamentos, notas e reserva</span></span>'+badge("neutral","Todo mês")+'</li>'+
      (profile.caseType==="mei"?'<li><span>DASN-SIMEI '+year+'<span class="small dim" style="display:block">Declaração anual até 31/05/'+(year+1)+'</span></span>'+badge("neutral","Anual")+'</li>':'')+
      (mes.nfPendente>0?'<li><span>Notas fiscais pendentes<span class="small dim" style="display:block">'+mes.nfPendente+' recebimento(s) sem nota neste mês</span></span>'+badge("alert","Emitir")+'</li>':'')+
    '</ul>'+
    '<div class="btn-row mt"><button type="button" class="btn primary" data-act="go-page" data-arg="controle">'+icon("plus",17)+' Lançar recebimento</button>'+
    '<button type="button" class="btn ghost" data-act="go-page" data-arg="checklist">Ver checklist 2027</button></div>'+
  '</section></div>';

  if(semLancamentos){
    h+='<section class="card">'+secTitle("sparkles","Exemplo: um mês de quem presta serviços",
      "Exemplo ilustrativo — não é o seu dinheiro. Serve para você ver como o sistema pensa.")+
      '<ul class="rows dim">'+
      '<li><span>Faturamento do mês</span><strong style="color:var(--text)">R$ 4.500,00</strong></li>'+
      '<li><span>Despesas (ferramentas, transporte…)</span><strong style="color:var(--text)">− R$ 620,00</strong></li>'+
      '<li><span>DAS de serviços 2027</span><strong style="color:var(--text)">− R$ 93,15</strong></li>'+
      '<li><span>Lucro do mês</span><strong style="color:var(--text)">R$ 3.786,85</strong></li>'+
      '<li><span>Reserva de 10% guardada</span><strong style="color:var(--text)">− R$ 450,00</strong></li>'+
      '<li style="border-top:1px solid var(--border);padding-top:.5rem"><span>Retirada segura</span><strong class="ok">R$ 3.336,85</strong></li>'+
      '</ul><p class="small dim mt-s">Comece lançando um recebimento real no Controle — leva menos de um minuto.</p></section>';
  }
  h+=historyCard()+avisoEducativo()+'</div>';
  return h;
}

/* ── Controle ── */
function chartAno(year){
  var data=Array.from({length:12},function(_,i){
    return monthTotals(year+"-"+String(i+1).padStart(2,"0"));
  });
  var max=1;
  data.forEach(function(d){max=Math.max(max,d.faturamento,d.despesas,Math.abs(d.lucro));});
  var W=720,H=220,base=H-28,slot=W/12,barW=slot/4;
  function y(v){return base-(Math.max(0,v)/max)*(base-16);}
  var bars=data.map(function(d,i){
    var x=i*slot+slot/2;
    return '<rect x="'+(x-barW*1.6)+'" y="'+y(d.faturamento)+'" width="'+barW+'" height="'+(base-y(d.faturamento))+'" rx="3" fill="var(--chart-receita)"/>'+
      '<rect x="'+(x-barW/2)+'" y="'+y(d.despesas)+'" width="'+barW+'" height="'+(base-y(d.despesas))+'" rx="3" fill="var(--chart-despesa)"/>'+
      '<rect x="'+(x+barW*0.6)+'" y="'+y(Math.abs(d.lucro))+'" width="'+barW+'" height="'+(base-y(Math.abs(d.lucro)))+'" rx="3" fill="'+(d.lucro>=0?"var(--chart-lucro)":"var(--alert)")+'"/>'+
      '<text x="'+x+'" y="'+(H-8)+'" text-anchor="middle" font-size="13" fill="var(--dim)">'+MESES[i]+'</text>';
  }).join("");
  return '<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;height:auto" role="img" aria-label="Gráfico de receita, despesa e lucro por mês em '+year+'">'+
    '<line x1="0" y1="'+base+'" x2="'+W+'" y2="'+base+'" stroke="var(--border)" stroke-width="1.5"/>'+bars+'</svg>'+
    '<div class="btn-row small dim" style="gap:1rem">'+
    '<span>■ <span style="color:var(--chart-receita)">Receita</span></span>'+
    '<span>■ <span style="color:var(--chart-despesa)">Despesa</span></span>'+
    '<span>■ <span style="color:var(--chart-lucro)">Lucro</span></span></div>';
}
function nfBadge(status){
  if(status==="emitida")return badge("good","✓ Nota emitida");
  if(status==="pendente")return badge("warn","⚠ Nota pendente");
  return badge("neutral","Sem nota (não se aplica)");
}
function controleHtml(){
  var comp=ui.comp, mes=monthTotals(comp);
  var margem=mes.faturamento>0?mes.lucro/mes.faturamento*100:0;
  var reserva=Math.round(mes.faturamento*state.settings.reservePct/100);
  var revs=state.revenues.filter(function(r){return r.competence===comp;});
  var exps=state.expenses.filter(function(e){return e.competence===comp;});
  var catsR=state.categories.filter(function(c){return c.kind==="receita";});
  var catsD=state.categories.filter(function(c){return c.kind==="despesa";});
  var isMei=state.profile.caseType==="mei";
  var f=ui.form;

  var h='<div class="stack">'+
  '<div><h1 style="font-size:1.7rem">Quanto entrou, saiu e sobrou?</h1>'+
  '<p class="dim mt-s">Lance cada recebimento e cada despesa. O lucro já desconta o DAS uma vez só — sem dupla contagem.</p></div>'+

  '<section class="card"><div class="flex-between">'+
    '<button type="button" class="icon-btn" data-act="shift-month" data-arg="-1" aria-label="Mês anterior">'+icon("chevL",18)+'</button>'+
    '<h2 style="font-size:1.15rem;text-transform:capitalize">'+compLongo(comp)+'</h2>'+
    '<button type="button" class="icon-btn" data-act="shift-month" data-arg="1" aria-label="Próximo mês">'+icon("chevR",18)+'</button></div>'+
    '<div class="grid2 mt" style="grid-template-columns:1fr 1fr">'+
      '<div class="stat"><p class="k">Faturamento</p><p class="v">'+fmt(mes.faturamento)+'</p></div>'+
      '<div class="stat"><p class="k">Despesas</p><p class="v">'+fmt(mes.despesas)+'</p></div>'+
      '<div class="stat"><p class="k">Lucro '+(isMei?"(já sem o DAS pago)":"")+'</p>'+
        '<p class="v '+(mes.lucro>=0?"ok":"alert-t")+'">'+fmt(mes.lucro)+'</p>'+
        '<p class="k">Margem de '+margem.toLocaleString("pt-BR",{maximumFractionDigits:0})+'%</p></div>'+
      '<div class="stat pinkish"><p class="k">Reserva sugerida ('+state.settings.reservePct+'%)</p>'+
        '<p class="v">'+fmt(reserva)+'</p><p class="k">Guarde de cada recebimento</p></div>'+
    '</div>'+
    (isMei&&mes.despesasImpostos>0?'<p class="small dim mt-s">Você lançou '+fmt(mes.despesasImpostos)+' em “Impostos e DAS”. Para não contar duas vezes, o lucro desconta o DAS pela página DAS e ignora esse lançamento aqui.</p>':'')+
    '<div class="btn-row mt"><button type="button" class="btn primary" data-act="open-form" data-arg="receita">'+icon("plus",17)+' Novo recebimento</button>'+
    '<button type="button" class="btn ghost" data-act="open-form" data-arg="despesa">'+icon("plus",17)+' Nova despesa</button>'+
    '<button type="button" class="btn ghost" data-act="toggle-cats" aria-expanded="'+ui.showCats+'">Categorias</button></div>';

  if(ui.showCats){
    h+='<div class="mt" style="border-top:1px solid var(--border);padding-top:1rem;display:grid;gap:1.1rem">'+
      (ui.catError?'<p class="error" role="alert">'+esc(ui.catError)+'</p>':'')+
      ["receita","despesa"].map(function(kind){
        var cats=kind==="receita"?catsR:catsD;
        return '<div><h3 class="small" style="font-weight:600">Categorias de '+kind+'</h3>'+
          '<ul class="divide mt-s">'+cats.map(function(c){
            if(ui.renameCat&&ui.renameCat.id===c.id){
              return '<li><div class="btn-row"><input class="input" id="rename-cat-input" value="'+esc(ui.renameCat.name)+'" aria-label="Novo nome da categoria '+esc(c.name)+'" style="flex:1;min-width:10rem" />'+
                '<button type="button" class="btn ghost" data-act="save-rename-cat">Salvar</button></div></li>';
            }
            return '<li><div class="entry"><span class="grow">'+esc(c.name)+'</span>'+
              '<button type="button" class="icon-btn" data-act="rename-cat" data-arg="'+c.id+'" aria-label="Renomear categoria '+esc(c.name)+'">'+icon("pencil",16)+'</button>'+
              '<button type="button" class="icon-btn" data-act="delete-cat" data-arg="'+c.id+'" aria-label="Excluir categoria '+esc(c.name)+'">'+icon("trash",16)+'</button></div></li>';
          }).join("")+'</ul>'+
          (ui.newCat&&ui.newCat.kind===kind?
            '<div class="btn-row mt-s"><input class="input" id="new-cat-input" placeholder="Nome da nova categoria" aria-label="Nome da nova categoria de '+kind+'" style="flex:1;min-width:10rem" />'+
            '<button type="button" class="btn ghost" data-act="save-new-cat">Criar</button></div>':
            '<button type="button" class="btn ghost mt-s" data-act="new-cat" data-arg="'+kind+'">'+icon("plus",15)+' Nova categoria de '+kind+'</button>')+
          '</div>';
      }).join("")+'</div>';
  }
  h+='</section>';

  if(f){
    var cats=f.kind==="receita"?catsR:catsD;
    h+='<section class="card outline-accent"><div class="flex-between">'+
      '<h2 style="font-size:1.15rem">'+(f.id?"Editar":"Novo")+' '+(f.kind==="receita"?"recebimento":"despesa")+'</h2>'+
      '<button type="button" class="icon-btn" data-act="close-form" aria-label="Fechar formulário">'+icon("x",17)+'</button></div>'+
      '<form id="entry-form" class="grid2 mt">'+
      '<label class="field"><span>'+(f.kind==="receita"?"Quem pagou / o que foi":"O que foi a despesa")+'</span>'+
        '<input class="input" id="f-desc" value="'+esc(f.description)+'" placeholder="'+(f.kind==="receita"?"Ex.: Cliente Maria — consultoria":"Ex.: Assinatura de ferramenta")+'" /></label>'+
      '<label class="field"><span>Valor (R$)</span><input class="input" id="f-amount" inputmode="decimal" placeholder="Ex.: 350,00" value="'+esc(f.amount)+'" /></label>'+
      '<label class="field"><span>Data</span><input class="input" id="f-date" type="date" value="'+esc(f.date)+'" /></label>'+
      '<label class="field"><span>Categoria</span><select class="input" id="f-category">'+
        cats.map(function(c){return '<option value="'+esc(c.name)+'"'+(c.name===f.category?" selected":"")+'>'+esc(c.name)+'</option>';}).join("")+
        (cats.some(function(c){return c.name===f.category;})?"":'<option value="'+esc(f.category)+'" selected>'+esc(f.category)+'</option>')+
        '</select></label>'+
      (f.kind==="receita"?'<label class="field"><span>Nota fiscal deste recebimento</span><select class="input" id="f-nf">'+
        '<option value="pendente"'+(f.nfStatus==="pendente"?" selected":"")+'>Pendente — ainda vou emitir</option>'+
        '<option value="emitida"'+(f.nfStatus==="emitida"?" selected":"")+'>Emitida</option>'+
        '<option value="nao_aplica"'+(f.nfStatus==="nao_aplica"?" selected":"")+'>Não se aplica</option></select></label>':'')+
      (f.kind==="despesa"&&f.category==="Impostos e DAS"&&isMei?
        '<p class="small warn-t" style="grid-column:1/-1">Atenção: o DAS já é descontado do lucro pela página DAS. Lance aqui só outros impostos, para não contar duas vezes.</p>':'')+
      (ui.formError?'<p class="error" role="alert" style="grid-column:1/-1">'+esc(ui.formError)+'</p>':'')+
      '<div class="btn-row" style="grid-column:1/-1"><button type="submit" class="btn primary">Salvar lançamento</button>'+
      '<button type="button" class="btn ghost" data-act="close-form">Cancelar</button></div>'+
      '</form></section>';
  }

  function entryLi(e,kind){
    return '<li><div class="entry"><div class="grow"><p class="desc">'+esc(e.description)+'</p>'+
      '<p class="small dim">'+e.date.split("-").reverse().join("/")+' · '+esc(e.category)+'</p>'+
      (kind==="receita"?'<span style="display:inline-block;margin-top:.3rem">'+nfBadge(e.nfStatus)+'</span>':'')+
      '</div><strong class="'+(kind==="receita"?"ok":"")+'">'+(kind==="receita"?"":"− ")+fmt(e.amountCents)+'</strong>'+
      '<button type="button" class="icon-btn" data-act="edit-entry" data-arg="'+kind+':'+e.id+'" aria-label="Editar '+esc(e.description)+'">'+icon("pencil",16)+'</button>'+
      '<button type="button" class="icon-btn" data-act="ask-delete" data-arg="'+kind+':'+e.id+'" aria-label="Excluir '+esc(e.description)+'">'+icon("trash",16)+'</button>'+
      '</div></li>';
  }
  h+='<div class="grid2">'+
    '<section class="card">'+secTitle("wallet","Recebimentos de "+compLabel(comp))+
      (revs.length?'<ul class="divide">'+revs.map(function(r){return entryLi(r,"receita");}).join("")+'</ul>':
        '<div class="empty"><b>Nenhum recebimento neste mês</b><p class="small dim">Lance o primeiro com o botão “Novo recebimento”. Exemplo: R$ 350,00 de um cliente, categoria “Serviços para pessoa física”, nota pendente.</p></div>')+
    '</section>'+
    '<section class="card">'+secTitle("receipt","Despesas de "+compLabel(comp))+
      (exps.length?'<ul class="divide">'+exps.map(function(e){return entryLi(e,"despesa");}).join("")+'</ul>':
        '<div class="empty"><b>Nenhuma despesa neste mês</b><p class="small dim">Ferramentas, transporte, materiais: lançar a despesa é o que separa faturamento de lucro de verdade.</p></div>')+
    '</section></div>';

  if(ui.confirmDelete){
    h+='<section class="card outline-alert"><p>Excluir este lançamento? Não dá para desfazer.</p>'+
      '<div class="btn-row mt-s"><button type="button" class="btn dark" data-act="confirm-delete">Sim, excluir</button>'+
      '<button type="button" class="btn ghost" data-act="cancel-delete">Manter</button></div></section>';
  }
  h+='<section class="card">'+secTitle("gauge","O ano em um gráfico",
      "Receita × despesa × lucro, mês a mês em "+ui.year+".")+chartAno(ui.year)+'</section>'+
    avisoEducativo()+'</div>';
  return h;
}

/* ── DAS e obrigações ── */
function annualSummary(year){
  var revs=state.revenues.filter(function(r){return r.competence.indexOf(year+"-")===0;});
  var exps=state.expenses.filter(function(e){return e.competence.indexOf(year+"-")===0;});
  var byCat={};
  revs.forEach(function(r){byCat[r.category]=(byCat[r.category]||0)+r.amountCents;});
  var dasPaidMonths=0,dasPaidCents=0;
  Object.keys(state.das).forEach(function(comp){
    var row=state.das[comp];
    if(comp.indexOf(year+"-")===0&&row.paid){
      dasPaidMonths++;
      dasPaidCents+=row.amountCents!=null?row.amountCents:dasValor(year);
    }
  });
  return {year:year,
    revenueTotalCents:revs.reduce(function(a,r){return a+r.amountCents;},0),
    expenseTotalCents:exps.reduce(function(a,e){return a+e.amountCents;},0),
    dasPaidCents:dasPaidCents,dasPaidMonths:dasPaidMonths,
    nfPendenteCount:revs.filter(function(r){return r.nfStatus==="pendente";}).length,
    byCategory:Object.keys(byCat).map(function(c){return {category:c,totalCents:byCat[c]};})
      .sort(function(a,b){return b.totalCents-a.totalCents;}),
    byMonth:Array.from({length:12},function(_,i){
      var comp=year+"-"+String(i+1).padStart(2,"0");
      var t=monthTotals(comp);
      return {competence:comp,revenueCents:t.faturamento,expenseCents:t.despesas};
    })};
}
function dasHtml(){
  var year=ui.year;
  var tipo=(state.profile.meiType)||"servicos";
  var valor=dasValor(year);
  var inss=Math.round(state.settings.salarioMinimoCents*0.05);
  var isMei=state.profile.caseType==="mei";
  var s=state.settings;
  var summary=ui.summaryYear===year?annualSummary(year):null;

  var h='<div class="stack">'+
  '<div><h1 style="font-size:1.7rem">O que pago e quando?</h1>'+
  '<p class="dim mt-s">'+(isMei?
    "Seu DAS mês a mês, com marcação de pago. Vencimento todo dia 20 do mês seguinte.":
    "No seu caso não há DAS. Esta página mostra como ele funciona (para você comparar) e guarda suas configurações.")+'</p></div>'+
  '<div>'+yearSelector()+'</div>'+

  '<section class="card">'+secTitle("landmark","DAS "+year+" — "+
      (tipo==="servicos"?"serviços":tipo==="comercio"?"comércio":"comércio e serviços"))+
    '<div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:.6rem">'+
      '<span style="font-size:1.9rem;font-weight:600">'+fmt(valor)+'</span><span class="dim">por mês</span>'+
      (year>=2027?badge("warn","Projetado — confira na guia de janeiro/2027 no PGMEI"):'')+'</div>';
  if(year>=2027){
    h+='<ul class="rows dim mt-s">'+
      '<li><span>INSS (5% do salário mínimo de '+fmt(s.salarioMinimoCents)+')</span><strong style="color:var(--text)">'+fmt(inss)+'</strong></li>'+
      (tipo!=="servicos"?'<li><span>ICMS (comércio)</span><strong style="color:var(--text)">'+fmt(LEI.icmsCents)+'</strong></li>':'')+
      (tipo!=="comercio"?'<li><span>ISS (serviços)</span><strong style="color:var(--text)">'+fmt(LEI.issCents)+'</strong></li>':'')+
      '<li><span>IBS/CBS fixo do MEI (2027–28)</span><strong style="color:var(--text)">'+fmt(LEI.ibsCbsMeiCents)+'</strong></li></ul>';
  }else{
    h+='<p class="small dim mt-s">Valores de 2026: comércio '+fmt(LEI.das2026.comercio)+', serviços '+
      fmt(LEI.das2026.servicos)+', misto '+fmt(LEI.das2026.misto)+'. A guia que vence em janeiro/2027 ainda é a de dezembro/2026, no valor antigo.</p>';
  }
  h+='<p class="small dim mt-s" style="line-height:1.6">Referência 2027 por tipo: comércio R$ 89,15 · serviços R$ 93,15 · misto R$ 94,15. O salário mínimo de R$ 1.743 segue a regra legal; o decreto é esperado para o fim de dezembro/2026. Se o valor final mudar, ajuste abaixo — sem reconstruir nada.</p></section>'+

  '<section class="card">'+secTitle("calendar","DAS mês a mês — "+year,
      "Toque para marcar pago/pendente. A competência de janeiro/2027 vence em 22/02/2027 (dia 20 cai no sábado).")+
    '<ul class="divide">'+Array.from({length:12},function(_,i){
      var comp=year+"-"+String(i+1).padStart(2,"0");
      var row=state.das[comp];
      var paid=!!(row&&row.paid);
      return '<li><div class="entry" style="align-items:center"><div class="grow" style="min-width:9rem">'+
        '<p style="text-transform:capitalize">'+MESES_LONGOS[i]+'</p>'+
        '<p class="small dim">Vence '+dasVencimento(comp)+' · '+fmt(row&&row.amountCents!=null?row.amountCents:valor)+'</p></div>'+
        (paid?badge("good","✓ Pago"):badge("warn","Pendente"))+
        '<button type="button" class="btn ghost" data-act="toggle-das" data-arg="'+comp+'" aria-label="'+
          (paid?"Desmarcar":"Marcar")+' DAS de '+MESES_LONGOS[i]+' de '+year+' como pago">'+
          (paid?"Desmarcar":"Marcar pago")+'</button></div></li>';
    }).join("")+'</ul></section>'+

  '<section class="card" id="resumo-anual">'+secTitle("file","DASN-SIMEI — resumo anual "+year,
      "Declaração anual do MEI, até 31/05/"+(year+1)+". Gere o resumo do ano a partir dos seus lançamentos.")+
    (!summary?
      '<button type="button" class="btn primary no-print" data-act="gen-summary">Gerar resumo de '+year+'</button>':
      '<ul class="rows dim">'+
        '<li><span>Faturamento total</span><strong style="color:var(--text)">'+fmt(summary.revenueTotalCents)+'</strong></li>'+
        '<li><span>Despesas lançadas</span><strong style="color:var(--text)">'+fmt(summary.expenseTotalCents)+'</strong></li>'+
        '<li><span>DAS pago ('+summary.dasPaidMonths+' mês(es))</span><strong style="color:var(--text)">'+fmt(summary.dasPaidCents)+'</strong></li>'+
        '<li><span>Notas pendentes</span><strong class="'+(summary.nfPendenteCount>0?"alert-t":"")+'" style="'+(summary.nfPendenteCount>0?"":"color:var(--text)")+'">'+summary.nfPendenteCount+'</strong></li>'+
      '</ul>'+
      (summary.byCategory.length?'<h3 class="small mt" style="font-weight:600">Por categoria</h3><ul class="rows dim mt-s">'+
        summary.byCategory.map(function(c){
          return '<li><span>'+esc(c.category)+'</span><strong style="color:var(--text)">'+fmt(c.totalCents)+'</strong></li>';
        }).join("")+'</ul>':'')+
      '<h3 class="small mt" style="font-weight:600">Mês a mês (faturamento / despesas)</h3><ul class="rows dim mt-s">'+
        summary.byMonth.map(function(m){
          return '<li><span>'+compLabel(m.competence)+'</span><span>'+fmt(m.revenueCents)+' / '+fmt(m.expenseCents)+'</span></li>';
        }).join("")+'</ul>'+
      '<div class="btn-row mt no-print"><button type="button" class="btn primary" data-act="download-summary">Baixar resumo (.txt)</button>'+
      '<button type="button" class="btn ghost" data-act="gen-summary">Atualizar resumo</button></div>'+
      '<p class="small dim mt-s no-print">Para imprimir, use o “Imprimir” do seu navegador com este resumo na tela — só ele sai no papel. Confira os valores antes de declarar: o resumo reflete só o que você lançou aqui.</p>')+
  '</section>'+

  '<section class="card no-print">'+secTitle("calc","Configurações do sistema",
      "Números editáveis: quando o decreto do salário mínimo sair ou a guia mudar, ajuste aqui.")+
    '<form id="settings-form"><div class="grid2">'+
      '<label class="field"><span>Reserva sugerida (% de cada recebimento)</span>'+
        '<input class="input" id="set-reserva" inputmode="numeric" value="'+s.reservePct+'" aria-label="Percentual de reserva" /></label>'+
      '<label class="field"><span>Salário mínimo usado no DAS (R$)</span>'+
        '<input class="input" id="set-salario" inputmode="decimal" value="'+moneyInput(s.salarioMinimoCents)+'" aria-label="Salário mínimo em reais" /></label>'+
      '<label class="field"><span>DAS manual (R$ — deixe vazio para calcular)</span>'+
        '<input class="input" id="set-das-manual" inputmode="decimal" placeholder="Automático" value="'+
          (s.dasOverrideCents!=null?moneyInput(s.dasOverrideCents):"")+'" aria-label="Valor manual do DAS em reais" /></label>'+
      '<label class="field"><span>Teto anual de 2027 (R$)</span>'+
        '<input class="input" id="set-teto" inputmode="decimal" value="'+moneyInput(s.tetoCents)+'" aria-label="Teto anual em reais" /></label>'+
    '</div><div class="btn-row mt"><button type="submit" class="btn dark">Salvar configurações</button>'+
    (ui.settingsMsg?'<span class="small dim" role="status">'+esc(ui.settingsMsg)+'</span>':'')+'</div></form></section>'+
  avisoEducativo()+'</div>';
  return h;
}
/* ── Nota fiscal ── */
function notaHtml(){
  var pendentes=state.revenues.filter(function(r){return r.nfStatus==="pendente";});
  var caso=state.profile.caseType;
  var h='<div class="stack">'+
  '<div><h1 style="font-size:1.7rem">Como emito?</h1>'+
  '<p class="dim mt-s">Nota fiscal sem esquecimento: cada recebimento no Controle tem status de nota, e aqui fica o passo a passo de 2 minutos.</p></div>';
  if(pendentes.length){
    h+='<section class="card outline-warn">'+secTitle("alert",pendentes.length+" nota(s) pendente(s)")+
      '<ul class="rows dim">'+pendentes.slice(0,8).map(function(r){
        return '<li><span>'+esc(r.description)+' · '+compLabel(r.competence)+'</span><strong style="color:var(--text)">'+fmt(r.amountCents)+'</strong></li>';
      }).join("")+'</ul>'+
      '<p class="small dim mt-s">Emita e depois edite o lançamento no Controle para “Nota emitida”.</p></section>';
  }else{
    h+='<section class="card"><p style="display:flex;gap:.55rem;align-items:center"><span class="ok">'+icon("checkCircle",20)+'</span>'+
      'Nenhuma nota pendente nos seus lançamentos. É assim que se faz.</p></section>';
  }
  h+='<section class="card">'+secTitle("receipt","NFS-e nacional em 2 minutos (serviços)",
      "Para serviços, a NFS-e nacional é gratuita e vale para o Brasil inteiro.")+
    '<ol class="steps">'+
    '<li>Acesse o portal nacional da NFS-e (nfse.gov.br) ou o app NFS-e Mobile e entre com sua conta Gov.br.</li>'+
    '<li>Escolha “Nova NFS-e” e informe quem contratou: CPF ou CNPJ do cliente (para pessoa física, o CPF basta).</li>'+
    '<li>Descreva o serviço em linguagem simples, informe o valor recebido e a data.</li>'+
    '<li>Confira, emita e guarde o PDF/XML. Marque o lançamento como “Nota emitida” no Controle.</li></ol>'+
    '<p class="small dim mt-s" style="line-height:1.6">Para venda de produtos, o documento é a NF-e de mercadoria, emitida pelo sistema da Secretaria da Fazenda do seu estado (muitos estados oferecem emissor gratuito para MEI).</p></section>'+

  '<section class="card">'+secTitle("sparkles","O que muda em 2027")+
    '<ul class="prose" style="list-style:none;padding:0">'+
    '<li><strong>MEI:</strong> emite documento fiscal nas vendas e nos serviços, mas <strong>não destaca IBS/CBS</strong> na nota — o imposto novo já está no DAS, R$ 1,00 por mês em 2027–28.</li>'+
    '<li><strong>Nanoempreendedor:</strong> dispensado da nota de IBS/CBS até 31/12/2028, salvo opção pelo regime regular. Recibo simples continua valendo para o cliente.</li>'+
    '<li><strong>Contribuinte no CPF:</strong> emite nota com IBS/CBS destacado (10,5% padrão em 2027; 4,20% saúde; 7,35% profissões regulamentadas) e aproveita créditos das suas compras. Vender sem nota pode custar 100% do tributo de referência da operação.</li></ul>'+
    (caso==="mei"?'<p class="notice goodbox mt">No seu caso (MEI), nada de calcular percentual por nota: emitiu, guardou, marcou no Controle. O imposto está no DAS.</p>':'')+
  '</section>'+

  '<section class="card">'+secTitle("landmark","CNPJ da pessoa física, passo a passo",
      "Para quem é contribuinte no CPF. Cadastro gratuito — não vira empresa, não tem sócio, não muda seu CPF.")+
    '<ol class="steps">'+
    '<li>Tenha conta Gov.br prata ou ouro (a verificação é pelo app Gov.br, com biometria ou banco credenciado).</li>'+
    '<li>Acesse o cadastro de contribuinte pessoa física no portal da reforma tributária / Receita Federal quando o sistema abrir para 2027 e informe sua atividade.</li>'+
    '<li>Guarde o número de inscrição: é ele que vai nas suas notas fiscais a partir de 01/01/2027.</li>'+
    '<li>Emita nota em cada venda/serviço, guarde as notas das suas compras (geram crédito) e apure o IBS/CBS no período indicado.</li></ol>'+
    '<p class="small dim mt-s" style="display:flex;gap:.5rem;line-height:1.6"><span class="warn-t">'+icon("alert",18)+'</span>'+
    '<span>Sem a inscrição, a multa prevista é de 10 UPF, cerca de R$ 2.000 pelo valor-base. Não deixe para a última semana de dezembro.</span></p></section>'+
  avisoEducativo()+'</div>';
  return h;
}

/* ── Enquadramento ── */
function enquadramentoOutputs(){
  var c=ui.calc;
  var fat=parseMoney(c.fat)||0;
  var aliq=Number(c.aliquota)||10.5;
  var dasMei=dasValor(2027);
  var bruto=Math.round(fat*aliq/100);
  var credito=Math.round(fat*(Number(c.comprasPct)||0)/100*(aliq/100));
  var impostoCpf=Math.max(0,bruto-credito);
  var folha=parseMoney(c.folha)||0;
  var fatorR=fat>0?folha/fat*100:0;
  var anexoIII=fatorR>=28;
  var impostoMe=Math.round(fat*(anexoIII?6:15.5)/100);
  var proj=parseMoney(c.projecao)||0;
  var teto=tetoAno(2027);
  var projPct=teto>0?proj/teto*100:0;
  var info=ATIVIDADES.filter(function(a){return a.id===c.ocupacao;})[0];
  return {fat:fat,aliq:aliq,dasMei:dasMei,bruto:bruto,credito:credito,impostoCpf:impostoCpf,
    fatorR:fatorR,anexoIII:anexoIII,impostoMe:impostoMe,proj:proj,teto:teto,projPct:projPct,info:info};
}
function enquadramentoHtml(){
  var c=ui.calc, o=enquadramentoOutputs();
  var casos=[
    ["Nanoempreendedor","Receita anual menor que R$ 55 mil E ocupação permitida ao MEI. Sem CNPJ da pessoa física e sem nota de IBS/CBS até 31/12/2028.","nano"],
    ["MEI","Teto de R$ 110 mil em 2027, previsto na LC 238/2026. DAS fixo (R$ 89,15 a R$ 94,15) já com IBS/CBS de R$ 1,00/mês. Não paga 10,5%.","mei"],
    ["Contribuinte no CPF","CNPJ da pessoa física gratuito no Gov.br. Nota com IBS/CBS: 10,5% padrão, 4,20% saúde, 7,35% regulamentadas, com créditos.","cpf"],
    ["ME (microempresa)","Para quem passa do teto do MEI. Simples Nacional: no Anexo III a partir de 6%; no Anexo V, 15,5% — o fator R decide.",null]
  ];
  return '<div class="stack">'+
  '<div><h1 style="font-size:1.7rem">Onde meu CNPJ cabe?</h1>'+
  '<p class="dim mt-s">Nano, MEI, CNPJ da pessoa física ou ME: compare com os seus números, sem achismo.</p></div>'+

  '<section class="card">'+secTitle("scale","Os quatro casos, lado a lado")+
    '<div class="grid2">'+casos.map(function(x){
      return '<div class="case"><p style="display:flex;gap:.5rem;align-items:center;flex-wrap:wrap"><strong>'+esc(x[0])+'</strong>'+
        (x[2]&&state.profile.caseType===x[2]?badge("pink","Seu caso"):'')+'</p><p class="mt-s">'+esc(x[1])+'</p></div>';
    }).join("")+'</div></section>'+

  '<section class="card">'+secTitle("calc","Calculadora MEI × CPF contribuinte",
      "O DAS fixo do MEI contra o percentual do contribuinte no CPF, com crédito estimado das suas compras.")+
    '<div class="grid3">'+
      '<label class="field"><span>Faturamento mensal (R$)</span><input class="input calc-in" data-k="fat" inputmode="decimal" value="'+esc(c.fat)+'" aria-label="Faturamento mensal para a calculadora" /></label>'+
      '<label class="field"><span>Sua alíquota no CPF</span><select class="input calc-in" data-k="aliquota" aria-label="Alíquota de IBS/CBS no CPF">'+
        LEI.aliquotasCpf.map(function(a){return '<option value="'+a.pct+'"'+(String(a.pct)===c.aliquota?" selected":"")+'>'+esc(a.label)+'</option>';}).join("")+'</select></label>'+
      '<label class="field"><span>Compras com nota (% do faturamento)</span><input class="input calc-in" data-k="comprasPct" inputmode="numeric" value="'+esc(c.comprasPct)+'" aria-label="Percentual de compras com nota" /></label>'+
    '</div><div id="calc-mei-cpf" class="mt">'+meiCpfResult(o)+'</div></section>'+

  '<section class="card">'+secTitle("calc","Calculadora MEI × ME (fator R)",
      "Se o teto ficar pequeno: no Simples, folha de pagamento (inclui seu pró-labore) de 28% ou mais do faturamento coloca serviços no Anexo III, bem mais leve.")+
    '<div class="grid2">'+
      '<label class="field"><span>Faturamento mensal (R$)</span><input class="input calc-in" data-k="fat" inputmode="decimal" value="'+esc(c.fat)+'" aria-label="Faturamento mensal para MEI versus ME" /></label>'+
      '<label class="field"><span>Folha + pró-labore mensal (R$)</span><input class="input calc-in" data-k="folha" inputmode="decimal" value="'+esc(c.folha)+'" aria-label="Folha e pró-labore mensais" /></label>'+
    '</div><div id="calc-fator-r" class="mt-s">'+fatorRResult(o)+'</div></section>'+

  '<section class="card">'+secTitle("gauge","Simulador de teto 2027","Projete o ano e veja em qual faixa você cai.")+
    '<label class="field"><span>Faturamento projetado no ano (R$)</span><input class="input calc-in" data-k="projecao" inputmode="decimal" value="'+esc(c.projecao)+'" aria-label="Faturamento anual projetado" /></label>'+
    '<div id="calc-teto" class="mt-s">'+tetoResult(o)+'</div></section>'+

  '<section class="card">'+secTitle("book","Minha ocupação cabe no MEI?")+
    '<label class="field"><span>Sua atividade</span><select class="input calc-in" data-k="ocupacao" aria-label="Atividade para conferir se cabe no MEI">'+
      ATIVIDADES.map(function(a){return '<option value="'+a.id+'"'+(a.id===c.ocupacao?" selected":"")+'>'+esc(a.label)+'</option>';}).join("")+
    '</select></label><div id="calc-ocupacao" class="mt-s">'+ocupacaoResult(o)+'</div></section>'+
  avisoEducativo()+'</div>';
}
function meiCpfResult(o){
  return '<div class="grid2">'+
    '<div class="case" style="'+(o.dasMei<=o.impostoCpf?'background:var(--good-bg)':'')+'">'+
      '<p class="small dim">Como MEI (DAS fixo 2027)</p><p style="font-size:1.5rem;font-weight:600">'+fmt(o.dasMei)+'<span class="small dim">/mês</span></p>'+
      (o.dasMei<=o.impostoCpf?badge("good","Mais barato neste cenário"):'')+'</div>'+
    '<div class="case" style="'+(o.impostoCpf<o.dasMei?'background:var(--good-bg)':'')+'">'+
      '<p class="small dim">Como contribuinte no CPF ('+o.aliq.toLocaleString("pt-BR")+'%)</p>'+
      '<p style="font-size:1.5rem;font-weight:600">'+fmt(o.impostoCpf)+'<span class="small dim">/mês</span></p>'+
      '<p class="small dim">'+fmt(o.bruto)+' de imposto − '+fmt(o.credito)+' de crédito estimado das compras</p>'+
      (o.impostoCpf<o.dasMei?badge("good","Mais barato neste cenário"):'')+'</div></div>'+
    '<p class="small dim mt-s" style="line-height:1.6">Diferença de '+fmt(Math.abs(o.impostoCpf-o.dasMei))+' por mês ('+
    fmt(Math.abs(o.impostoCpf-o.dasMei)*12)+' por ano). Lembre: MEI exige ocupação permitida e teto; no CPF não há teto, mas o percentual cresce junto com você.</p>';
}
function fatorRResult(o){
  return '<p>Seu fator R: <strong>'+o.fatorR.toLocaleString("pt-BR",{maximumFractionDigits:1})+'%</strong> '+
    (o.anexoIII?badge("good","Anexo III — a partir de 6%"):badge("warn","Anexo V — a partir de 15,5%"))+'</p>'+
    '<p class="small dim mt-s" style="line-height:1.6">Imposto estimado como ME: '+fmt(o.impostoMe)+'/mês, contra '+
    fmt(o.dasMei)+'/mês de DAS no MEI (enquanto couber no teto). Crescer para ME é plano, não punição: com fator R ajustado, a conta fica previsível.</p>';
}
function tetoResult(o){
  if(o.projPct<=100)return '<p style="display:flex;gap:.55rem;line-height:1.6"><span class="ok">'+icon("checkCircle",20)+'</span><span><strong>Dentro do teto</strong> ('+o.projPct.toLocaleString("pt-BR",{maximumFractionDigits:0})+'% de '+fmt(o.teto)+'). Folga de '+fmt(o.teto-o.proj)+'.</span></p>';
  if(o.projPct<=120)return '<p style="display:flex;gap:.55rem;line-height:1.6"><span class="warn-t">'+icon("alert",20)+'</span><span><strong>Até +20% acima do teto:</strong> você permanece MEI até 31/12/2027 pagando a diferença sobre o excesso e migra para ME em 01/01/2028. Migração planejada, sem retroatividade.</span></p>';
  return '<p style="display:flex;gap:.55rem;line-height:1.6"><span class="alert-t">'+icon("alert",20)+'</span><span><strong>Acima de +20%:</strong> desenquadramento retroativo ao início do ano (ou à abertura). Não chegue aqui sem um contador do lado.</span></p>';
}
function ocupacaoResult(o){
  var txt=o.info&&o.info.mei==="sim"?
    "Em regra, sim: há ocupações permitidas ao MEI nessa área. Confira o nome exato da ocupação na lista oficial do Portal do Empreendedor antes de abrir — o enquadramento é pelo nome da ocupação, não pelo apelido da profissão.":
    o.info&&o.info.mei==="nao"?
    "Em regra, não: profissões regulamentadas e atividades de saúde clínica ficam fora do MEI — e, por consequência, fora do nanoempreendedor. O caminho é o CNPJ da pessoa física (ou ME, conforme o faturamento).":
    "Depende do nome exato da ocupação na lista oficial do MEI. Procure sua atividade no Portal do Empreendedor: se ela estiver na lista, cabe; se for profissão regulamentada, não cabe.";
  return '<p style="line-height:1.65">'+esc(txt)+'</p>';
}

/* ── Aprenda ── */
var MENSAGENS=[
  {titulo:"Aviso de nota fiscal",
   texto:"Oi! A partir de janeiro de 2027, todo serviço meu vai com nota fiscal, como manda a reforma tributária. Para você não muda nada no atendimento — só preciso do seu CPF ou CNPJ para emitir. Obrigada pela confiança!"},
  {titulo:"Reajuste de preço com imposto",
   texto:"Oi! Passando para avisar que, com a reforma tributária de 2027, meu serviço passa a ter nota fiscal e imposto incluído no preço. O novo valor a partir de janeiro é R$ ___. Quem fechar pacote até dezembro mantém o valor atual. Qualquer dúvida, me chama aqui."},
  {titulo:"Cobrança educada",
   texto:"Oi! Tudo bem? Passando só para lembrar do pagamento de R$ ___ referente a ___, que venceu em ___. Se já pagou, desconsidera — e me manda o comprovante para eu emitir sua nota. Obrigada!"}
];
function precoResult(){
  var liquido=parseMoney(ui.preco.liquido)||0;
  var aliq=Number(ui.preco.aliquota)||0;
  var preco=aliq<100?Math.round(liquido/(1-aliq/100)):0;
  return '<p>Preço para cobrar: <strong style="font-size:1.3rem">'+fmt(preco)+'</strong> '+
    '<span class="dim">(imposto de '+fmt(preco-liquido)+' embutido; sobram '+fmt(liquido)+' antes dos créditos)</span></p>'+
    '<p class="small dim mt-s">A conta é preço = valor desejado ÷ (1 − alíquota). Somar 10,5% por cima não basta — faltaria um pedaço.</p>';
}
function aprendaHtml(){
  return '<div class="stack">'+
  '<div><h1 style="font-size:1.7rem">O que isso significa?</h1>'+
  '<p class="dim mt-s">Os conceitos em linguagem simples, o que muda em 2027 e as mensagens prontas para o seu cliente.</p></div>'+

  '<section class="card">'+secTitle("book","Faturamento × despesa × lucro")+
    '<ul class="prose" style="list-style:none;padding:0">'+
    '<li><strong>Faturamento</strong> é tudo que entra pelas suas vendas e serviços, antes de qualquer desconto. É ele que conta para o teto do MEI.</li>'+
    '<li><strong>Despesa</strong> é o custo de trabalhar: ferramentas, material, transporte, marketing.</li>'+
    '<li><strong>Lucro</strong> é o que sobra: faturamento − despesas − DAS. É do lucro que sai sua retirada — não do faturamento.</li>'+
    '<li><strong>Lucro presumido</strong> é um regime de empresa (ME em diante) em que o imposto é calculado sobre uma presunção de lucro. <strong>Não é regime do MEI</strong> — se alguém te vender isso como MEI, desconfie.</li></ul></section>'+

  '<section class="card">'+secTitle("wallet","Parcela isenta no IRPF",
      "Parte do lucro do MEI é isenta de Imposto de Renda da pessoa física, conforme a atividade.")+
    '<ul class="rows dim">'+
    '<li><span>Serviços</span><strong style="color:var(--text)">32% do faturamento</strong></li>'+
    '<li><span>Comércio e indústria</span><strong style="color:var(--text)">8% do faturamento</strong></li>'+
    '<li><span>Transporte de passageiros</span><strong style="color:var(--text)">16% do faturamento</strong></li></ul>'+
    '<p class="small dim mt-s" style="line-height:1.6">Exemplo: serviços faturando R$ 60 mil no ano têm R$ 19.200 de parcela isenta; o restante do lucro distribuído entra na sua declaração conforme as regras do IRPF. Guarde as notas e o resumo anual — é ele que prova os números.</p></section>'+

  '<section class="card">'+secTitle("sparkles","O que muda em 01/01/2027")+
    '<ul class="prose" style="list-style:none;padding:0">'+
    '<li>Começa a cobrança de <strong>IBS e CBS</strong>, os impostos novos sobre consumo que substituem vários outros ao longo da transição.</li>'+
    '<li><strong>MEI:</strong> paga IBS/CBS fixo de R$ 1,00/mês dentro do DAS em 2027–28. Teto sobe para R$ 110 mil (LC 238/2026).</li>'+
    '<li><strong>Nanoempreendedor:</strong> receita menor que R$ 55 mil + ocupação permitida ao MEI = dispensado de CNPJ da pessoa física e de nota de IBS/CBS até 31/12/2028.</li>'+
    '<li><strong>Contribuinte no CPF:</strong> CNPJ da pessoa física, nota fiscal e IBS/CBS de 10,5% (4,20% saúde; 7,35% regulamentadas), com créditos.</li>'+
    '<li>Nota fiscal vira rotina para todo mundo que vende ou presta serviço por conta própria.</li></ul></section>'+

  '<section class="card">'+secTitle("alert","Boato × fato")+
    '<ul class="prose" style="list-style:none;padding:0">'+
    '<li>'+badge("alert","Boato")+' <strong>“Pix vai ter imposto novo.”</strong><br>'+badge("good","Fato")+' Pix é meio de pagamento, não fato gerador. O que a reforma cobra é a venda/serviço — pague como pagar. O risco real é vender sem nota, não receber por Pix.</li>'+
    '<li>'+badge("alert","Boato")+' <strong>“O MEI vai acabar.”</strong><br>'+badge("good","Fato")+' O MEI continua, com teto maior em 2027 (R$ 110 mil) e DAS fixo incluindo R$ 1,00 de IBS/CBS.</li>'+
    '<li>'+badge("alert","Boato")+' <strong>“MEI vai pagar 10,5%.”</strong><br>'+badge("good","Fato")+' Os 10,5% são do contribuinte pessoa física sem MEI nem nano. MEI paga o fixo no DAS.</li>'+
    '<li>'+badge("alert","Boato")+' <strong>“Quem fatura pouco está isento de tudo.”</strong><br>'+badge("good","Fato")+' O nano exige receita menor que R$ 55 mil <em>e</em> ocupação permitida ao MEI. Faturar pouco numa profissão regulamentada não dispensa ninguém.</li></ul></section>'+

  '<section class="card">'+secTitle("calc","Como embutir o imposto no preço",
      "Para contribuinte no CPF: o imposto sai do preço que o cliente paga. Para sobrar o valor que você quer, o preço precisa ser maior.")+
    '<div class="grid2">'+
      '<label class="field"><span>Quanto você quer que sobre (R$)</span><input class="input preco-in" data-k="liquido" inputmode="decimal" value="'+esc(ui.preco.liquido)+'" aria-label="Valor líquido desejado" /></label>'+
      '<label class="field"><span>Sua alíquota</span><select class="input preco-in" data-k="aliquota" aria-label="Alíquota para embutir no preço">'+
        LEI.aliquotasCpf.map(function(a){return '<option value="'+a.pct+'"'+(String(a.pct)===ui.preco.aliquota?" selected":"")+'>'+esc(a.label)+'</option>';}).join("")+'</select></label>'+
    '</div><div id="preco-result" class="mt">'+precoResult()+'</div></section>'+

  '<section class="card">'+secTitle("copy","Mensagens prontas para o cliente",
      "Copie, troque os ___ pelos seus valores e envie no WhatsApp.")+
    '<div class="stack" style="gap:.8rem">'+MENSAGENS.map(function(m,i){
      return '<div class="case"><p class="flex-between"><strong>'+esc(m.titulo)+'</strong>'+
        '<button type="button" class="btn ghost" data-act="copy-msg" data-arg="'+i+'" aria-label="Copiar mensagem: '+esc(m.titulo)+'">'+
        icon(ui.copiado===m.titulo?"check":"copy",15)+' '+(ui.copiado===m.titulo?"Copiada":"Copiar")+'</button></p>'+
        '<p class="mt-s" style="color:var(--dim);line-height:1.6">'+esc(m.texto)+'</p></div>';
    }).join("")+'</div></section>'+
  avisoEducativo()+'</div>';
}

/* ── Checklist 2027 ── */
var CHECKLIST=[
  {grupo:"Antes de 2027 (dezembro/2026)",itens:[
    ["triagem","Fazer a triagem e confirmar meu caso: MEI, nano ou contribuinte no CPF"],
    ["govbr","Conta Gov.br prata ou ouro ativa (necessária para nota e cadastro)"],
    ["ocupacao","Conferir se minha ocupação está na lista oficial do MEI"],
    ["precos","Revisar preços já pensando no imposto de 2027 e avisar clientes"]]},
  {grupo:"Janeiro/2027",itens:[
    ["cnpj-pf","Se contribuinte no CPF: fazer a inscrição do CNPJ da pessoa física"],
    ["primeira-nota","Emitir a primeira nota fiscal do ano e guardar o arquivo"],
    ["reserva","Definir minha reserva (% de cada recebimento) e separar a conta do CNPJ"],
    ["das-jan","Conferir o DAS novo no PGMEI (competência de janeiro vence 22/02/2027)"]]},
  {grupo:"Todo mês",itens:[
    ["lancar","Lançar recebimentos e despesas no Controle, com status de nota"],
    ["fechamento-15","Dia 15: fechamento do mês — conferir notas pendentes e reserva"],
    ["das-20","Dia 20: pagar o DAS (MEI) e marcar como pago"],
    ["retirada","Retirar só a retirada segura; o resto fica na empresa"]]},
  {grupo:"Durante o ano",itens:[
    ["teto-trimestre","A cada trimestre: olhar o medidor do teto e projetar o ano"],
    ["dasn","Até 31/05: entregar a DASN-SIMEI com o resumo anual (MEI)"],
    ["compras-nota","Pedir nota nas compras do trabalho (crédito para contribuinte no CPF)"],
    ["revisao-caso","Se a receita mudar de faixa, refazer a triagem: o caso pode ter mudado"]]},
  {grupo:"Dezembro/2027",itens:[
    ["fechar-ano","Fechar o ano: faturamento total, notas emitidas e DAS em dia"],
    ["planejar-2028","Planejar 2028: teto de R$ 140 mil e possível migração para ME"]]}
];
function checklistHtml(){
  var total=0,done=0;
  CHECKLIST.forEach(function(g){g.itens.forEach(function(it){
    total++; if(state.checklist[it[0]])done++;
  });});
  var h='<div class="stack">'+
  '<div><h1 style="font-size:1.7rem">O que falta fazer?</h1>'+
  '<p class="dim mt-s">Checklist de 2027, de janeiro a dezembro. O estado fica salvo neste aparelho — volte quando quiser.</p></div>'+
  '<section class="card"><div class="flex-between"><p><strong>'+done+' de '+total+'</strong> ações concluídas</p>'+
    badge(done===total?"good":"neutral",done===total?"Tudo feito. CEO de verdade.":Math.round(done/total*100)+"%")+'</div>'+
    '<div class="progress mt-s" style="height:.65rem" role="progressbar" aria-valuenow="'+done+'" aria-valuemin="0" aria-valuemax="'+total+'" aria-label="Progresso do checklist">'+
    '<i class="pink" style="width:'+(total?done/total*100:0)+'%"></i></div></section>';
  CHECKLIST.forEach(function(g){
    h+='<section class="card">'+secTitle("clipboard",g.grupo)+'<div>'+
      g.itens.map(function(it){
        var isDone=!!state.checklist[it[0]];
        return '<label class="check"><input type="checkbox" class="check-in" data-k="'+it[0]+'"'+
          (isDone?" checked":"")+' aria-label="'+esc(it[1])+'" />'+
          '<span class="'+(isDone?"done":"")+'" style="line-height:1.55">'+esc(it[1])+'</span></label>';
      }).join("")+'</div></section>';
  });
  return h+avisoEducativo()+'</div>';
}
/* ── Renderização e ações ── */
function render(keepScroll){
  var y=window.scrollY;
  var body="";
  if(ui.mode==="vitrine")body='<div class="wrap">'+vitrineHtml()+footerHtml()+'</div>';
  else if(ui.mode==="codigo")body='<div class="wrap">'+codigoHtml()+footerHtml()+'</div>';
  else if(ui.mode==="triagem")body='<div class="wrap">'+triagemHtml()+footerHtml()+'</div>';
  else{
    var pageHtml=ui.page==="painel"?painelHtml():
      ui.page==="controle"?controleHtml():
      ui.page==="das"?dasHtml():
      ui.page==="nota"?notaHtml():
      ui.page==="enquadramento"?enquadramentoHtml():
      ui.page==="aprenda"?aprendaHtml():checklistHtml();
    body='<div class="wrap">'+pageHtml+footerHtml()+'</div>';
  }
  if(storageError){
    body='<div class="wrap"><p class="notice warnbox" role="alert" style="margin-bottom:1rem;display:flex;gap:.5rem">'+
      icon("alert",18)+'<span>'+esc(storageError)+'</span></p></div>'+body;
  }
  document.getElementById("app").innerHTML=headerHtml()+'<main>'+body+'</main>';
  document.body.classList.toggle("has-summary",
    ui.mode==="sistema"&&ui.page==="das"&&ui.summaryYear===ui.year);
  window.scrollTo(0,keepScroll?y:0);
}
function go(mode,page){
  ui.mode=mode; if(page)ui.page=page; ui.notice=""; ui.importMsg=""; ui.importError="";
  render(false);
}
function downloadFile(name,content,type){
  var blob=new Blob([content],{type:type});
  var url=URL.createObjectURL(blob);
  var a=document.createElement("a");
  a.href=url;a.download=name;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(url);},800);
}
function backupText(){
  var payload={app:"ceo-do-mei-2027",versao:1,exportadoEm:new Date().toISOString(),historico:state};
  return JSON.stringify(payload,null,2);
}
function exportBackup(){
  downloadFile("ceo-do-mei-2027-historico-"+todayStr()+".json",
    backupText(),"application/json;charset=utf-8");
  state.meta.lastBackupAt=new Date().toISOString();
  save();
  ui.backupText="";
  ui.notice="Backup exportado. Guarde o arquivo onde você guarda o que importa — ele é o seu histórico inteiro. Se o download não aparecer, use Copiar backup.";
  render(true);
}
function copyBackup(){
  var text=backupText();
  var done=function(){
    state.meta.lastBackupAt=new Date().toISOString();
    save();
    ui.backupText="";
    ui.notice="Backup copiado. Cole o texto onde você guarda o que importa — ou direto na tela do código do aparelho novo, em Colar texto do backup.";
    render(true);
  };
  var manual=function(){
    state.meta.lastBackupAt=new Date().toISOString();
    save();
    ui.backupText=text;
    ui.notice="Não consegui copiar automaticamente neste aparelho. Copie o texto do backup abaixo e guarde onde você guarda o que importa.";
    render(true);
    var ta=document.getElementById("backup-text");
    if(ta){ta.focus();ta.select();}
  };
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done,function(){
      if(fallbackCopy(text))done();else manual();
    });
  }else if(fallbackCopy(text))done();
  else manual();
}
function parseBackup(text){
  var data=JSON.parse(String(text));
  var hist=data&&data.historico?data.historico:data;
  if(!hist||typeof hist!=="object"||!Array.isArray(hist.revenues)||!Array.isArray(hist.expenses)){
    throw new Error("formato");
  }
  return hist;
}
function hasExistingData(){
  return !!(state.profile||state.revenues.length||state.expenses.length||
    Object.keys(state.das).length||Object.keys(state.checklist).length);
}
function receiveImport(hist){
  ui.importError="";ui.importMsg="";
  if(hasExistingData()){ui.confirmImport=hist;render(true);}
  else applyImport(hist);
}
function handleImportText(text){
  ui.importError="";
  if(!String(text||"").trim()){
    ui.importError="Cole o texto do backup antes de importar.";
    render(true);return;
  }
  try{receiveImport(parseBackup(text));}
  catch(e){
    ui.importError="Esse texto não parece um backup do CEO do MEI 2027. Confira se copiou o texto inteiro e tente de novo.";
    ui.confirmImport=null;
    render(true);
  }
}
function handleImportFile(file){
  ui.importError="";
  if(!file)return;
  var reader=new FileReader();
  reader.onload=function(){
    try{receiveImport(parseBackup(reader.result));}
    catch(e){
      ui.importError="Esse arquivo não parece um backup do CEO do MEI 2027. Confira e tente de novo.";
      ui.confirmImport=null;
      render(true);
    }
  };
  reader.onerror=function(){
    ui.importError="Não consegui ler o arquivo. Tente de novo — ou cole o texto do backup.";
    render(true);
  };
  reader.readAsText(file);
}
function applyImport(histArg){
  var hist=histArg||ui.confirmImport;
  if(!hist)return;
  var d=defaultState();
  var profile=hist.profile&&typeof hist.profile==="object"&&CASO_INFO[hist.profile.caseType]?
    hist.profile:null;
  state={
    profile:profile,
    revenues:hist.revenues, expenses:hist.expenses,
    das:hist.das&&typeof hist.das==="object"?hist.das:{},
    checklist:hist.checklist&&typeof hist.checklist==="object"?hist.checklist:{},
    categories:Array.isArray(hist.categories)&&hist.categories.length?hist.categories:d.categories,
    settings:Object.assign({},d.settings,hist.settings||{}),
    meta:Object.assign({},d.meta,hist.meta||{})
  };
  ui.confirmImport=null; ui.importError=""; ui.importText=""; ui.showImportText=false;
  ui.backupText="";
  save();
  if(access&&state.profile){
    ui.importMsg="";
    ui.notice="Histórico importado. Bem-vinda de volta — está tudo como você deixou.";
    ui.mode="sistema";ui.page="painel";
  }else if(access){
    ui.notice="";
    ui.importMsg="Histórico importado. Complete a triagem para entrar no sistema.";
    ui.tri=newTri();ui.mode="triagem";
  }else{
    ui.notice="";
    ui.importMsg=state.profile?
      "Histórico importado. Agora digite seu código de acesso acima para entrar direto no seu sistema, sem refazer a triagem.":
      "Histórico importado. Agora digite seu código de acesso acima para continuar.";
    ui.mode="codigo";
  }
  render(false);
}

document.addEventListener("click",function(ev){
  var el=ev.target.closest("[data-act]");
  if(!el)return;
  var act=el.getAttribute("data-act"), arg=el.getAttribute("data-arg");
  var t=ui.tri;

  if(act==="brand"){
    if(ui.mode==="sistema"||ui.mode==="triagem"){ui.tri=newTri();go("triagem");}
    else{ui.mode="vitrine";render(false);}
  }
  else if(act==="go-vitrine"){go("vitrine");}
  else if(act==="go-code"){
    if(access){go(state.profile?"sistema":"triagem","painel");if(!state.profile)ui.tri=newTri();}
    else{ui.codeError="";go("codigo");
      var inp=document.getElementById("code-input");if(inp)inp.focus();}
  }
  else if(act==="go-inicio"){ui.tri=newTri();go("triagem");}
  else if(act==="voltar-sistema"){go("sistema","painel");}
  else if(act==="go-page"){go("sistema",arg);}
  else if(act==="sair"){
    forgetAccess();
    ui.notice="";
    go("vitrine");
  }
  else if(act==="set-year"){ui.year=Number(arg);render(true);}

  /* Triagem */
  else if(act==="tri-clt"){t.hasClt=arg==="sim";render(true);}
  else if(act==="tri-mei"){t.hasMei=arg==="sim";render(true);}
  else if(act==="tri-atividade"){
    t.activity=arg;
    var info=ATIVIDADES.filter(function(a){return a.id===arg;})[0];
    if(info)t.occupationAllowed=info.mei;
    if(arg==="comercio"||arg==="alimentacao")t.meiType="comercio";
    else if(arg!=="outra")t.meiType="servicos";
    render(true);
  }
  else if(act==="tri-tipo"){t.meiType=arg;render(true);}
  else if(act==="tri-next"){t.step=Number(arg);t.error="";render(false);}
  else if(act==="tri-result"){
    var revEl=document.getElementById("tri-revenue");
    if(revEl)t.revenue=revEl.value;
    var openEl=document.getElementById("tri-opened");
    if(openEl)t.openedYm=openEl.value;
    if(!(parseMoney(t.revenue)>0)){
      t.error="Informe quanto você fatura por mês para fechar a triagem.";
      render(true);return;
    }
    t.error="";t.step=4;render(false);
  }
  else if(act==="tri-finish"){
    var revenueCents=parseMoney(t.revenue)||0;
    state.profile={
      caseType:resultadoTriagem(t.hasMei===true,t.occupationAllowed,revenueCents),
      hasClt:t.hasClt===true, hasMei:t.hasMei===true,
      activity:t.activity, occupationAllowed:t.occupationAllowed,
      meiType:t.hasMei?t.meiType:null,
      openedYm:t.hasMei&&/^\d{4}-\d{2}$/.test(t.openedYm)?t.openedYm:null,
      monthlyRevenueCents:revenueCents
    };
    if(ui.calc.fat==="4.500,00"&&revenueCents>0)ui.calc.fat=moneyInput(revenueCents);
    ui.calc.ocupacao=t.activity;
    save();
    ui.tri=null;
    go("sistema","painel");
  }

  /* Controle */
  else if(act==="shift-month"){
    var p=ui.comp.split("-").map(Number);
    var d=new Date(p[0],p[1]-1+Number(arg),1);
    ui.comp=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");
    render(true);
  }
  else if(act==="open-form"){
    var cats=state.categories.filter(function(c){return c.kind===arg;});
    ui.form={id:null,kind:arg,date:todayStr(),description:"",
      category:cats.length?cats[0].name:"Outras",amount:"",nfStatus:"pendente"};
    ui.formError="";render(true);
    var desc=document.getElementById("f-desc");if(desc)desc.focus();
  }
  else if(act==="edit-entry"){
    var parts=arg.split(":"), kind=parts[0], id=parts[1];
    var list=kind==="receita"?state.revenues:state.expenses;
    var e=list.filter(function(x){return String(x.id)===id;})[0];
    if(e){
      ui.form={id:e.id,kind:kind,date:e.date,description:e.description,category:e.category,
        amount:moneyInput(e.amountCents),nfStatus:e.nfStatus||"pendente"};
      ui.formError="";render(true);
    }
  }
  else if(act==="close-form"){ui.form=null;ui.formError="";render(true);}
  else if(act==="ask-delete"){
    var pp=arg.split(":");ui.confirmDelete={kind:pp[0],id:pp[1]};render(true);
  }
  else if(act==="cancel-delete"){ui.confirmDelete=null;render(true);}
  else if(act==="confirm-delete"){
    var cd=ui.confirmDelete;
    if(cd){
      if(cd.kind==="receita")state.revenues=state.revenues.filter(function(x){return String(x.id)!==cd.id;});
      else state.expenses=state.expenses.filter(function(x){return String(x.id)!==cd.id;});
      save();
    }
    ui.confirmDelete=null;render(true);
  }
  else if(act==="toggle-cats"){ui.showCats=!ui.showCats;render(true);}
  else if(act==="new-cat"){ui.newCat={kind:arg};ui.catError="";render(true);
    var nc=document.getElementById("new-cat-input");if(nc)nc.focus();}
  else if(act==="save-new-cat"){
    var name=(document.getElementById("new-cat-input")||{}).value||"";
    if(!name.trim()){ui.catError="Dê um nome à nova categoria antes de criar.";render(true);return;}
    state.categories.push({id:uid(),kind:ui.newCat.kind,name:name.trim()});
    ui.newCat=null;ui.catError="";save();render(true);
  }
  else if(act==="rename-cat"){
    var cat=state.categories.filter(function(c){return String(c.id)===arg;})[0];
    if(cat){ui.renameCat={id:cat.id,name:cat.name};render(true);
      var rc=document.getElementById("rename-cat-input");if(rc)rc.focus();}
  }
  else if(act==="save-rename-cat"){
    var newName=(document.getElementById("rename-cat-input")||{}).value||"";
    if(!newName.trim()){ui.catError="Dê um nome à categoria antes de salvar.";render(true);return;}
    state.categories.forEach(function(c){
      if(String(c.id)===String(ui.renameCat.id))c.name=newName.trim();
    });
    ui.renameCat=null;ui.catError="";save();render(true);
  }
  else if(act==="delete-cat"){
    state.categories=state.categories.filter(function(c){return String(c.id)!==arg;});
    save();render(true);
  }

  /* DAS */
  else if(act==="toggle-das"){
    var row=state.das[arg]||{};
    var paid=!row.paid;
    state.das[arg]={paid:paid,
      amountCents:paid?dasValor(Number(arg.slice(0,4))):(row.amountCents!=null?row.amountCents:null),
      paidAt:paid?todayStr():null};
    save();render(true);
  }
  else if(act==="gen-summary"){ui.summaryYear=ui.year;render(true);}
  else if(act==="download-summary"){
    var s=annualSummary(ui.year);
    var lines=[
      "CEO do MEI 2027 — Resumo anual "+s.year+" (apoio à DASN-SIMEI)",
      "Faturamento total: "+fmt(s.revenueTotalCents),
      "Despesas lançadas: "+fmt(s.expenseTotalCents),
      "DAS pago: "+fmt(s.dasPaidCents)+" em "+s.dasPaidMonths+" mês(es)",
      "Notas pendentes: "+s.nfPendenteCount,"",
      "Faturamento por categoria:"
    ].concat(s.byCategory.map(function(c){return "- "+c.category+": "+fmt(c.totalCents);}))
     .concat(["","Mês a mês (faturamento / despesas):"])
     .concat(s.byMonth.map(function(m){return "- "+compLabel(m.competence)+": "+fmt(m.revenueCents)+" / "+fmt(m.expenseCents);}))
     .concat(["","Material educativo; confira os valores antes de declarar. "+LEI.fraseSegura]);
    downloadFile("resumo-dasn-simei-"+s.year+".txt",lines.join("\n"),"text/plain;charset=utf-8");
  }

  /* Histórico / backup */
  else if(act==="export-backup"){exportBackup();}
  else if(act==="copy-backup"){copyBackup();}
  else if(act==="toggle-import-text"){ui.showImportText=!ui.showImportText;render(true);
    var it=document.getElementById("import-text");if(it)it.focus();}
  else if(act==="import-text"){
    var ta=document.getElementById("import-text");
    ui.importText=ta?ta.value:"";
    handleImportText(ui.importText);
  }
  else if(act==="confirm-import"){applyImport();}
  else if(act==="cancel-import"){ui.confirmImport=null;render(true);}

  /* Aprenda */
  else if(act==="copy-msg"){
    var m=MENSAGENS[Number(arg)];
    var done=function(){
      ui.copiado=m.titulo;render(true);
      setTimeout(function(){ui.copiado="";if(ui.mode==="sistema"&&ui.page==="aprenda")render(true);},2500);
    };
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(m.texto).then(done,function(){fallbackCopy(m.texto);done();});
    }else{fallbackCopy(m.texto);done();}
  }
});
function fallbackCopy(text){
  var ta=document.createElement("textarea");
  ta.value=text;ta.setAttribute("readonly","");
  ta.style.position="fixed";ta.style.opacity="0";
  document.body.appendChild(ta);ta.select();
  var ok=false;
  try{ok=document.execCommand("copy");}catch(e){ok=false;}
  ta.remove();
  return ok;
}

document.addEventListener("submit",function(ev){
  ev.preventDefault();
  var id=ev.target.id;
  if(id==="code-form"){
    var v=validCode(document.getElementById("code-input").value);
    if(!v.ok){
      ui.codeError="Esse código não confere. Veja se digitou igual ao que recebeu (CEO-XXXXXX-C) — ou peça de novo no WhatsApp.";
      render(true);
      var inp=document.getElementById("code-input");if(inp)inp.focus();
      return;
    }
    rememberAccess(v);
    ui.codeError="";
    if(state.profile)go("sistema","painel");
    else{ui.tri=newTri();go("triagem");}
  }
  else if(id==="entry-form"){
    var f=ui.form;if(!f)return;
    var desc=document.getElementById("f-desc").value.trim();
    var amount=document.getElementById("f-amount").value;
    var date=document.getElementById("f-date").value;
    var category=document.getElementById("f-category").value;
    if(!desc){ui.formError="Dê um nome ao lançamento (ex.: cliente, serviço, compra).";render(true);return;}
    var cents=parseMoney(amount);
    if(!cents){ui.formError="Informe um valor maior que zero, ex.: 350,00.";render(true);return;}
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)){ui.formError="Informe a data do lançamento.";render(true);return;}
    var comp=date.slice(0,7);
    if(f.kind==="receita"){
      var nf=document.getElementById("f-nf").value;
      if(f.id){
        state.revenues.forEach(function(r){
          if(String(r.id)===String(f.id)){
            r.date=date;r.competence=comp;r.description=desc;r.category=category;
            r.amountCents=cents;r.nfStatus=nf;
          }
        });
      }else{
        state.revenues.unshift({id:uid(),date:date,competence:comp,description:desc,
          category:category,amountCents:cents,nfStatus:nf});
      }
    }else{
      if(f.id){
        state.expenses.forEach(function(e){
          if(String(e.id)===String(f.id)){
            e.date=date;e.competence=comp;e.description=desc;e.category=category;e.amountCents=cents;
          }
        });
      }else{
        state.expenses.unshift({id:uid(),date:date,competence:comp,description:desc,
          category:category,amountCents:cents});
      }
    }
    ui.comp=comp;ui.form=null;ui.formError="";
    save();render(true);
  }
  else if(id==="settings-form"){
    var reserva=Number(document.getElementById("set-reserva").value)||0;
    var salario=parseMoney(document.getElementById("set-salario").value);
    var dasManual=document.getElementById("set-das-manual").value.trim();
    var teto=parseMoney(document.getElementById("set-teto").value);
    state.settings={
      reservePct:Math.min(90,Math.max(0,reserva)),
      salarioMinimoCents:salario||state.settings.salarioMinimoCents,
      dasOverrideCents:dasManual?parseMoney(dasManual):null,
      tetoCents:teto||state.settings.tetoCents
    };
    ui.settingsMsg="Configurações salvas.";
    save();render(true);
  }
});

document.addEventListener("input",function(ev){
  var el=ev.target;
  if(el.id==="code-input"&&ui.codeError){
    ui.codeError="";
    var err=document.getElementById("code-error");
    if(err)err.remove();
  }
  if(el.id==="import-text"){ui.importText=el.value;}
  if(el.id==="tri-revenue"&&ui.tri){
    ui.tri.revenue=el.value;
    var cents=parseMoney(el.value)||0;
    var hint=document.getElementById("tri-annual");
    if(hint)hint.innerHTML=cents>0?
      'Isso dá cerca de <strong>'+fmt(cents*12)+'</strong> por ano. O limite do nanoempreendedor é receita anual menor que R$ 55.000 — e a ocupação precisa ser permitida ao MEI.':'';
  }
  if(el.classList&&el.classList.contains("calc-in")){
    ui.calc[el.getAttribute("data-k")]=el.value;
    var o=enquadramentoOutputs();
    var a=document.getElementById("calc-mei-cpf");if(a)a.innerHTML=meiCpfResult(o);
    var b=document.getElementById("calc-fator-r");if(b)b.innerHTML=fatorRResult(o);
    var c=document.getElementById("calc-teto");if(c)c.innerHTML=tetoResult(o);
    var d=document.getElementById("calc-ocupacao");if(d)d.innerHTML=ocupacaoResult(o);
    /* mantém os dois campos de faturamento em sincronia */
    if(el.getAttribute("data-k")==="fat"){
      document.querySelectorAll('.calc-in[data-k="fat"]').forEach(function(other){
        if(other!==el)other.value=el.value;
      });
    }
  }
  if(el.classList&&el.classList.contains("preco-in")){
    ui.preco[el.getAttribute("data-k")]=el.value;
    var pr=document.getElementById("preco-result");
    if(pr)pr.innerHTML=precoResult();
  }
});
document.addEventListener("change",function(ev){
  var el=ev.target;
  if(el.id==="import-file"){handleImportFile(el.files&&el.files[0]);}
  if(el.id==="tri-opened"&&ui.tri){ui.tri.openedYm=el.value;}
  if(el.classList&&el.classList.contains("check-in")){
    state.checklist[el.getAttribute("data-k")]=el.checked;
    save();render(true);
  }
  if(el.classList&&(el.classList.contains("calc-in")||el.classList.contains("preco-in"))){
    el.dispatchEvent(new Event("input",{bubbles:true}));
  }
});

if(state.profile){
  ui.calc.ocupacao=state.profile.activity||"servicos";
  if(state.profile.monthlyRevenueCents>0)ui.calc.fat=moneyInput(state.profile.monthlyRevenueCents);
}
render(false);
