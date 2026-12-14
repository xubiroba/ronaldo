export const shots = [
  {id:'gancho', from:0, to:39, still:0, note:'Chefe no vidro e novato com a chave'},
  {id:'entrega', from:39, to:213, still:102, note:'Chave passa do chefe para o novato'},
  {id:'cliente', from:213, to:300, still:248, note:'Cliente sai com seis pães'},
  {id:'esquina', from:300, to:359, still:339, note:'Cliente dobra a esquina'},
  {id:'luz', from:359, to:392, still:383, note:'Novato apaga a luz'},
  {id:'fechadura', from:392, to:446, still:432, note:'Porta fecha e chave gira'},
  {id:'ponto', from:446, to:576, still:518, note:'Ligação no ponto de ônibus'},
  {id:'telefone', from:576, to:691, still:658, note:'Fechei. Então volta. Falto eu.'},
  {id:'retorno', from:691, to:797, still:757, note:'Chefe mastiga atrás do vidro'},
  {id:'oferta', from:797, to:900, still:824, note:'Quer um? Quero. Então abre.'},
] as const;
export type Shot = typeof shots[number];
export const rehearsal: [number, number, string][] = [
  [0,41,'No meu primeiro dia…'],[41,88,'No meu primeiro dia,'],[88,130,'meu chefe me deu a chave'],
  [130,154,'e falou:'],[154,188,'Quando o último sair,'],[188,213,'pode fechar.'],
  [215,258,'Saiu uma senhora'],[258,296,'com seis pães.'],
  [300,338,'Esperei ela dobrar'],[338,359,'a esquina,'],[360,392,'apaguei a luz'],[402,446,'e tranquei tudo.'],
  [448,486,'Tava no ponto'],[486,523,'de ônibus quando'],[523,550,'ele me ligou.'],
  [551,586,'Fechou a padaria?'],[592,618,'Fechei.'],[621,653,'Então volta.'],[659,690,'Falto eu.'],
  [695,729,'Quando cheguei,'],[729,765,'ele tava atrás do vidro,'],[765,795,'comendo um pão.'],
  [808,835,'Quer um?'],[846,866,'Quero.'],[875,900,'Então abre.']
];

