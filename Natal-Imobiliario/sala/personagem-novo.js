// Personagem "Novo" (25/12/2026): quem não é da família cria o próprio personagem pelo celular.
// Etapa 1: lógica pura (ainda não carregada pelo index.html). Contrato: revisoes/personagem-novo/contrato.md.
// Ids 0–8 continuam sendo a família. Os criados recebem ids a partir de 9, em sequência, e o id nunca é reaproveitado.
// O nome é sempre texto: quem mostra usa textContent ou escapa, nunca innerHTML com o nome cru.
// A foto não entra no arquivo da biblioteca: aqui fica só {v, mime}. Os bytes vão para a pasta de dados local pelo
// adaptador pnArmazemFotos (etapa 2: Natal.cs) e somem de verdade quando a foto ou o personagem são apagados.
;(function(raiz){
const pnRegras={
  versao:1,primeiroId:9,idMax:99999,nomeMax:12,maxSalvos:40,
  fotoLado:256,fotoMaxBytes:96*1024,fotoTipos:['image/jpeg','image/png','image/webp'],
  alturaMin:100,alturaMax:200,alturaPadrao:170,   // cm
  corpos:4,peles:6,cabelos:6,roupas:6,
  acessorios:['','oculos','escuros','bone','chapeu','gorro'],
  vozes:['animada-m','calma-m','animada-f','calma-f'],
  reservados:['novo','narradora','narrador','bot','ninguem','ninguém']
}
const pnFamilia=['Claudiano','Fernanda','Glauciane','Rogério','Samara','Vovó Josefa','Victor','Nataly','Ricardo']
// Cristina entrou na família depois dos criados (ids 9+), com um id reservado que nunca é dado a um criado.
const pnCristina=99
const pnErros={
  nome_vazio:'Escreva um nome.',nome_longo:'Use até '+pnRegras.nomeMax+' letras.',nome_caracteres:'Use só letras, números, espaço, ponto, hífen ou apóstrofo.',
  nome_repetido:'Já existe alguém com esse nome.',nome_reservado:'Esse nome não pode ser usado.',aparencia:'Escolha inválida.',voz:'Voz inválida.',
  limite:'Chegou ao limite de '+pnRegras.maxSalvos+' personagens salvos.',nao_existe:'Esse personagem não existe mais.',familia:'Os personagens da família não podem ser mudados.',
  ocupado:'Outra pessoa está usando esse personagem.',em_partida:'Esse personagem está numa partida em andamento.',
  foto_tipo:'Envie uma foto JPEG, PNG ou WebP.',foto_grande:'A foto ficou grande demais.',foto_invalida:'Não deu para ler essa foto.',comando:'Pedido inválido.'
}
let pnArquivo={versao:pnRegras.versao,proximoId:pnRegras.primeiroId,lista:[],apagados:[]}

// ===== Nome =====
const pnLetras=s=>Array.from(s).length
const pnNomeRe=/^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} .'’-]*$/u
function pnNormalizarNome(s){return typeof s==='string'?s.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g,'').replace(/\s+/g,' ').trim():''}
const pnChaveNome=s=>pnNormalizarNome(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
function pnValidarNome(bruto,ignorarId=null){
  const nome=pnNormalizarNome(bruto)
  if(!nome)return {ok:false,erro:'nome_vazio'}
  if(pnLetras(nome)>pnRegras.nomeMax)return {ok:false,erro:'nome_longo'}
  if(!pnNomeRe.test(nome))return {ok:false,erro:'nome_caracteres'}
  const k=pnChaveNome(nome)
  if(pnRegras.reservados.includes(k))return {ok:false,erro:'nome_reservado'}
  if(k==='cristina'||pnFamilia.some(n=>pnChaveNome(n)===k)||pnArquivo.lista.some(p=>p.id!==ignorarId&&pnChaveNome(p.nome)===k))return {ok:false,erro:'nome_repetido'}
  return {ok:true,nome}
}

// ===== Aparência e voz =====
const pnInt=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
const pnGeneroCorpo=corpo=>corpo>=2?'f':'m'
function pnValidarAparencia(o){
  return !!o&&typeof o==='object'&&pnInt(o.corpo,pnRegras.corpos-1)&&pnInt(o.pele,pnRegras.peles-1)&&pnInt(o.cabelo,pnRegras.cabelos-1)&&
    pnInt(o.roupa,pnRegras.roupas-1)&&pnRegras.acessorios.includes(o.acess)
}
const pnValidarAltura=a=>Number.isInteger(a)&&a>=pnRegras.alturaMin&&a<=pnRegras.alturaMax
const pnAltura=id=>(pnDe(id)||pnApagado(id))?.altura??pnRegras.alturaPadrao
const pnValidarVoz=v=>pnRegras.vozes.includes(v)
function pnSortear(rng=Math.random,corpo=null){
  const n=k=>Math.floor(rng()*k)
  const c=corpo??n(pnRegras.corpos)
  return {corpo:c,pele:n(pnRegras.peles),cabelo:n(pnRegras.cabelos),roupa:n(pnRegras.roupas),
    acess:rng()<.5?'':pnRegras.acessorios[1+n(pnRegras.acessorios.length-1)],voz:(rng()<.5?'animada-':'calma-')+pnGeneroCorpo(c)}
}

// ===== Consultas =====
const pnDe=id=>pnArquivo.lista.find(p=>p.id===id)||null
const pnApagado=id=>pnArquivo.apagados.find(p=>p.id===id)||null
const pnEhFamilia=id=>Number.isInteger(id)&&(id>=0&&id<pnFamilia.length||id===pnCristina)
const pnEhNovo=id=>!!pnDe(id)
// Vale para saves, históricos e placares: família, criados e apagados (que ficam como lembrança, sem foto).
let pnValidando=null   // arquivo em validação (arquivo.js): os ids aceitos são os dele, não os carregados
const pnIdValido=id=>pnEhFamilia(id)||(pnValidando?pnValidando.has(id):!!pnDe(id)||!!pnApagado(id))
const pnIdOk=id=>pnIdValido(id)
// Valida um arquivo inteiro (saves, históricos, placares) com os personagens que vêm nele.
function pnValidandoCom(arquivoPersonagens,f){
  const antes=pnValidando
  pnValidando=new Set(arquivoPersonagens&&pnValidarArquivo(arquivoPersonagens)?[...arquivoPersonagens.lista,...arquivoPersonagens.apagados].map(p=>p.id):[])
  try{return f()}finally{pnValidando=antes}
}
// Nome em HTML: sempre escapado (ou textContent).
const pnEscapar=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const pnLista=()=>pnArquivo.lista.map(pnCopia)
const pnNome=id=>id===pnCristina?'Cristina':pnEhFamilia(id)?pnFamilia[id]:(pnDe(id)||pnApagado(id))?.nome??null
const pnGenero=id=>(pnDe(id)||pnApagado(id))?.genero??null
// Chave das reações gravadas (narracao.js, vozesLista.reacoes): uma por voz, compartilhada por quem escolhe a mesma voz.
const pnChaveVoz=id=>{const p=pnDe(id)||pnApagado(id);return p?'novo-'+p.voz:null}
function pnCopia(p){const c={...p};if(p.foto)c.foto={...p.foto};return c}

// ===== Criar, editar, apagar =====
function pnMontar(dados,base){
  const nome=pnValidarNome(dados.nome??base?.nome,base?.id??null)
  if(!nome.ok)return nome
  const ap={corpo:dados.corpo??base?.corpo,pele:dados.pele??base?.pele,cabelo:dados.cabelo??base?.cabelo,roupa:dados.roupa??base?.roupa,acess:dados.acess??base?.acess??''}
  if(!pnValidarAparencia(ap))return {ok:false,erro:'aparencia'}
  const voz=dados.voz??base?.voz??('animada-'+pnGeneroCorpo(ap.corpo))
  if(!pnValidarVoz(voz))return {ok:false,erro:'voz'}
  const altura=dados.altura??base?.altura??pnRegras.alturaPadrao
  if(!pnValidarAltura(altura))return {ok:false,erro:'aparencia'}
  return {ok:true,valores:{nome:nome.nome,...ap,altura,voz,genero:pnGeneroCorpo(ap.corpo)}}
}
function pnCriar(dados={},agora=Date.now()){
  if(pnArquivo.lista.length>=pnRegras.maxSalvos)return {ok:false,erro:'limite'}
  const m=pnMontar(dados,null)
  if(!m.ok)return m
  if(pnArquivo.proximoId===pnCristina)pnArquivo.proximoId++
  if(pnArquivo.proximoId>pnRegras.idMax)return {ok:false,erro:'limite'}
  const p={id:pnArquivo.proximoId++,...m.valores,foto:null,estreou:false,criado:agora,editado:agora}
  pnArquivo.lista.push(p)
  pnAvisar('criado',p.id)
  return {ok:true,id:p.id,personagem:pnCopia(p)}
}
function pnEditar(id,dados={},ctx={},agora=Date.now()){
  if(pnEhFamilia(id))return {ok:false,erro:'familia'}
  const p=pnDe(id)
  if(!p)return {ok:false,erro:'nao_existe'}
  if(ctx.ocupado?.(id))return {ok:false,erro:'ocupado'}
  if(ctx.emPartida?.(id))return {ok:false,erro:'em_partida'}
  const m=pnMontar(dados,p)
  if(!m.ok)return m
  Object.assign(p,m.valores,{editado:agora})
  pnAvisar('editado',id)
  return {ok:true,id,personagem:pnCopia(p)}
}
// Apagar tira da lista e apaga a foto de verdade. Fica uma lembrança sem foto (nome, desenho e voz), só para
// partidas salvas, históricos e placares antigos continuarem abrindo e mostrando quem jogou.
function pnApagar(id,ctx={}){
  if(pnEhFamilia(id))return {ok:false,erro:'familia'}
  const p=pnDe(id)
  if(!p)return {ok:false,erro:'nao_existe'}
  if(ctx.ocupado?.(id))return {ok:false,erro:'ocupado'}
  if(ctx.emPartida?.(id))return {ok:false,erro:'em_partida'}
  if(p.foto)pnArmazemFotos.apagar(id)
  pnArquivo.lista=pnArquivo.lista.filter(x=>x!==p)
  const {foto,estreou,criado,editado,...resto}=p
  pnArquivo.apagados=pnArquivo.apagados.filter(x=>x.id!==id).concat({...resto,apagado:true})
  pnAvisar('apagado',id)
  return {ok:true,id}
}

// ===== Foto =====
// Aceita só data URI JPEG/PNG/WebP em base64, até fotoMaxBytes, com a assinatura do formato conferida nos bytes.
// O celular já manda reduzida a ~256×256 por canvas (o que também descarta os metadados, como EXIF e GPS).
const pnAssinaturas={'image/jpeg':b=>b[0]===0xff&&b[1]===0xd8&&b[2]===0xff,'image/png':b=>[0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a].every((x,i)=>b[i]===x),
  'image/webp':b=>String.fromCharCode(...b.slice(0,4))==='RIFF'&&String.fromCharCode(...b.slice(8,12))==='WEBP'}
function pnBytesBase64(s){
  if(typeof atob==='function'){const t=atob(s),b=new Uint8Array(t.length);for(let i=0;i<t.length;i++)b[i]=t.charCodeAt(i);return b}
  return Uint8Array.from(Buffer.from(s,'base64'))
}
function pnValidarFoto(url){
  if(typeof url!=='string')return {ok:false,erro:'foto_invalida'}
  if(!/^data:image\/(jpeg|png|webp);base64,/.test(url))return {ok:false,erro:'foto_tipo'}
  if(url.length>Math.ceil(pnRegras.fotoMaxBytes*4/3)+40)return {ok:false,erro:'foto_grande'}
  const m=/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(url)
  if(!m||m[2].length%4)return {ok:false,erro:'foto_invalida'}
  let b
  try{b=pnBytesBase64(m[2])}catch{return {ok:false,erro:'foto_invalida'}}
  if(b.length>pnRegras.fotoMaxBytes)return {ok:false,erro:'foto_grande'}
  if(b.length<16||!pnAssinaturas[m[1]](b))return {ok:false,erro:'foto_invalida'}
  return {ok:true,mime:m[1],bytes:b.length,url}
}
function pnDefinirFoto(id,url,ctx={}){
  const p=pnDe(id)
  if(pnEhFamilia(id))return {ok:false,erro:'familia'}
  if(!p)return {ok:false,erro:'nao_existe'}
  if(ctx.ocupado?.(id))return {ok:false,erro:'ocupado'}
  const f=pnValidarFoto(url)
  if(!f.ok)return f
  p.foto={v:(p.foto?.v||0)+1,mime:f.mime}
  pnArmazemFotos.salvar(id,f.url,p.foto.v)
  pnAvisar('foto',id)
  return {ok:true,id,v:p.foto.v}
}
function pnApagarFoto(id,ctx={}){
  const p=pnDe(id)
  if(pnEhFamilia(id))return {ok:false,erro:'familia'}
  if(!p)return {ok:false,erro:'nao_existe'}
  if(ctx.ocupado?.(id))return {ok:false,erro:'ocupado'}
  if(p.foto){p.foto=null;pnArmazemFotos.apagar(id);pnAvisar('foto',id)}
  return {ok:true,id}
}
// Adaptador das fotos: na etapa 2 o sala.js troca por um que fala com o Natal.cs (pasta de dados local).
// Aqui fica só na memória, para testes e para o navegador sem o programa do Windows.
let pnArmazemFotos=(()=>{const m=new Map();return {salvar:(id,url,v)=>m.set(id,{url,v}),apagar:id=>m.delete(id),ler:id=>m.get(id)?.url??null,todas:()=>new Map(m)}})()
const pnUsarArmazem=a=>{pnArmazemFotos=a}
const pnFoto=id=>pnDe(id)?.foto?pnArmazemFotos.ler(id):null

// ===== Entrada especial (só na primeira partida de cada personagem, em qualquer dos três jogos) =====
function pnEstreias(ids){
  const novos=ids.filter(id=>pnDe(id)&&!pnDe(id).estreou)
  for(const id of novos)pnDe(id).estreou=true
  if(novos.length)pnAvisar('estreia',novos)
  return novos
}

// ===== Comandos do celular: {type:'pn', acao, n, ...} =====
// ctx: {ocupado(id)→bool (escolhido por outro celular), emPartida(id)→bool, escolher(id)→bool (ocupa o personagem para este celular)}
function pnComando(m,ctx={}){
  if(!m||typeof m!=='object'||m.type!=='pn')return {ok:false,erro:'comando'}
  const id=m.id
  const dados=m.dados&&typeof m.dados==='object'&&!Array.isArray(m.dados)?m.dados:{}
  const so=o=>Object.fromEntries(['nome','corpo','pele','cabelo','roupa','acess','voz','altura'].filter(k=>k in o).map(k=>[k,o[k]]))
  switch(m.acao){
    case 'criar':{const r=pnCriar(so(dados));if(r.ok&&ctx.escolher)ctx.escolher(r.id);return r}
    case 'editar':return pnEditar(id,so(dados),ctx)
    case 'apagar':return pnApagar(id,ctx)
    case 'foto':return pnDefinirFoto(id,m.foto,ctx)
    case 'apagarFoto':return pnApagarFoto(id,ctx)
    case 'aleatorio':return {ok:true,dados:pnSortear(Math.random,pnInt(dados.corpo,pnRegras.corpos-1)?dados.corpo:null)}
    case 'ouvir':return pnValidarVoz(m.voz)?{ok:true,voz:m.voz}:{ok:false,erro:'voz'}
    case 'validarNome':{const r=pnValidarNome(m.nome,Number.isInteger(id)?id:null);return r}
    default:return {ok:false,erro:'comando'}
  }
}

// ===== Visão para os celulares (sem a foto: ela vai em mensagem própria, só para quem está na sala) =====
const pnVisao=(ocupado=()=>false)=>pnArquivo.lista.map(p=>({id:p.id,nome:p.nome,corpo:p.corpo,pele:p.pele,cabelo:p.cabelo,roupa:p.roupa,acess:p.acess,altura:p.altura??pnRegras.alturaPadrao,voz:p.voz,genero:p.genero,
  foto:p.foto?p.foto.v:0,estreou:p.estreou,ocupado:!!ocupado(p.id)}))

// ===== Persistência (campo opcional library.personagens) =====
function pnExportar(){return {versao:pnArquivo.versao,proximoId:pnArquivo.proximoId,lista:pnArquivo.lista.map(pnCopia),apagados:pnArquivo.apagados.map(p=>({...p}))}}
function pnValidarArquivo(a){
  try{
    const ok=c=>{if(!c)throw 0}
    ok(a&&typeof a==='object'&&a.versao===1&&pnInt(a.proximoId,pnRegras.idMax+1)&&a.proximoId>=pnRegras.primeiroId&&Array.isArray(a.lista)&&Array.isArray(a.apagados))
    ok(a.lista.length<=pnRegras.maxSalvos&&a.apagados.length<=pnRegras.idMax)
    const ids=[...a.lista,...a.apagados].map(p=>p.id)
    ok(new Set(ids).size===ids.length&&ids.every(id=>Number.isInteger(id)&&id>=pnRegras.primeiroId&&id<a.proximoId))
    const chaves=new Set(pnFamilia.map(pnChaveNome))
    for(const p of [...a.lista,...a.apagados]){
      const nome=pnNormalizarNome(p.nome)
      ok(nome===p.nome&&nome&&pnLetras(nome)<=pnRegras.nomeMax&&pnNomeRe.test(nome)&&pnValidarAparencia(p)&&(p.altura===undefined||pnValidarAltura(p.altura))&&pnValidarVoz(p.voz)&&p.genero===pnGeneroCorpo(p.corpo))
    }
    for(const p of a.lista){
      const k=pnChaveNome(p.nome);ok(!chaves.has(k));chaves.add(k)
      ok(p.foto===null||p.foto&&pnInt(p.foto.v,1e9)&&p.foto.v>0&&pnRegras.fotoTipos.includes(p.foto.mime)&&Object.keys(p.foto).length===2)
      ok(typeof p.estreou==='boolean'&&pnInt(p.criado,8e15)&&pnInt(p.editado,8e15))
    }
    for(const p of a.apagados)ok(p.apagado===true&&!('foto' in p))
    return true
  }catch{return false}
}
function pnCarregar(a){
  if(a===undefined||a===null){pnArquivo={versao:pnRegras.versao,proximoId:pnRegras.primeiroId,lista:[],apagados:[]};return true}
  if(!pnValidarArquivo(a))return false
  pnArquivo=JSON.parse(JSON.stringify(a))
  return true
}

// ===== Aviso de mudanças (a integração salva a biblioteca, atualiza names[] e manda as visões) =====
let pnOuvintes=[]
const pnAoMudar=f=>{pnOuvintes.push(f);return ()=>{pnOuvintes=pnOuvintes.filter(x=>x!==f)}}
function pnAvisar(tipo,id){for(const f of pnOuvintes)try{f(tipo,id)}catch{}}

// ===== Ajudas para a integração (etapa 2) =====
// Coloca os nomes dos criados e das lembranças em names[] (array esparso: os ids apagados da lista seguem com o nome
// para o histórico). Não mexe nos ids 0–8.
function pnRegistrarNomes(names){
  for(let id=pnFamilia.length;id<names.length;id++)if(id!==pnCristina)delete names[id]
  for(const p of [...pnArquivo.apagados,...pnArquivo.lista])names[p.id]=p.nome
  return names
}

const api={pnRegras,pnFamilia,pnErros,pnNormalizarNome,pnChaveNome,pnValidarNome,pnValidarAparencia,pnValidarVoz,pnValidarAltura,pnAltura,pnGeneroCorpo,pnSortear,
  pnDe,pnApagado,pnEhFamilia,pnEhNovo,pnIdValido,pnLista,pnNome,pnGenero,pnChaveVoz,pnCriar,pnEditar,pnApagar,pnValidarFoto,pnDefinirFoto,
  pnApagarFoto,pnUsarArmazem,pnValidandoCom,pnEscapar,pnIdOk,pnFoto,pnEstreias,pnComando,pnVisao,pnExportar,pnValidarArquivo,pnCarregar,pnAoMudar,pnRegistrarNomes,
  pnArmazem:()=>pnArmazemFotos}
Object.assign(raiz,api)
if(typeof module!=='undefined'&&module.exports)module.exports=api
})(typeof window!=='undefined'?window:globalThis);
