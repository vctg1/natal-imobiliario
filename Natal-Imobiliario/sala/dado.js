// A rotação final mantém o resultado na face frontal. Faces opostas somam sete.
function dieArt(result){
  const pips=[[],[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]]
  const side=[0,3,1,2,5,6,4][result],top=[0,2,3,1,6,4,5][result]
  return '<div class="cubeShadow"></div><div class="cubeSpin">'+[result,side,7-result,7-side,top,7-top].map(n=>
    '<span class="dieFace" data-value="'+n+'">'+pips[n].map(k=>'<i style="grid-area:'+Math.ceil(k/3)+'/'+((k-1)%3+1)+'"></i>').join('')+'</span>').join('')+'</div>'
}
