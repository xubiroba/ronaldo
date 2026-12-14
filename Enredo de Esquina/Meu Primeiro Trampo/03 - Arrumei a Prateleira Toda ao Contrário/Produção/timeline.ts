export const shots = [
  {id:'gancho', from:0, to:54, still:24, label:'Do fundo da fileira'},
  {id:'estoque', from:54, to:113, still:97, label:'A fileira perfeita'},
  {id:'foto1', from:113, to:168, still:150, label:'Primeira foto'},
  {id:'retirada', from:168, to:238, still:222, label:'O chefe confere'},
  {id:'quinta', from:238, to:282, still:256, label:'Quinta, no fundo'},
  {id:'sabado', from:282, to:368, still:326, label:'Sábado, na frente'},
  {id:'pvps', from:368, to:507, still:449, label:'O que vence primeiro'},
  {id:'esvazia', from:507, to:605, still:563, label:'Tudo pra fora'},
  {id:'repoe', from:605, to:704, still:646, label:'Sábado entra primeiro'},
  {id:'foto2', from:704, to:773, still:745, label:'Segunda foto'},
  {id:'reacao', from:773, to:900, still:899, label:'Segunda-feira'},
] as const;

export const shutters=[146,741];
export const samples=[...shots.map(s=>s.still),0,10,53,117,194,237,584,604,685,703,708,772,850];
