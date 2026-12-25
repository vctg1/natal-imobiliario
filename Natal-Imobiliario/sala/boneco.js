// Desenhista do personagem "Novo" (25/12/2026). Mesmo desenho das prévias aprovadas (revisoes/personagem-novo/previa/boneco.js),
// agora como módulo: SVG por partes reduzido a pixels, com cache das imagens geradas. Serve à TV e ao celular.
// API: Boneco.boneco(o) → {svg}; Boneco.pixel(o,rosto,esc) → Promise<dataURL> (sem cache);
//      Boneco.imagem(o,{rosto,esc}) → Promise<dataURL> (com cache); Boneco.imagemPronta(o,{rosto,esc}) → dataURL|null.
// o = {corpo:0–3, pele:0–5, cabelo:0–5, roupa:0–5, acess:''|'oculos'|'escuros'|'bone'|'chapeu'|'gorro', pose:'idle'|'walk'|'cheer'|'sad'}
;(function(raiz){
// ===== Desenho aprovado (copiado sem mudanças) =====
// Desenhista dos personagens criados ("Novo"): SVG por partes, depois reduzido a pixels para combinar com o elenco.
const PELES=['#f6cfae','#e8b088','#cf8f5f','#a5683f','#74452a','#4e2d1d'],CABELOS=['#1d1518','#4a2c1c','#8a5428','#d9a441','#b8432a','#b9b6bd'],ROUPAS=['#b3283c','#2a5ca8','#2b7d52','#d8932a','#6a3fa0','#2b3047']
const OL='#1c0f16'
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')
const claro=(c,t=.25)=>mix(c,'#fff3dc',t),escuro=(c,t=.28)=>mix(c,'#2a0f2c',t)
function boneco(o={}){
 const c={corpo:0,pele:1,cabelo:1,roupa:1,acess:'',pose:'idle',...o},pele=PELES[c.pele],cab=CABELOS[c.cabelo],rp=ROUPAS[c.roupa],defs=[];let gid=0
 const uid='g'+Math.random().toString(36).slice(2,7)
 const G=(cor,v)=>{const id=uid+gid++;defs.push(`<linearGradient id="${id}" ${v?'x1="0" y1="0" x2="0" y2="1"':'x1="0" y1="0" x2="1" y2=".18"'}><stop offset=".16" stop-color="${claro(cor)}"/><stop offset=".16" stop-color="${cor}"/><stop offset=".68" stop-color="${cor}"/><stop offset=".68" stop-color="${escuro(cor)}"/><stop offset=".9" stop-color="${escuro(cor)}"/><stop offset=".9" stop-color="${escuro(cor,.45)}"/></linearGradient>`);return `url(#${id})`}
 const P=(d,cor,w=4)=>`<path d="${d}" fill="${G(cor)}" stroke="${OL}" stroke-width="${w}" stroke-linejoin="round"/>`
 const E=(x,y,rx,ry,cor,w=4)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${G(cor)}" stroke="${OL}" stroke-width="${w}"/>`
 const L=(d,cor,w)=>`<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
 // membro: contorno, base, sombra à direita e luz à esquerda
 const M=(p,w,cor)=>{const d='M'+p.map(a=>a.join(' ')).join('L'),of=n=>'M'+p.map(a=>(a[0]+n)+' '+a[1]).join('L');return L(d,OL,w+7)+L(d,escuro(cor),w)+L(of(-w*.13),cor,w*.74)+L(of(-w*.3),claro(cor),w*.2)}
 const mulher=c.corpo>1,velho=c.corpo===1,vest=c.corpo===3,ps=c.pose
 const jeans=velho?'#c2a274':'#3a5688'
 // pernas
 const pes=ps==='walk'?[[62,336],[142,330]]:[[80,340],[121,340]],hx=[86,115]
 let pernas='',sapatos=''
 pes.forEach(([x,y],i)=>{const joelho=ps==='walk'?[i?128:80,278]:[(hx[i]+x)/2+(i?2:-2),278],pw=vest?17:velho?29:25
  pernas+=M([[hx[i],222],joelho,[x,y-14]],pw,vest?pele:jeans)
  if(!vest)pernas+=L(`M${joelho[0]-7} ${joelho[1]-3}q7 5 13 0M${joelho[0]-5} ${joelho[1]+7}q6 3 10-2`,escuro(jeans,.35),2.5)+L(`M${x-9} ${y-14}h18`,escuro(jeans,.4),3)
  const s=i?1:-1,cs=c.corpo===0?'#f3eef2':velho?'#6b3f24':vest?escuro(rp,.35):'#e9e3ee'
  sapatos+=P(`M${x-13} ${y-12}q${s<0?-10:0} 8 ${s<0?-12:-3} 20h${s<0?31:31}q${s<0?0:4} -12 -8 -20z`,cs)+L(`M${x-(s<0?22:14)} ${y+7}h${29}`,escuro(cs,.3),3)
 })
 // tronco
 let tronco=''
 const lw=velho?48:mulher?33:42
 if(vest){
  tronco+=P(`M${100-24} 196Q${ps==='walk'?46:58} 246 ${ps==='walk'?46:56} 282Q100 297 ${ps==='walk'?154:144} 282Q142 246 124 196z`,rp)+L('M84 214Q74 250 72 284M101 214V289M117 214Q126 250 128 284',escuro(rp,.4),3)
  tronco+=P('M68 134Q100 122 132 134Q134 168 124 200Q100 206 76 200Q66 168 68 134z',rp)+P('M75 192Q100 199 125 192L126 204Q100 211 74 204z','#fff0cf',3)
  tronco+=`<path d="M84 128Q100 152 116 128z" fill="${pele}" stroke="${OL}" stroke-width="3"/>`
  tronco+=[[80,160],[96,172],[114,160],[86,184],[112,184],[70,232],[92,236],[116,232],[134,250],[80,262],[106,264]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.2" fill="${claro(rp,.75)}"/>`).join('')
 }else if(velho){
  tronco+=P('M60 134Q100 118 140 134Q152 178 146 224Q100 238 54 224Q48 178 60 134z',rp)
  tronco+=P('M56 216Q100 230 144 216L144 227Q100 241 56 227z','#4b2a18',3)+`<rect x="93" y="222" width="14" height="12" fill="#ffd23f" stroke="${OL}" stroke-width="2.5"/>`
  tronco+=P('M84 126L100 146L116 126L124 138L104 160L100 150L96 160L76 138z',claro(rp,.35),3)+L('M100 158V218',escuro(rp,.4),2.5)+[170,188,206].map(y=>`<circle cx="100" cy="${y}" r="2.6" fill="#fff3dc"/>`).join('')
  tronco+=`<path d="M116 164h18v18q-9 6-18 0z" fill="none" stroke="${escuro(rp,.4)}" stroke-width="3"/>`
 }else if(mulher){
  tronco+=P('M74 134Q100 126 126 134Q128 172 128 222Q100 230 72 222Q72 172 74 134z','#fff3dc')
  tronco+=`<path d="M86 128Q100 146 114 128z" fill="${pele}" stroke="${OL}" stroke-width="3"/>`
  tronco+=P('M64 136Q74 126 84 130Q90 176 84 214L66 212Q70 172 64 136z',rp)+P('M136 136Q126 126 116 130Q110 176 116 214L134 212Q130 172 136 136z',rp)+L('M70 196h13M117 196h13',escuro(rp,.4),3)
  tronco+=`<path d="M100 160l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#ffd23f" stroke="${OL}" stroke-width="2"/>`
 }else{
  tronco+=P('M58 138Q100 118 142 138Q144 180 138 222Q100 232 62 222Q56 180 58 138z',rp)
  tronco+=P('M72 134Q100 158 128 134Q122 122 100 122Q78 122 72 134z',escuro(rp,.2),3)+L('M90 148V172M110 148V168','#fff3dc',3)
  tronco+=P('M76 186H124L132 212H68z',escuro(rp,.12),3)+P('M62 214Q100 224 138 214L138 224Q100 234 62 224z',escuro(rp,.3),3)
 }
 // braços
 const ox=lw-3,E1=[100-ox,146],D1=[100+ox,146],aw=velho?22:mulher?17:21
 const A={idle:[[E1,[100-ox-9,184],[100-ox-7,218]],[D1,[100+ox+9,184],[100+ox+7,218]]],
  cheer:[[E1,[100-ox-33,120],[100-ox-39,64]],[D1,[100+ox+19,176],[100+ox+4,196]]],
  sad:[[E1,[100-ox-8,186],[100-ox-2,220]],[D1,[100+ox+16,150],[134,92]]],
  walk:[[E1,[100-ox-18,178],[100-ox-32,208]],[D1,[100+ox+13,180],[100+ox+32,170]]]}[ps]
 const manga=c.corpo===0||c.corpo===2,braco=(p)=>{const [a,b,m]=p,meio=[(a[0]+b[0]*1.1)/2.1,(a[1]+b[1]*1.1)/2.1]
  let s=M([a,b,m],aw-3,manga?rp:pele);if(!manga&&!vest)s+=M([a,meio],aw+5,rp)
  if(vest)s+=M([a,[a[0]+(b[0]-a[0])*.25,a[1]+(b[1]-a[1])*.25]],aw+4,rp)
  const mx=m[0]+(m[0]-b[0])*.2,my=m[1]+(m[1]-b[1])*.2;return s+E(mx,my,aw*.6,aw*.62,pele)+L(`M${mx-3} ${my+1}v5M${mx+3} ${my+1}v5`,escuro(pele,.45),2)}
 // cabeça
 const dy=ps==='sad'?7:0,ang=ps==='sad'?7:ps==='cheer'?-5:0
 let tras='',frente='',barba=''
 if(c.corpo===2){const cs=[[60,60,21],[52,84,20],[56,108,18],[140,60,21],[148,84,20],[144,108,18],[76,36,21],[100,27,22],[124,36,21]];tras=cs.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r+3.5}" fill="${OL}"/>`).join('')+cs.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${x>120?escuro(cab):cab}"/>`).join('')+cs.map(([x,y,r])=>L(`M${x-r*.55} ${y+2}a${r*.55} ${r*.55} 0 0 1 ${r*.9} ${-r*.4}`,claro(cab,.3),3)+L(`M${x-2} ${y+r*.6}a${r*.5} ${r*.5} 0 0 0 ${r*.6} ${-r*.5}`,escuro(cab,.5),3)).join('')
  frente=P('M59 74Q56 44 80 36Q100 28 122 37Q144 46 141 74Q134 54 118 54Q108 62 98 52Q86 62 78 56Q64 58 59 74z',cab)+L('M74 46q8-8 16-4M104 42q9-3 16 5',claro(cab,.3),3)}
 if(c.corpo===3){tras=P('M54 70Q50 24 100 22Q150 24 146 70Q150 104 152 122Q132 134 122 122H78Q68 134 48 122Q50 104 54 70z',cab)+L('M56 92Q54 108 56 120M144 92Q146 108 144 120',claro(cab,.25),3)
  frente=P('M57 82Q52 34 100 29Q148 34 143 82Q138 66 134 56Q112 58 92 44Q80 62 64 62Q60 70 57 82z',cab)+L('M70 48Q82 36 98 36M108 38Q124 42 132 52',claro(cab,.35),3.5)}
 if(c.corpo===0){frente=P('M57 72Q52 52 60 40Q58 26 74 28Q80 14 96 21Q110 10 122 22Q138 20 139 36Q148 50 143 72L137 72Q138 58 132 50Q118 54 108 47Q94 54 82 48Q70 52 66 58Q63 62 63 72z',cab)+L('M68 42q6-10 14-8M88 34q8-8 14-4M110 32q10-4 16 6',claro(cab,.35),3.5)+L('M80 46q6-6 6-10M104 45q4-6 8-8M126 46q2-5 6-6',escuro(cab,.5),3)}
 if(c.corpo===1){frente=P('M56 82Q50 54 64 38Q82 22 104 26Q136 24 142 52Q147 66 144 82L137 80Q138 62 130 48Q106 40 90 46Q74 46 66 56Q62 66 63 80z',cab)+L('M72 40Q88 30 104 33',claro(cab,.4),4)
  barba=P('M58 82Q58 124 100 128Q142 124 142 82Q136 94 126 96Q112 88 100 94Q88 88 74 96Q64 94 58 82z',cab,3.5)+L('M74 108l4 7M90 114l2 8M110 114l-2 8M126 108l-4 7',claro(cab,.35),3)}
 const olhos=ps==='cheer'?L('M71 76q9-10 18 0M111 76q9-10 18 0',OL,4.5):ps==='sad'?L('M72 77q8 6 16 0M112 77q8 6 16 0',OL,4):[80,120].map(x=>`<path d="M${x-9.5} 77Q${x} 62 ${x+9.5} 77Q${x} 88 ${x-9.5} 77z" fill="#fff" stroke="${OL}" stroke-width="2.4"/><circle cx="${x+1}" cy="76.3" r="4.9" fill="#3a2014"/><circle cx="${x-.6}" cy="74.4" r="1.7" fill="#fff"/>`+L(`M${x-10} 74q10-13 20 0`,OL,mulher?4.6:3.6)+(mulher?L(x<100?`M${x-10} 71l-4-3`:`M${x+10} 71l4-3`,OL,3.2):'')).join('')
 const sob=ps==='sad'?'M68 66q10-7 20-9M132 66q-10-7-20-9':ps==='cheer'?'M68 58q11-9 21-2M111 56q10-7 21 2':'M68 62q11-8 21-2M111 60q10-6 21 2'
 const boca=ps==='cheer'?`<path d="M80 97Q100 93 120 97Q118 120 100 120Q82 120 80 97z" fill="#6b1420" stroke="${OL}" stroke-width="3.5"/><path d="M84 98.500Q100 95 116 98.500L115 104Q100 101 85 104z" fill="#fff"/><path d="M89 114Q100 106 111 114Q106 119 100 119Q94 119 89 114z" fill="#e8596a"/>`:ps==='sad'?L('M88 109Q100 100 112 109',OL,4):`<path d="M84 99Q100 104 116 99Q112 110 100 110Q88 110 84 99z" fill="#fff" stroke="${mulher?'#9c3040':OL}" stroke-width="3"/>`
 let ac='',oc=''
 if(c.acess==='oculos')oc=[80,120].map(x=>`<circle cx="${x}" cy="77" r="14.500" fill="#cfeaff55" stroke="${OL}" stroke-width="4.500"/>`).join('')+L('M94 75q6-4 12 0M65 74l-9-3M135 74l9-3',OL,4.500)
 if(c.acess==='escuros')oc=[80,120].map(x=>`<path d="M${x-15} 67h30q1 22-15 22t-15-22z" fill="#15101c" stroke="${OL}" stroke-width="4"/>`+L(`M${x-8} 72l6 8`,'#8fa3c8',3.500)).join('')+L('M93 70h14M66 70l-10-2M134 70l10-2',OL,4.500)
 if(c.acess==='bone')ac=P('M53 56Q50 14 100 12Q150 14 147 56Q100 42 53 56z','#1f6fd6')+P('M50 57Q100 34 152 57Q162 68 146 66Q100 50 56 66Q40 68 50 57z',escuro('#1f6fd6',.2))+`<circle cx="100" cy="12" r="4.500" fill="#fff" stroke="${OL}" stroke-width="3"/><text x="100" y="42" text-anchor="middle" font-family="Lilita One" font-size="21" fill="#ffd23f" stroke="${OL}" stroke-width="3" paint-order="stroke">DF</text>`
 if(c.acess==='gorro')ac=P('M56 52Q62 8 112 4Q150 10 162 52Q152 40 140 38L144 54z','#d7263d')+P('M50 48Q100 32 150 48Q156 62 146 64Q100 48 54 64Q44 62 50 48z','#fff6ee')+E(162,58,11,11,'#fff6ee')
 if(c.acess==='chapeu')ac=P('M64 50Q62 10 84 14Q100 20 116 14Q138 10 136 50z','#c99a55')+P('M63 42Q100 52 137 42L138 54Q100 64 62 54z','#5b2f18',3)+P('M34 50Q48 60 64 54Q100 66 136 54Q152 60 166 50Q160 72 100 70Q40 72 34 50z','#c99a55')
 const brinco=mulher?[55,145].map(x=>`<circle cx="${x}" cy="98" r="4.500" fill="#ffd23f" stroke="${OL}" stroke-width="2.500"/>`).join(''):''
 const cab0=E(57,80,9,12,pele)+E(143,80,9,12,pele)+P('M58 66Q58 32 100 32Q142 32 142 66Q144 104 124 118Q100 132 76 118Q56 104 58 66z',pele)+barba+L(sob,escuro(cab,.3),velho?6:mulher?4:5.500)+olhos+L('M99 82q-5 9 3 10',escuro(pele,.5),3)+(mulher?`<ellipse cx="70" cy="95" rx="7" ry="4" fill="#e8596a66"/><ellipse cx="130" cy="95" rx="7" ry="4" fill="#e8596a66"/>`:'')+boca+brinco
 const cabelo=ac&&c.corpo===2?frente:frente
 const tr=`transform="translate(0 ${dy}) rotate(${ang} 100 120)"`
 const dir=braco(A[1]),esq=braco(A[0])
 const corpo=(ps==='cheer'?esq:'')+pernas+sapatos+(ps==='cheer'?'':esq)+(ps==='sad'?'':dir)+tronco
 const pesc=M([[100,112],[100,130]],mulher?18:24,escuro(pele,.12))
 return {svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 360" width="200" height="360"><defs>${defs.join('')}</defs><g ${tr}>${tras}</g>${corpo.replace(tronco,'')}${pesc}${tronco}<g ${tr}>${cab0}${cabelo}${oc}${ac}</g>${ps==='sad'?dir:''}</svg>`}
}
// Reduz para pixels e devolve uma imagem PNG (corpo inteiro ou só o rosto).
async function pixel(o,rosto,esc=.72){const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(boneco(o).svg);await img.decode()
 const [x,y,w,h]=rosto?[36,2,128,128]:[0,0,200,360],q=document.createElement('canvas');q.width=Math.round(w*esc);q.height=Math.round(h*esc);const g=q.getContext('2d');g.drawImage(img,x,y,w,h,0,0,q.width,q.height)
 const d=g.getImageData(0,0,q.width,q.height),a=d.data;for(let i=0;i<a.length;i+=4){a[i+3]=a[i+3]>120?255:0;const n=((i*7919>>3)%17-8)*1.1;for(let k=0;k<3;k++)a[i+k]=Math.max(0,Math.min(255,Math.round((a[i+k]+n)/10)*10))}g.putImageData(d,0,0);return q.toDataURL()}
// ===== Módulo =====
const ACESSORIOS=['','oculos','escuros','bone','chapeu','gorro'],POSES=['idle','walk','cheer','sad'],CORPOS=4,LIMITE_CACHE=240
const cache=new Map(),pendentes=new Map()
const chave=(o,rosto=false,esc=.72)=>[o.corpo|0,o.pele|0,o.cabelo|0,o.roupa|0,o.acess||'',o.pose||'idle',rosto?1:0,esc].join('|')
function imagem(o,{rosto=false,esc=.72}={}){
  const k=chave(o,rosto,esc)
  if(cache.has(k))return Promise.resolve(cache.get(k))
  if(pendentes.has(k))return pendentes.get(k)
  const p=pixel(o,rosto,esc).then(url=>{
    pendentes.delete(k);cache.set(k,url)
    if(cache.size>LIMITE_CACHE)cache.delete(cache.keys().next().value)   // o mais antigo sai
    return url
  },e=>{pendentes.delete(k);throw e})
  pendentes.set(k,p)
  return p
}
const imagemPronta=(o,{rosto=false,esc=.72}={})=>cache.get(chave(o,rosto,esc))??null
const limparCache=()=>{cache.clear();pendentes.clear()}
raiz.Boneco={boneco,pixel,imagem,imagemPronta,limparCache,chave,PELES,CABELOS,ROUPAS,ACESSORIOS,POSES,CORPOS,tamanhoCache:()=>cache.size}
if(typeof module!=='undefined'&&module.exports)module.exports=raiz.Boneco
})(typeof window!=='undefined'?window:globalThis);
