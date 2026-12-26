// Desenhista do personagem "Novo" (arte nova aprovada em 25/12/2026). Serve à TV e ao celular.
// A arte vem de boneco-arte.js (gerado por ferramentas/bonecos.py): 4 corpos em 6 poses, máscara de cores e acessórios.
// API: Boneco.pixel(o,rosto) → Promise<dataURL> (sem cache); Boneco.imagem(o,{rosto}) → Promise<endereço blob:> (com cache);
//      Boneco.imagemPronta(o,{rosto}) → endereço|null.
// o = {corpo:0–3, pele:0–5, cabelo:0–5, roupa:0–5, acess:''|'oculos'|'escuros'|'bone'|'chapeu'|'gorro', pose:'idle'|'walk'|'cheer'|'sad'}
// Tamanhos: corpo 240x432; 'walk' é uma tira de 4 passos de 288x432 (a TV anima); rosto é quadrado.
;(function(raiz){
const PELES=['#f6cfae','#e8b088','#cf8f5f','#a5683f','#74452a','#4e2d1d'],CABELOS=['#1d1518','#4a2c1c','#8a5428','#d9a441','#b8432a','#b9b6bd'],ROUPAS=['#b3283c','#2a5ca8','#2b7d52','#d8932a','#6a3fa0','#2b3047']
const ACESSORIOS=['','oculos','escuros','bone','chapeu','gorro'],POSES=['idle','walk','cheer','sad'],CORPOS=4,LIMITE_CACHE=240
const QUADROS={idle:[0],walk:[1,2,3,2],cheer:[4],sad:[5]}
// Pontos de encaixe por corpo e pose, em pixels da célula: olho [x,y], orelha (perfil), centro e altura da testa, giro em graus,
// mão (na pose triste, os óculos param onde começa a mão). lente/chapeu = larguras; rosto = lado do recorte.
const ENCAIXE=[
 {lente:78,chapeu:112,rosto:128,p:[{o:[149,105],t:[142,90]},{o:[177,107],e:128,t:[145,90]},{o:[180,107],e:134,t:[151,90]},{o:[182,108],e:136,t:[150,90]},{o:[169,105],t:[166,92],g:6},{o:[168,148],t:[172,122],g:14,m:186}]},
 {lente:84,chapeu:122,rosto:136,p:[{o:[145,110],t:[145,92]},{o:[184,108],e:135,t:[146,92]},{o:[184,108],e:131,t:[147,92]},{o:[184,108],e:130,t:[145,92]},{o:[163,108],t:[163,94],g:6},{o:[165,128],t:[157,106],g:9,m:182}]},
 {lente:76,chapeu:130,rosto:176,p:[{o:[158,121],t:[150,99]},{o:[184,120],e:150,t:[152,97]},{o:[194,120],e:160,t:[162,97]},{o:[184,121],e:150,t:[150,97]},{o:[162,115],t:[156,96],g:7},{o:[165,156],t:[156,128],g:10,m:180}]},
 {lente:72,chapeu:122,rosto:136,p:[{o:[148,95],t:[146,76]},{o:[181,96],e:141,t:[146,76]},{o:[181,95],e:140,t:[150,76]},{o:[181,95],e:140,t:[147,76]},{o:[166,95],t:[164,78],g:7},{o:[163,124],t:[162,100],g:10,m:184}]}]
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
const tela=(w,h)=>{const q=document.createElement('canvas');q.width=w;q.height=h;return q}
const imagens=new Map()
const carregar=src=>{if(!imagens.has(src))imagens.set(src,(async()=>{const im=new Image();im.src=src;await im.decode();return im})());return imagens.get(src)}
const indice=(v,n)=>Math.min(n-1,Math.max(0,v|0))
// Troca pele, cabelo e roupa pela máscara, mantendo luz e sombra do desenho.
function colorir(g,m,ref,c){
  const d=g.getImageData(0,0,g.canvas.width,g.canvas.height),a=d.data,k=m.data
  const cab=rgb(CABELOS[c.cabelo]),rou=rgb(ROUPAS[c.roupa]),pel=rgb(PELES[c.pele])
  const tom=(cor,t)=>t<=1?cor*t:cor+(255-cor)*Math.min(.6,(t-1)*.55)
  for(let i=0;i<a.length;i+=4){
    const n=Math.round(k[i]/50);if(!n||!a[i+3])continue
    const v=Math.max(a[i],a[i+1],a[i+2])
    for(let j=0;j<3;j++)a[i+j]=n===1?tom(cab[j],v/ref[0]):n===2?tom(rou[j],v/ref[1]):n===3?tom(pel[j],v/ref[2]):tom(pel[j],v/190)*.55+cab[j]*.45
  }
  g.putImageData(d,0,0)
}
async function quadro(c,k){
  const A=raiz.BonecoArte,b=A.corpos[c.corpo],[folha,mascara]=await Promise.all([carregar(b.folha),carregar(b.mascara)])
  const q=tela(A.w,A.h),g=q.getContext('2d',{willReadFrequently:true}),qm=tela(A.w,A.h),gm=qm.getContext('2d',{willReadFrequently:true})
  g.drawImage(folha,-k*A.w,0);gm.drawImage(mascara,-k*A.w,0)
  colorir(g,gm.getImageData(0,0,A.w,A.h),b.ref,c)
  if(c.acess){
    const E=ENCAIXE[c.corpo],p=E.p[k],lado=p.e!=null,im=await carregar(A.acess[c.acess+(lado?'_lado':'_frente')]),giro=(p.g||0)*Math.PI/180
    g.save();g.imageSmoothingEnabled=false
    if(c.acess==='oculos'||c.acess==='escuros'){
      if(p.m){g.beginPath();g.rect(0,0,p.m,A.h);g.clip()}
      const w=lado?(p.o[0]-p.e)*1.36:E.lente,h=im.height*w/im.width
      g.translate(p.o[0],p.o[1]);g.rotate(giro)
      g.drawImage(im,Math.round(lado?-w*.82:-w/2),Math.round(-h/2),Math.round(w),Math.round(h))
    }else{
      const w=E.chapeu*({bone:lado?1.18:1,chapeu:1.36,gorro:lado?1.2:1.2}[c.acess]),h=im.height*w/im.width
      const dx=lado?{bone:w*.07,chapeu:0,gorro:-w*.09}[c.acess]:c.acess==='gorro'?w*.08:0
      g.translate(p.t[0],p.t[1]);g.rotate(giro)
      g.drawImage(im,Math.round(dx-w/2),Math.round(-h+(c.acess==='chapeu'?6:9)),Math.round(w),Math.round(h))
    }
    g.restore()
  }
  return q
}
// Pose solta de outra arte com as mesmas cores-chave (cenas da noite do Cidade Dorme). arte = {folha,mascara,ref,o:[x,y],t:[x,y],g,lente,chapeu}.
async function avulso(o,arte){
  const c={corpo:0,pele:indice(o.pele,6),cabelo:indice(o.cabelo,6),roupa:indice(o.roupa,6)},ac=ACESSORIOS.includes(o.acess)?o.acess:''
  const [folha,mascara]=await Promise.all([carregar(arte.folha),carregar(arte.mascara)]),w0=folha.width,h0=folha.height,M=80
  const q=tela(w0,h0),g=q.getContext('2d',{willReadFrequently:true}),qm=tela(w0,h0),gm=qm.getContext('2d',{willReadFrequently:true})
  g.drawImage(folha,0,0);gm.drawImage(mascara,0,0);colorir(g,gm.getImageData(0,0,w0,h0),arte.ref,c)
  const s=tela(w0+M*2,h0+M),x=s.getContext('2d');x.drawImage(q,M,M)
  if(ac){
    const im=await carregar(raiz.BonecoArte.acess[ac+'_frente']),oculos=ac==='oculos'||ac==='escuros'
    const w=oculos?arte.lente:arte.chapeu*({bone:1,chapeu:1.36,gorro:1.2}[ac]),h=im.height*w/im.width,p=oculos?arte.o:arte.t
    x.translate(p[0]+M,p[1]+M);x.rotate((arte.g||0)*Math.PI/180);x.drawImage(im,(ac==='gorro'?w*.08:0)-w/2,oculos?-h/2:-h+(ac==='chapeu'?9:13),w,h)
  }
  // Moldura fixa: M dos lados e em cima (cabe chapéu); a TV desconta na posição.
  const b=await new Promise(ok=>s.toBlob(ok));return b?URL.createObjectURL(b):s.toDataURL()
}
async function pintar(o={},rosto=false){
  const c={corpo:indice(o.corpo,CORPOS),pele:indice(o.pele,6),cabelo:indice(o.cabelo,6),roupa:indice(o.roupa,6),acess:ACESSORIOS.includes(o.acess)?o.acess:'',pose:QUADROS[o.pose]?o.pose:'idle'}
  const A=raiz.BonecoArte,ks=QUADROS[c.pose]
  if(rosto){
    const k=c.pose==='walk'?0:ks[0],E=ENCAIXE[c.corpo],p=E.p[k],chapeu=['bone','chapeu','gorro'].includes(c.acess)
    const l=E.rosto+(chapeu?16:0),q=tela(l,l);q.getContext('2d').drawImage(await quadro(c,k),Math.round(l/2-(p.o[0]+p.t[0])/2),Math.round(l*(chapeu?.6:.54)-p.o[1]))
    return q
  }
  if(ks.length===1){const q=tela(240,A.h);q.getContext('2d').drawImage(await quadro(c,ks[0]),-24,0);return q}
  const q=tela(A.w*ks.length,A.h),g=q.getContext('2d')
  for(let i=0;i<ks.length;i++)g.drawImage(await quadro(c,ks[i]),i*A.w,0)
  return q
}
const pixel=async(o,rosto)=>(await pintar(o,rosto)).toDataURL()
// Endereço curto em memória: a TV repete a imagem em cada redesenho, e um data URL de centenas de KB pesaria a página.
const endereco=async(o,rosto)=>{const q=await pintar(o,rosto),b=await new Promise(ok=>q.toBlob(ok));return b?URL.createObjectURL(b):q.toDataURL()}
const cache=new Map(),pendentes=new Map()
const chave=(o,rosto=false)=>[o.corpo|0,o.pele|0,o.cabelo|0,o.roupa|0,o.acess||'',o.pose||'idle',rosto?1:0].join('|')
function imagem(o,{rosto=false}={}){
  const k=chave(o,rosto)
  if(cache.has(k))return Promise.resolve(cache.get(k))
  if(pendentes.has(k))return pendentes.get(k)
  const p=endereco(o,rosto).then(url=>{
    pendentes.delete(k);cache.set(k,url)
    if(cache.size>LIMITE_CACHE)cache.delete(cache.keys().next().value)   // o mais antigo sai
    return url
  },e=>{pendentes.delete(k);throw e})
  pendentes.set(k,p)
  return p
}
const imagemPronta=(o,{rosto=false}={})=>cache.get(chave(o,rosto))??null
const limparCache=()=>{cache.clear();pendentes.clear()}
raiz.Boneco={avulso,MOLDURA:80,pixel,imagem,imagemPronta,limparCache,chave,PELES,CABELOS,ROUPAS,ACESSORIOS,POSES,CORPOS,tamanhoCache:()=>cache.size}
if(typeof module!=='undefined'&&module.exports)module.exports=raiz.Boneco
})(typeof window!=='undefined'?window:globalThis);
