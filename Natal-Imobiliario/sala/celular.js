const root=document.querySelector('main'),key='sala'+location.pathname
let socket,n=0,s={},tab=0,bid=1,draft={},holding=false,repeat,attack,charge=null,thrown=null,cardPick=null
const note=document.querySelector('#connectionNote'),lag=document.querySelector('#latency'),networkWait=document.querySelector('#networkWait')
const header=document.querySelector('header'),hello=document.querySelector('#hello'),avatar=document.querySelector('#avatar'),backButton=document.querySelector('#back')
let retry,clearNote,lastSeen=0,replaced=false,disconnected=false,ready=false,screenLock,requestingLock=false,tradeCash=null,counterBase=null,dealCashTimer=0

// Ícones em SVG embutido (a sala não serve imagens novas).
const P={
 home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 imoveis:'<path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6M9 11h.01M15 11h.01"/>',
 mapa:'<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/>',
 trocar:'<path d="M4 8h14l-4-4M20 16H6l4 4"/>',
 dado:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01M12 12h.01" stroke-width="3"/>',
 olho:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 olhoFechado:'<path d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c6.4 0 10 6 10 6a17 17 0 0 1-3.3 3.9M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7c1.8 0 3.3-.5 4.6-1.2M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
 sol:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 lua:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
 ajuda:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
 seta:'<path d="M9 6l6 6-6 6"/>',
 voltar:'<path d="M15 6l-6 6 6 6"/>',
 relogio:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
 escudo:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
 alvo:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
 martelo:'<path d="M14 6l4 4M12 8l4 4-8 8-4-4zM14 4l6 6"/>',
 moeda:'<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.4-1-1.4-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1.2 0-2.2-.6-2.6-1.6M12 6.5v1.5M12 16v1.5"/>',
 casa:'<path d="M4 11l8-6 8 6M6 10v10h12V10"/>',
 cadeado:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 recibo:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3"/>',
 ok:'<path d="M5 12l5 5 9-10"/>',
 pausa:'<path d="M9 5v14M15 5v14"/>',
 trofeu:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8"/>',
 editar:'<path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',
 lance:'<path d="M14 4l6 6-4 4-6-6zM11 9l-7 7 4 4 7-7M3 21h9"/>',
 noite:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/><path d="M17 3v3M15.5 4.5h3"/>',
 estrela:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
 camera:'<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>',
 play:'<path d="M8 5l11 7-11 7z" fill="currentColor"/>'
}
function svg(name,parent,cls='i'){
 parent.insertAdjacentHTML('beforeend','<svg class="'+cls+'" viewBox="0 0 24 24" aria-hidden="true">'+P[name]+'</svg>')
 return parent.lastElementChild
}

// Tema claro/escuro: segue o sistema até a pessoa escolher; a escolha fica salva.
const themeButton=document.querySelector('#theme'),eyeButton=document.querySelector('#eye'),darkQuery=matchMedia('(prefers-color-scheme: dark)')
function applyTheme(){
 const saved=localStorage.getItem('tema'),dark=saved?saved==='escuro':darkQuery.matches
 document.documentElement.dataset.theme=dark?'dark':'light'
 themeButton.replaceChildren();svg(dark?'sol':'lua',themeButton)
 themeButton.setAttribute('aria-label',dark?'Usar tema claro':'Usar tema escuro')
 document.querySelector('meta[name=theme-color]')?.setAttribute('content',dark?'#1a1430':'#3a1590')
}
darkQuery.addEventListener?.('change',applyTheme)
themeButton.onclick=()=>{localStorage.setItem('tema',document.documentElement.dataset.theme==='dark'?'claro':'escuro');applyTheme()}
function applyEye(){
 const hide=localStorage.getItem('ocultarValores')==='1'
 document.body.classList.toggle('hideMoney',hide)
 eyeButton.replaceChildren();svg(hide?'olhoFechado':'olho',eyeButton)
 eyeButton.setAttribute('aria-pressed',String(hide))
 eyeButton.setAttribute('aria-label',hide?'Mostrar valores':'Ocultar valores')
}
eyeButton.onclick=()=>{localStorage.setItem('ocultarValores',document.body.classList.contains('hideMoney')?'0':'1');applyEye()}
svg('voltar',backButton)
applyTheme();applyEye()
document.addEventListener('focusin',e=>{if(e.target.matches?.('input:not([type=range])'))document.body.classList.add('typing')})
document.addEventListener('focusout',e=>{
 if(e.target.matches?.('input:not([type=range])'))document.body.classList.remove('typing')
 // Bug do teclado (23/12): o redesenho adiado roda só depois de sair do campo, com folga para o toque num botão terminar.
 if(redesenharDepois)setTimeout(()=>{if(redesenharDepois&&!digitando()){redesenharDepois=false;draw()}},350)
})
// Campo de valor em foco (dinheiro da proposta/contraproposta). Enquanto se digita, a tela não é recriada:
// recriar o campo tirava o foco a cada tecla, o teclado fechava e reabria e a tela pulava.
let redesenharDepois=false
const digitando=()=>{const el=document.activeElement;return !!el?.matches?.('input[data-campo]')&&root.contains(el)}

async function keepAwake(){
 if(!navigator.wakeLock||document.hidden||replaced||screenLock||requestingLock)return
 requestingLock=true
 try{
   const lock=await navigator.wakeLock.request('screen')
   if(replaced||document.hidden){await lock.release();return}
   screenLock=lock
   lock.addEventListener('release',()=>{if(screenLock===lock)screenLock=null})
 }catch{}finally{requestingLock=false}
}
function notifyNetwork(message,status='lost'){
 clearTimeout(clearNote)
 note.className=status
 note.textContent=message
 if(status==='back')clearNote=setTimeout(()=>note.textContent='',3000)
}
function latency(ms){
 lag.textContent=Number.isFinite(ms)?Math.round(ms)+' ms':''
 lag.classList.toggle('slow',ms>=250)
}
function stopInput(){
 if(holding)endHold('cancel')
 stop()
 root.inert=true
}
function lost(){
 stopInput()
 ready=false;disconnected=true;root.inert=true
 latency(null)
 networkWait.textContent=''
 notifyNetwork('Sala desconectada. Tentando novamente…')
}
function retrySoon(){
 clearTimeout(retry)
 if(!replaced)retry=setTimeout(connect,1000)
}
function checkLink(){
 if(replaced)return
 const silent=Date.now()-lastSeen
 if(!socket||socket.readyState===WebSocket.CLOSED)return
 if(silent>=15000){
   const stale=socket
   socket=null
   stale.close()
   lost();retrySoon()
 }else if(ready&&silent>6000&&note.className!=='slow'){
   stopInput()
   notifyNetwork('Conexão instável. Aguardando a sala…','slow')
 }
}
function resumeLink(){
 if(document.hidden||replaced)return
 keepAwake()
 checkLink()
 if(!socket||socket.readyState===WebSocket.CLOSED)connect()
}
document.addEventListener('visibilitychange',resumeLink)
window.addEventListener('online',resumeLink)
window.addEventListener('pageshow',resumeLink)
document.addEventListener('pointerdown',keepAwake,{passive:true})
new ResizeObserver(([entry])=>document.documentElement.style.setProperty('--topBar',entry.target.offsetHeight+'px')).observe(header)
setInterval(checkLink,1000)
connect()
const clockText=seconds=>[Math.floor(seconds/60),Math.max(0,seconds%60)].map(v=>String(v).padStart(2,'0')).join(':')
// Atualiza relógio, barra e anel sem redesenhar a tela.
function tick(a){
 const clock=document.querySelector('#clock')
 if(a.qs)qsTick(a.qs)
 const cdRelogio=a.cd&&a.cd.prazo!=null&&!a.cd.olheTv&&!['relato','resultado','fim'].includes(a.cd.fase)
 const seconds=(cdRelogio?Math.ceil(a.cd.prazo/1000):null)??a.pix?.seconds??a.event?.seconds??a.seconds??a.dealWait?.seconds??a.cardShow?.seconds
 const total=(cdRelogio&&a.cd.total?a.cd.total/1000:null)??a.pix?.total??a.event?.total??a.total??a.deal?.total??(a.dealWait?300:null)??a.cardShow?.total
 clock.textContent=seconds==null?'':clockText(seconds)
 clock.classList.toggle('urgent',seconds!=null&&seconds<=10)
 clock.classList.toggle('warn',seconds!=null&&seconds>10&&seconds<=60&&total>=120)
 const part=seconds==null||!total?1:Math.max(0,Math.min(1,seconds/total))
 const bar=document.querySelector('.timerBar i')
 if(bar)bar.style.width=part*100+'%'
 for(const ring of document.querySelectorAll('.ring')){
   ring.style.setProperty('--p',part*100+'%')
   ring.classList.toggle('urgent',seconds!=null&&seconds<=10)
   const label=ring.querySelector('b')
   if(label&&seconds!=null)label.textContent=clockText(seconds)
 }
}
// Sair da sala: solta o personagem, desliga este celular e não volta sozinho.
let saiuSala=false
function sairDaSala(){
 send('unchoose')
 setTimeout(()=>{saiuSala=replaced=true;const ws=socket;socket=null;clearTimeout(retry);ws?.close();s={...s,qsSala:null,saiu:true};draw()},250)
}
function telaSaiu(){
 head({title:'Você saiu da sala',sub:'Qual é a Senha?'})
 const c=card(root,'upConvite');put('h1','Você saiu da sala',c);put('p','Sua vaga ficou livre.',c)
 const b=button('Entrar de novo',()=>{saiuSala=replaced=false;connect()},false,footer());b.classList.add('primary')
}
function connect(){
 if(replaced||socket&&socket.readyState!==WebSocket.CLOSED)return
 clearTimeout(retry)
 lastSeen=Date.now()
 const ws=socket=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+location.pathname)
 ws.onopen=()=>{if(socket===ws)ws.send(JSON.stringify({type:'hello',token:localStorage.getItem(key)}))}
 ws.onclose=e=>{
   if(socket!==ws)return
   lost()
   if(e.code===4001){
     replaced=true;screenLock?.release()
     notifyNetwork('Este jogador abriu outra aba.','lost')
     root.replaceChildren()
     return
   }
   retrySoon()
 }
 ws.onmessage=e=>{
   if(socket!==ws)return
   const a=JSON.parse(e.data)
   if(a.token){localStorage.setItem(key,a.token);return}
   // Fotos dos criados chegam numa mensagem própria (sem roster): só memória da página, nunca o estado.
   if(a.pnFotos&&!a.roster&&!a.v&&a.me==null){pnRecebeFotos(a.pnFotos);if(!digitando())draw();return}
   if(a.heartbeat){
     lastSeen=Date.now()
     latency(a.latency)
     if(ready&&note.className==='slow'&&s.network?.state==='online'){
       notifyNetwork('Conexão restabelecida','back')
       root.inert=!!s.waitingFor?.length
     }
     return
   }
   if(a.network?.state==='unstable'||Date.now()-lastSeen>6000){
     notifyNetwork('Conexão instável. Aguardando a sala…','slow')
   }else if(disconnected||note.className==='slow')notifyNetwork('Conexão restabelecida','back')
   ready=true;disconnected=false
   if(a.network)latency(a.network.latency)
   const waiting=a.waitingFor?.length?'Tempo pausado · Aguardando '+a.waitingFor.join(', '):''
   if(waiting||note.className==='slow')stopInput()
   else root.inert=false
   if(networkWait.textContent!==waiting)networkWait.textContent=waiting
   const fresh=a.event?.id!==s.event?.id
   if(!a.deal?.edit||a.me!==s.me||a.deal?.round!==s.deal?.round||a.deal?.sides.some((p,i)=>p.id!==s.deal?.sides[i].id))tradeCash=null
   if(!a.deal?.counter)counterBase=null
   else if(counterBase?.round!==a.deal.round)counterBase={round:a.deal.round,cash:a.deal.sides[0].cash-a.deal.sides[0].after}
   if(fresh){draft={};bid=1;attack=null;strategy=null}
   if(a.cardShow?.id!==s.cardShow?.id||a.v!==s.v)cardPick=null
   if(a.event?.bid!=null)bid=Math.max(bid,a.event.bid+1)
   // Depois de uma ação no imóvel, a TV troca de cena (nova revisão): o detalhe continua aberto para mostrar o retorno.
 const noImovel=tab===1&&expanded!=null&&performance.now()-acaoEm<15000
 if(fresh||a.v!==s.v&&!repeat&&!noImovel||a.paused!==s.paused||a.results&&!s.results)tab=0
   const stable=o=>JSON.stringify(o,function(k,v){return ['seconds','network','latency','waitingFor','state'].includes(k)||(k==='prazo'||k==='resta')&&(o.cd===this||o.qs===this||o.qs&&o.qs.ultimo===this)?undefined:v})
   const change=stable(a)!==stable(s)
   if(fresh||a.title!==s.title||a.paused!==s.paused||a.deal?.edit!==s.deal?.edit||a.deal?.round!==s.deal?.round||!a.dealWait!==!s.dealWait)scrollTo(0,0)
   if(!a.roster&&speech){speech.stop();speech=null}
   if(a.me!==s.me||a.pos!==s.pos&&tab!==2)spot=a.pos
   s=a
   pnAoEstado(a)
   if(change){
     // Mesma tela e campo em foco: adia o redesenho até sair do campo (o resumo é calculado no próprio campo).
     if(digitando()&&chaveTela()===telaAnterior)redesenharDepois=true
     else{redesenharDepois=false;draw()}
   }
   tick(a)
 }
}
function send(type,data={}){
 if(ready&&!root.inert&&socket?.readyState===1)socket.send(JSON.stringify({type,v:s.v,event:s.event?.id,n:++n,...data}))
}
function put(tag,label,parent=root){
 const el=document.createElement(tag);el.textContent=label;parent.append(el);return el
}
function button(label,fn,disable=false,parent=root,on=false){
 const b=put('button',label,parent);b.type='button';b.disabled=disable;b.onclick=fn;b.className='btn'+(on?' gold on':'');return b
}
// Negativo igual à TV: "−R$ 20" (sinal de menos antes do R$).
const brl=v=>(v<0?'−':'')+'R$ '+Math.abs(v).toLocaleString('pt-BR')
const remainingRaid=t=>t.turnsLeft===1?'Resta 1 turno do invasor':'Restam '+t.turnsLeft+' turnos do invasor'
const vistas=[
 ['quadras',2,315],['quadras',325,651],['quadras',660,936],['quadras',945,1246],
 ['lago',2,304],['lago',315,629],['lago',638,933],['lago',944,1245],
 ['eixo',2,333],['eixo',344,649],['eixo',658,928],['eixo',940,1247],
 ['instituicoes',0,440,887],['instituicoes',446,887,887]
]

let spot=0,strategy=null,expanded=null,speaker=null,speech=null
const tones=['#bc3441','#087caa','#aa6209','#008258']
const symbols={start:'↻',gift:'🎁',tax:'%',visit:'🔑',memory:'★',park:'P',go:'🔒'}
function element(style,parent=root,tag='div',text=''){
 const node=put(tag,text,parent);node.className=style;return node
}
function portrait(id,parent){
 const el=element('face',parent,'span')
 const col=[3,1,2].indexOf(id)
 // Criados (id ≥ 9): foto, se houver, ou o rosto desenhado pelo boneco.js.
 if(ehCriado(id)){el.classList.add('faceNovo');const f=pnFotoDe(id);if(f)el.style.backgroundImage='url("'+f+'")';else pnDesenho(el,pnCache[id],true);return el}
 if(id===99)el.style.background='#7df0e0 url(cristinaAvatar.png) center top/cover'
 else if(id===0||id===6)el.style.background=(id?'#70dde0 url(victorAvatar.png)':'#ff806b url(claudianoAvatar.png)')+' center top/cover'
 else if(col>=0)el.style.background='url(retratos.png) '+col*50+'% center/300% 100%'
 else {el.style.setProperty('--x',id%3*50+'%');el.style.setProperty('--y',Math.floor(id/3)*50+'%')}
 return el
}
function house(t,parent,n=t.level){
 const el=element('house',parent,'span')
 const [x,y,w,h]=t.art[n],size=Math.max(w,h)
 const img=put('i','',el)
 img.style.cssText='width:'+100*w/size+'%;height:'+100*h/size+'%;background:url('+(t.apartment?'apartamentos':'residencias')+'.png) '+100*x/(1402-w)+'% '+100*y/(1122-h)+'% / '+140200/w+'% '+112200/h+'% no-repeat'
 return el
}
function scene(t,subtitle,parent=root){
 const el=element('scene',parent),sky=element('panorama',el)
 const [art,start,end,total=1254]=vistas[t.view]
 sky.style.backgroundImage='url('+art+'.png)'
 sky.style.backgroundSize='auto '+100*total/(end-start)+'%'
 sky.style.backgroundPosition='center '+100*start/(total-end+start)+'%'
 if(t.price)house(t,el)
 const info=element('sceneText',el)
 logoEm(logoReal.casas[t.i],info,'naCena')
 put('b',t.name,info);put('small',subtitle||t.here.join(' · '),info)
 return el
}
function stop(){clearTimeout(repeat);repeat=null}
for(const k of ['pointerup','pointercancel','blur'])window.addEventListener(k,stop,true)
function held(b,fn){
 b.onclick=null
 b.onpointerdown=e=>{
   e.preventDefault();stop()
   function tick(time){if(!fn())return stop();repeat=setTimeout(()=>tick(160),time)}
   tick(430)
 }
 b.onkeydown=e=>{if(e.key==='Enter')fn()}
}

// ---------- Moura Minigames (25/12): marca na sala e nome do jogo dentro de cada jogo ----------
// Sala e menu: selo e título "Moura Minigames". Dentro do jogo (e na sala de um jogo): o nome do jogo no selo e no título da aba.
const selo=document.querySelector('.selo')
function jogoAtual(){return s.cd||s.cdSala||s.cdVolta?'Cidade Dorme':s.qs||s.qsSala||s.qsVolta?'Qual é a Senha?':s.menuMoura?null:'Natal Imobiliário'}
function marcaMoura(){
 const jogo=jogoAtual(),naSala=!!s.roster
 const titulo=naSala||!jogo?'Moura Minigames':jogo+' · Moura Minigames'
 if(document.title!==titulo)document.title=titulo
 const t=naSala||!jogo?'MOURA MINIGAMES':jogo.toUpperCase()
 if(selo&&selo.lastChild?.textContent!==t)selo.lastChild.textContent=t
}
// ---------- Estrutura comum: cabeçalho, abas, cartões ----------
function head({mode='top',title='Natal Imobiliário',sub='',face=null,back=null,marca=null}={}){
 header.className=mode+(back?' withBack':'')+(marca?' marca-'+marca:'')
 header.querySelector('.timerBar')?.remove()
 hello.replaceChildren(document.createTextNode(title))
 // Vida real: logo oficial pequeno acima do título (placa branca).
 if(marca){const m=document.createElement('span');m.className='logoOficial m-'+marca;m.setAttribute('aria-hidden','true');hello.prepend(m)}
 if(sub)put('small',sub,hello)
 avatar.replaceChildren()
 if(face!=null)portrait(face,avatar)
 backButton.onclick=back?()=>{if(!root.inert)back()}:null
}
// Vida real: logos oficiais pequenos (mesmo mapa da TV, src/js/telas4.js). Imagens embutidas em celular.css.
const logoReal={
 casas:{0:'pix',2:'correios',9:'correios',14:'correios',4:'receita',15:'pcdf',17:'df'},
 cartas:{rifa:'megasena',restituicao:'receita',iptu:'df',carona:'metro',peru:'neoenergia',leilao:'caixa',retomada:'caixa',bolso:'notalegal',gelo:'caesb',blitz:'detran',alvara:'tjdft',mutirao:'mcmv',cesta:'brb',vaquinha:'brb'}
}
function logoEm(m,parent,cls=''){if(!m)return null;const e=element('logoOficial m-'+m+(cls?' '+cls:''),parent,'span');e.setAttribute('aria-hidden','true');return e}
const greeting=()=>head({title:'Olá, '+s.name,sub:'Rodada '+s.round+(s.limit?' de '+s.limit:''),face:s.me})
function card(parent=root,cls=''){return element('card'+(cls?' '+cls:''),parent)}
function footer(){return element('footer')}
function banner(kind,icon,text,parent=root){
 const b=element('banner '+kind,parent);svg(icon,b);put('span',text,b);return b
}
function openTrade(){
 if(s.manage){
   const index=s.actions?.findIndex(a=>a.label==='Negociar')
   if(index>=0&&!s.actions[index].disabled){send('action',{index});return true}
 }
 return false
}
function tabs(){
 root.classList.add('withTabs')
 const nav=element('tabbar',root,'nav');nav.setAttribute('aria-label','Abas')
 const active=(s.private||s.dealWait)&&tab===0?3:tab
 ;[['home','Minha vez'],['imoveis','Imóveis'],['mapa','Mapa'],['trocar','Negociar']].forEach(([icon,label],i)=>{
   const b=put('button','',nav);b.type='button'
   const bubble=element('bubble',b,'span');svg(icon,bubble)
   b.append(label)
   if(i===active){b.className='on';b.setAttribute('aria-current','page')}
   if(i===3&&s.deal&&!s.deal.edit&&s.deal.responderId===s.me)element('dot',b,'span')
   b.onclick=()=>{
     if(i===3&&openTrade())return
     tab=i;expanded=null;draw();scrollTo(0,0)
   }
 })
}
function saldo(){
 const box=element('saldo',root,'section')
 put('div','Saldo em caixa',box).className='label'
 // Saldo abaixo de R$ 50 (ou negativo) em vermelho (decisão do usuário, 23/12/2026).
 put('strong',brl(s.cash),box).className='big secret'+(s.cash<50?' baixo':'')
 const chips=element('chips',box)
 if(Number.isFinite(s.worth))element('chip secret',chips,'span','Patrimônio '+brl(s.worth))
 const owned=s.map.filter(t=>t.owner===s.me).length
 element('chip green',chips,'span',owned===1?'1 imóvel':owned+' imóveis')
 const raided=s.map.filter(t=>t.tenant===s.me).length
 if(raided)element('chip gold',chips,'span',raided===1?'1 invasão':raided+' invasões')
}
function extrato(){
 if(!Array.isArray(s.log)||!s.log.length)return
 const box=card();put('h2','Últimos acontecimentos',box)
 const list=element('list',box)
 let last
 for(const item of s.log){
   if(item.round!==last&&item.round!=null){put('div','Rodada '+item.round,list).className='groupLabel';last=item.round}
   const row=element('row',list)
   const amount=Number.isFinite(item.amount)?item.amount:null
   const ico=element('ico'+(amount>0?' green':amount<0?' red':''),row,'span')
   if(/\bPix\b/.test((item.title||'')+' '+(item.text||''))){ico.classList.add('pix');logoEm('pix',ico)}
   else svg(amount>0?'casa':amount<0?'recibo':'ajuda',ico)
   const txt=element('txt',row);put('b',item.title||'',txt);if(item.text)put('small',item.text,txt)
   if(amount!=null)element('val '+(amount>0?'plus':'minus'),row,'div',(amount>0?'+':'−')+brl(Math.abs(amount)))
 }
}

// ---------- Sala de espera ----------
// ---------- Personagem "Novo" (aprovado em 25/12; contrato em revisoes/personagem-novo/contrato.md) ----------
// O desenho vem de boneco.js (o mesmo da TV), servido pela sala. Fotos ficam só na memória da página.
// Nome sempre por textContent. Rascunho do editor fica em pnEd e sobrevive a redesenhos e quedas de conexão.
let bonecoPronto=null
function carregarBoneco(){
 if(window.Boneco)return Promise.resolve(true)
 bonecoPronto??=new Promise(ok=>{
   const falhou=sc=>()=>{bonecoPronto=null;sc.remove();ok(false)}
   const pedir=(src,depois)=>{const sc=document.createElement('script');sc.src=src;sc.onload=depois;sc.onerror=falhou(sc);document.head.append(sc)}
   pedir('boneco-arte.js',()=>pedir('boneco.js',()=>ok(!!window.Boneco)))
 })
 return bonecoPronto
}
const pnFotos={},pnCache={}
let pnEd=null,pnErroVisto=null,pnAudio=null,pnEspera=null
const PN_VOZES=[['animada-m','Animada','masculina'],['calma-m','Calma','masculina'],['animada-f','Animada','feminina'],['calma-f','Calma','feminina']]
const PN_ACESS=[['','Nenhum'],['oculos','Óculos'],['escuros','Escuros'],['bone','Boné'],['chapeu','Chapéu'],['gorro','Gorro']]
const PN_ABAS=['Corpo','Rosto','Roupa','Voz']
const PN_CAMPOS=['nome','corpo','pele','cabelo','roupa','acess','voz','altura']
const PN_TXT={nome_vazio:'Escreva um nome.',nome_longo:'Use até 12 letras.',nome_caracteres:'Use só letras, números, espaço, ponto, hífen ou apóstrofo.',
 nome_repetido:'Já existe alguém com esse nome.',nome_reservado:'Esse nome não pode ser usado.',ocupado:'Outra pessoa está usando esse personagem.',
 em_partida:'Esse personagem está numa partida em andamento.',nao_existe:'Esse personagem não existe mais.',limite:'Chegou ao limite de personagens salvos.',
 foto_tipo:'Foto recusada. Tente outra.',foto_grande:'Foto recusada: ficou grande demais.',foto_invalida:'Foto recusada. Tente outra.'}
const ehCriado=id=>id>=9&&id!==99   // 99 = Cristina, da família
const pnNorm=t=>String(t??'').normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g,'').replace(/\s+/g,' ').trim()
const pnChave=t=>pnNorm(t).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
const pnLetras=t=>Array.from(t).length
function pnValidar(bruto,id){
 const nome=pnNorm(bruto)
 if(!nome)return 'nome_vazio'
 if(pnLetras(nome)>12)return 'nome_longo'
 if(!/^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} .'’-]*$/u.test(nome))return 'nome_caracteres'
 const k=pnChave(nome)
 if(['novo','narradora','narrador','bot','ninguem'].includes(k))return 'nome_reservado'
 if(cdNomes.some(x=>x&&pnChave(x)===k)||(s.novos||[]).some(o=>o.id!==id&&pnChave(o.nome)===k))return 'nome_repetido'
 return ''
}
function pnSortear(){
 const r=k=>Math.floor(Math.random()*k),corpo=r(4)
 return {corpo,pele:r(6),cabelo:r(6),roupa:r(6),acess:Math.random()<.5?'':PN_ACESS[1+r(5)][0],voz:(Math.random()<.5?'animada-':'calma-')+(corpo>=2?'f':'m')}
}
const pnNomeDe=id=>s.roster?.[id]??pnCache[id]?.nome??cdNomes[id]??'?'
// Desenho do boneco num elemento: <img> recebe src; outros recebem fundo. Fica certo mesmo se o boneco.js chegar depois.
function pnDesenho(el,o,rosto){
 if(!o)return el
 const pinta=u=>{if(!u)return;if(el.tagName==='IMG')el.src=u;else el.style.backgroundImage='url("'+u+'")'}
 const vai=()=>{const B=window.Boneco;if(!B)return;const pronta=B.imagemPronta(o,{rosto});if(pronta)pinta(pronta);else B.imagem(o,{rosto}).then(pinta).catch(()=>{})}
 if(window.Boneco)vai();else carregarBoneco().then(vai)
 return el
}
function pnImg(o,rosto,parent,cls){const i=put('img','',parent);i.alt='';i.className='px'+(cls?' '+cls:'');i.draggable=false;return pnDesenho(i,o,rosto)}
const pnFotoDe=id=>pnFotos[id]||null
// Versão da foto na visão: {v} (sala real) ou número (contrato antigo); null/0 = sem foto.
const pnFotoV=f=>f==null?0:typeof f==='object'?(f.v||1):+f||0
// Mensagem própria da sala: {pnFotos:{id:dataURL|null}}.
function pnRecebeFotos(m){
 for(const [k,u] of Object.entries(m||{})){if(typeof u==='string'&&u.startsWith('data:image/'))pnFotos[k]=u;else delete pnFotos[k]}
}
// Chamado a cada estado novo (antes do redesenho): guarda os criados, trata pnErro e confere se o envio deu certo.
function pnAoEstado(a){
 if(Array.isArray(a.novos))for(const o of a.novos)pnCache[o.id]={...o}
 const e=pnEd
 const er=a.pnErro
 if(er&&er.n!==pnErroVisto){
   pnErroVisto=er.n
   if(e&&(!e.enviando||er.n>=e.enviando.n0)){
     const txt=PN_TXT[er.erro]||er.texto||'Não deu certo. Tente de novo.'
     if(/^nome_/.test(er.erro))e.erro.nome=txt
     else if(/^foto_/.test(er.erro)){e.erro.foto=txt;e.foto=undefined;e.aba='Rosto';e.modo='foto'}
     else e.erro.geral=txt
     e.enviando=null;e.apagar=false
   }
 }
 if(!e?.enviando)return
 const env=e.enviando,lista=a.novos||[]
 if(env.acao==='criar'){
   const meu=a.player!=null&&ehCriado(a.player)&&lista.find(o=>o.id===a.player)
   if(meu&&pnChave(meu.nome)===pnChave(e.dados.nome)){
     e.id=a.player
     if(typeof e.foto==='string'){pnMandar('foto',{id:e.id,foto:e.foto},{acao:'foto',fotoAntes:pnFotoV(meu.foto)})}
     else pnEd=null
   }
 }else if(env.acao==='apagar'){
   if(!lista.some(o=>o.id===e.id))pnEd=null
 }else{
   const o=lista.find(x=>x.id===e.id)
   if(!o)return
   const dadosOk=PN_CAMPOS.every(k=>k==='nome'?pnChave(o.nome)===pnChave(e.dados.nome):o[k]===e.dados[k])
   const fv=pnFotoV(o.foto),fotoOk=typeof e.foto==='string'?fv!==(env.fotoAntes||0)&&fv>0:e.foto===null?!fv:true
   if(dadosOk&&fotoOk)pnEd=null
 }
}
function pnMandar(acao,dados,espera){
 if(!(ready&&!root.inert&&socket?.readyState===1)){if(pnEd)pnEd.erro.geral='Sem conexão. O que você preencheu fica guardado.';return false}
 const n0=n+1
 send('pn',{acao,...dados})
 if(pnEd&&espera){
   pnEd.enviando={n0,...espera}
   clearTimeout(pnEspera)
   const marca=pnEd.enviando
   pnEspera=setTimeout(()=>{if(pnEd?.enviando===marca){pnEd.enviando=null;pnEd.erro.geral='A TV não respondeu. Tente de novo.';if(!digitando())draw()}},8000)
 }
 return true
}
function pnAbrir(id){
 const o=id!=null?pnCache[id]:null
 const dados=o?Object.fromEntries(PN_CAMPOS.map(k=>[k,o[k]])):{nome:'',altura:170,...pnSortear()}
 pnEd={id:o?id:null,dados,aba:'Corpo',modo:o&&pnFotoDe(id)?'foto':'desenho',foto:undefined,erro:{nome:'',foto:'',geral:''},apagar:false,enviando:null,recorte:null}
 scrollTo(0,0);draw()
}
const pnFotoAtual=e=>e.foto!==undefined?e.foto:e.id!=null?pnFotoDe(e.id):null
function pnPronto(){
 const e=pnEd;if(!e||e.enviando)return
 e.erro.geral='';e.erro.foto=''
 const cod=pnValidar(e.dados.nome,e.id)
 if(cod){e.erro.nome=PN_TXT[cod];return draw()}
 e.dados.nome=pnNorm(e.dados.nome)
 if(e.id==null){pnMandar('criar',{dados:{...e.dados}},{acao:'criar'});return draw()}
 const o=pnCache[e.id]||{}
 const mud={};for(const k of PN_CAMPOS)if(k==='nome'?o.nome!==e.dados.nome:o[k]!==e.dados[k])mud[k]=e.dados[k]
 const fotoAntes=pnFotoV(o.foto)
 let foi=false
 if(Object.keys(mud).length)foi=pnMandar('editar',{id:e.id,dados:mud},{acao:'editar',fotoAntes})
 if(typeof e.foto==='string')foi=pnMandar('foto',{id:e.id,foto:e.foto},{acao:'foto',fotoAntes})
 else if(e.foto===null&&fotoAntes)foi=pnMandar('apagarFoto',{id:e.id},{acao:'apagarFoto',fotoAntes})
 if(!foi&&!e.erro.geral)pnEd=null
 draw()
}
function pnOuvir(voz){
 try{pnAudio?.pause()}catch{}
 let caiu=false
 const fb=()=>{if(caiu)return;caiu=true;send('pn',{acao:'ouvir',voz})}
 const a=pnAudio=new Audio('amostra-'+voz+'.ogg')
 a.volume=Math.min(1,s.volume||.9)
 a.onerror=fb
 a.play().catch(err=>{if(err?.name!=='AbortError')fb()})
}
// Foto: câmera frontal pelo input (a rede local é HTTP), recorte quadrado com zoom e arraste, 256×256 em JPEG.
function pnTirarFoto(){
 const inp=document.createElement('input')
 inp.type='file';inp.accept='image/*';inp.setAttribute('capture','user')
 inp.onchange=async()=>{
   const f=inp.files?.[0];if(!f||!pnEd)return
   pnEd.erro.foto=''
   let img=null
   try{img=await createImageBitmap(f,{imageOrientation:'from-image'})}catch{
     try{img=await new Promise((ok,no)=>{const u=URL.createObjectURL(f),i=new Image();i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=()=>{URL.revokeObjectURL(u);no()};i.src=u})}catch{}
   }
   if(!pnEd)return
   if(!img||!(img.width>0)){pnEd.erro.foto='Não deu para ler essa foto.';return draw()}
   pnEd.recorte={img,zoom:1,x:0,y:0};scrollTo(0,0);draw()
 }
 inp.click()
}
function pnRecorteDesenha(g,r,lado){
 const {img}=r,base=lado/Math.min(img.width,img.height),esc=base*r.zoom,w=img.width*esc,h=img.height*esc
 const mx=(w-lado)/2,my=(h-lado)/2
 r.x=Math.max(-mx,Math.min(mx,r.x));r.y=Math.max(-my,Math.min(my,r.y))
 g.fillStyle='#000';g.fillRect(0,0,lado,lado)
 g.drawImage(img,(lado-w)/2+r.x,(lado-h)/2+r.y,w,h)
}
function pnRecorteTela(){
 const e=pnEd,r=e.recorte
 head({title:'Ajustar foto',sub:'Arraste e aproxime',back:()=>{e.recorte=null;draw()}})
 root.classList.add('pnRecorteR')
 const box=element('pnRecorte')
 const vis=element('pnJanela',box),cv=put('canvas','',vis),aro=element('pnAro',vis,'span')
 aro.setAttribute('aria-hidden','true')
 const lado=Math.min(300,innerWidth-48),dpr=Math.min(3,devicePixelRatio||1)
 cv.width=cv.height=Math.round(lado*dpr);cv.style.width=cv.style.height=lado+'px';vis.style.width=vis.style.height=lado+'px'
 const g=cv.getContext('2d'),pinta=()=>{g.setTransform(dpr,0,0,dpr,0,0);pnRecorteDesenha(g,r,lado)}
 pinta()
 let ini=null
 cv.onpointerdown=ev=>{cv.setPointerCapture(ev.pointerId);ini={px:ev.clientX,py:ev.clientY,x:r.x,y:r.y}}
 cv.onpointermove=ev=>{if(!ini)return;r.x=ini.x+ev.clientX-ini.px;r.y=ini.y+ev.clientY-ini.py;pinta()}
 cv.onpointerup=cv.onpointercancel=()=>{ini=null}
 const zl=element('pnZoom',box,'label');put('span','−',zl).setAttribute('aria-hidden','true')
 const z=put('input','',zl);z.type='range';z.min='1';z.max='3';z.step='0.01';z.value=String(r.zoom);z.setAttribute('aria-label','Aproximar')
 z.oninput=()=>{const ant=r.zoom;r.zoom=+z.value;r.x*=r.zoom/ant;r.y*=r.zoom/ant;pinta()}
 put('span','+',zl).setAttribute('aria-hidden','true')
 const pe=footer()
 const usar=button('Usar foto',()=>{
   const out=document.createElement('canvas');out.width=out.height=256
   const og=out.getContext('2d'),k=256/lado
   const rr={...r,x:r.x*k,y:r.y*k};pnRecorteDesenha(og,rr,256)
   let q=.82,url=out.toDataURL('image/jpeg',q)
   while(url.length*.75>96*1024&&q>.4){q-=.12;url=out.toDataURL('image/jpeg',q)}
   r.img.close?.()
   e.foto=url;e.modo='foto';e.recorte=null;e.erro.foto='';draw()
 },false,pe);usar.classList.add('primary')
 const cancelar=button('Cancelar',()=>{r.img.close?.();e.recorte=null;draw()},false,pe);cancelar.classList.add('ghost')
}
function pnConfirmarApagar(){
 const e=pnEd,nome=pnCache[e.id]?.nome||e.dados.nome
 head({title:'Apagar personagem',back:()=>{e.apagar=false;draw()}})
 root.classList.add('pnRecorteR')
 const box=card(root,'pnApagar')
 portrait(e.id,box)
 put('h1','Apagar '+nome+'?',box)
 put('p','A foto também será apagada.',box)
 if(e.erro.geral)element('pnErro',box,'p',e.erro.geral)
 const pe=footer()
 const sim=button(e.enviando?'Apagando…':'Apagar',()=>{e.erro.geral='';pnMandar('apagar',{id:e.id},{acao:'apagar'});draw()},!!e.enviando,pe);sim.classList.add('pnPerigo')
 const nao=button('Cancelar',()=>{e.apagar=false;e.erro.geral='';draw()},!!e.enviando,pe);nao.classList.add('ghost')
}
function pnBola(parent,cls){
 const e=pnEd,f=pnFotoAtual(e),b=element('pnBola'+(cls?' '+cls:''),parent,'span')
 if(f){const i=put('img','',b);i.alt='';i.src=f}else pnImg(e.dados,true,b)
 return b
}
function pnCores(parent,lista,atual,rotulo,fn){
 const row=element('pnCores',parent)
 row.setAttribute('role','radiogroup');row.setAttribute('aria-label',rotulo)
 lista.forEach((c,i)=>{
   const b=button('',()=>fn(i),false,row);b.className=i===atual?'on':''
   b.style.background=c;b.setAttribute('role','radio');b.setAttribute('aria-checked',String(i===atual));b.setAttribute('aria-label',rotulo+' '+(i+1))
 })
}
function pnEditor(){
 const e=pnEd
 if(e.recorte)return pnRecorteTela()
 if(e.apagar)return pnConfirmarApagar()
 head({title:e.id==null?'Novo personagem':'Editar personagem',back:()=>{clearTimeout(pnEspera);pnEd=null;draw()}})
 root.classList.add('pnRoot')
 const muda=(k,v)=>{e.dados[k]=v;draw()}
 const palco=element('pnPalco')
 const alt=()=>palco.style.setProperty('--alt',(e.dados.altura??170)/200);alt()
 pnImg(e.dados,false,palco,'pnCorpo')
 pnBola(palco,'pnFace')
 const alea=button('',()=>{const r=pnSortear();for(const k of ['corpo','pele','cabelo','roupa','acess','voz'])e.dados[k]=r[k];draw()},false,palco)
 alea.className='pnAlea';svg('dado',alea);put('span','Aleatório',alea)
 const nm=element('pnNome',root,'label')
 const inp=put('input','',nm)
 inp.dataset.campo='pnNome';inp.value=e.dados.nome;inp.placeholder='Seu nome';inp.autocomplete='off';inp.spellcheck=false
 inp.setAttribute('autocapitalize','words');inp.setAttribute('enterkeyhint','done');inp.setAttribute('aria-label','Nome')
 svg('editar',nm)
 const msg=element('pnErro pnErroNome',root,'p',e.erro.nome)
 inp.oninput=()=>{
   let v=inp.value;if(pnLetras(v)>12){v=Array.from(v).slice(0,12).join('');inp.value=v}
   e.dados.nome=v
   const cod=pnNorm(v)?pnValidar(v,e.id):''
   e.erro.nome=cod?PN_TXT[cod]:'';msg.textContent=e.erro.nome
 }
 inp.onkeydown=ev=>{if(ev.key==='Enter')inp.blur()}
 const abas=element('pnAbas',root,'nav')
 for(const a of PN_ABAS){const b=button(a,()=>{e.aba=a;draw()},false,abas);b.className=a===e.aba?'on':'';b.setAttribute('aria-pressed',String(a===e.aba))}
 const sec=element('pnSec',root,'section')
 if(e.erro.geral)element('pnErro pnGeral',sec,'p',e.erro.geral)
 if(e.aba==='Corpo'){
   const g=element('pnCorpos',sec)
   for(let i=0;i<4;i++){
     const b=button('',()=>{e.dados.corpo=i;const f=i>=2?'f':'m';if(!e.dados.voz.endsWith('-'+f))e.dados.voz=e.dados.voz.replace(/-[mf]$/,'-'+f);draw()},false,g)
     b.className=i===e.dados.corpo?'on':'';b.setAttribute('aria-label','Corpo '+(i+1));b.setAttribute('aria-pressed',String(i===e.dados.corpo))
     pnImg({...e.dados,corpo:i,acess:''},false,b)
   }
   // Altura (25/12): muda o boneco na hora, sem redesenhar a tela durante o arraste.
   const txt=()=>((e.dados.altura??170)/100).toFixed(2).replace('.',',')+' m'
   const cab=element('altCab',sec);put('h3','Altura',cab);const val=put('b',txt(),cab)
   const bar=element('altBar',sec),r=document.createElement('input')
   const por=v=>{e.dados.altura=Math.max(100,Math.min(200,v));r.value=e.dados.altura;r.setAttribute('aria-valuetext',txt());val.textContent=txt();alt()}
   const menos=button('−',()=>por(e.dados.altura-1),false,bar);menos.className='';menos.setAttribute('aria-label','Mais baixo')
   r.type='range';r.min=100;r.max=200;r.step=1;r.setAttribute('aria-label','Altura');bar.append(r)
   const mais=button('+',()=>por(e.dados.altura+1),false,bar);mais.className='';mais.setAttribute('aria-label','Mais alto')
   r.oninput=()=>por(+r.value);por(e.dados.altura??170)
 }else if(e.aba==='Rosto'){
   const seg=element('pnSeg',sec)
   const d=button('Desenho',()=>{e.modo='desenho';draw()},false,seg);d.className=e.modo==='desenho'?'on':''
   const fb=button('',()=>{e.modo='foto';draw()},false,seg);fb.className=e.modo==='foto'?'on':'';svg('camera',fb);put('span','Foto',fb)
   if(e.modo==='desenho'){
     put('h3','Pele',sec);pnCores(sec,window.Boneco?.PELES||PN_PELES,e.dados.pele,'Pele',i=>muda('pele',i))
     put('h3','Cabelo',sec);pnCores(sec,window.Boneco?.CABELOS||PN_CABELOS,e.dados.cabelo,'Cabelo',i=>muda('cabelo',i))
   }else{
     const f=pnFotoAtual(e)
     if(f){
       const l=element('pnFotoL',sec)
       pnBola(l,'pnFotoG')
       const bs=element('pnFotoBts',l)
       const outra=button('',pnTirarFoto,false,bs);svg('camera',outra);put('span','Tirar outra',outra)
       const ap=button('Apagar foto',()=>{e.foto=null;e.erro.foto='';e.modo='foto';draw()},false,bs);ap.classList.add('pnApagarFoto')
     }else{
       const t=button('',pnTirarFoto,false,sec);t.classList.add('pnTirar');svg('camera',t);put('span','Tirar foto',t)
     }
     if(e.erro.foto)element('pnErro',sec,'p',e.erro.foto)
     element('pnNota',sec,'p','A foto fica só no computador do jogo.')
   }
 }else if(e.aba==='Roupa'){
   put('h3','Cor',sec);pnCores(sec,window.Boneco?.ROUPAS||PN_ROUPAS,e.dados.roupa,'Cor da roupa',i=>muda('roupa',i))
   put('h3','Acessório',sec)
   const g=element('pnAces',sec)
   for(const [k,nome] of PN_ACESS){
     const b=button('',()=>muda('acess',k),false,g);b.className=k===e.dados.acess?'on':'';b.setAttribute('aria-pressed',String(k===e.dados.acess))
     pnImg({...e.dados,acess:k},true,b);put('span',nome,b)
   }
 }else{
   const g=element('pnVozes',sec)
   g.setAttribute('role','radiogroup');g.setAttribute('aria-label','Voz')
   for(const [k,a,b2] of PN_VOZES){
     const row=element(k===e.dados.voz?'on':'',g)
     const play=button('',()=>pnOuvir(k),false,row);play.className='pnPlay';play.setAttribute('aria-label','Ouvir voz '+a.toLowerCase()+' '+b2);svg('play',play)
     const esc=button('',()=>muda('voz',k),false,row);esc.className='pnVozEsc';esc.setAttribute('role','radio');esc.setAttribute('aria-checked',String(k===e.dados.voz))
     const tx=put('span','',esc);put('b',a,tx);put('small',b2,tx);put('i','',esc)
   }
 }
 if(e.id!=null){const ap=button('Apagar personagem',()=>{e.apagar=true;e.erro.geral='';scrollTo(0,0);draw()},!!e.enviando,sec);ap.className='pnApagarLink'}
 const pe=footer()
 const ok=button(e.enviando?'Salvando…':'Pronto',pnPronto,!!e.enviando,pe);ok.classList.add('primary')
}
const PN_PELES=['#f6cfae','#e8b088','#cf8f5f','#a5683f','#74452a','#4e2d1d'],PN_CABELOS=['#1d1518','#4a2c1c','#8a5428','#d9a441','#b8432a','#b9b6bd'],PN_ROUPAS=['#b3283c','#2a5ca8','#2b7d52','#d8932a','#6a3fa0','#2b3047']
carregarBoneco().then(ok=>{if(ok&&(s.novos?.length||pnEd||Object.keys(pnCache).length)&&!digitando())draw()})
function lobby(){
 if(s.player!=null&&s.qsSala)return qsSalaTela(s.qsSala)
 if(s.menuMoura)return menuMoura()
 // Editor do personagem "Novo" (criar, editar ou apagar): fica aberto enquanto a pessoa não escolheu outro.
 if(pnEd&&(s.player==null||s.player===pnEd.id))return pnEditor()
 if(s.player!=null){
   const nomeEu=pnNomeDe(s.player)
   head({title:nomeEu,sub:'Personagem confirmado',face:s.player})
   const box=element('card heroReady')
   if(ehCriado(s.player)){
     // Criado: corpo inteiro desenhado pelo boneco.js (comemorando) no lugar da folha de sprites.
     const o=pnCache[s.player]
     pnImg(o&&{...o,pose:'cheer'},false,element('heroNovo',box),'heroNovoImg')
   }else{
     const hero=element('hero',box)
     hero.style.cssText=s.character?.style||''
     if(s.character?.sheet)hero.style.backgroundImage='url('+s.character.sheet+'.png)'
   }
   put('h1',nomeEu,box);put('strong','✓ Personagem confirmado',box)
   put('p','Aguarde o início na TV.',box)
   // Trocar de personagem na sala (prévia aprovada em 25/12): a TV solta o personagem e o celular volta para a grade.
   if(!s.semTroca){const troca=button('Trocar personagem',()=>send('unchoose'),false,box);troca.classList.add('ghost','btnTrocar')}
   if(ehCriado(s.player)&&pnCache[s.player]&&!s.semTroca){const ed=button('',()=>pnAbrir(s.player),false,box);ed.classList.add('ghost','btnTrocar');svg('editar',ed);put('span','Editar personagem',ed)}
   if(s.voice){
     const play=async()=>{
       speaker??=new AudioContext()
       await speaker.resume()
       const bytes=Uint8Array.from(atob(s.voice.split(',')[1]),c=>c.charCodeAt(0))
       const clip=await speaker.decodeAudioData(bytes.buffer)
       speech?.stop()
       speech=speaker.createBufferSource()
       const gain=speaker.createGain()
       gain.gain.value=s.volume||.8
       speech.buffer=clip;speech.connect(gain).connect(speaker.destination);speech.start()
     }
     button('▶ Ouvir fala',()=>play().catch(()=>{}),false,box,true)
     if(speaker&&s.volume&&speaker.lastId!==s.player){speaker.lastId=s.player;play().catch(()=>{})}
   }
   return
 }
 if(s.cdVolta||s.qsVolta)return voltarPartida()
 if(s.menuMoura)return menuMoura()
 head({title:'Quem vai jogar?',sub:jogoAtual()})
 if(!s.available.length){
   const box=card();put('h1','Sem vagas no momento',box)
   return put('p','Aguarde uma vaga ou peça para vincular seu celular na TV.',box)
 }
 const grid=element('portraits')
 const escolher=player=>{try{speaker??=new AudioContext();speaker.resume();speaker.lastId=null}catch{}send('choose',{player})}
 // Família (ids 0–8), depois os criados e por último o cartão "Novo". O roster pode ter buracos.
 const novos=Array.isArray(s.novos)?s.novos:null
 const ids=[...s.roster.keys()].filter(id=>!ehCriado(id)&&s.roster[id]!=null)
 if(!novos)for(const id of s.roster.keys())if(ehCriado(id)&&s.roster[id]!=null)ids.push(id)
 let k=0
 for(const player of ids){
   const taken=!s.available.includes(player)
   const b=button('',()=>escolher(player),taken,grid)
   b.className=''
   b.style.setProperty('--delay',k++*28+'ms')
   portrait(player,b);put('span',s.roster[player],b)
   if(taken)put('small','Ocupado',b)
 }
 if(!novos)return
 for(const o of novos){
   const taken=!s.available.includes(o.id)||o.ocupado
   const w=element('pnCri',grid,'span')
   w.style.setProperty('--delay',k++*28+'ms')
   const b=button('',()=>escolher(o.id),taken,w);b.className=''
   portrait(o.id,b);put('span',o.nome,b)
   if(taken)put('small','Ocupado',b)
   else{const ed=button('',()=>pnAbrir(o.id),false,w);ed.className='pnLapis';ed.setAttribute('aria-label','Editar '+o.nome);svg('editar',ed)}
 }
 const nv=button('',()=>pnAbrir(null),false,grid);nv.className='pnNovo'
 nv.style.setProperty('--delay',k*28+'ms')
 put('b','+',nv).setAttribute('aria-hidden','true');put('span','Novo',nv)
}

// TV no menu "Escolha o jogo" (vista {menuMoura:true} da lógica): o celular espera a próxima sala sem cair.
function menuMoura(){
 head({title:'Moura Minigames',sub:'Escolhendo o jogo na TV…',face:s.player})
 const box=card(root,'mmEspera')
 const ic=selo?.querySelector('img')?.cloneNode();if(ic){ic.className='mmIcone';ic.width=ic.height=96;box.append(ic)}
 put('h1','Escolhendo o jogo na TV…',box)
 put('p',s.player!=null?'Você volta para a sala assim que o jogo for escolhido.':'Aguarde a escolha do jogo.',box)
}
// Reconectar no Cidade Dorme (prévia aprovada em 25/12): com a partida andando e sem personagem, mostra só quem está
// com o celular desconectado; o papel é secreto, então pede "Você é Fernanda?" antes de assumir.
let voltarConf=null
function voltarPartida(){
 const lista=s.reconectar||s.available||[]
 if(voltarConf!=null&&!lista.includes(voltarConf))voltarConf=null
 if(voltarConf!=null){
   const id=voltarConf
   head({title:'Voltar para a partida',sub:s.qsVolta?QS_JOGO:'Cidade Dorme'})
   const box=card(root,'recConf');portrait(id,box);put('h1','Você é '+s.roster[id]+'?',box);put('p','O papel é secreto. Só confirme se for você.',box)
   const row=element('btnRow',footer())
   const sim=button('Sou eu',()=>{voltarConf=null;send('choose',{player:id})},false,row);sim.classList.add('primary')
   const nao=button('Voltar',()=>{voltarConf=null;draw()},false,row);nao.classList.add('ghost')
   return
 }
 head({title:'Voltar para a partida',sub:lista.length?'Toque em quem você é.':'Partida em andamento'})
 if(!lista.length){
   const box=card(root,'recVazio');svg('ok',element('ic',box,'span'))
   put('h1','Todos estão conectados',box);return put('p','Aguarde o fim da partida para entrar.',box)
 }
 const grid=element('portraits')
 for(const id of lista){
   const b=button('',()=>{voltarConf=id;draw()},false,grid);b.className=''
   portrait(id,b);put('span',s.roster[id],b);put('small','Sem celular',b)
 }
}

// ---------- Placar final ----------
function showFinal(p,row){
 const prev=root.querySelector('.finalDetails')
 prev?.remove()
 root.querySelectorAll('.rank[aria-expanded=true]').forEach(r=>r.setAttribute('aria-expanded','false'))
 if(prev?.dataset.pid===String(p.id))return
 row.setAttribute('aria-expanded','true')
 const detail=element('finalDetails')
 detail.dataset.pid=p.id
 row.after(detail)
 for(const [key,v,baixo] of [['Dinheiro',brl(p.cash),p.cash<50],['Imóveis e obras',brl(p.estate)],['Dívida de hipotecas',brl(p.debt)],['Patrimônio',brl(p.total)],['Aluguéis recebidos',brl(p.stats.rent)],['Impostos pagos',brl(p.stats.taxes)],['Voltas',p.laps],['Reformas',p.stats.works],['Acertos',p.hits],['Invasões',p.stats.invasions],['Prisões',p.stats.prison]]){const r=line(detail,key,v);if(baixo)r.classList.add('baixo')}
 for(const t of s.map.filter(t=>t.owner===p.id)){
   const r=element('flex',detail);house(t,r)
   put('small',t.name+' · '+brl(t.price)+(t.loan?' · Hipoteca':t.invader?' · Invadido':''),r)
 }
 row.scrollIntoView({block:'nearest'})
}
function scoreboard(){
 if(s.paused){
   head({title:'Partida pausada',sub:'Aguarde a retomada na TV.',face:s.me})
   const box=card(root,'center');const badge=element('badge',box);svg('pausa',badge)
   put('h1','Partida pausada',box);put('p','O tempo está parado. Aguarde a retomada na TV.',box)
   return
 }
 if(!s.ranking)return head({title:'Placar final',face:s.me})
 // Fase 2 (M3): confete uma vez quando o placar final aparece.
 if(!confeteFinal&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   confeteFinal=true
   const chuva=element('confeteFinal',root);chuva.setAttribute('aria-hidden','true')
   const cores=['#ffd23f','#ff4fa3','#6ee7ff','#5fe0a0','#fff6e0']
   for(let i=0;i<28;i++){const c=element('',chuva,'i');c.style.cssText='left:'+(i*3.6+Math.random()*3)+'%;background:'+cores[i%5]+';animation-delay:'+(Math.random()*.9).toFixed(2)+'s;--giro:'+(Math.random()*720-360|0)+'deg'}
   setTimeout(()=>chuva.remove(),4200)
 }
 // Fase 4 (M3): herói com a sua colocação, patrimônio, demais colocados com prêmios e a foto da partida.
 const top=s.ranking[0],empata=r=>!r.out&&r.total===top.total&&r.hits===top.hits
 const eu=s.ranking.find(r=>r.id===s.me),pos=eu?s.ranking.indexOf(eu)+1:0
 const venci=!!eu&&empata(eu),vencedores=s.ranking.filter(empata)
 const imoveis=id=>s.map.filter(t=>t.owner===id).length
 // Prêmios iguais aos da TV (efeitos.js, nomes de premios() em jogo.js): Rei do Pix, mais imóveis, Hóspede da Papuda.
 const premios={}
 for(const [rotulo,icone,valor,texto] of [['Rei do Pix','moeda',r=>r.stats?.highest||0,v=>'Rei do Pix · '+brl(v)],['Mais imóveis','casa',r=>imoveis(r.id),()=>'Mais imóveis'],['Hóspede da Papuda','cadeado',r=>r.stats?.prison||0,v=>'Hóspede da Papuda · '+v+(v===1?' vez':' vezes')]]){
   const melhor=s.ranking.reduce((a,b)=>valor(b)>valor(a)?b:a,s.ranking[0])
   if(melhor&&valor(melhor)>0&&!premios[melhor.id])premios[melhor.id]={icone,texto:texto(valor(melhor))}
 }
 const rodadas=s.limit?Math.min(s.round,s.limit):s.round,nRodadas=rodadas+(rodadas===1?' rodada':' rodadas')
 head({mode:'top final',title:'Fim de jogo'})
 const hero=element('finalHero');element('raios',hero,'i')
 const face=element('finalFace'+(venci?' venceu':''),hero);portrait(s.me,face);if(venci)element('coroa',face,'i')
 element('finalPos',hero,'span',!eu?'':eu.out?'ELIMINADO':pos+'º LUGAR')
 put('h1',venci?'Você venceu, '+s.name+'!':vencedores.map(r=>r.name).join(' e ')+(vencedores.length>1?' venceram!':' venceu!'),hero)
 const meus=imoveis(s.me)+(imoveis(s.me)===1?' imóvel':' imóveis')
 put('small',venci?nRodadas+' · '+meus+' · fim de jogo':'Você · '+meus+' · '+nRodadas,hero)
 if(eu){
   const box=card(root,'finalTotal'),txt=element('txt',box)
   put('small','Patrimônio final',txt);element('secret',txt,'strong',brl(eu.total))
   const p=premios[eu.id];if(p){const chip=element('premio',box,'span');svg(p.icone,chip);chip.append(p.texto.replace(/ · .*/,''))}
 }
 const outros=s.ranking.filter(r=>r!==eu)
 if(outros.length){
   const box=card(root,'finalList'),list=element('list',box)
   for(const a of outros){
     const row=put('button','',list);row.type='button';row.className='rank'
     row.setAttribute('aria-expanded','false');row.setAttribute('aria-label',a.name+' · detalhes')
     row.onclick=()=>showFinal(a,row)
     put('span',a.out?'—':s.ranking.indexOf(a)+1+'º',row).className='pos'
     portrait(a.id,row).classList.toggle('lider',empata(a))
     const copy=element('txt',row);put('b',a.name,copy)
     const sub=a.out?'Eliminado':premios[a.id]?.texto
     if(sub)put('small',sub,copy)
     element('val secret',row,'span',brl(a.total))
   }
 }
 // Foto da partida enviada pela TV (view.foto). Tocar e segurar salva; o link baixa onde o navegador permite.
 if(s.foto){
   const f=card(root,'fotoCel')
   const img=document.createElement('img');img.src=s.foto;img.alt='Foto da partida';f.append(img)
   const a=document.createElement('a');a.href=s.foto;a.download='Natal-Imobiliario-vitoria.jpg';a.className='btn baixarFoto'
   svg('estrela',a);a.append('Baixar a foto da partida');f.append(a)
 }
}

// ---------- Desenho principal ----------
let dadoVibrado='',confeteFinal=false
// Fase 4 (M4-M6): dica da mecânica (view.dica) como cartão no topo do conteúdo, abaixo do cabeçalho e do relógio.
const textoDica={
 leilao:['lance','Primeiro leilão','Leva quem der o maior lance quando o tempo acabar.'],
 hipoteca:['moeda','Primeira hipoteca','Recebe metade do valor agora. Sem aluguel até resgatar (+10%).'],
 invasao:['noite','Primeira Noite','Invadir sozinho tem 25% de chance de prisão. Se mais gente invadir o mesmo imóvel, ninguém vai preso e há sorteio só entre quem passou pela defesa.'],
 contraproposta:['trocar','Primeira contraproposta','Você pode aceitar, recusar ou mandar outra versão. Nada muda até os dois aceitarem.']}
let dicaFechada=''
function dicaCel(){
 const d=s.dica,t=d&&textoDica[d.mecanica],chave=d?d.mecanica+d.vez:''
 if(!t||chave===dicaFechada)return
 const box=element('dicaCel');box.setAttribute('role','status')
 root.prepend(box)
 svg(t[0],box,'i dicaIco')
 const txt=element('txt',box)
 put('b',t[1],txt)
 let texto=t[2]
 if(d.mecanica==='contraproposta'){const outro=s.deal?.sides?.find(p=>p.id!==s.me);if(outro?.name)texto=outro.name+' mudou a sua oferta. '+texto}
 put('p',texto,txt)
 const pe=element('dicaPe',txt)
 put('small','Dica '+d.vez+' de 3 · aparece nas 3 primeiras vezes',pe)
 // A dica fica até o toque: "Entendi" avisa a TV (dicaOk) e fecha aqui na hora.
 const ok=button('Entendi',()=>{dicaFechada=chave;send('dicaOk');box.remove()},false,pe);ok.className='dicaOk'
}
function draw(){
 draw0()
 if(!s.roster&&!s.reveal&&!s.paused&&!s.ranking)dicaCel()
}
// Fase 5: a entrada dos cartões (arrive) só roda quando a tela muda (aba, imóvel, parada do mapa ou fase),
// não a cada atualização de estado. Efeitos reduzidos já desligam tudo no CSS.
let telaAnterior=''
const chaveTela=()=>[tab,tab===1?expanded:'',tab===2?spot:'',s.roster?'sala':'',s.reveal||'',s.paused?'pausa':'',s.ranking?'fim':'',s.out?'fora':'',
 s.event?.id??'',s.results?'res':'',s.cardShow?.id??'',s.partners?'parceiros':'',s.deal?(s.deal.round+'/'+!!s.deal.edit+'/'+!!s.deal.counter):'',s.dealWait?'espera':'',
 s.question?'pergunta':'',s.title||'',s.v?'vez':'',confirmarAcao?'folha':'',s.pix?'pix'+s.pix.id:'',s.curto?'curto'+s.curto.id:'',s.comprovante?'comp':'',confirmarFalencia?'falir':'',s.sorteio?'sorteio':'',s.cd?cdChave(s.cd):'',s.qs?[s.qs.fase,s.qs.etapa,s.qs.vez,s.qs.eu?.funcao,s.qs.olheTv,!!s.qs.fim].join('/'):'',s.qsSala?'qsSala':'',pnEd?['pn',pnEd.aba,pnEd.modo,!!pnEd.apagar,!!pnEd.recorte].join('/'):''].join('|')
function draw0(){
 root.replaceChildren();root.classList.remove('withTabs','upFixo','upFixoFalta','pnRoot','pnRecorteR')
 const tela=chaveTela();root.classList.toggle('still',tela===telaAnterior);telaAnterior=tela
 if(tab!==1||expanded==null)vistoLot=null
 marcaMoura()
 if(saiuSala)return telaSaiu()
 if(s.roster)return lobby()
 // Cidade Dorme (modo de dedução): tela própria, com a visão s.cd montada pela lógica para cada pessoa.
 if(s.cd)return cidadeDorme(s.cd)
 // Qual é a Senha? (jogo de duplas): visão s.qs montada pela lógica para cada pessoa.
 if(s.qs)return qualSenha(s.qs)
 if(s.reveal){
   head({title:s.paused?'Partida pausada':'A noite de '+s.reveal,sub:'Acompanhe a revelação na TV.',face:s.me??null})
   const box=element('night');put('b',s.paused?'Partida pausada':'A noite de '+s.reveal,box)
   return put('small','Acompanhe a revelação na TV.',box)
 }
 if(s.paused||s.ended)return scoreboard()
 // Sorteio da ordem (antes da primeira jogada): só o lugar desta pessoa.
 if(s.sorteio)return sorteioTela(s.sorteio)
 tabs()
 // Pagamento obrigatório (Fazer Pix / Dinheiro curto) vem antes das abas; o comprovante só na aba da vez.
 if(s.curto&&!s.out)return curtoTela(s.curto)
 if(s.pix&&!s.out)return pixTela(s.pix)
 if(s.comprovante&&tab===0&&!s.out&&compFechado!==chaveComp(s.comprovante))return comprovanteTela(s.comprovante)
 if(tab===2)return atlas()
 if(tab===1)return expanded!=null&&s.map[expanded]?detail(s.map[expanded]):familyBoard()
 if(s.out){
   greeting();saldo()
   const box=card(root,'center');put('h1','Você foi eliminado',box)
   return put('p','Acompanhe o fim da partida na TV.',box)
 }
 if(s.results)return results()
 if(s.event)return eventPanel(s.event)
 if(tab===3&&!s.private&&!s.event){
   head({mode:'mini',title:'Negociar',sub:'Trocas de imóveis e dinheiro'})
   const box=card(root,'center');const badge=element('badge',box);svg('trocar',badge)
   put('h1',s.manage?'Ainda não há imóveis para negociar.':'Negocie na sua vez',box)
   put('p',s.manage?'Compre imóveis para poder propor trocas.':'Antes do lançamento ou no fim do turno, toque em Negociar.',box)
   return banner('info','relogio','Cada proposta tem até 5 minutos para resposta, e a negociação toda dura no máximo 10 minutos.')
 }
 if(s.cardShow)return cardPanel(s.cardShow)
 if(s.partners)return partners()
 if(s.deal)return tradePanel()
 if(s.dealWait)return dealWaiting()
 if(s.question&&s.title!=='Memorize')return quiz()
 greeting();saldo()
 if(s.pixDe&&s.pixDe.id!==s.me)pixDeOutro(s.pixDe)
 const box=card()
 if(s.title){
   put('h1',s.title.replace(s.name+' · ',''),box)
   if(s.lot!=null)deed(s.map[s.lot],false,box)
   if(s.jail)scene(s.map[5],'Papuda · '+s.jail+(s.jail===1?' turno restante':' turnos restantes'),box)
   else if(s.title==='Memorize'){
     put('p','Observe a sequência antes que ela suma.',box)
     const row=element('sequence',box)
     s.body.split(/\s+/).filter(Boolean).forEach((x,i)=>{const item=put('div',x,row);item.style.animationDelay=i*.1+'s'})
   }else if(s.body&&/\n[✓✕] [^\n]*$/.test(s.body)){
     // Quiz respondido: só ✓ Acertou / ✕ Errou, sem revelar a resposta certa (decisão do usuário em 23/12/2026).
     const linhas=s.body.replace(s.name+' · ','').split('\n'),fim=linhas.pop(),ok=fim.startsWith('✓')
     if(linhas.length)put('p',linhas.join('\n'),box).className='quizPergunta'
     element('quizRetorno '+(ok?'ok':'nao'),box,'div',fim)
   }else if(s.body)element('message',box,'div',s.body.replace(s.name+' · ',''))
 }else if(!s.v){
   // Aguardando a vez de outra pessoa.
   const turn=element('turn',box),who=s.family?.find(f=>f.name===s.turn)
   if(who)portrait(who.id,turn)
   const copy=put('div','',turn);put('span','Ao vivo',copy).className='live'
   put('h1','Vez de '+s.turn,copy);put('small','Acompanhe a jogada na TV.',copy)
   const t=s.map[s.pos]
   scene(t,'Sua posição · Parada '+(t.i+1)+' de 20',box)
   put('p','Enquanto espera, consulte seus imóveis ou explore o mapa.',box)
 }else{
   if(s.manage)put('span','Sua vez',box).className='live'
   put('h1',s.siteTitle||s.feedback||(s.roll?'Lançamento':s.manage?'Sua vez!':'Vez de '+s.turn),box)
   const t=s.map[s.site??s.pos]
   const view=scene(t,t.price?t.label+' · '+t.ownerName:'Parada '+(t.i+1)+' de 20',box)
   if(s.siteTitle)element('plaque',view,'span',t.loan?'HIPOTECA':t.invader?'INVADIDO':t.ownerName)
   // Imposto: a fala sorteada do Lula (s.taxQuote, enviada pela TV a quem pagou).
   if(s.taxQuote){
     const fala=element('falaLula',box),balao=element('balao',fala)
     logoEm('lula',fala,'rosto');fala.prepend(fala.lastChild)
     put('b','“'+s.taxQuote+'”',balao)
     put('small','Lula',balao)
   }
   if(t.invader)put('small',remainingRaid(t),box)
   if(s.siteTitle==='Em reforma'&&s.siteType==='build')view.classList.add('construct')
   if(s.message)element('message',box,'div',s.message)
   if(s.roll){
     const wrap=element('rollWrap',box)
     element('phoneDie',wrap).innerHTML=dieArt(s.roll)
     put('strong',s.roll+(s.roll===1?' casa':' casas'),wrap)
     // Fase 2: vibra uma vez quando o dado pousa (não repete a cada redesenho).
     const chaveDado=s.turn+'|'+s.roll+'|'+(s.round??'')
     if(chaveDado!==dadoVibrado){dadoVibrado=chaveDado;setTimeout(()=>{if(s.vibracao!==false)navigator.vibrate?.([14,46,28])},880)}
     else wrap.classList.add('visto')
   }else if(s.status)element('message',box,'div',s.status)
   else if(!s.actions?.length)put('p','Acompanhe a jogada na TV.',box)
 }
 actionList(box)
 if(s.manage&&!s.title){
   const nav=element('shortcuts',root,'nav');nav.setAttribute('aria-label','Atalhos')
   const trade=s.actions?.find(a=>a.label==='Negociar')
   for(const [icon,label,fn,off] of [['trocar','Negociar',()=>{if(!openTrade()){tab=3;draw()}},!trade||trade.disabled],['imoveis','Imóveis',()=>{tab=1;draw();scrollTo(0,0)}],['mapa','Mapa',()=>{tab=2;draw();scrollTo(0,0)}]]){
     const b=put('button','',nav);b.type='button';b.className='shortcut';b.disabled=!!off;b.onclick=fn
     svg(icon,element('circle',b,'span'));b.append(label)
   }
 }
 if(!s.title)extrato()
}
window.addEventListener('blur',()=>{if(holding)endHold('cancel')})
function actionList(parent){
 if(!s.actions?.length)return
 const visible=s.actions.map((a,index)=>({a,index})).filter(({a})=>!(a.kind==='map'||s.manage&&['Acordo','Negociar'].includes(a.label)))
 if(!visible.length)return
 const many=visible.length>=6||visible.length===4&&s.title?.includes('sequência')
 const stack=element(many?'choices':'stack',parent)
 if(s.title==='Repita a sequência')stack.classList.add('symbols')
 for(const {a,index} of visible){
   const b=button(a.label,()=>send('action',{index}),a.disabled,stack,a.primary)
   if(a.kind!=='throw')continue
   throwButton(b,a,stack)
 }
}

// ---------- Barra de força ----------
// Mesma curva do anfitrião (rua.js powerAt): triangular de 2200 ms. Desenhada por JS para mostrar o
// valor real ao soltar; o toque sobrevive a qualquer draw() (o estado fica em charge, não no botão).
const powerAt=ms=>1-Math.abs(1-ms%2200/1100)
const forceZone=v=>v<.34?'Passos curtos':v<.67?'Sorte pura':'Passos longos'
function paintForce(v,state){
 const m=root.querySelector('.forceMeter');if(!m)return
 m.dataset.state=state
 const [label,value,zone]=m.querySelector('.fmHead').children
 label.textContent=state==='released'?'Lançado com':'Força'
 value.textContent=v==null?'':Math.round(v*100)+'%'
 zone.textContent=v==null?'Segure o botão e solte na força que quiser':forceZone(v)
 const track=m.querySelector('.fmTrack')
 track.classList.toggle('idle',v==null)
 track.style.setProperty('--w',(v??0)*100+'%')
 track.firstChild.style.left='calc(13px + '+(v??0)+' * (100% - 26px))'
 m.setAttribute('aria-valuenow',String(Math.round((v??0)*100)))
}
function pressText(label){const b=root.querySelector('#press');if(b?.firstChild&&b.firstChild.nodeValue!==label)b.firstChild.nodeValue=label}
function chargeLoop(){
 if(!charge)return
 const v=powerAt(performance.now()-charge.start),eighth=Math.min(7,Math.floor(v*8))
 if(eighth!==charge.eighth){if(charge.eighth>=0&&s.vibracao!==false)navigator.vibrate?.(v>=.9?18:8);charge.eighth=eighth}
 paintForce(v,v>=.9?'full':'charging')
 pressText(v>=.9?'Solte agora!':'Solte para lançar!')
 charge.raf=requestAnimationFrame(chargeLoop)
}
function beginHold(b,e){
 if(holding||b.disabled||root.inert)return
 e.preventDefault()
 try{b.setPointerCapture(e.pointerId)}catch{}
 holding=true;thrown=null
 charge={start:performance.now(),pointer:e.pointerId,eighth:-1,raf:0}
 b.classList.add('held')
 send('press')
 chargeLoop()
}
function endHold(type){
 if(!holding)return
 const ms=Math.round(performance.now()-charge.start)
 cancelAnimationFrame(charge.raf)
 holding=false;charge=null
 const b=root.querySelector('#press')
 b?.classList.remove('held')
 if(type==='release'){
   send('release',{held:ms})
   thrown={value:powerAt(ms),at:Date.now(),v:s.v}
   paintForce(thrown.value,'released')
   if(b){b.classList.add('thrown');b.disabled=true;pressText('Lançando…')}
 }else{
   send('cancel')
   paintForce(null,'idle')
   if(b)pressText(b.getAttribute('aria-label')||'Segure para lançar')
 }
}
// O soltar é ouvido na janela: funciona mesmo se o botão foi recriado ou o dedo saiu dele.
window.addEventListener('pointerup',e=>{if(holding&&e.pointerId===charge.pointer)endHold('release')},true)
window.addEventListener('pointercancel',e=>{if(holding&&e.pointerId===charge.pointer)endHold('cancel')},true)
function throwButton(b,a,stack){
 b.id='press';b.className='';b.onclick=null
 const icon=element('ico',b,'span');svg('dado',icon)
 b.setAttribute('aria-label',a.label)
 // Espaço reservado: o medidor existe desde o repouso, então nada pula ao segurar.
 const m=element('forceMeter');b.before(m)
 m.setAttribute('role','meter');m.setAttribute('aria-label','Força do lançamento');m.setAttribute('aria-valuemin','0');m.setAttribute('aria-valuemax','100')
 const top=element('fmHead',m);put('span','',top);put('b','',top);put('em','',top)
 element('fmThumb',element('fmTrack',m),'span')
 const zones=element('fmZones',m);for(const z of ['◀ Curto','Sorte','Longo ▶'])put('span',z,zones)
 b.onpointerdown=e=>beginHold(b,e)
 b.onlostpointercapture=e=>{if(holding&&e.pointerId===charge?.pointer&&b.isConnected)try{b.setPointerCapture(e.pointerId)}catch{}}
 b.oncontextmenu=e=>e.preventDefault()
 if(thrown&&(thrown.v!==s.v||Date.now()-thrown.at>4000))thrown=null
 if(holding){
   // Novo estado no meio do toque: continua de onde estava, sem zerar.
   b.classList.add('held')
   try{b.setPointerCapture(charge.pointer)}catch{}
   const v=powerAt(performance.now()-charge.start)
   paintForce(v,v>=.9?'full':'charging');b.firstChild.nodeValue=v>=.9?'Solte agora!':'Solte para lançar!'
 }else if(thrown){
   paintForce(thrown.value,'released')
   b.classList.add('thrown');b.disabled=true;b.firstChild.nodeValue='Lançando…'
 }else paintForce(null,'idle')
}

// ---------- Imóveis ----------
function line(parent,title,value,t,n){
 const row=element('line'+(t&&t.level===n?' active':''),parent)
 if(t)house(t,row,n)
 put('span',title,row);put('b',value,row)
 return row
}
function deed(t,manage=true,parent=root){
 const a=element('paper',parent)
 return fillDeed(a,t,manage)
}
function fillDeed(a,t,manage){
 a.style.setProperty('--tone',tones[Math.floor(t.i/5)])
 const body=element('paperBody',a)
 put('h2',t.group+' · '+t.name,body)
 const top=element('flex',body)
 house(t,top)
 const info=put('div','',top)
 put('b',t.label,info);put('small',t.ownerName+' · '+brl(t.price),info)
 put('strong','Aluguel '+brl(t.rent),info)
 put('small',t.invader?'Invadido · '+t.invader+' recebe metade do aluguel. '+remainingRaid(t)+'.':t.loan?'Hipotecado · Sem aluguel':'Obra '+brl(t.cost),body)
 const more=put('details','',body)
 put('summary','Aluguéis e reformas',more)
 line(more,'Original',brl(t.base))
 t.rents.forEach((r,n)=>line(more,n?'Obra '+n:'Conjunto completo',brl(r),t,n))
 line(more,t.loan?'Resgate':'Hipoteca',brl(t.credit))
 // Fase 5: com as ações no detalhe, o próprio imóvel abre o detalhe ("Ver ações"); sem elas, o botão antigo.
 if(manage&&s.acoes?.[t.i]&&[t.owner,t.tenant].includes(s.me))button('Ver ações',()=>{tab=1;expanded=t.i;draw();scrollTo(0,0)},false,body,true)
 else if(manage&&s.manage&&[t.owner,t.tenant].includes(s.me))button(t.invader?'Negociar imóvel':'Gerenciar imóvel',()=>{tab=0;expanded=null;send(t.invader?'agreement':'manage',{lot:t.i})},false,body,true)
 return a
}
function atlas(){
 head({mode:'mini',title:'Mapa de Brasília',sub:'Toque em uma parada para ver detalhes'})
 const t=s.map[spot??s.pos]
 const box=card(),grid=element('atlas',box)
 const center=element('heart',grid)
 put('small','PARADA '+(t.i+1)+' / 20',center);put('b',t.name,center)
 put('strong',t.price?t.ownerName+' · '+brl(t.owner!=null?t.rent:t.price):'★',center)
 if(t.here.length)put('span','Aqui · '+t.here.join(' · '),center)
 s.map.forEach((a,i)=>{
   const side=Math.floor(i/5),[x,y]=[[i,0],[5,i-5],[15-i,5],[0,20-i]][side]
   const b=put('button','',grid);b.type='button';b.onclick=()=>{spot=i;draw()}
   b.style.gridArea=(y+1)+'/'+(x+1);b.style.setProperty('--tone',tones[side])
   b.setAttribute('aria-label',a.name+' · '+(i+1))
   if(a.price){b.classList.add('land');house(a,b)}else b.textContent=symbols[a.kind]||'✦'
   if(t===a){b.classList.add('picked');b.setAttribute('aria-pressed','true')}
   if(a.here.length)b.classList.add('here')
 })
 if(t.price)deed(t)
 else{const c=card();scene(t,t.here.length?t.here.join(' · '):'Toque em uma parada para explorar.',c)}
 const c=card();const b=button('Voltar ao meu personagem',()=>{spot=s.pos;draw()},false,c);b.classList.add('ghost')
}
function asset(parent,t,fn,sub,val,valSub,chev=true){
 const el=put(fn?'button':'div','',parent)
 el.className='asset';if(fn){el.type='button';el.onclick=fn}
 el.style.setProperty('--tone',tones[Math.floor(t.i/5)])
 house(t,el)
 const info=element('txt',el)
 put('b',t.name,info)
 const line=put('small','',info);element('tag',line,'span',t.group);line.append(sub)
 const v=element('val',el,'div',val);if(valSub)put('small',valSub,v)
 if(chev&&fn)svg('seta',el,'i chev')
 return el
}
function familyBoard(){
 head({mode:'mini',title:'Imóveis',sub:'Quadro de todos os jogadores'})
 const groups=tones.map((_,side)=>s.map.filter(t=>t.price&&Math.floor(t.i/5)===side))
 const family=[...s.family].sort((a,b)=>Number(b.id===s.me)-Number(a.id===s.me))
 const box=card();put('h2','Quadro da família',box)
 const frame=element('familyBoard',box),top=element('familyHead',frame)
 put('b','Jogador',top)
 groups.forEach((pair,i)=>put('b',pair[0].group,top).style.background=tones[i])
 const badges=new Set()
 for(const p of family){
   const row=element('familyRow',frame)
   const player=element('familyName',row)
   portrait(p.id,player)
   put('b',p.id===s.me?'Você':p.name,player)
   if(p.out){row.classList.add('out');put('small','Eliminado',player)}
   groups.forEach((pair,i)=>{
     const complete=pair.every(t=>t.owner===p.id&&!t.loan&&!t.invader)
     const slots=element('familyPair'+(complete?' complete':''),row)
     slots.style.setProperty('--tone',tones[i])
     for(const t of pair){
       const slot=element('familySlot',slots)
       if(t.owner!==p.id)continue // invadido fica só na carteira do dono
       house(t,slot)
       const mark=t.loan?'H':t.invader?'!':''
       if(mark){badges.add(mark);put('em',mark,slot)}
       if(t.level)put('b',t.level,slot)
       slot.setAttribute('aria-label',t.name+' · '+t.label+' · '+brl(t.rent))
     }
   })
 }
 const marks=['★ Fundo dourado indica conjunto completo']
 if(s.map.some(t=>t.level))marks.push('Números indicam reformas')
 for(const k of badges)marks.push({'H':'H Hipoteca','!':'! Invadido','½':'½ Renda do invasor'}[k])
 element('legend',box,'small',marks.join(' · '))
 const missing=groups.filter(pair=>pair.filter(t=>t.owner===s.me).length===1)
 if(missing.length&&!s.out){
   for(const pair of missing){
     const other=pair.find(t=>t.owner!==s.me)
     const c=card();put('h2','Falta 1 carta · '+other.group,c)
     for(const t of pair){
       const row=element('familyLot',c)
       house(t,row)
       const copy=element('txt',row)
       put('b',t.name,copy)
       put('small',t.loan?'Hipotecado':t.invader?t.invader+' recebe '+brl(t.rent):t.owner==null?brl(t.price):'Aluguel '+brl(t.rent),copy)
       if(t.invader)put('small',remainingRaid(t),copy)
       const person=element('familyName',row)
       if(t.owner!=null)portrait(t.owner,person)
       put('b',t.owner===s.me?'Você':t.ownerName,person)
     }
     if(s.tradeIds?.includes(other.owner)){
       const deal=button('Negociar '+other.name+' com '+other.ownerName,()=>send('trade',{id:other.owner}),false,c,true)
       deal.classList.add('missingTrade');deal.style.marginTop='10px'
       svg('trocar',deal).style.order='-1'
     }
   }
   if(!s.tradeIds?.length&&missing.some(pair=>pair.every(t=>t.owner!=null)))banner('info','ajuda','Negocie na sua vez, antes de lançar ou ao encerrar o turno.')
 }
 inventory()
 const c=card();const back=button('Voltar à partida',()=>{tab=0;draw();scrollTo(0,0)},false,c)
 back.classList.add('backFromBoard','ghost')
}
function inventory(){
 const owned=s.map.filter(t=>t.owner===s.me),occupied=s.map.filter(t=>t.tenant===s.me)
 const box=card();const title=put('h2','Meus imóveis',box)
 if(Number.isFinite(s.worth))element('more secret',title,'span','Patrimônio '+brl(s.worth))
 if(!owned.length&&!occupied.length){
   scene(s.map[s.pos],'Sua posição',box)
   put('p','Você ainda não comprou imóveis.',box)
   const b=button('Explorar mapa',()=>{tab=2;draw()},false,box);b.style.marginTop='12px'
   return
 }
 const list=element('list',box)
 for(const t of [...owned,...occupied]){
   const b=asset(list,t,()=>{expanded=t.i;draw();scrollTo(0,0)},t.invader?t.tenant===s.me?'Você recebe metade':'Invadido por '+t.invader:t.loan?'Hipotecado':t.label,t.loan?'Hipoteca':t.invader&&t.owner===s.me?'Sem renda':brl(t.rent),t.loan||t.invader&&t.owner===s.me?'':'aluguel')
   if(t.invader)put('small',remainingRaid(t),b.querySelector('.txt'))
 }
 if(occupied.length)put('small','Os imóveis invadidos geram renda, mas continuam no patrimônio do dono.',box)
}
// Fase 5: ações direto no detalhe do imóvel (prévia aprovada em revisoes/previa-imovel-acoes).
// Contrato da TV (lógica): s.acoes[lote]={vez,saldo,shield,defesa,aluguel,aluguelProximo,acoes:[{id,titulo,sub,valor,ativo,motivo}]}.
// Comandos: lotAction {lot,id,n}, lotOpen {lot} (dica de hipoteca), dicaOk. Retorno por 6 s em s.lotResult
// {n,lot,id,ok,titulo,valor,aluguel} ou {n,lot,id,ok:false,motivo}. Sem s.acoes, volta o botão antigo "Gerenciar imóvel".
const iconeAcao={build:'martelo',loan:'moeda',redeem:'cadeado',agreement:'trocar',guard:'escudo'}
let confirmarAcao=null,vistoLot=null,pedidoAcao=0,acaoEm=-1e9
function acoesDe(t){
 const a=s.acoes?.[t.i]
 if(!a||!Array.isArray(a.acoes))return null
 const lista=a.acoes.map(x=>({...x}))
 // A proteção é só uma linha de status (no celular ela é escolhida na Noite).
 if(t.owner===s.me&&!t.loan&&!t.invader)
   lista.push(a.shield?{id:'guard',titulo:'Alarme 90% ativo',sub:'Vale na próxima Noite',status:true,ok:true}:{id:'guard',titulo:a.defesa!=null?'Defesa '+a.defesa+'%':'Proteção',sub:'Proteção é escolhida na Noite',status:true})
 return {lista,vez:!!a.vez,saldo:a.saldo??s.cash}
}
function tocarAcao(t,a){
 if(a.id==='loan'||a.id==='redeem'){confirmarAcao={lot:t.i,id:a.id};return draw()}
 if(a.id==='agreement'){tab=0;expanded=null;send('agreement',{lot:t.i});return draw()}
 send('lotAction',{lot:t.i,id:a.id});pedidoAcao=n;acaoEm=performance.now()
}
function linhaAcao(parent,a,info,t){
 const el=put(a.status?'div':'button','',parent)
 el.className='acao '+(a.status?'status'+(a.ok?' ok':''):!info.vez?'espera':a.ativo?'pronta':'off')
 if(!a.status){el.type='button';el.disabled=!info.vez||!a.ativo;el.onclick=()=>tocarAcao(t,a)}
 const ico=element('ico',el,'span');svg(iconeAcao[a.id]||'casa',ico)
 const txt=element('txt',el);put('b',a.titulo,txt)
 // Na sua vez, a ação bloqueada mostra só o motivo curto; fora da vez, o subtítulo normal.
 if(info.vez&&!a.ativo&&a.motivo)element('motivo',txt,'small',a.motivo)
 else if(a.sub)put('small',a.sub,txt)
 if(a.valor!=null&&!(info.vez&&!a.ativo&&a.motivo==='Nível máximo'))element('val secret'+(a.valor>0?' plus':''),el,'div',(a.valor>0?'+':'')+brl(a.valor))
 else if(a.id==='agreement')svg('seta',el,'i chev')
 return el
}
function sorteioTela(o){
 // Sai sozinho no fim (ate), mesmo que a TV não mande estado novo.
 clearTimeout(sorteioTela.t);if(o.ate)sorteioTela.t=setTimeout(()=>{if(s.sorteio===o){delete s.sorteio;draw()}},Math.max(0,o.ate-Date.now())+200)
 head({title:'Olá, '+s.name,sub:'A partida vai começar',face:s.me})
 const box=card(root,'sorteioCel'),lugar=o.lugar+'º'
 element('sorteioFita',box,'span','Sorteio da ordem')
 element('sorteioLugar'+(o.lugar===1?' primeiro':''),box,'strong',lugar)
 const t=put('h1','Você joga em '+lugar,box)
 if(o.total)put('small',o.lugar===1?'Você começa a partida!':'de '+o.total+' jogadores',box)
}
// ================= Cidade Dorme no celular =================
// Prévias aprovadas em 24/12 (revisoes/cidade-dorme/previa/celular); contrato em revisoes/cidade-dorme/contrato.md.
// De longe, todos os celulares parecem iguais: mesmo cartão do papel, mesma grade à noite e o mesmo rodapé
// "Confirmado · Mudar" depois de confirmar. O papel só aparece enquanto o dedo segura. Com olheTv, só "Olhe para a TV".
const cdNomes=['Claudiano','Fernanda','Glauciane','Rogério','Samara','Vovó Josefa','Victor','Nataly','Ricardo'];cdNomes[99]='Cristina'
const cdGeneroF=new Set([1,2,4,5,7])
const cdNomeDe=id=>s.cd?.jogadores?.find(j=>j.id===id)?.nome??pnCache[id]?.nome??cdNomes[id]??'?'
const cdEu=()=>s.cd?.eu?.id??s.me
const cdNome=id=>id===cdEu()?'Você':cdNomeDe(id)
const cdCurto=id=>id===cdEu()?'Você':cdNomeDe(id).replace('Vovó ','Vó ')
const cdA=id=>cdGeneroF.has(id)?'a':'o'
const CD_SVG={"assassino":"<path d=\"M50 9C28 9 17 30 17 53l-4 39h74l-4-39C83 30 72 9 50 9z\" fill=\"#1b0b30\" stroke=\"#ff6b7f\" stroke-width=\"2.5\"/><ellipse cx=\"50\" cy=\"53\" rx=\"18\" ry=\"22\" fill=\"#05020c\"/><ellipse cx=\"42\" cy=\"51\" rx=\"4.2\" ry=\"2.4\" fill=\"#ff3b5c\"/><ellipse cx=\"58\" cy=\"51\" rx=\"4.2\" ry=\"2.4\" fill=\"#ff3b5c\"/><path d=\"M68 79 92 55l3.4 3.4-24 24z\" fill=\"#e6ecff\"/><path d=\"M64 74l11 11\" stroke=\"#ffd23f\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M68 81l-7 7\" stroke=\"#7a4420\" stroke-width=\"6\" stroke-linecap=\"round\"/>","detetive":"<path d=\"M60 64l24 24\" stroke=\"#8a5a2b\" stroke-width=\"11\" stroke-linecap=\"round\"/><circle cx=\"43\" cy=\"45\" r=\"25\" fill=\"#bff3ff33\" stroke=\"#fff\" stroke-width=\"7\"/><g fill=\"none\" stroke=\"#6ee7ff\" stroke-width=\"2.6\" stroke-linecap=\"round\"><path d=\"M33 52c-2-9 3-17 11-17s12 6 11 14\"/><path d=\"M38 56c-2-6 0-14 6-14s8 5 7 11\"/><path d=\"M43 60c-1-4 0-10 2-10s3 4 2 8\"/><path d=\"M29 44c3-10 10-14 17-13\"/><path d=\"M52 57c2-4 3-8 3-11\"/></g>","anjo":"<ellipse cx=\"50\" cy=\"16\" rx=\"15\" ry=\"4.6\" fill=\"none\" stroke=\"#ffd23f\" stroke-width=\"4.5\"/><path d=\"M45 50C31 30 9 33 6 50c8 0 4 10 14 12-3 7 7 12 15 8 5-4 9-10 10-20z\" fill=\"#fff\"/><path d=\"M55 50c14-20 36-17 39 0-8 0-4 10-14 12 3 7-7 12-15 8-5-4-9-10-10-20z\" fill=\"#fff\"/><path d=\"M38 86l6-38h12l6 38z\" fill=\"#fff6d8\"/><rect x=\"47\" y=\"55\" width=\"6\" height=\"16\" rx=\"1\" fill=\"#e8344e\"/><rect x=\"42\" y=\"60\" width=\"16\" height=\"6\" rx=\"1\" fill=\"#e8344e\"/><circle cx=\"50\" cy=\"35\" r=\"9\" fill=\"#ffd9b8\"/>","inocente":"<path d=\"M8 88h84\" stroke=\"#5fe0a0\" stroke-width=\"3\" stroke-linecap=\"round\"/><g fill=\"#cfd2ea\"><rect x=\"20\" y=\"68\" width=\"5\" height=\"20\"/><rect x=\"37\" y=\"68\" width=\"5\" height=\"20\"/><rect x=\"58\" y=\"68\" width=\"5\" height=\"20\"/><rect x=\"75\" y=\"68\" width=\"5\" height=\"20\"/></g><rect x=\"13\" y=\"28\" width=\"74\" height=\"41\" rx=\"3\" fill=\"#eef0fb\"/><g fill=\"#ffd23f\"><rect x=\"19\" y=\"34\" width=\"9\" height=\"7\"/><rect x=\"33\" y=\"34\" width=\"9\" height=\"7\"/><rect x=\"61\" y=\"34\" width=\"9\" height=\"7\"/><rect x=\"47\" y=\"45\" width=\"9\" height=\"7\"/><rect x=\"75\" y=\"45\" width=\"6\" height=\"7\"/><rect x=\"19\" y=\"56\" width=\"9\" height=\"7\"/><rect x=\"61\" y=\"56\" width=\"9\" height=\"7\"/></g><g fill=\"#3a2a7a\"><rect x=\"47\" y=\"34\" width=\"9\" height=\"7\"/><rect x=\"75\" y=\"34\" width=\"6\" height=\"7\"/><rect x=\"19\" y=\"45\" width=\"9\" height=\"7\"/><rect x=\"33\" y=\"45\" width=\"9\" height=\"7\"/><rect x=\"61\" y=\"45\" width=\"9\" height=\"7\"/><rect x=\"33\" y=\"56\" width=\"9\" height=\"7\"/><rect x=\"47\" y=\"56\" width=\"9\" height=\"7\"/><rect x=\"75\" y=\"56\" width=\"6\" height=\"7\"/></g><path d=\"M50 12l2.6 6 6.4.4-5 4 1.7 6.3L50 25l-5.7 3.7 1.7-6.3-5-4 6.4-.4z\" fill=\"#ffd23f\"/>"} // gerado de src/js/cidade-dorme-tela.js por revisoes/cidade-dorme/final/celular/gerar-icones-celular.cjs
const CD_PAPEL={
 assassino:['Assassino','Escolhe uma vítima à noite. Não seja descoberto.','Age pelas quadras de Brasília'],
 detetive:['Detetive','Investiga uma pessoa a cada noite e descobre se é assassino.','Polícia Civil do DF','pcdf'],
 anjo:['Anjo','Socorre uma pessoa à noite. Pode se escolher também.','Socorrista do SAMU-DF'],
 inocente:['Inocente','Descobre o assassino de dia e vota pela prisão dele.','Morador da superquadra']
}
const CD_LINHA={matar:'Quem será a vítima?',proteger:'Quem o SAMU socorre esta noite?',investigar:'Quem a PCDF investiga?',palpite:'Quem será a próxima vítima?',suspeitar:'Quem será a próxima vítima?'}
const CD_CINEMA={anoitecer:['Anoitecer','Brasília dorme',true],amanhecer:['Amanhecer','Brasília acorda'],relato:['Noite','Brasília dorme',true],resultado:['Resultado','Votação']}
const CD_OLHO='<svg viewBox="0 0 24 24"><path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.5"/><path d="M4 4l16 16"/></svg>'
const CD_DEDO='<svg viewBox="0 0 24 24"><path d="M9 11V5a1.5 1.5 0 0 1 3 0v5M12 10V8.5a1.5 1.5 0 0 1 3 0V11M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.5A5.5 5.5 0 0 1 6 17l-1.6-3a1.4 1.4 0 0 1 2.3-1.5L9 15"/></svg>'
let cdSegura=false,cdVoto=null,cdVotoMudar=false,cdVotoChave=''
const cdChave=c=>[c.fase,c.etapa,c.rodada,c.olheTv,c.pausado,c.eu?.vivo,c.acao?.confirmado,c.acao?.travado,c.voto?.meu!=null,c.voto?.confirmado,cdVotoMudar,!!c.fim,cdSegura].join('/')
function cdIcone(papel,parent,cls='cdIc'){
 const i=element(cls,parent,'span');i.setAttribute('aria-hidden','true')
 i.innerHTML='<svg viewBox="0 0 100 100">'+(CD_SVG[papel]||'')+'</svg>';return i
}
function cdSvg(html,parent,cls){const e=element(cls,parent,'span');e.innerHTML=html;return e}
function cdEnviar(acao,extra={}){const c=s.cd;if(c)send('cd',{acao,fase:c.fase,rodada:c.rodada,...extra})}
function cdHead(c,{title,sub,noite=false}={}){
 head({mode:'top cdModo'+(noite?' cdNoite':''),title,sub,face:cdEu()})
}
function cdBotaoOk(parent,label='Confirmado'){const b=button(label,null,true,parent);b.classList.add('cdFeitoBtn');b.prepend(svg('ok',b));return b}
function cidadeDorme(c){
 const eu=c.eu||{}
 if(c.fim)return cdFim(c)
 if(c.pausado){cdHead(c,{title:'Partida pausada',sub:'Cidade Dorme',relogio:false});const b=card(root,'cdEspera');put('h1','Partida pausada',b);return put('p','Acompanhe na TV.',b)}
 // Cinemáticas: nada de resultado no celular até a cena acabar.
 if(c.olheTv)return cdOlheTv(c)
 if(!eu.vivo&&(c.fase==='noite'||c.fase==='discussao'||c.fase==='votacao'))return cdEspectador(c)
 if(c.fase==='papeis')return cdPapel(c)
 if(c.fase==='noite'){
   // Noite em 1 passo: cada papel vai direto para a sua ação; o inocente escolhe o seu suspeito. Decisão do usuário, 25/12.
   const a=c.acao||{}
   if(a.travado||a.confirmado&&!c.parceiro)return cdFeito(c)
   return cdGrade(c)
 }
 if(c.fase==='relato')return cdRelato(c)
 if(c.fase==='discussao')return cdDiscussao(c)
 if(c.fase==='votacao')return c.voto?.votos?cdVotoAoVivo(c):c.voto?.meu!=null&&!cdVotoMudar?cdVotoFeito(c):cdVotar(c)
 if(c.fase==='resultado')return cdResultado(c)
 return cdOlheTv(c)
}
function cdOlheTv(c){
 const [title,sub,noite]=CD_CINEMA[c.fase]||['Cidade Dorme','Brasília']
 cdHead(c,{title,sub,noite,relogio:false})
 const box=card(root,'cdEspera cdTv')
 cdSvg('<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',box,'cdOk')
 put('h1','Olhe para a TV',box);put('p','O resultado aparece aqui depois.',box)
}
// Papel: só aparece enquanto o dedo segura; ao soltar pela primeira vez, avisa a TV (visto).
addEventListener('pointerup',()=>cdSoltar());addEventListener('pointercancel',()=>cdSoltar());addEventListener('blur',()=>cdSoltar())
function cdSoltar(){
 if(!cdSegura)return
 cdSegura=false
 if(s.cd?.fase==='papeis'&&!s.cd.eu?.visto)cdEnviar('visto')
 if(s.cd)draw()
}
function cdSegurar(e){if(!s.cd||cdSegura||e.button>0)return;e.preventDefault();cdSegura=true;draw()}
function cdSeguravel(el){el.addEventListener('pointerdown',cdSegurar);el.addEventListener('contextmenu',e=>e.preventDefault())}
function cdPapel(c){
 cdHead(c,{title:'Seu papel',sub:'Só você vê'})
 const p=c.eu.papel,ver=cdSegura&&CD_PAPEL[p]
 const box=element('cdPapel'+(ver?'':' oculto'));cdSeguravel(box)
 put('span',ver?'Você é':'Brasília dorme',box).className='cdRotulo'
 if(ver)cdIcone(p,element('cdEmblema',box));else cdSvg(CD_OLHO,element('cdEmblema',box),'cdOlho')
 put('h1',ver?ver[0]:'Papel escondido',box)
 const org=element('cdOrgao',box,'span');if(ver&&ver[3])logoEm(ver[3],org);put('span',ver?ver[2]:'Cidade Dorme',org)
 put('p',ver?ver[1]:'Cubra a tela e segure para ver.',box).className='cdMissao'
 // Parceiro: na fase de papéis vem pelos jogadores (papel do outro assassino); à noite, por c.parceiro.
 const socio=p==='assassino'?c.parceiro?.id??(c.jogadores||[]).find(j=>j.papel==='assassino'&&j.id!==c.eu.id)?.id:null
 if(ver&&socio!=null){const pa=element('cdParceiro',box);portrait(socio,pa);put('span','Seu parceiro: '+cdNomeDe(socio),pa)}
 const seg=element('cdSegure',box,'small');cdSvg(CD_DEDO,seg,'');put('span',ver?'Solte para esconder':'Segure para ver',seg)
 const f=footer();const b=button(ver?'Segurando…':'Segure para ver seu papel',null,false,f);b.classList.add('primary','cdSegurar');cdSeguravel(b)
 put('small',c.eu.visto?'Pronto. Espere a noite começar.':'Soltou, o papel some de novo.',f)
}
function cdGrade(c){
 const a=c.acao||{},parceiro=c.eu.papel==='assassino'?c.parceiro:null
 cdHead(c,{title:'Noite '+c.rodada,sub:'Brasília dorme',noite:true})
 // Inocente (palpite/suspeitar): "Seu suspeito", guardado só para a pessoa. Os outros papéis vão direto para a própria ação.
 const inocente=a.tipo==='suspeito'||a.tipo==='palpite'||a.tipo==='suspeitar'
 const box=card(root,'cdEscolha');put('h1',inocente?'Seu suspeito':'Escolha alguém',box);put('p',inocente?'Quem você acha que é o assassino?':CD_LINHA[a.tipo]||'',box).className='cdSub'
 const grade=element('cdGrade',box)
 const vivos=(c.jogadores||[]).filter(j=>j.vivo).map(j=>j.id)
 const ids=vivos.filter(id=>(a.alvos||[]).includes(id)||(a.proibidos||[]).includes(id)||parceiro&&id===parceiro.id)
 for(const id of ids){
   const socio=parceiro&&id===parceiro.id,proibido=socio||!(a.alvos||[]).includes(id)||(a.proibidos||[]).includes(id)
   const b=element('cdAlvo'+(a.escolha===id?' sel':'')+(proibido?' off':''),grade,'button');b.type='button'
   b.disabled=proibido||a.confirmado&&!parceiro
   if(parceiro&&parceiro.escolha===id){const m=element('cdMarca',b,'span');portrait(parceiro.id,m)}
   portrait(id,b)
   if(socio)put('span','Parceiro',b).className='cdTag'
   else if(proibido)put('span',a.tipo==='proteger'?'Ontem':'Já foi',b).className='cdTag'
   put('b',cdCurto(id),b)
   b.onclick=()=>{if(!proibido&&a.escolha!==id)cdEnviar('escolher',{alvo:id})}
 }
 // Uma linha de aviso para todos os papéis: o cartão tem a mesma altura em qualquer celular.
 const dif=parceiro&&a.escolha!=null&&parceiro.escolha!=null&&a.escolha!==parceiro.escolha
 const av=element('cdAviso'+(dif?' alerta':''),box)
 if(parceiro){
   portrait(parceiro.id,av);const t=element('',av,'span'),nome=cdNomeDe(parceiro.id)
   if(dif){put('b','Combinem a mesma vítima',t);put('small',nome+' está em '+cdNomeDe(parceiro.escolha),t)}
   else if(a.confirmado){put('b','Aguardando '+nome+' confirmar',t);put('small','Vocês dois estão em '+cdNomeDe(a.escolha),t)}
   else if(parceiro.escolha!=null){put('b',nome+(parceiro.confirmado?' confirmou ':' está em ')+cdNomeDe(parceiro.escolha),t);put('small','Só há morte se os dois confirmarem a mesma pessoa.',t)}
   else{put('b',nome+' ainda não escolheu',t);put('small','Só há morte se os dois confirmarem a mesma pessoa.',t)}
 }else{
   const ontem=a.tipo==='proteger'&&a.proibidos?.length
   put('span',ontem?'Ontem você protegeu '+cdNome(a.proibidos[0])+'. Hoje não pode.':a.tipo==='investigar'?'O resultado aparece só para você.':inocente?'Só você vê sua escolha.':'Sem escolha no prazo, você perde a vez.',av)
 }
 const f=footer()
 if(a.confirmado)return cdConfirmadoMudar(f,c)
 const pode=!!a.podeConfirmar&&a.escolha!=null
 const b=button('Confirmar'+(pode?' · '+cdCurto(a.escolha):''),()=>cdEnviar('confirmar',{alvo:a.escolha}),!pode,f);b.classList.add('primary')
 if(pode){const f=portrait(a.escolha,b);f.classList.add('cdMini');b.prepend(f)}
 put('small',parceiro?'Só há morte se os dois confirmarem a mesma pessoa.':'Todos escolhem ao mesmo tempo.',f)
}
function cdConfirmadoMudar(f,c,nota=true){
 const a=c.acao||{},row=element('btnRow',f)
 cdBotaoOk(row)
 // Só o acordo dos assassinos trava; os outros papéis podem mudar até a noite acabar.
 const travou=c.eu.papel==='assassino'&&!!a.travado
 const m=button('Mudar',()=>cdEnviar('desfazer'),travou,row);m.classList.add('ghost')
 if(nota)put('small',a.travado&&c.eu.papel==='assassino'?'Vítima escolhida. Espere Brasília acordar.':c.parceiro?'Sem acordo até o fim do tempo, ninguém morre.':'Feche os olhos e espere Brasília acordar.',f)
}
function cdFeito(c){
 const a=c.acao||{}
 cdHead(c,{title:'Noite '+c.rodada,sub:'Brasília dorme',noite:true})
 const box=card(root,'cdEspera');svg('ok',element('cdOk',box,'span'))
 put('h1','Escolha feita',box);put('p','Feche os olhos e espere Brasília acordar.',box)
 const row=element('cdResultado'+(cdSegura?'':' oculto'),box);cdSeguravel(row)
 if(!cdSegura){cdSvg(CD_DEDO,row,'cdDedo');put('span','Segure para ver sua escolha',row)}
 else{
   if(a.escolha!=null)portrait(a.escolha,row)
   const t=element('',row,'span');put('b',a.escolha!=null?cdNomeDe(a.escolha):'—',t)
   const dupla=c.eu.papel==='assassino'&&a.travado&&c.parceiro
   put('small',dupla?'Os dois confirmaram':'Sua escolha',t)
   if(c.eu.papel==='assassino'&&a.travado)put('span','Vítima escolhida',row).className='cdVeredito sim'
 }
 cdConfirmadoMudar(footer(),c,false)
}
function cdRelato(c){
 cdHead(c,{title:'Dia '+c.rodada,sub:'Brasília acorda',relogio:false})
 const r=c.relato||{},box=card(root,'cdMorte'),m=r.morte
 if(m){
   portrait(m.id,box)
   const onde=m.local?.texto?' '+m.local.texto:''
   put('h1',m.id===cdEu()?'Você foi encontrad'+(c.eu.genero==='f'?'a':'o')+onde:cdNomeDe(m.id)+' foi encontrad'+cdA(m.id)+onde,box)
   const era=element('cdEra',box);cdIcone(m.papel,era);put('span','Era '+(CD_PAPEL[m.papel]?.[0]||m.papel),era)
 }else{
   cdSvg('<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/></svg>',box,'cdSol')
   const s=typeof r.salvo==='object'&&r.salvo;put('h1','Ninguém morreu esta noite',box);if(s)put('p',s.id===cdEu()?'O anjo salvou você '+s.local.texto+'.':'O anjo salvou '+cdNomeDe(s.id)+' '+s.local.texto+'.',box)
 }
 put('small','A discussão começa em instantes.',footer())
}
// Anotações (25/12): quem a pessoa já marcou e quantas vezes; o Detetive vê também as investigações. Só enquanto segura.
function cdAnotacao(c,parent){
 const inv=c.eu.papel==='detetive'?c.investigacoes||[]:[],marcas=c.marcas||[]
 if(!cdSegura||!inv.length&&!marcas.length){
   const row=element('cdResultado'+(cdSegura?'':' oculto'),parent);cdSeguravel(row)
   if(!cdSegura){cdSvg(CD_DEDO,row,'cdDedo');return put('span','Segure para ver suas anotações',row)}
   const t=element('',row,'span');put('b','Nada anotado',t);return put('small','Siga a conversa',t)
 }
 const box=element('cdNotas'+(inv.length+marcas.length>4?' muitas':'')+(inv.length+marcas.length>7?' duas':''),parent);cdSeguravel(box)
 if(inv.length){
   put('div','Investigação da PCDF',box).className='tit';const l=element('lista inv',box)
   for(const x of inv){const r=element('lin',l);portrait(x.alvo,r);put('b',cdNomeDe(x.alvo),r);put('span',x.assassino?'É assassino':'Não é assassino',r).className='cdVeredito '+(x.assassino?'sim':'nao')}
 }
 if(marcas.length){
   put('div','Seus suspeitos',box).className='tit';const l=element('lista',box)
   for(const x of marcas){const r=element('lin'+(x.fora?' fora':''),l);portrait(x.id,r);const b=put('b',cdNomeDe(x.id),r);if(x.fora)put('small',inv.length+marcas.length>7?'Fora':'Fora do jogo',b);put('span',x.n+'×',r).className='vz'}
 }
}
function cdDiscussao(c){
 cdHead(c,{title:'Dia '+c.rodada,sub:'Discussão'})
 const box=card(root,'cdRelogio');put('span','Tempo para conversar',box).className='cdLbl'
 const ring=element('ring cdTempo',box);put('b','',ring)
 put('p','Votação ao fim do tempo ou quando todos estiverem prontos',box)
 cdAnotacao(c,box)
 const vivos=(c.jogadores||[]).filter(j=>j.vivo),ids=Array.isArray(c.prontosIds)?c.prontosIds:null
 const lista=card();const h=put('h2','Prontos para votar',lista);put('span',(ids?vivos.filter(j=>ids.includes(j.id)).length:c.prontos||0)+' de '+(ids?vivos.length:c.precisam||0),h).className='more'
 const v=element('cdVivos',lista)
 for(const j of vivos){const ok=ids?ids.includes(j.id):j.id===cdEu()&&c.pronto;const x=element('cdVivo'+(ok?' pronto':''),v);portrait(j.id,x);put('small',cdCurto(j.id),x)}
 const f=footer()
 if(c.pronto){const b=button('Pronto · toque para desfazer',()=>cdEnviar('despronto'),false,f);b.classList.add('cdFeitoBtn');b.prepend(svg('ok',b))}
 else{const b=button('Pronto para votar',()=>cdEnviar('pronto'),false,f);b.classList.add('gold')}
}
function cdVotar(c){
 const v=c.voto||{},chave=c.rodada+'/votacao'
 if(cdVotoChave!==chave){cdVotoChave=chave;cdVoto=null;cdVotoMudar=false}
 if(cdVoto==null&&v.meu!=null)cdVoto=v.meu
 cdHead(c,{title:'Dia '+c.rodada,sub:'Votação'})
 const box=card(root,'cdEscolha');put('h1','Quem é o assassino?',box);put('p','Ninguém vê o seu voto.',box).className='cdSub'
 const grade=element('cdGrade',box)
 for(const id of (v.alvos||[]).filter(x=>x!==cdEu())){
   const b=element('cdAlvo'+(cdVoto===id?' sel':'')+(id==='ninguem'?' ninguem':''),grade,'button');b.type='button'
   if(id==='ninguem')put('span','–',b).className='face'
   else portrait(id,b)
   put('b',id==='ninguem'?'Ninguém':cdCurto(id),b)
   b.onclick=()=>{cdVoto=id;draw()}
 }
 const f=footer()
 const b=button(cdVoto==null?'Votar':cdVoto==='ninguem'?'Votar em Ninguém':'Votar em '+cdNomeDe(cdVoto),()=>{cdVotoMudar=false;cdEnviar('votar',{alvo:cdVoto})},cdVoto==null,f);b.classList.add('primary')
 if(cdVoto!=null&&cdVoto!=='ninguem'){const f=portrait(cdVoto,b);f.classList.add('cdMini');b.prepend(f)}
 put('small','Empate: ninguém é preso.',f)
}
// Votação AO VIVO (prévia aprovada em 25/12): todos veem quem vota em quem. Tocar num rosto vota ou troca na hora
// (trocar desfaz a confirmação, na lógica); Confirmar fixa; Mudar tira a confirmação e mantém o voto. Fecha quando todos confirmam.
let cdVotoPend=null,cdVotoPendEm=0
function cdVotoAoVivo(c){
 const v=c.voto||{},chave=c.rodada+'/votacao',eu=cdEu()
 if(cdVotoChave!==chave){cdVotoChave=chave;cdVotoPend=null}
 // Sem resposta da TV em 2 s (comando recusado), volta a mostrar o voto que a TV conhece.
 if(cdVotoPend!=null&&(v.meu===cdVotoPend||Date.now()-cdVotoPendEm>2000))cdVotoPend=null
 const meu=cdVotoPend??v.meu??null,conf=!!v.confirmado&&cdVotoPend==null
 const votos={...v.votos};if(cdVotoPend!=null)votos[eu]={alvo:cdVotoPend,confirmado:false}
 cdHead(c,{title:'Dia '+c.rodada,sub:'Votação'})
 const box=card(root,'cdEscolha');put('h1','Quem é o assassino?',box);put('p','Todos veem os votos ao vivo.',box).className='cdSub'
 const grade=element('cdGrade cdAoVivo',box)
 const chaveId=x=>String(x)
 for(const id of (v.alvos||[]).filter(x=>x!==eu)){
  const b=element('cdAlvo'+(meu===id?' sel':'')+(id==='ninguem'?' ninguem':''),grade,'button');b.type='button'
  if(id==='ninguem')put('span','–',b).className='face'
  else portrait(id,b)
  put('b',id==='ninguem'?'Ninguém':cdCurto(id),b)
  const quem=Object.keys(votos).filter(k=>votos[k]&&chaveId(votos[k].alvo)===chaveId(id)).map(Number).sort((x,y)=>(y===eu)-(x===eu))
  const st=element('cdVotos',b,'span')
  for(const q of quem.slice(0,4)){const p=portrait(q,st);if(q===eu)p.classList.add('meu');if(votos[q].confirmado)p.classList.add('ok')}
  if(quem.length>4)element('mais',st,'span','+'+(quem.length-4))
  if(quem.length)element('cdN',b,'span',String(quem.length))
  b.onclick=()=>{if(meu===id)return;cdVotoPend=id;cdVotoPendEm=Date.now();cdEnviar('votar',{alvo:id});draw()}
 }
 const f=footer(),total=v.total||0,feitos=v.confirmaram||0
 if(conf){
  const row=element('btnRow',f);cdBotaoOk(row)
  const m=button('Mudar',()=>cdEnviar('desfazer'),false,row);m.classList.add('ghost')
  element('cdConf',f,'span',feitos+' de '+total+' confirmaram')
 }else{
  const b=button(meu==null?'Confirmar voto':meu==='ninguem'?'Confirmar · Ninguém':'Confirmar · '+cdNomeDe(meu),()=>cdEnviar('confirmar'),meu==null||cdVotoPend!=null,f);b.classList.add('primary')
  if(meu!=null&&meu!=='ninguem'){const p=portrait(meu,b);p.classList.add('cdMini');b.prepend(p)}
  put('small',(meu==null?'Toque em alguém para votar. ':'Pode mudar até todos confirmarem. ')+feitos+' de '+total+' confirmaram.',f)
 }
}
function cdVotoFeito(c){
 const v=c.voto||{}
 cdHead(c,{title:'Dia '+c.rodada,sub:'Votação'})
 const box=card(root,'cdEspera');svg('ok',element('cdOk',box,'span'))
 put('h1','Voto registrado',box);const falta=(v.total||0)-(v.votaram||0)
 put('p',falta>0?(falta===1?'Falta 1 pessoa votar.':'Faltam '+falta+' pessoas votarem.'):'Todos votaram.',box)
 const row=element('cdResultado',box);if(v.meu!=='ninguem')portrait(v.meu,row)
 const t=element('',row,'span');put('b',v.meu==='ninguem'?'Ninguém':cdNomeDe(v.meu),t);put('small','Seu voto',t)
 const f=footer(),row2=element('btnRow',f);cdBotaoOk(row2)
 const m=button('Mudar',()=>{cdVotoMudar=true;draw()},false,row2);m.classList.add('ghost')
 put('small','O resultado aparece na TV.',f)
}
function cdResultado(c){
 cdHead(c,{title:'Dia '+c.rodada,sub:'Resultado',relogio:false})
 const r=c.resultado||{},box=card(root,'cdMorte')
 if(r.preso!=null&&!r.empate&&!r.ninguem){
   portrait(r.preso,box);put('h1',(r.preso===cdEu()?'Você':cdNomeDe(r.preso))+' recebeu voz de prisão',box)
   const era=element('cdEra',box);cdIcone(r.papel,era);put('span','Era '+(CD_PAPEL[r.papel]?.[0]||r.papel),era)
   put('p','Prisão decretada pelo TJDFT',box)
 }else{
   cdSvg('<svg viewBox="0 0 24 24"><path d="M6 12h12"/></svg>',box,'cdSol')
   put('h1','Ninguém é preso',box);put('p',r.empate?'A votação empatou.':'A maioria votou em Ninguém.',box)
 }
}
function cdListaPapeis(parent,papeis,{riscar=true}={}){
 const js=s.cd?.jogadores||Object.keys(papeis).map(id=>({id:+id,vivo:true}))
 for(const j of js){
   const p=papeis[j.id]??j.papel,morto=riscar&&!j.vivo
   const row=element('row cdPapelRow'+(morto?' morto':''),parent)
   portrait(j.id,row);const t=element('txt',row,'span');put('b',cdNome(j.id),t);if(morto)put('small','Fora',t)
   if(p){const chip=element('cdChip '+p,row,'span');cdIcone(p,chip);put('span',CD_PAPEL[p]?.[0]||p,chip)}
 }
}
function cdEspectador(c){
 cdHead(c,{title:'Você morreu',sub:'Fique em silêncio',noite:c.fase==='noite'})
 const fx=element('cdFaixaMorto');cdSvg('<svg viewBox="0 0 24 24"><path d="M6 20V10a6 6 0 0 1 12 0v10l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 20z"/><path d="M10 10h.01M14 10h.01"/></svg>',fx,'')
 put('span','Agora você só assiste. Não conte nada para os vivos.',fx)
 const box=card(root,'cdPapeis');const h=put('h2','Papéis de todos',box);put('span','só para quem saiu',h).className='more'
 cdListaPapeis(box,c.espectador?.papeis||{})
}
function cdFim(c){
 const f=c.fim,venci=f.venci
 cdHead(c,{title:'Fim da partida',sub:'Cidade Dorme',relogio:false})
 const pl=f.placar?.ranking?.length?f.placar:null
 const hero=card(root,'cdFimHero'+(venci?'':' perdeu')+(pl?' compacto':'')),co=element('cdCoroa',hero,'span')
 if(f.vencedor==='inocentes')co.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z"/></svg>';else cdIcone('assassino',co)
 const ht=pl?element('',hero):hero
 put('h1',f.vencedor==='inocentes'?'Brasília está segura!':'Os assassinos venceram!',ht);put('span',venci?'Você venceu':'Você perdeu',ht).className='cdVoce'
 // Placar da sessão (prévia aprovada em 25/12): soma com "Jogar de novo" e zera ao sair; só vivos do time vencedor ganham +1.
 if(pl){
  const box=card(root,'cdPlacar'),cab=element('cab',box);put('h2','Placar da sessão',cab);put('small',pl.partidas+(pl.partidas===1?' partida':' partidas'),cab)
  for(const x of pl.ranking){
   const r=element('row cdRank'+(x.pos===1?' lider':'')+(x.id===cdEu()?' eu':''),box)
   element('pos',r,'span',x.pos+'º');portrait(x.id,r)
   const n=element('nome',r,'span',cdNomeDe(x.id));if(x.id===cdEu())put('small','Você',n)
   if(x.ganhou)element('mais',r,'span','+1')
   element('vit',r,'b',String(x.vitorias))
  }
 }
 const lista=card(root,'cdPapeis');put('h2','Quem era quem',lista);cdListaPapeis(lista,f.papeis||{},{riscar:false})
 if(f.historico?.length){const h=card(root,'cdNoites');put('h2','Noites',h);for(const l of f.historico){const r=element('row',h);if(Array.isArray(l)){put('b',l[0],r);put('span',l[1],r)}else put('span',String(l),r)}}
 put('small',f.placar?.ranking?.length?'Jogar de novo pela TV. O placar zera ao sair.':'Jogar de novo pela TV.',footer())
}
// ---------- Qual é a Senha? (prévias aprovadas em 25/12, revisoes/uma-palavra-so/previa/celular) ----------
// Visões montadas pela lógica: s.qsSala (sala, duplas por convite) e s.qs (partida). A senha só chega a quem dá as
// dicas e aos juízes; quem adivinha e quem espera no trio nunca a recebem. Pular, Acertou e Falta ficam num rodapé
// fixo, sempre no mesmo lugar, com espaço reservado para a faixa do Desfazer e para a contagem da falta.
const QS_IC={
 ok:'<svg viewBox="0 0 24 24"><path d="M4.5 12.5l5 5 10-11"/></svg>',
 pular:'<svg viewBox="0 0 24 24"><path d="M5 12h12"/><path d="M12 6l6 6-6 6"/></svg>',
 mao:'<svg viewBox="0 0 24 24"><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-6.5a1.5 1.5 0 0 1 3 0V11m0-5a1.5 1.5 0 0 1 3 0v6m0-3a1.5 1.5 0 0 1 3 0v4.5c0 4-3 7-7 7h-1c-2.6 0-4.4-1.2-5.8-3.3L3.6 14a1.5 1.5 0 0 1 2.5-1.7L8 15"/></svg>',
 desfazer:'<svg viewBox="0 0 24 24"><path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 0 12"/></svg>',
 olho:'<svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
 balao:'<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
 tv:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
 trofeu:'<svg viewBox="0 0 24 24"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/><path d="M12 14v3M8 21h8M9 17h6v4H9z"/></svg>',
 estrela:'<svg viewBox="0 0 24 24"><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/></svg>'
}
const QS_JOGO='Qual é a Senha?'
const qsNome=id=>s.roster?.[id]??pnCache[id]?.nome??cdNomes[id]??'?'
const qsEu=()=>s.qs?.eu?.id??s.player??s.me
const qsIc=(nome,parent,cls='upIc')=>{const e=element(cls,parent,'span');e.innerHTML=QS_IC[nome];return e}
const qsLista=ids=>{const n=ids.map(qsNome);return n.length>1?n.slice(0,-1).join(', ')+' e '+n.at(-1):n[0]||''}
const qsSeg=ms=>ms==null?null:Math.max(0,Math.ceil(ms/1000))
const qsTempoTxt=seg=>Math.floor(seg/60)+':'+String(seg%60).padStart(2,'0')
function qsEnviar(acao,extra={}){const q=s.qs;send('qs',{acao,fase:q?.fase,vez:q?.vez,...extra})}
function qsTela(title,sub,{fixo=false,face}={}){root.classList.toggle('upFixo',!!fixo);root.classList.toggle('upFixoFalta',fixo==='falta');head({mode:'top upModo',title,sub,face:face??qsEu()})}
function qsDupla(ids,parent,cls='upDuplaRostos'){const d=element(cls,parent);for(const id of ids)portrait(id,d);return d}
// Palavra enorme: começa grande e diminui até caber numa linha (depois que o elemento está na página).
function qsPalavra(texto,parent,cls='upPalavra'){
 const e=element(cls,parent,'div',(texto||'').toUpperCase());let t=cls==='upPalavra'?92:56;e.style.fontSize=t+'px'
 const caber=()=>{let n=0;while(e.scrollWidth>e.clientWidth&&t>20&&n++<60){t-=2;e.style.fontSize=t+'px'}}
 caber();requestAnimationFrame(caber);return e
}
// A senha só aparece enquanto um dedo segura o cartão; escondida, a palavra nem fica na página.
// Quem dá as dicas vê cada senha nova por 1 s antes de precisar segurar (usuário, 25/12).
let qsDedo=null,qsPintar=null,qsEspia={chave:null,ate:0}
const QS_ESPIA_MS=1000
function qsSoltar(e){if(qsDedo==null||e&&e.pointerId!=null&&e.pointerId!==qsDedo)return;qsDedo=null;qsPintar?.()}
addEventListener('pointerup',qsSoltar);addEventListener('pointercancel',qsSoltar);addEventListener('blur',()=>qsSoltar());addEventListener('visibilitychange',()=>{if(document.hidden)qsSoltar()})
function qsCartaoSenha(q,box,{fraco=false,regra='',espia=false}={}){
 const w=element('upCartao upSegura'+(fraco?' fraco':''),box);put('small','A senha é',w)
 if(espia&&q.voltou)element('qsVolta',w,'span','Você pulou esta')
 const area=element('upSenhaArea',w);if(regra)element('upRegra',w,'p',regra)
 const seg=element('upSegureBtn',w);cdSvg(CD_DEDO,seg,'upSegureIc');const tx=put('span','',seg)
 const pinta=()=>{
   if(!w.isConnected)return
   const ver=qsDedo!=null||espia&&Date.now()<qsEspia.ate;w.classList.toggle('vendo',qsDedo!=null);area.textContent=''
   if(ver)qsPalavra(q.senha,area,fraco?'upPalavra media':'upPalavra');else for(let i=0;i<5;i++)element('',area,'i')
   tx.textContent=qsDedo!=null?'Solte para esconder':'Segure para ver'
 }
 if(espia){
   const chave=[q.vez,q.palavra??q.acertos,q.senha,q.lance].join('/')
   if(chave!==qsEspia.chave)qsEspia={chave,ate:Date.now()+QS_ESPIA_MS}
   const falta=qsEspia.ate-Date.now();if(falta>0)setTimeout(pinta,falta+10)
 }
 qsPintar=pinta;pinta()
 w.addEventListener('pointerdown',e=>{if(e.button>0||qsDedo!=null)return;e.preventDefault();qsDedo=e.pointerId;pinta()})
 w.addEventListener('contextmenu',e=>e.preventDefault())
 return w
}
function qsStatus(parent,q,{acertos=true}={}){
 const seg=qsSeg(q.prazo)??0,urg=seg<=10
 const r=element('upStatus qsStatus'+(urg?' urgente':''),parent)
 const tm=element('upTempo',r);element('upTempoN',tm,'b',qsTempoTxt(seg));element('upTempoBar',tm,'span').style.setProperty('--p',q.total?Math.min(1,(q.prazo||0)/q.total):0)
 if(acertos){const a=element('upAcertos',r);put('b',String(q.acertos||0),a);put('small',q.acertos===1?'acerto':'acertos',a)}
 return r
}
function qsTick(q){
 const seg=qsSeg(q.prazo);if(seg==null)return
 for(const r of document.querySelectorAll('.qsStatus')){
   r.classList.toggle('urgente',seg<=10)
   const n=r.querySelector('.upTempoN');if(n)n.textContent=qsTempoTxt(seg)
   const b=r.querySelector('.upTempoBar');if(b&&q.total)b.style.setProperty('--p',Math.min(1,q.prazo/q.total))
 }
 const d=document.querySelector('.upDesfazerBtn');const u=q.ultimo
 if(d&&u){const resta=u.ate??3000;d.style.setProperty('--p',Math.max(0,Math.min(1,resta/3000)));const t=d.querySelector('span:last-child');if(t)t.textContent='Desfazer · '+Math.max(1,Math.ceil(resta/1000))}
}
// Toque duplo rápido não conta duas senhas: depois de um toque, os botões travam até a TV mandar a senha seguinte.
let qsToque={chave:null,em:0}
const qsChaveSenha=q=>[q.vez,q.palavra??q.acertos,q.senha,q.lance,q.ultimo?.tipo,q.ultimo?.senha].join('/')
function qsAcao(acao,q){
 const chave=qsChaveSenha(q)
 if(Date.now()-qsToque.em<700||qsToque.chave===chave&&Date.now()-qsToque.em<2500)return
 qsToque={chave,em:Date.now()}
 qsEnviar(acao,{...(q.palavra!=null&&{palavra:q.palavra}),...(q.lance!=null&&{lance:q.lance})});navigator.vibrate?.(acao==='acertou'?40:15)
 for(const b of document.querySelectorAll('.upBtn'))b.classList.add('qsEnviado')
}
// ----- Sala: escolher a dupla por convite -----
function qsSalaTela(v){
 const eu=v.eu||{},me=s.player
 if(eu.equipe?.length){
   const trio=eu.equipe.length>2,livres=v.podeConvidar||[],quer=eu.recebidos?.[0]
   if(quer!=null){
     head({title:qsNome(me),sub:'Convite de trio',face:me})
     const c=card(root,'upConvite');qsDupla([...eu.equipe,quer],c,'upDuplaRostos grande');put('h1',qsNome(quer)+' quer formar um trio com vocês',c)
     const row=element('btnRow',footer());const r=button('Recusar',()=>qsEnviar('recusar',{de:quer}),false,row);r.classList.add('ghost');const a=button('Aceitar',()=>qsEnviar('aceitar',{de:quer}),false,row);a.classList.add('primary')
     return
   }
   head({title:trio?'Seu trio':'Sua dupla',sub:trio?'Trio formado':'Dupla formada',face:me})
   const c=card(root,'upConvite formada');qsDupla(eu.equipe,c,'upDuplaRostos grande');put('h1',qsLista(eu.equipe),c)
   put('strong','✓ '+(trio?'Trio formado':'Dupla formada'),c);put('p','Aguarde o início na TV.',c)
   if(eu.enviado!=null){
     const e=card(root,'upConvite');qsDupla([eu.enviado],e,'upDuplaRostos espera');put('h1','Esperando '+qsNome(eu.enviado),e);put('p','Precisa aceitar no celular.',e)
     const x=button('Cancelar convite',()=>qsEnviar('cancelar'),false,e);x.classList.add('ghost')
   }else if(!trio&&livres.length){
     element('upTrioTit',root,'h2').textContent='Formar trio'
     const g=element('portraits upEscolha')
     for(const id of livres){const b=button('',()=>qsEnviar('convidar',{alvo:id}),false,g);b.className='';portrait(id,b);put('span',qsNome(id),b)}
   }
   const b=button(trio?'Sair do trio':'Desfazer dupla',()=>qsEnviar('desfazer'),false,footer());b.classList.add('ghost');qsBotaoSair(b.parentElement)
   return
 }
 const de=eu.recebidos?.[0]
 if(de!=null){
   head({title:qsNome(me),sub:(v.equipes||[]).some(e=>e.includes(de))?'Convite de trio':'Convite de dupla',face:me})
   const c=card(root,'upConvite');const eq=(v.equipes||[]).find(e=>e.includes(de));qsDupla([...(eq||[de]),me],c,'upDuplaRostos grande');put('h1',eq?qsLista(eq)+' querem formar um trio com você':qsNome(de)+' quer ser sua dupla',c)
   const row=element('btnRow',footer());const r=button('Recusar',()=>qsEnviar('recusar',{de}),false,row);r.classList.add('ghost');const a=button('Aceitar',()=>qsEnviar('aceitar',{de}),false,row);a.classList.add('primary')
   return
 }
 if(eu.enviado!=null){
   head({title:'Sua dupla',sub:'Convite enviado',face:me})
   const c=card(root,'upConvite');qsDupla([me,eu.enviado],c,'upDuplaRostos grande espera');put('h1','Esperando '+qsNome(eu.enviado),c);put('p','Precisa aceitar no celular.',c)
   const b=button('Cancelar convite',()=>qsEnviar('cancelar'),false,footer());b.classList.add('ghost')
   return
 }
 head({title:'Sua dupla',sub:'Escolha quem joga com você',face:me})
 const pode=new Set(v.podeConvidar||[]),emEquipe=new Map()
 for(const e of v.equipes||[])for(const id of e)emEquipe.set(id,e.length>2?'No trio':'Em dupla')
 const outros=[...new Set([...(v.podeConvidar||[]),...emEquipe.keys(),...(v.jogadores||[])])].filter(id=>id!==me)
 if(!outros.length){const c=card(root,'upConvite');put('h1','Esperando mais jogadores',c);put('p','Escolham o personagem na TV ou no celular.',c)}
 else{
   const g=element('portraits upEscolha')
   for(const id of outros){
     const ok=pode.has(id),b=button('',()=>qsEnviar('convidar',{alvo:id}),!ok,g);b.className=''
     portrait(id,b);put('span',qsNome(id),b);if(!ok)put('small',emEquipe.get(id)||'Indisponível',b)
   }
 }
 if(!s.semTroca){const f=footer();const t=button('Trocar personagem',()=>send('unchoose'),false,f);t.classList.add('ghost');qsBotaoSair(f)}
}
function qsBotaoSair(f){if(!s.semTroca)button('Sair da sala',sairDaSala,false,f).classList.add('ghost','upSairSala')}
// ----- Partida -----
// Final: as vezes da final chegam com fase 'vez' e estagio 'final' ou 'final_desempate'.
const qsFinal=q=>q.fase==='final'||String(q.estagio||'').startsWith('final')
const qsSemSenha=q=>['adivinha','espera','plateia'].includes(q.eu?.funcao)
function qsRodapeDicas(q){
 const f=footer();f.classList.add('upPe','upFixoPe')
 const slot=element('upSlot',f),u=q.ultimo
 if(u){
   const t=element('upDesfazer '+(u.tipo==='pulou'?'pulou':'acertou'),slot);qsIc(u.tipo==='pulou'?'pular':'ok',t,'upIcOk')
   const tx=element('',t,'span');if(u.tipo==='pulou')put('b','Pulou',tx);else{put('small','Acertou',tx);put('b',(u.senha||'').toUpperCase(),tx)}
   const b=put('button','',t);b.type='button';b.className='upDesfazerBtn';qsIc('desfazer',b);put('span','Desfazer · 3',b)
   b.onclick=()=>{qsToque={chave:null,em:0};qsEnviar('desfazer',q.palavra!=null?{palavra:q.palavra}:{})}
 }
 const pode=new Set(q.acoes??(q.fase==='vez'&&q.senha?['acertou','pular']:[])),row=element('upBotoes',f)
 const pular=put('button','',row);pular.type='button';pular.className='upBtn upPular';qsIc('pular',pular);put('span','Pular',pular)
 const ok=put('button','',row);ok.type='button';ok.className='upBtn upAcertou';qsIc('ok',ok);put('span','Acertou',ok)
 pular.disabled=!pode.has('pular');ok.disabled=!pode.has('acertou')
 // pointerdown: responde no primeiro contato, sem esperar o clique (o polegar está com pressa).
 pular.onpointerdown=e=>{e.preventDefault();if(!pular.disabled)qsAcao('pular',q)}
 ok.onpointerdown=e=>{e.preventDefault();if(!ok.disabled)qsAcao('acertou',q)}
 pular.onclick=ok.onclick=e=>e.preventDefault()
}
function qsDicas(q){
 const final=qsFinal(q)
 qsTela(final?'Final':'Suas dicas','Para '+qsNome(q.adivinha),{fixo:true})
 const box=card(root,'upJogo'+(final?' upFinal':''));qsStatus(box,q,{acertos:!final})
 if(final)qsDegraus(box,q);else if(q.fila)qsFilaBarra(box,q.fila)
 qsCartaoSenha(q,box,{regra:'Uma palavra por dica',espia:true})
 qsRodapeDicas(q)
}
// Fila de 10 senhas da vez: verde acertou, amarelo pulou (volta depois), roxo a atual.
function qsFilaBarra(parent,fila){
 const f=element('qsFila',parent),b=element('bar',f),faltam=fila.filter(x=>x!=='ok').length,pul=fila.filter(x=>x==='pulou').length
 for(const x of fila)element({ok:'ok',pulou:'pu',atual:'at'}[x]||'',b,'i')
 const t=element('tx',f);put('b',(faltam===1?'Falta 1':'Faltam '+faltam)+' de '+fila.length,t);if(pul)put('span',pul+(pul===1?' pulada':' puladas'),t)
}
function qsDegraus(parent,q){
 const d=element('upDegraus',parent),r=element('upDegrausBar',d),n=q.degrau||1,tot=q.totalSenhas||10
 for(let i=1;i<=tot;i++)element('upDegrau'+(i<n?' ok':i===n?' atual':''),r,'span')
 put('b','Senha '+Math.min(n,tot)+' de '+tot,d)
}
function qsAdivinha(q){
 qsTela(qsFinal(q)?'Final':'Adivinhe','Dicas de '+qsNome(q.dica))
 const box=card(root,'upJogo');qsStatus(box,q,{acertos:!qsFinal(q)});if(qsFinal(q))qsDegraus(box,q)
 const o=element('upOlhe',box);portrait(q.dica,o);put('h1','Olhe para '+qsNome(q.dica)+'!',o);put('p','Diga a senha em voz alta.',o)
}
function qsEspera(q){
 qsTela('Aguarde','Seu trio joga')
 const box=card(root,'upJogo');qsStatus(box,q,{acertos:!qsFinal(q)})
 const o=element('upOlhe trio',box);qsDupla(q.equipeVez||[],o,'upDuplaRostos grande');put('h1',qsLista(q.equipeVez||[])+' jogam agora',o);put('p','Você joga na próxima.',o)
}
// Faltas (25/12): as outras duplas marcam qualquer senha acertada, durante a vez ou na conferência depois do tempo.
// Nada para a jogada; as faltas só valem e aparecem no resultado da vez.
function qsListaFaltas(q,vazio){
 const fa=q.falta||{},l=card(root,'upFaltas'),cab=element('cab',l)
 put('h2','Dar falta',cab);if(fa.precisam)put('small',fa.precisam===1?'Você decide':'Vale com '+fa.precisam+' pessoas',cab)
 const itens=[...(fa.itens||[])].reverse()
 if(!itens.length)return put('p',vazio,l)
 for(const it of itens){
   const n=(it.marcados||[]).length,b=put('button','',l);b.type='button';b.className='upFaltaLinha'+(it.eu?' on':'')
   b.setAttribute('aria-pressed',!!it.eu)
   put('span',String(it.senha).toUpperCase(),b)
   if(n&&fa.precisam>1)put('small',n+' de '+fa.precisam,b)
   qsIc('mao',b)
   b.onclick=()=>{qsEnviar(it.eu?'tirarFalta':'falta',{palavra:it.palavra});navigator.vibrate?.(20)}
 }
}
function qsJuiz(q){
 qsTela(qsNome(q.dica),'Dicas para '+qsNome(q.adivinha))
 const box=card(root,'upJogo upOutra');qsStatus(box,q,{acertos:!qsFinal(q)});if(qsFinal(q))qsDegraus(box,q)
 qsCartaoSenha(q,box,{fraco:true})
 qsListaFaltas(q,'As senhas acertadas aparecem aqui.')
}
function qsConferir(q){
 const eu=q.eu||{}
 if(eu.funcao!=='juiz'){
   qsTela('Tempo!',qsLista(q.equipeVez||[]))
   const c=card(root,'upAntes');qsIc('mao',c,'upIcGrande');put('h1','Conferindo as faltas',c);put('p','O resultado aparece já, já.',c);return
 }
 qsTela('Tempo!','Alguma falta?')
 const box=card(root,'upJogo');qsStatus(box,q,{acertos:false})
 qsListaFaltas(q,'Nenhuma senha acertada.')
 const f=footer()
 if(eu.pronto){const row=element('btnRow',f);cdBotaoOk(row,'Pronto');const m=button('Ainda não',()=>qsEnviar('despronto'),false,row);m.classList.add('ghost');return}
 button('Pronto',()=>qsEnviar('pronto'),false,f).classList.add('primary')
}
function qsAntes(q){
 const dica=q.eu.funcao==='dica',par=(q.equipeVez||[]).find(x=>x!==q.eu.id)
 qsTela(qsFinal(q)?'Final':'Sua vez',qsLista(q.equipeVez||[]))
 const c=card(root,'upAntes');qsIc(dica?'balao':'olho',c,'upIcGrande');put('h1',dica?'Você dá as dicas':'Você adivinha',c)
 put('p',dica?'Uma palavra por dica. Sem gestos e sem partes da palavra.':'Olhe para '+qsNome(q.dica)+' e diga a senha em voz alta.',c)
 const outro=dica?q.adivinha:q.dica
 if(outro!=null){const w=element('upQuem',c);portrait(outro,w);put('span',dica?qsNome(outro)+' adivinha':qsNome(outro)+' dá as dicas',w)}
 const f=footer()
 if(q.eu.pronto){const row=element('btnRow',f);cdBotaoOk(row,'Pronto');const m=button('Ainda não',()=>qsEnviar('despronto'),false,row);m.classList.add('ghost');return}
 const b=button('Estou pronto',()=>qsEnviar('pronto'),false,f);b.classList.add('primary')
}
function qsResumo(q){
 const r=q.resumo||{},eq=q.equipeVez||[]
 qsTela('Fim da vez',qsLista(eq))
 const h=card(root,'upFimVez');put('small',eq.includes(q.eu?.id)?'Vocês acertaram':'Acertaram',h);put('b',String((r.acertadas||[]).length),h);put('span',(r.acertadas||[]).length===1?'senha':'senhas',h)
 const itens=[...(r.acertadas||[]).map(w=>['ok','ok',w]),...(r.puladas||[]).map(w=>['pular','pulou',w]),...(r.faltas||[]).map(w=>['mao','falta',w])]
 if(itens.length){const l=card(root,'upLista');for(const [ic,cls,w] of itens){const x=element('upItem '+cls,l);qsIc(ic,x,'upItemIc');put('span',String(w).toUpperCase(),x)}}
 if(q.proxima?.length)put('small','Próxima: '+qsLista(q.proxima)+'.',footer())
}
function qsOlheTv(q){
 // Eliminados: depois da própria cena, a mensagem gentil no lugar de "Olhe para a TV".
 if(q.eu?.eliminada&&['eliminacao','classificados','final'].includes(q.fase))return qsClassificado(q)
 qsTela(['suspense','eliminacao','classificados'].includes(q.fase)?'Classificação':qsFinal(q)?'Final':'Na TV',['suspense','eliminacao','classificados'].includes(q.fase)||qsFinal(q)?qsLista(q.eu?.equipe||[]):QS_JOGO)
 const t=card(root,'upTv');qsIc('tv',t,'upIcGrande');put('h1','Olhe para a TV',t)
 if(q.fase==='suspense')put('p','Só duas duplas vão à final.',t)
}
function qsPlacarSessao(parent,pl){
 const r=card(parent,'upPlacarSessao'),cab=element('cab',r);put('h2','Placar da sessão',cab);put('small',pl.partidas+(pl.partidas===1?' partida':' partidas'),cab)
 for(const x of pl.ranking||[]){
   const row=element('row upRankP'+(x.id===qsEu()?' eu':'')+(x.pos===1?' lider':''),r);element('pos',row,'span',x.pos+'º');portrait(x.id,row)
   const n=element('nome',row,'span',qsNome(x.id));if(x.id===qsEu())put('small','Você',n)
   if(x.ganhou)element('mais',row,'span','+1');element('vit',row,'b',String(x.vitorias))
 }
}
function qsFim(q){
 const f=q.fim||{},eu=qsEu(),camp=f.campeoes||[],vice=f.vice||[]
 if(camp.includes(eu)){
   qsTela('Campeões',QS_JOGO)
   const h=card(root,'upCampeao');qsIc('trofeu',h,'upTrofeu');put('h1','Vocês são os campeões!',h);qsDupla(camp,h);put('span',qsLista(camp),h)
 }else if(vice.includes(eu)){
   qsTela('Vice-campeões',QS_JOGO)
   const h=card(root,'upFimJogo');put('h1','Que final!',h);put('small','Vocês ficaram em',h);put('b','2º lugar',h);qsDupla(vice,h)
 }else{
   qsTela('Fim de jogo',QS_JOGO)
   const pos=q.eu?.pos??f.pos
   if(pos){const p=card(root,'upFimJogo');put('small','Vocês ficaram em',p);put('b',pos+'º lugar',p);qsDupla(q.eu?.equipe||[],p)}
   const h=card(root,'upFimJogo');put('small','Os campeões são',h);qsDupla(camp,h);put('b',qsLista(camp),h).className='upCampNomes'
 }
 if(f.placar?.ranking?.length)qsPlacarSessao(root,f.placar)
 put('small','Jogar de novo pela TV.',footer())
}
function qsClassificado(q){
 const eq=q.eu?.equipe||[]
 qsTela('Classificação',qsLista(eq))
 if(q.eu?.finalista){
   const c=card(root,'upAntes upFinalista');qsIc('estrela',c,'upIcGrande ouro');qsDupla(eq,c,'upDuplaRostos grande');put('h1','Vocês estão na final!',c);put('p','Dez senhas. Sessenta segundos.',c)
 }else{
   const c=card(root,'upAntes upJuiz');qsDupla(eq,c,'upDuplaRostos grande');put('h1','Vocês agora são os juízes',c);put('p','Na final, vocês veem a senha e marcam falta.',c)
   put('small','Obrigado por jogar!',footer())
 }
}
function qualSenha(q){
 const eu=q.eu||{}
 if(q.fim)return qsFim(q)
 if(q.pausado){qsTela('Partida pausada',QS_JOGO);const b=card(root,'cdEspera');put('h1','Partida pausada',b);return put('p','Acompanhe na TV.',b)}
 if(q.olheTv)return qsOlheTv(q)
 if(q.fase==='classificados'&&(eu.finalista||eu.eliminada))return qsClassificado(q)
 if(q.fase==='faltas')return qsConferir(q)
 if(q.fase==='resultado'&&q.resumo)return qsResumo(q)
 if(q.fase==='preparo'&&(eu.funcao==='dica'||eu.funcao==='adivinha'))return qsAntes(q)
 if(eu.funcao==='dica'&&q.senha)return qsDicas(q)
 if(eu.funcao==='adivinha')return qsAdivinha(q)
 if(eu.funcao==='espera')return qsEspera(q)
 if(eu.funcao==='juiz'&&q.senha)return qsJuiz(q)
 // Entre uma vez e outra (ou plateia): quem joga agora, sem a senha.
 qsTela(QS_JOGO,q.equipeVez?.length?'Vez de '+qsLista(q.equipeVez):'')
 const box=card(root,'upJogo');if(q.prazo!=null)qsStatus(box,q,{acertos:!qsFinal(q)})
 const o=element('upOlhe trio',box);if(q.equipeVez?.length){qsDupla(q.equipeVez,o,'upDuplaRostos grande');put('h1',qsLista(q.equipeVez)+' jogam agora',o)}else put('h1','Olhe para a TV',o)
}
// ---------- Fazer Pix, comprovante e Dinheiro curto (prévia aprovada em 23/12/2026) ----------
let confirmarFalencia=null,pixEnviado=null
const pixLogo=parent=>logoEm('pix',parent)
// Destinatário: retrato da pessoa, logo oficial da instituição ou, sem logo livre, selo com o nome.
function destinatario(para,parent,sub){
 const d=element('pgDest',parent)
 if(para?.tipo==='pessoa'&&para.id!=null)portrait(para.id,d)
 else if(para?.logo){const p=element('pgPlaca',d,'span');logoEm(para.logo,p)}
 else element('pgPlaca sigla',d,'span',(para?.nome||'').replace(/-/g,'‑'))
 const t=element('txt',d);put('b',para?.nome||'',t);if(sub)put('small',sub,t)
 return d
}
const linhas=(parent,pares)=>{const l=element('pgLinhas',parent);for(const [a,b] of pares){const r=put('div','',l);put('span',a,r);put('b',b,r)}return l}
function pixTela(p){
 head({mode:'mini',title:'Fazer Pix',sub:'Pagamento obrigatório'})
 const hero=card(root,'pgHero')
 const rot=element('pgRot',hero,'span');pixLogo(rot);rot.append('Pix para '+(p.para?.nome||''))
 element('pgValor secret',hero,'div',brl(p.valor))
 if(p.motivo)element('pgMotivo',hero,'div',p.motivo)
 const box=card();element('pgLbl',box,'div','Para')
 destinatario(p.para,box,p.para?.tipo==='pessoa'?'':p.para?.sub||'')
 linhas(box,[['Seu saldo',brl(p.saldo)],['Depois do Pix',brl(p.depois)]]).classList.add('secret')
 const foot=footer()
 const b=button('',()=>{pixEnviado=p.id;send('pix',{id:p.id});draw()},pixEnviado===p.id,foot);b.classList.add('pgPix')
 pixLogo(b);b.append(pixEnviado===p.id?'Enviando Pix…':'Fazer Pix · '+brl(p.valor))
 element('pgNota',foot,'small','Sem toque em '+(p.total||30)+' s, o Pix sai sozinho.')
}
function comprovanteTela(c){
 head({mode:'mini',title:'Pix enviado',sub:'Comprovante'})
 const box=card(root,'pgComp');svg('ok',element('pgOk',box))
 put('h1','Pix enviado',box)
 element('pgValor secret',box,'div',brl(c.valor))
 element('pgMotivo',box,'div','para '+(c.para?.nome||'')+(c.motivo?' · '+c.motivo:''))
 linhas(card(),[['Saldo agora',brl(c.saldo)],...(c.round?[['Rodada',c.round+(s.limit?' de '+s.limit:'')]]:[])]).style.cssText='border-top:0;margin-top:0'
 // Botão Continuar (pedido do usuário 24/12): fecha o comprovante na hora; sem toque, ele some sozinho.
 const pe=footer();button('Continuar',()=>{compFechado=chaveComp(c);draw()},false,pe,true)
}
var compFechado=null
function chaveComp(c){return [c.valor,c.motivo,c.round,c.saldo,c.para?.nome].join('|')}
function curtoTela(c){
 head({mode:'mini',title:'Dinheiro curto',sub:'Pix para '+(c.para?.nome||'')+' · '+brl(c.valor)})
 const top=card(root,'pgCurto');element('pgLbl',top,'div','Falta para o Pix')
 const f=element('pgFalta',top);element('secret',f,'b',brl(c.falta));element('secret',f,'span','Você tem '+brl(c.saldo)+' de '+brl(c.valor))
 const bar=element('pgBarra',top);put('i','',bar).style.width=Math.max(0,Math.min(100,c.valor?c.saldo/c.valor*100:0))+'%'
 const box=card();put('h2','Hipotecar um imóvel',box).style.cssText='font-size:17px;margin-bottom:4px'
 if(!c.hipotecas?.length)element('pgVazio',box,'div','Você não tem imóvel para hipotecar.')
 for(const h of c.hipotecas||[]){
   const row=put('button','',box);row.type='button';row.className='pgHip';row.disabled=pixEnviado===c.id+':'+h.lot
   row.onclick=()=>{pixEnviado=c.id+':'+h.lot;send('hipotecar',{id:c.id,lot:h.lot});draw()}
   const t=s.map[h.lot];if(t)house(t,row)
   const tx=element('txt',row);put('b',h.nome||t?.name||'',tx);if(h.sub)put('small',h.sub,tx)
   const v=element('v secret',row,'span','+'+brl(h.recebe));put('small',h.cobre?'cobre o Pix':'não cobre',v)
 }
 const foot=footer()
 button('Declarar falência',()=>{confirmarFalencia=c.id;draw()},false,foot).classList.add('pgFalir')
 element('pgNota',foot,'small',c.hipotecas?.length?'O Pix sai assim que o saldo cobrir.':'Sem imóvel para hipotecar, a saída é a falência.')
 if(confirmarFalencia===c.id)folhaFalencia(c)
}
function folhaFalencia(c){
 const fundo=element('folhaFundo',root),f=element('folha',fundo)
 const fechar=()=>{confirmarFalencia=null;draw()}
 fundo.onclick=e=>{if(e.target===fundo)fechar()}
 f.setAttribute('role','dialog');f.setAttribute('aria-modal','true')
 put('h2','Declarar falência?',f)
 put('p','Você sai da partida e não volta.',f)
 const ul=element('pgItens',f,'ul'),pessoa=c.para?.tipo==='pessoa'
 put('li',pessoa?'Seus imóveis vão para '+c.para.nome:'Seus imóveis voltam a ficar à venda',ul)
 put('li',(pessoa?c.para.nome:c.para?.nome||'O credor')+' recebe os '+brl(c.saldo)+' que você tem',ul)
 const ok=button('Sim, declarar falência',()=>{confirmarFalencia=null;send('falencia',{id:c.id});draw()},false,f);ok.classList.add('pgFalirSim')
 button('Voltar e hipotecar',fechar,false,f).classList.add('ghost')
}
// Para os outros: quem está fazendo um Pix (ou no Dinheiro curto) agora.
function pixDeOutro(o){
 const row=element('pgOutro card')
 portrait(o.id,row)
 const t=element('txt',row),paraMim=o.para?.tipo==='pessoa'&&o.para.id===s.me
 put('b',o.curto?o.nome+' está sem dinheiro':o.nome+' está fazendo um Pix',t)
 const sub=put('small',brl(o.valor)+' para '+(paraMim?'você':o.para?.nome||''),t)
 if(!paraMim&&o.para?.logo){sub.append(' ');logoEm(o.para.logo,sub,'pgMini')}
}
function folhaAcao(t,a){
 const fundo=element('folhaFundo',root),f=element('folha',fundo)
 fundo.onclick=e=>{if(e.target===fundo){confirmarAcao=null;draw()}}
 f.setAttribute('role','dialog');f.setAttribute('aria-modal','true')
 put('h2',(a.id==='loan'?'Hipotecar ':'Resgatar ')+t.name+'?',f)
 element('grande secret'+(a.valor>0?' plus':''),f,'strong',(a.valor>0?'+':'')+brl(a.valor??0))
 put('small',a.id==='loan'?'Sem aluguel até resgatar por '+brl(Math.round(Math.abs(a.valor||0)*1.1)):'O aluguel volta na hora',f)
 const ok=button(a.id==='loan'?'Hipotecar':'Resgatar',()=>{confirmarAcao=null;send('lotAction',{lot:t.i,id:a.id});pedidoAcao=n;acaoEm=performance.now();draw()},!a.ativo,f);ok.classList.add('primary')
 const no=button('Cancelar',()=>{confirmarAcao=null;draw()},false,f);no.classList.add('ghost')
 ok.focus({preventScroll:true})
}
function detail(t){
 const mine=t.owner===s.me
 head({mode:'mini',title:t.name,sub:(mine?'Seu imóvel':t.tenant===s.me?'Imóvel invadido por você':t.ownerName)+' · Parada '+(t.i+1),back:()=>{expanded=null;confirmarAcao=null;draw();scrollTo(0,0)}})
 const top=card(root,'heroCard');top.style.padding='0';top.style.background='none';top.style.boxShadow='none'
 const view=scene(t,t.label+(t.level?' · Obra '+t.level:''),top)
 if(t.loan||t.invader)element('plaque',view,'span',t.loan?'HIPOTECA':'INVADIDO')
 const info=[t.owner,t.tenant].includes(s.me)?acoesDe(t):null
 // Abrir o próprio imóvel avisa a TV (dica de hipoteca nas 3 primeiras vezes).
 if(info&&vistoLot!==t.i){vistoLot=t.i;if(mine&&!t.invader)send('lotOpen',{lot:t.i})}
 const r=s.lotResult
 if(info&&r&&(r.lot==null||r.lot===t.i)){
   const b=element('retorno'+(r.ok===false?' falhou':''));b.setAttribute('role','status')
   const i=element('ico',b,'span');svg(r.ok===false?'x':'ok',i)
   const c=put('div','',b);put('b',r.ok===false?(r.motivo||'Ação indisponível'):r.titulo||'Feito',c)
   const sub=[r.valor!=null?(r.valor>0?'+':'')+brl(r.valor):'',r.aluguel!=null?'aluguel agora '+brl(r.aluguel):''].filter(Boolean).join(' · ')
   if(sub)put('small',sub,c)
 }
 if(info){
   const box=card(root,'acoes'),h=put('h2','Ações',box)
   if(info.vez)element('saldoMini secret',h,'span','Saldo '+brl(info.saldo))
   else element('chipVez',h,'span','Na sua vez')
   // A primeira ação disponível que não seja a hipoteca ganha destaque dourado.
   const first=info.vez?info.lista.find(a=>!a.status&&a.ativo&&a.id!=='loan'):null
   for(const a of info.lista){const el=linhaAcao(box,a,info,t);if(a===first)el.classList.add('principal')}
 }
 const box=card()
 put('small','Valor do imóvel',box)
 put('strong',brl(t.price),box).style.cssText='display:block;font-size:30px;letter-spacing:-.6px'
 const kv=element('kv',box)
 for(const [k,v] of [['Aluguel',t.loan?'—':brl(t.rent)],['Obra',brl(t.cost)],[t.loan?'Resgate':'Hipoteca',brl(t.credit)]]){const d=put('div','',kv);put('small',k,d);put('b',v,d)}
 put('small',t.invader?'Invadido · '+t.invader+' recebe metade do aluguel. '+remainingRaid(t)+'.':t.loan?'Hipotecado · sem aluguel até o resgate.':'Conjunto '+t.group,box).style.marginTop='10px'
 if(!info&&s.manage&&[t.owner,t.tenant].includes(s.me)){
   const b=button(t.invader?'Negociar imóvel':'Gerenciar imóvel',()=>{tab=0;expanded=null;send(t.invader?'agreement':'manage',{lot:t.i})},false,box,true)
   b.style.marginTop='12px'
 }
 const table=card();put('h2','Aluguel por obra',table)
 line(table,'Original',brl(t.base))
 t.rents.forEach((r,n)=>line(table,n?'Obra '+n:'Conjunto completo',brl(r),t,n))
 const c=confirmarAcao
 if(c&&c.lot===t.i&&info){const a=info.lista.find(x=>x.id===c.id);if(a)folhaAcao(t,a);else confirmarAcao=null}
}

// ---------- Negociação ----------
function partners(){
 head({mode:'mini',title:'Negociar',sub:'Escolha com quem negociar'})
 banner('info','relogio','Cada proposta tem até 5 minutos para resposta. A negociação toda dura no máximo 10 minutos.')
 const box=card();put('h2','Jogadores',box)
 const list=element('list',box),rest=[]
 s.actions.forEach((a,index)=>{
   const p=s.partners.find(p=>a.label.startsWith(p.name))
   if(!p)return rest.push([a,index])
   const b=put('button','',list);b.type='button';b.className='row';b.disabled=a.disabled
   b.onclick=()=>send('action',{index})
   portrait(p.id,b)
   const info=element('txt',b)
   put('b',p.name,info)
   const owned=s.map.filter(t=>t.owner===p.id)
   put('small',a.label.slice(p.name.length).replace(/^\s*·\s*/,'')||(owned.length===1?'1 imóvel':owned.length+' imóveis')+(owned.length?' · '+owned.map(t=>t.name).join(', '):''),info)
   const v=element('val'+(p.cash<50?' baixo':''),b,'div',brl(p.cash));put('small','em caixa',v)
   svg('seta',b,'i chev')
 })
 if(rest.length){
   const foot=footer()
   for(const [a,index] of rest){const b=button(a.label,()=>send('action',{index}),a.disabled,foot,a.primary);if(!a.primary)b.classList.add('ghost')}
 }
}
function namesOf(lots){
 const list=lots.map(l=>s.map[l.i].name)
 return list.length>1?list.slice(0,-1).join(', ')+' e '+list.at(-1):list[0]||''
}
function balance(parent,id,label,a,b){
 const row=element('bal',parent);portrait(id,row);put('span',label,row).className='lbl'
 const v=put('b','',row);put('i',brl(a)+' → ',v);put('span',brl(b),v).className=b>a?'up':b<a?'down':''
}
function cashText(cash,proposer,target,me){
 // cash>0: o proponente paga ao destinatário.
 if(!cash)return {main:['Troca sem dinheiro'],mini:['Sem dinheiro na troca']}
 const payer=cash>0?proposer:target,payee=cash>0?target:proposer,v=brl(Math.abs(cash))
 const who=x=>x.id===me?'Você':x.name,to=x=>x.id===me?'você':x.name
 return {main:[who(payer)+' paga ',v,' a '+to(payee)],mini:[who(payer)+' paga ',v,payer.id===me?'':' a '+to(payee)]}
}
function fillText(el,parts,tag){
 el.replaceChildren()
 parts.forEach((p,i)=>i===1?put(tag,p,el):el.append(p))
}
function styleAction(b,a){
 if(/^Recusar/.test(a.label))b.className='btn danger'
 else if(/^Contraproposta|^Voltar|^Cancelar|^Editar/.test(a.label))b.className='btn ghost'
 else if(/^Aceitar/.test(a.label))b.className='btn gold'
 else if(/^(Propor|Enviar)/.test(a.label))b.className='btn primary'
 else if(a.primary)b.className='btn gold'
}
function footActions(foot,list,send){
 const main=list.filter(({a})=>/^(Aceitar|Propor|Enviar)/.test(a.label)||a.primary)
 const rest=list.filter(x=>!main.includes(x))
 if(rest.length===1&&main.length===1){
   const row=element('btnRow',foot)
   for(const x of [rest[0],main[0]]){const b=button(x.a.label,()=>send(x.index),x.a.disabled,row);styleAction(b,x.a);x.el=b}
   return list
 }
 if(rest.length){
   const row=element('btnRow',foot);row.style.setProperty('--n',Math.min(rest.length,2))
   for(const x of rest){const b=button(x.a.label,()=>send(x.index),x.a.disabled,row);styleAction(b,x.a);x.el=b}
 }
 for(const x of main){const b=button(x.a.label==='Aceitar'?'Aceitar proposta':x.a.label,()=>send(x.index),x.a.disabled,foot);styleAction(b,x.a);x.el=b}
 return list
}
function tradePanel(){
 const d=s.deal,sides=d.sides
 const pi=0,proposer=sides[0],target=sides[1]
 const mine=proposer.id===s.me,other=mine?target:proposer
 const round=d.round||1
 const serverCash=proposer.cash-proposer.after
 let cash=tradeCash??serverCash
 const offer=i=>send('action',{index:i,cash})
 // Índices das cartas seguem a ordem de sides, como no anfitrião.
 const ids=[];let index=0
 sides.forEach((side,i)=>ids[i]=side.lots.map(()=>index++))
 const chosen=sides.map(side=>side.lots.filter(l=>l.marked).length)
 const view={}
 if(d.edit){
   head({mode:'mini',title:d.counter?'Contraproposta':'Nova proposta',sub:'para '+other.name+(round>1?' · rodada '+round:'')})
   if(d.counter){
     const r=element('round');svg('editar',r)
     const t=put('span','',r);t.append('Contraproposta para ');put('b',other.name,t);t.append(' · rodada ');put('b',String(round),t)
   }
 }else if(mine){
   head({mode:'mini',title:s.title||'Confirmar proposta',sub:'para '+other.name+' · rodada '+round})
 }else{
   head({mode:'proposal',title:proposer.name+' quer negociar',sub:(d.counter?'Contraproposta':'Proposta')+' · rodada '+round,face:proposer.id})
   if(s.seconds!=null){const bar=element('timerBar',header);put('i','',bar)}
 }
 const blocks=[[pi,'offers'],[1-pi,'wants']]
 blocks.forEach(([i,role],k)=>{
   const side=sides[i]
   if(k===1)svg('trocar',element('swapIcon',root).appendChild(document.createElement('span')))
   const box=card()
   const who=element('who',box);portrait(role==='offers'?proposer.id:target.id,who)
   const title=role==='offers'?(mine?'Você oferece':proposer.name+' oferece'):(mine?'Você quer de '+target.name:proposer.name+' quer de você')
   put('h2',title,who)
   const shown=d.edit?side.lots:side.lots.filter(l=>l.marked)
   element('count',who,'span',d.edit?chosen[i]+' de '+side.lots.length:mine?'':role==='offers'?'você recebe':'você entrega')
   side.lots.forEach((lot,j)=>{
     if(!shown.includes(lot))return
     const t=s.map[lot.i],id=ids[i][j]
     const desc=lot.exit?(side.id===s.me?'Você sai do imóvel':'Encerrar a invasão'):t.invader?t.tenant===sides[1-i].id?'Compra encerra a invasão':'Invasão continua · '+t.invader:t.loan?'Resgate '+brl(t.credit):t.label+' · Aluguel '+brl(t.rent)
     const row=put(d.edit?'button':'div','',box);row.className='lot'+(d.edit&&lot.marked?' on':'')
     if(d.edit){row.type='button';row.onclick=()=>offer(id);row.setAttribute('role','checkbox');row.setAttribute('aria-checked',String(!!lot.marked));row.disabled=!!s.actions[id]?.disabled}
     house(t,row)
     const txt=element('txt',row);put('b',t.name,txt);put('small',desc,txt)
     if(t.invader)put('small',remainingRaid(t),txt)
     element('price',row,'span',lot.exit?'Saída':brl(t.price))
     if(d.edit){const c=element('check',row,'span');if(lot.marked)svg('ok',c)}
   })
   if(d.edit){
     const payer=role==='offers'?proposer:target
     const field=element('money',box,'label')
     put('span',role==='offers'?'Dinheiro que você oferece':'Dinheiro que você quer',field)
     const amount=element('amount',field);put('b','R$',amount)
     const input=put('input','',amount)
     input.inputMode='numeric';input.pattern='[0-9]*';input.dataset.campo=role;input.placeholder='0';input.maxLength=10;input.autocomplete='off';input.enterKeyHint='done'
     input.setAttribute('aria-label',role==='offers'?'Dinheiro que você oferece':'Dinheiro que você quer')
     const hint=[]
     if(d.counter&&counterBase&&(role==='offers'?counterBase.cash>0:counterBase.cash<0))hint.push('Antes: '+brl(Math.abs(counterBase.cash)))
     hint.push((payer.id===s.me?'Você tem ':payer.name+' tem ')+brl(payer.cash))
     if(role==='wants')hint.push('Preencha só um dos dois valores')
     put('small',hint.join(' · '),field)
     input.oninput=()=>{
       const value=Math.min(payer.cash,Number(input.value.replace(/[^0-9]/g,''))||0)
       input.value=value?String(value):''
       tradeCash=cash=role==='offers'?value:-value
       update()
       // Fase 4: a TV mostra a proposta ao vivo; o valor vai com ~150 ms de espera (as ações seguem mandando cash).
       clearTimeout(dealCashTimer);const enviar=cash;dealCashTimer=setTimeout(()=>send('dealCash',{cash:enviar}),150)
     }
     input.onkeydown=ev=>{if(ev.key==='Enter')input.blur()}
     view[role]=input
   }else{
     const money=role==='offers'?(d.offerCash??Math.max(0,cash)):(d.wantCash??Math.max(0,-cash))
     if(money){
       const lineEl=element('cashLine',box);svg('moeda',element('ico',lineEl,'span'))
       put('b','Dinheiro',lineEl);put('strong',brl(money),lineEl)
     }
     if(!shown.length&&!money)element('empty',box,'small','Nada neste lado.')
   }
   if(d.edit&&!side.lots.length)element('empty',box,'small','Sem imóveis disponíveis.')
 })
 // Resumo (fica no fluxo antes do rodapé, nunca atrás dele).
 const sum=element('summary')
 put('div',d.edit?(d.counter?'Nova proposta':'Resumo da troca'):mine?'Resumo da troca':'Se você aceitar',sum).className='head'
 const main=element('main',sum),desc=element('desc',sum),bals=put('div','',sum)
 const foot=footer()
 const bar=element('mini',foot),barText=put('div','',bar),barSide=put('span','',bar)
 const lotCount=index
 const list=s.actions.map((a,i)=>({a,index:i})).filter(x=>x.a.kind!=='adjust'&&!(d.edit&&x.index<lotCount))
 footActions(foot,list,offer)
 const submit=list.find(x=>/^(Propor|Enviar)/.test(x.a.label))?.el
 if(submit)submit.classList.add('submit')
 function update(){
   const t=cashText(cash,proposer,target,s.me)
   fillText(main,t.main,'em');fillText(barText,t.mini,'b')
   const give=sides[s.me===proposer.id?pi:1-pi].lots.filter(l=>l.marked),get=sides[s.me===proposer.id?1-pi:pi].lots.filter(l=>l.marked)
   desc.textContent=[give.length?'Você entrega '+namesOf(give):'',get.length?(give.length?'e recebe ':'Você recebe ')+namesOf(get):''].filter(Boolean).join(' ')
   const meSide=proposer.id===s.me?proposer:target,otherSide=meSide===proposer?target:proposer
   const delta=x=>x===proposer?-cash:cash
   bals.replaceChildren()
   balance(bals,meSide.id,'Você',meSide.cash,meSide.cash+delta(meSide))
   balance(bals,otherSide.id,otherSide.name,otherSide.cash,otherSide.cash+delta(otherSide))
   barSide.textContent='Você '+brl(meSide.cash)+' → '+brl(meSide.cash+delta(meSide))
   if(view.offers&&view.offers!==document.activeElement)view.offers.value=cash>0?cash:''
   if(view.wants&&view.wants!==document.activeElement)view.wants.value=cash<0?-cash:''
   if(submit&&d.edit)submit.disabled=!((chosen[pi]||cash>0)&&(chosen[1-pi]||cash<0))||!!(d.counter&&d.identical&&cash===serverCash)
 }
 update()
}
function dealWaiting(){
 const w=s.dealWait
 head({mode:'mini',title:'Negociação',sub:'com '+w.withName+' · rodada '+w.round})
 const box=card(root,'waitCard');portrait(w.withId,box)
 put('h1','Aguardando '+w.withName+' responder',box)
 put('small','Rodada '+w.round+(w.seconds==null?' · avaliando a proposta…':''),box)
 if(w.seconds!=null){
   const timer=element('quizTimer',box),ring=element('ring',timer)
   put('b',clockText(w.seconds),ring);put('small','restante',ring)
 }
 put('p','A proposta é privada. Se o tempo acabar, ela é recusada automaticamente.',box)
 banner('info','relogio','Cada contraproposta renova os 5 minutos, até 10 minutos de negociação.')
}

// ---------- Pergunta e corrida ----------
function quizScreen(title,sub,question,options,pick,seconds,total){
 head({mode:'mini',title,sub})
 const timer=element('quizTimer'),ring=element('ring',timer)
 put('b',seconds==null?'':clockText(seconds),ring);put('small','restante',ring)
 ring.style.setProperty('--p',seconds==null||!total?'100%':Math.max(0,seconds/total)*100+'%')
 put('p',question,root).className='question'
 const box=element('options')
 options.forEach(({label,disabled},i)=>{
   const b=put('button','',box);b.type='button';b.className='option';b.disabled=!!disabled
   b.onclick=()=>pick(i)
   put('span','ABCD'[i]||String(i+1),b).className='letter';b.append(label)
 })
 element('topic',root,'small','Toque uma única vez na resposta.')
}
function quiz(){
 const title=s.title.replace(s.name+' · ','')
 const options=s.actions.map(a=>({label:a.label,disabled:a.disabled}))
 quizScreen('Pergunta',title,s.body.replace(s.name+' · ',''),options,index=>send('action',{index}),s.seconds,s.total||30)
}

// ---------- Resultados e eventos ----------
const raidTitles=['Invasão bem-sucedida','Invasão bloqueada','Perdeu o sorteio','Outro atacante foi sorteado','Prisão por 2 turnos']
function results(){
 const r0=s.results,night=r0.kind?r0.kind==='night':/amanheceu|noite/i.test(r0.title||'')
 const fromCard=r0.kind==='card'||/^carta|aniversário de quem|cesta de natal|vaquinha|ceia solidária|temporal no plano/i.test(r0.title||'')
 head({mode:'mini',title:fromCard?String(r0.title||'').replace(/^Carta( aplicada)? · /,''):r0.title,sub:night?'Resultado da noite':fromCard?'Carta aplicada':'Resultado'})
 const reports=r0.reports||[]
 // Disputas: dois ou mais atacantes no mesmo imóvel.
 const groups=new Map()
 if(night)for(const r of reports)if(r.id!=null&&r.lot!=null&&raidTitles.includes(r.title)){if(!groups.has(r.lot))groups.set(r.lot,[]);groups.get(r.lot).push(r)}
 const disputes=[...groups].filter(([,g])=>g.length>1),inDispute=new Set()
 // Invasões desta noite: todas as bem-sucedidas no topo, com ou sem disputa (quem invadiu sozinho sumia).
 const raids=night?reports.filter(r=>r.kind==='invade'&&r.id!=null&&r.lot!=null):[]
 if(raids.length){
   const box=card(root,'raids');put('h2','Invasões desta noite',box)
   const list=element('list',box)
   for(const r of raids){
     const t=s.map[r.lot],row=element('row result invade',list);portrait(r.id,row)
     const tx=element('txt',row);put('b',nameOf(r.id)+(r.id===s.me?' (você)':''),tx)
     const [lugar,...resto]=r.text.split(' · ').slice(1)
     put('small',lugar||t?.name||'',tx);if(resto.length)put('small',resto.join(' · '),tx)
     if(t)house(t,row)
     element('chip gold',row,'span','Invadiu')
   }
 }
 for(const [lot,g] of disputes){
   const drew=reports.find(r=>r.id==null&&r.lot===lot&&r.kind==='draw')
   if(drew)inDispute.add(drew)
   g.forEach(r=>inDispute.add(r))
   const winner=g.find(r=>r.kind==='invade'),passed=g.filter(r=>r.kind==='invade'||r.title==='Perdeu o sorteio').length
   const me=g.find(r=>r.id===s.me)
   if(me&&me.kind!=='invade')banner('ok','escudo',me.title==='Perdeu o sorteio'?'Sem punição: você passou pela defesa, mas o sorteio escolheu '+(winner?nameOf(winner.id):'outro jogador')+'.':'Sem punição: a defesa segurou você, mas em disputa ninguém vai preso.')
   const t=s.map[lot],box=card(root,'dispute')
   const top=element('disputeHead',box);house(t,top)
   const info=element('txt',top);put('small','Disputa pelo imóvel',info);put('h2',t.name,info);put('small','De '+t.ownerName,info)
   element('disputeSum',box,'div',g.length+' tentaram · '+(passed===0?'ninguém passou pela defesa':passed===1?'só 1 conseguiu · sem sorteio':passed+' conseguiram · sorteio'))
   const list=element('list',box)
   for(const r of [...g].sort((a,b)=>(b.kind==='invade')-(a.kind==='invade')||(b.title==='Perdeu o sorteio')-(a.title==='Perdeu o sorteio'))){
     const row=element('row result',list);portrait(r.id,row)
     const tx=element('txt',row);put('b',nameOf(r.id)+(r.id===s.me?' (você)':''),tx)
     put('small',r.kind==='invade'?'Passou pela defesa · '+(passed>1?'venceu o sorteio':'invadiu sem sorteio'):r.title==='Perdeu o sorteio'?'Passou pela defesa · perdeu o sorteio':'Barrado pela defesa',tx)
     element('chip '+(r.kind==='invade'?'gold':'green'),row,'span',r.kind==='invade'?'Invadiu':'Sem punição')
   }
 }
 const rest=reports.filter(r=>!inDispute.has(r)&&!raids.includes(r))
 if(rest.length||!disputes.length&&!raids.length){
   const box=card()
   if(disputes.length||raids.length)put('h2',night?'Sem invasão':'Os outros jogadores',box)
   const list=element('list',box)
   for(const [i,r] of rest.entries()){
     const row=element('row result '+r.kind,list)
     row.style.animationDelay=i*.14+'s'
     if(r.id!=null)portrait(r.id,row)
     if(r.lot!=null)house(s.map[r.lot],row)
     if(r.id==null&&r.lot==null){const ico=element('ico '+(r.kind==='jail'?'red':r.kind==='invade'?'gold':'green'),row,'span');svg(r.kind==='jail'?'cadeado':r.kind==='invade'?'alvo':'escudo',ico)}
     const info=element('txt',row)
     put('b',r.title,info);put('small',r.text,info)
     if(Number.isFinite(r.amount)&&r.amount)element('val '+(r.amount>0?'plus':'minus'),row,'div',(r.amount>0?'+':'−')+brl(Math.abs(r.amount)))
   }
   if(!reports.length)put('p',night?'Todos passaram.':'Nada mudou.',box)
 }
 if(!night)return
 if(reports.some(r=>r.kind==='invade'))banner('warn','alvo','A invasão dura os próximos 5 turnos de quem invadiu.')
 if(reports.some(r=>r.kind==='invade'&&r.id===s.me))banner('info','trocar','Na sua vez, escolha o proprietário em Negociar para comprar o imóvel ou oferecer sua saída.')
}
const nameOf=id=>s.family?.find(f=>f.id===id)?.name??''

// ---------- Cartas surpresa ----------
const cardArt={rifa:'🎟️',bolso:'🧥',gelo:'🧊',peru:'🦃',restituicao:'💰',iptu:'🧾',rojao:'🎆',blitz:'🚓',alvara:'📜',carona:'🎅',eixao:'🚴',eptg:'🚗',mutirao:'🧱',cerca:'⚡',leilao:'🔨',retomada:'🏚️',corrida:'🏁',gincana:'🎄',relampago:'❓',relampago2:'❓',aniversario:'🎂',cesta:'🧺',vaquinha:'🐷',solidaria:'🍽️',temporal:'⛈️'}
const cardEffect={rojao:['Cadeia','sem receber pela volta'],blitz:['Cadeia','vá direto para a Papuda'],alvara:['Alvará','guardado para sair da cadeia'],carona:['Saída','avance até a Saída'],eixao:['Avance','até o próximo imóvel à venda'],eptg:['Volte 3 casas','e cumpra a casa'],mutirao:['Obra grátis','escolha o imóvel'],cerca:['Cerca elétrica','escolha o imóvel'],leilao:['Leilão','começa em instantes para todos'],retomada:['Leilão','começa em instantes para todos'],corrida:['Corrida','pergunta para todos'],gincana:['Corrida','pergunta para todos'],relampago:['Pergunta','30 segundos para responder'],relampago2:['Pergunta','30 segundos para responder']}
const jailCard=c=>['rojao','blitz'].includes(c.id)
function cardKind(c){
 const k={solo:'individual',choice:'escolha',event:'evento',group:'coletiva'}[c.kind]||c.kind
 if(['individual','escolha','evento','coletiva'].includes(k))return k
 if(c.tone==='coletiva')return 'coletiva'
 if(['leilao','retomada','corrida','gincana'].includes(c.id))return 'evento'
 if(s.cardLots?.length||['mutirao','cerca'].includes(c.id))return 'escolha'
 return 'individual'
}
let shownCardKey=''
const signed=v=>(v>0?'+':'−')+brl(Math.abs(v))
function surprise(c,parent=root,opts={}){
 const kind=cardKind(c),amount=Number.isFinite(c.amount)?c.amount:null
 const tone=c.tone==='bom'||amount>0?'gain':c.tone==='ruim'||amount<0?'loss':c.tone==='coletiva'?'group':''
 const flipKey=[c.id,c.title,s.turn,s.cardId??''].join('|'),fresh=!opts.compact&&flipKey!==shownCardKey;if(fresh)shownCardKey=flipKey
 const el=element('sCard '+tone+(opts.compact?' compact':'')+(fresh?' flipIn':''),parent)
 el.setAttribute('role','group');el.setAttribute('aria-label','Carta surpresa: '+(c.title||''))
 const top=element('sTop',el);put('span','✦ Carta surpresa',top).className='sTag'
 put('span',{individual:'Individual',escolha:'Escolha',evento:'Abre evento',coletiva:'Coletiva'}[kind]||'Individual',top).className='sKind'+(kind==='coletiva'?' group':'')
 const body=element('sBody',el)
 element('sArt',body,'div',c.icon&&!/^[\w-]+$/.test(c.icon)?c.icon:cardArt[c.id]||'✦')
 const txt=element('sTxt',body)
 put('h2',c.title||'Carta surpresa',txt)
 logoEm(logoReal.cartas[c.id],txt,'naCarta')
 if(!opts.compact&&c.text)put('p',c.text,txt)
 // Com valor no saldo deste jogador, o número com sinal; senão o texto pronto do anfitrião.
 // Texto do anfitrião "Obra grátis · escolha o imóvel": a primeira parte em destaque, o resto embaixo.
 const [head0,...rest0]=String(c.effect||'').split(' · ')
 const [fx,fxSub]=amount?[signed(amount),c.effectSub??(c.effect&&!/R\$/.test(head0)?c.effect:'')]:c.effect?[head0,c.effectSub??(rest0.join(' · ')||cardEffect[c.id]?.[1]||'')]:cardEffect[c.id]||[amount===0?'Nada a pagar':'Carta','']
 const money=/^[+−-]?R\$/.test(fx)
 const fxTone=String(fx).startsWith('+')?'gain':String(fx).startsWith('−')||jailCard(c)?'loss':''
 const eff=element('sEffect '+fxTone+(money?'':' text'),el)
 put('b',fx,eff);put('small',opts.sub??fxSub??'',eff)
 el.setAttribute('aria-live','polite')
 return el
}
function cardBalance(before,after){
 const box=card(root,'sBalance')
 const a=element('sBal',box);put('small','Saldo agora',a);put('b',brl(before),a).className='secret'
 svg('seta',element('sArrow',box,'span'))
 const b=element('sBal',box);put('small','Depois da carta',b);put('b',brl(after),b).className='secret '+(after>before?'plus':'minus')
}
// Índices das ações de escolha (um botão por imóvel), alinhados a v.cardLots.
// v.cardLots tem o tamanho de v.actions: cardLots[k] é o imóvel do botão k, ou null.
function cardChoices(){
 const lots=s.cardLots||[]
 return lots.map((lot,index)=>({lot,index})).filter(x=>Number.isInteger(x.lot)&&s.map[x.lot]&&s.actions?.[x.index])
}
function cardPanel(c){
 const kind=cardKind(c),by=c.byName||nameOf(c.by)||'outro jogador'
 const decide=c.mine&&s.actions?.length>0
 if(kind==='evento'){
   head({mode:'mini',title:c.mine?'Sua carta':'Carta de '+by,sub:'Abre um evento para todos'})
   surprise(c)
   const race=['corrida','gincana'].includes(c.id)
   banner('info',race?'relogio':'martelo','Sem confirmação: '+(race?'a corrida começa':'o leilão abre')+' sozinho em instantes, na TV e em todos os celulares.')
   return
 }
 if(!decide){
   head({mode:'mini',title:c.mine?'Sua carta':'Carta de '+by,sub:'Casa Surpresa'})
   if(!c.mine){
     const who=card(root,'whoDrew');if(c.by!=null)portrait(c.by,who)
     const t=element('txt',who);put('b',by+' tirou uma carta',t);put('small','Só '+by+' confirma. Você acompanha.',t)
   }
   surprise(c,root,c.mine?{}:{sub:c.effectSub||'para '+by})
   banner('info','relogio',c.mine?'Aguarde: a carta é aplicada na TV.':'Acompanhe na TV. A carta é aplicada quando '+by+' confirmar.')
   return
 }
 head({mode:'mini',title:'Carta surpresa',sub:kind==='escolha'?'Você tirou · escolha um imóvel':'Você tirou · casa Surpresa'})
 const amount=Number.isFinite(c.amount)?c.amount:null
 const choices=kind==='escolha'?cardChoices():[]
 let label,index=s.actions.findIndex((a,k)=>!a.disabled&&a.kind!=='map'&&!Number.isInteger(s.cardLots?.[k]))
 if(choices.length){
   surprise(c,root,{compact:true}).style.margin='14px 14px 0'
   if(!choices.some(x=>x.lot===cardPick))cardPick=[...choices].sort((a,b)=>(s.map[b.lot].rent||0)-(s.map[a.lot].rent||0))[0].lot
   const box=card();put('h2',c.id==='cerca'?'Qual imóvel proteger?':'Onde fazer a obra grátis?',box)
   for(const x of choices){
     const t=s.map[x.lot],on=x.lot===cardPick
     const row=put('button','',box);row.type='button';row.className='lot'+(on?' on':'')
     row.setAttribute('role','radio');row.setAttribute('aria-checked',String(on))
     row.disabled=!!s.actions[x.index]?.disabled
     row.onclick=()=>{cardPick=x.lot;draw()}
     house(t,row);const txt=element('txt',row);put('b',t.name,txt)
     put('small',c.id==='cerca'?'Alarme 90% grátis na próxima noite':t.level<4?(t.level?'Obra '+t.level:'Sem obra')+' → Obra '+(t.level+1):t.label,txt)
     element('price',row,'span',c.id==='cerca'?'90%':'Aluguel ↑')
     const ch=element('check',row,'span');if(on)svg('ok',ch)
   }
   put('small',c.id==='cerca'?'Só aparecem imóveis seus sem hipoteca e sem invasão.':'Só aparecem imóveis de conjunto completo, sem hipoteca e abaixo da obra 4.',box).style.marginTop='10px'
   const pick=choices.find(x=>x.lot===cardPick)
   index=pick.index
   label=(c.id==='cerca'?'Confirmar cerca em ':'Confirmar obra em ')+s.map[pick.lot].name
 }else{
   surprise(c)
   if(jailCard(c))scene(s.map[5],'Papuda · cadeia',card(root,'sJail'))
   else if(amount)cardBalance(s.cash,s.cash+amount)
   label=jailCard(c)?'Confirmar e ir para a cadeia':amount>0?'Confirmar e receber '+brl(amount):amount<0?'Confirmar e pagar '+brl(-amount):'Confirmar'
 }
 const f=footer();f.classList.add('settle')
 put('small','Nada muda até você confirmar.'+(s.seconds!=null?' Em '+(s.total||30)+' s a carta é aplicada sozinha.':''),f)
 button(label,()=>send('action',{index}),index<0||!!s.actions[index]?.disabled,f,true)
}
function confirmations(e,parent=root){
 const confirmed=e.confirmed||[],pending=e.pending||[]
 const list=(s.family||[]).filter(p=>!p.out).map(p=>({...p,ok:confirmed.includes(p.id)||!pending.includes(p.name)&&!(p.id===s.me&&!e.locked)}))
 const done=list.filter(p=>p.ok).length
 const box=card(parent,'confirm')
 const top=element('confirmHead',box);put('h2','Confirmações',top);put('b',done+' de '+list.length,top)
 const bar=element('confirmBar',box);put('i','',bar).style.width=(list.length?done/list.length*100:0)+'%'
 const rows=element('list',box)
 for(const p of list){
   const row=element('row confirmRow'+(p.id===s.me?' me':''),rows)
   portrait(p.id,row)
   const t=element('txt',row);put('b',(p.id===s.me?'Você':p.name),t)
   const note=p.id===e.by?'Tirou a carta':p.id===s.me?e.mine?.text:e.notes?.[p.id]
   if(note)put('small',note,t)
   const st=element('state '+(p.ok?'ok':'wait'),row,'span')
   if(p.ok){svg('ok',st);st.append('Confirmou')}else st.append(p.id===s.me?'Falta você':'Aguardando')
 }
 return box
}
function cardEvent(e){
 const by=e.byName||nameOf(e.by)
 const c={...(e.card||{}),by:e.by,byName:by,amount:e.mine?.amount,kind:'coletiva'}
 const sub=e.mine?.text||''
 if(e.locked){
   head({mode:'mini',title:'Carta coletiva',sub:'Você confirmou'})
   const box=card(root,'ready sWait');svg('ok',element('badge',box))
   put('h1','Você confirmou',box)
   const left=(e.pending||[]).filter(n=>n!==s.name)
   put('p',left.length?'Aguardando '+(left.length>1?left.slice(0,-1).join(', ')+' e '+left.at(-1):left[0])+' confirmar.':'Todos confirmaram.',box)
   surprise(c,box,{compact:true,sub})
   confirmations(e)
   banner('info','relogio','Se o tempo acabar, a carta é aplicada para todos.')
   return
 }
 head({mode:'mini',title:'Carta coletiva',sub:(e.by===s.me?'Você tirou':by+' tirou')+' · todos confirmam'})
 surprise(c,root,{sub})
 confirmations(e)
 const f=footer();f.classList.add('settle')
 put('small','Em '+(e.total||30)+' s a carta é aplicada mesmo sem confirmação.',f)
 const amount=Number.isFinite(e.mine?.amount)?e.mine.amount:0
 button('Confirmar'+(amount>0?' · receber '+brl(amount):amount<0?' · pagar '+brl(-amount):''),()=>send('confirm'),false,f,true)
}
function eventPanel(e){
 if(e.kind==='card')return cardEvent(e)
 if(e.locked){
   head({mode:'mini',title:e.kind==='night'?'A noite cai':e.kind==='race'?'Corrida do conhecimento':'Leilão da Caixa',sub:e.kind==='night'&&(e.round??s.round)?'Início da rodada '+(e.round??s.round)+' · escolha enviada':'Escolha enviada'})
   const box=card(root,'ready');const badge=element('badge',box);svg('ok',badge)
   put('h1','Escolha confirmada',box)
   return put('p','Aguarde o resultado na TV.',box)
 }
 if(e.kind==='race')return quizScreen('Corrida do conhecimento',e.topic,e.question,e.options.map(label=>({label})),choice=>send('answer',{choice}),e.seconds,e.total||30)
 if(e.kind==='auction')return bidPanel(e)
 const back=()=>{strategy=null;draw();scrollTo(0,0)}
 const at=e.round??s.round
 head({mode:'mini',title:'A noite cai',sub:at?'Início da rodada '+at:'Escolha em segredo',back:strategy?back:null})
 if(!strategy){
   const box=element('night')
   put('b',at?'A noite cai · início da rodada '+at:'Escolha em segredo',box)
   const block=e.attackBlock??(e.targets?.length?null:'semAlvos')
   put('small',block?'Proteja seus imóveis ou passe a noite.':'Invada uma propriedade ou proteja-se!',box)
   const stack=element('stack');stack.style.padding='0 14px'
   const why={janela:['Faltam menos de 5 rodadas','A invasão dura 5 turnos e precisa caber na partida.'],cadeia:['Você está na cadeia','Na cadeia não dá para invadir.'],semAlvos:['Nenhum imóvel para invadir','Os imóveis dos outros estão hipotecados ou já invadidos.']}[block]||['Indisponível','']
   const raids=s.map.filter(t=>t.tenant===s.me)
   for(const [key,title,desc,disabled,icon] of [['guard','Proteger','Escolha um ou mais imóveis.',!e.mine?.length,'escudo'],['attack','Invadir',block?why[0]:'Um alvo · sozinho: 25% de risco de prisão.',!!block,'alvo']]){
     const locked=key==='attack'&&disabled
     const b=put('button','',stack);b.type='button';b.className='choiceCard'+(locked?' locked':'');b.disabled=disabled
     b.onclick=()=>{strategy=key;draw()}
     svg(locked?'cadeado':icon,element('ico',b,'span'))
     const t=element('txt',b);put('b',title,t);const d=put('small',desc,t);if(locked)d.className='why'
     if(locked&&why[1]){put('small',why[1],t);b.setAttribute('aria-description',desc)}
     if(key==='attack'&&!locked)for(const r of raids)element('chip gold active',t,'span','Ocupa '+r.name+' · '+(r.turnsLeft===1?'1 turno':r.turnsLeft+' turnos'))
     if(!disabled)svg('seta',b,'i chev')
   }
   const pass=button('Passar esta noite',()=>send('pass'),false,stack);pass.classList.add('ghost')
   if(raids.length&&!block)banner('info','alvo','No modo Celular dá para invadir de novo: cada invasão conta os próprios 5 turnos.')
   return
 }
 if(strategy==='guard'){
   const box=element('night');put('b','Proteger imóveis',box)
   put('small','A proteção substitui a defesa base nesta noite. Toque de novo para desmarcar.',box)
   const items=Object.entries(draft).map(([lot,tier])=>({lot:+lot,tier}))
   const cost=items.reduce((a,b)=>a+e.prices[b.lot][b.tier],0)
   for(const i of e.mine){
     const t=s.map[i],c=card(root,'security'),who=element('who',c)
     house(t,who);const info=element('txt',who);put('h2',t.name,info)
     const current=e.tiers[draft[i]]
     put('small',(e.shields?.includes(i)?'Cerca elétrica · '+e.defenses[i]+'% grátis':'Defesa base de '+e.defenses[i]+'%')+(current?' → '+current[2]+'%':''),info)
     const row=element('tiers',c)
     e.tiers.forEach(([label,,rate],tier)=>{
       const price=e.prices[i][tier]
       const b=put('button','',row);b.type='button';b.className='tier'+(draft[i]===tier?' on':'')
       b.disabled=cost-(e.prices[i][draft[i]]||0)+price>s.cash
       b.onclick=()=>{attack=null;if(draft[i]===tier)delete draft[i];else draft[i]=tier;draw()}
       b.setAttribute('aria-pressed',String(draft[i]===tier))
       b.append(label);put('div',rate+'%',b);put('span',brl(price),b)
     })
   }
   const bottom=element('footer settle')
   put('small','Saldo após a proteção · '+brl(s.cash-cost),bottom)
   const row=element('btnRow',bottom);row.style.gridTemplateColumns='1fr 2fr'
   button('Voltar',back,false,row).classList.add('ghost')
   button('Proteger por '+brl(cost),()=>send('guard',{items}),!cost,row,true)
 }else{
   const box=element('night');put('b','Invadir um imóvel',box)
   put('small','Se conseguir, você recebe metade do aluguel pelos seus próximos 5 turnos. O dono mantém o patrimônio e o imposto.',box)
   const c=card()
   for(const lot of e.targets){
     const t=s.map[lot]
     const row=put('button','',c);row.type='button';row.className='lot'+(attack===lot?' on':'')
     row.setAttribute('role','radio');row.setAttribute('aria-checked',String(attack===lot))
     row.onclick=()=>{draft={};attack=lot;draw()}
     house(t,row);const txt=element('txt',row);put('b',t.name,txt);put('small',t.ownerName,txt)
     element('price',row,'span','½ '+brl(Math.round(t.rent/2)))
     const ch=element('check',row,'span');if(attack===lot)svg('ok',ch)
   }
   const rules=card(root,'raidRules')
   put('h2','Se outros escolherem o mesmo imóvel',rules)
   for(const [icon,txt] of [['escudo','Cada um enfrenta a defesa com o próprio dado.'],['trocar','Sorteio só se mais de um passar pela defesa.'],['cadeado','Em disputa ninguém vai preso. Sozinho: 25% de risco de prisão.']]){
     const r=element('ruleLine',rules);svg(icon,element('ico',r,'span'));put('span',txt,r)
   }
   const bottom=element('footer settle')
   const row=element('btnRow',bottom);row.style.gridTemplateColumns='1fr 2fr'
   button('Voltar',back,false,row).classList.add('ghost')
   button(attack==null?'Escolha o alvo':'Invadir '+s.map[attack].name,()=>send('attack',{lot:attack}),attack==null,row,true)
 }
}
function bidPanel(e){
 const t=s.map[e.lot]
 head({mode:'mini',title:'Leilão da Caixa',sub:'Todos dão lance pelo celular',marca:'caixa'})
 // Fase 4 (M4): sem abas durante o leilão; ficha compacta, cartão roxo do maior lance e lista dos outros lances.
 root.querySelector('.tabbar')?.remove();root.classList.remove('withTabs')
 const box=card(root,'bid')
 const ficha=element('bidLot',box);house(t,ficha)
 const info=element('txt',ficha);put('b',t.name,info)
 put('small','Valor '+brl(t.price)+' · aluguel '+brl(t.rent),info)
 const saldo=put('small','Seu saldo: ',info);element('secret',saldo,'span',brl(s.cash))
 const lead=element('bidLead',box)
 put('small','Maior lance',lead)
 element('bidPrice',lead,'strong',brl(e.bid))
 const who=element('leader',lead,'span')
 if(e.leader!=null){element('coroa',who,'i');portrait(e.leader,who);who.append(e.leader===s.me?'Você lidera':e.leaderName+' lidera')}
 else{who.classList.add('vazio');who.append('Sem lance ainda')}
 if(e.withdrawn||e.leader===s.me||e.bid>=s.cash){
   element('bidNote',box,'p',e.withdrawn?'Você saiu deste leilão.':e.leader===s.me?'Aguardando os outros jogadores.':'Saldo insuficiente para cobrir.')
 }else{
   const row=element('bigBid',box)
   // +1/+10/+100 vindos da TV (rules.bidSteps); +100 sempre visível e desabilitado sem saldo.
   const passos=Array.isArray(e.steps)&&e.steps.length?e.steps:[1,10]
   row.style.gridTemplateColumns='repeat('+passos.length+',1fr)'
   passos.forEach((delta,i)=>{
     const b=button('+R$ '+delta,()=>send('bid',{base:e.bid,delta}),e.bid+delta>s.cash,row,i===0)
     b.setAttribute('aria-label','Lance de '+brl(e.bid+delta))
   })
   const out=button('Desistir deste leilão',()=>send('withdraw'),false,box);out.classList.add('danger','bidOut')
 }
 // Lances dos outros jogadores, quando a TV enviar (e.bids: [{id,name,bid,out}]).
 const outros=Array.isArray(e.bids)?e.bids.filter(b=>b.id!==e.leader):[]
 if(outros.length){
   const list=element('bidList',box)
   for(const b of outros){
     const r=element('bidRow',list);portrait(b.id,r)
     put('b',b.id===s.me?'Você':b.name,r)
     element('val'+(b.out?' fora':''),r,'span',b.out?'Desistiu':b.bid?brl(b.bid):'Sem lance')
   }
 }
}
