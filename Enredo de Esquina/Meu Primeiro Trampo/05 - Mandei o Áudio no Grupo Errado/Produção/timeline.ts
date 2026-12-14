export const shots = [
  {id:'hook', from:0, to:42, still:16, label:'Áudio enviado'},
  {id:'gasp', from:42, to:104, still:71, label:'Cai a ficha'},
  {id:'break', from:104, to:175, still:142, label:'No intervalo'},
  {id:'mimic', from:175, to:259, still:213, label:'O novato imita o chefe'},
  {id:'pride', from:259, to:334, still:295, label:'Ficou com pressa'},
  {id:'group', from:334, to:410, still:372, label:'O nome do grupo'},
  {id:'erase', from:410, to:475, still:447, label:'Tenta apagar'},
  {id:'reply', from:475, to:549, still:526, label:'Chegou a resposta'},
  {id:'listen', from:549, to:694, still:642, label:'Ouve o chefe'},
  {id:'oven', from:694, to:774, still:745, label:'Corre pro forno'},
  {id:'double', from:774, to:900, still:833, label:'Confere duas vezes'},
] as const;
export const samples = [...shots.map(s=>s.still),0,41,42,103,258,333,409,474,548,693,773,795,866,899];

