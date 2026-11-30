/* Cria a aba "OBM" nas planilhas dos batalhões e a preenche com as OBMs
   cadastradas no sistema de controle de frota (exportadas em 2026-11-30).
   O app mostra cada OBM no mapa (botão "🏢 OBMs"); unidades no mesmo endereço
   viram um marcador só, com a lista das unidades.

   Colunas:
   - OBM:          nome da unidade. Obrigatório.
   - Nível:        RBM, BBM, CIA, PEL ou GBM (ordena a lista no popup).
   - Cidade:       título do popup.
   - Endereço:     opcional.
   - Coordenadas:  local do quartel, ex.: -28.939028, -49.476444. Sem coordenadas não aparece no app.
   - Telefone:     opcional; vira o botão "Ligar".
   - Observações:  aparece no app. Opcional.

   Não apaga nada: se a aba já existir com dados, ela fica como está.
   Avisos para conferir ficam como nota (triângulo preto) na célula da OBM. */

const PLANILHAS = {
  '17º BBM': '1MPN93U730i8wVSoFUOGP0NWa22noiBrnHAMbIjIuN1c',
  '4º BBM': '1r4l1EQOIQNy0CF_t6A2HoP2JU3BSGgJ4zxmOJojj64U',
};
const ABA = 'OBM';
const COLUNAS = ['OBM', 'Nível', 'Cidade', 'Endereço', 'Coordenadas', 'Telefone', 'Observações'];
const LARGURAS = [260, 60, 170, 220, 190, 120, 240];
const NOTAS = [
  'Nome da unidade. Obrigatório.',
  'RBM, BBM, CIA, PEL ou GBM.',
  'Cidade da OBM (título do popup no app).',
  'Opcional.',
  'Local do quartel. Copie do Google Maps: -28.939028, -49.476444. Sem coordenadas a OBM não aparece no app.',
  'Opcional. Vira o botão Ligar no app.',
  'Aparece no app. Opcional.'
];

// [OBM, Nível, Cidade, Endereço, Coordenadas, Telefone, Observações, aviso (nota)]
const DADOS = {
  '17º BBM': [
    ["17º BBM - Sede","BBM","Araranguá","","-28.949425, -49.486132","","",""],
    ["1ªCBM/17ºBBM","CIA","Araranguá","","-28.949425, -49.486132","","",""],
    ["2ªCBM/17ºBBM","CIA","Sombrio","","-29.092377, -49.63069","","",""],
    ["1ºPBM/1ªCBM/17ºBBM","PEL","Araranguá","","-28.915854, -49.667832","","","Conferir: no sistema de frota está como Araranguá, mas com as coordenadas do quartel de Turvo."],
    ["1ºPBM/2ªCBM/17ºBBM","PEL","Sombrio","","-29.092377, -49.63069","","",""],
    ["2ºGBM/1ºPBM/1ªCBM/17ºBBM Turvo","GBM","Turvo","","-28.915854, -49.667832","","",""],
    ["2ºGBM/1ºPBM/2ªCBM/17 BBM","GBM","Passo de Torres","","-29.307626, -49.726811","","",""]
  ],
  '4º BBM': [
    ["4º BBM - Sede","BBM","Criciúma","","-28.683515, -49.375217","","",""],
    ["1ªCBM/4ºBBM","CIA","Criciúma","","-28.683515, -49.375217","","",""],
    ["2ªCBM/4ºBBM","CIA","Içara","","-28.73897, -49.28864","","",""],
    ["3ªCBM/4ºBBM","CIA","Urussanga","","-28.514665, -49.316094","","",""],
    ["1ºPBM/1ªCBM/4ºBBM","PEL","Criciúma - Centro","","-28.683515, -49.375217","","",""],
    ["1ºPBM/2ªCBM/4ºBBM","PEL","Içara","","-28.73897, -49.28864","","",""],
    ["1ºPBM/3ªCBM/4ºBBM","PEL","Urussanga","","-28.514665, -49.316094","","",""],
    ["2ºPBM/1ªCBM/4ºBBM","PEL","Criciúma - Centro","","-28.683515, -49.375217","","",""],
    ["1ºGBM/1ºPBM/1ªCBM/4ºBBM","GBM","Forquilhinha","","-28.754136, -49.472171","","",""],
    ["1ºGBM/1ºPBM/2ªCBM/4ºBBM","GBM","Morro da Fumaça","","-28.661745, -49.224521","","",""],
    ["1ºGBM/1ºPBM/3ªCBM/4ºBBM","GBM","Orleans","","-28.354617, -49.276419","","",""],
    ["1ºGBM/2ºPBM/1ªCBM/4ºBBM","GBM","Siderópolis","","","","","Sem coordenadas no sistema de frota: preencha para a OBM aparecer no app."],
    ["2ºGBM/1ºPBM/1ªCBM/4ºBBM","GBM","Criciúma - Rio Maina","","-28.675266, -49.421403","","",""],
    ["2ºGBM/1ºPBM/3ªCBM/4ºBBM","GBM","Lauro Müller","","-28.391928, -49.388939","","",""],
    ["3ºGBM/1ºPBM/3ªCBM/4ºBBM","GBM","Cocal do Sul","","-28.609149, -49.319762","","",""]
  ],
};

function criarAbaOBM() {
  const relatorio = [];
  for (const [nome, id] of Object.entries(PLANILHAS)) {
    try {
      relatorio.push(nome + ': ' + criarEm_(SpreadsheetApp.openById(id), DADOS[nome] || []));
    } catch (e) {
      relatorio.push(nome + ': ERRO - ' + e.message);
    }
  }
  const msg = relatorio.join('\n');
  Logger.log(msg);
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) {}
}

function criarEm_(ss, dados) {
  let sh = ss.getSheetByName(ABA);
  let criada = false;
  if (!sh) {
    sh = ss.insertSheet(ABA, ss.getSheets().length);
    formatar_(sh);
    criada = true;
  } else {
    const atual = sh.getRange(1, 1, 1, COLUNAS.length).getValues()[0].map(v => String(v).trim());
    if (atual.join('|') !== COLUNAS.join('|')) {
      return 'a aba "' + ABA + '" já existe com outro cabeçalho (' + atual.join(', ') + '). Nada foi alterado.';
    }
    if (sh.getLastRow() > 1) return 'a aba "' + ABA + '" já tem dados. Nada foi alterado.';
  }
  if (dados.length) {
    sh.getRange(2, 1, dados.length, COLUNAS.length).setValues(dados.map(l => l.slice(0, COLUNAS.length)));
    dados.forEach((l, i) => { if (l[7]) sh.getRange(i + 2, 1).setNote(l[7]); });
  }
  const avisos = dados.filter(l => l[7]).length;
  return (criada ? 'aba "' + ABA + '" criada' : 'cabeçalho conferido') + ' com ' + dados.length + ' OBM(s)' +
    (avisos ? '; ' + avisos + ' para conferir (veja as notas na coluna OBM)' : '') + '.';
}

function formatar_(sh) {
  const n = COLUNAS.length;
  sh.getRange(1, 1, 1, n).setValues([COLUNAS])
    .setBackground('#1F6FB2').setFontColor('#FFFFFF').setFontWeight('bold')
    .setFontFamily('Arial').setFontSize(10)
    .setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true)
    .setBorder(true, true, true, true, true, true);
  NOTAS.forEach((t, i) => sh.getRange(1, i + 1).setNote(t));
  sh.setRowHeight(1, 32);
  sh.setFrozenRows(1);
  LARGURAS.forEach((w, i) => sh.setColumnWidth(i + 1, w));
  sh.getRange(2, 1, 999, n).setFontFamily('Arial').setFontSize(10).setVerticalAlignment('top').setWrap(true);
  sh.getRange(2, 5, 999, 1).setNumberFormat('@'); // coordenadas como texto
  sh.getRange(2, 6, 999, 1).setNumberFormat('@'); // telefone como texto
  sh.getRange(2, 2, 999, 1).setDataValidation(SpreadsheetApp.newDataValidation()
    .requireValueInList(['RBM', 'BBM', 'CIA', 'PEL', 'GBM'], true).setAllowInvalid(true).build());
  if (!sh.getFilter()) sh.getRange(1, 1, 1000, n).createFilter();
}
