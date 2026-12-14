export const shots = [
  {id:'gancho', from:0, still:18, note:'Dois sacos e a etiqueta 50'},
  {id:'audio', from:36, still:76, note:'Chega o áudio da cliente'},
  {id:'engano', from:152, still:188, note:'O novato ouve 50'},
  {id:'pressa', from:218, still:264, note:'Começa a encher o segundo saco'},
  {id:'replay', from:323, still:366, note:'O chefe ouve junto: 15'},
  {id:'confirma', from:447, still:548, note:'A cliente confirma por mensagem'},
  {id:'balcao', from:564, still:597, note:'Os pães extras voltam à bandeja'},
  {id:'retirada', from:625, still:697, note:'A cliente pede mais dois'},
  {id:'olhar', from:745, still:778, note:'O novato olha para os pães'},
  {id:'reacao', from:796, still:899, note:'Dois pães e um sorriso discreto'},
] as const;

export const rehearsal: [number,number,string][] = [
  [8,50,'No meu primeiro trampo,'], [50,99,'uma cliente mandou áudio'],
  [99,152,'pedindo quinze pães.'], [158,210,'Eu ouvi cinquenta.'],
  [220,261,'Nem perguntei.'], [266,321,'Queria parecer rápido.'],
  [325,367,'Quando eu tava enchendo'], [367,401,'o segundo saco,'],
  [401,445,'meu chefe ouviu o áudio comigo.'], [451,494,'Aí eu confirmei:'],
  [495,531,'quinze, um cinco?'], [545,566,'Isso.'],
  [588,627,'Na hora de buscar,'], [632,672,'ela perguntou:'],
  [677,742,'dá pra colocar mais dois?'], [748,796,'Eu olhei pros sacos.'],
  [799,834,'Pela primeira vez no dia,'], [835,861,'eu tava preparado.'],
];
