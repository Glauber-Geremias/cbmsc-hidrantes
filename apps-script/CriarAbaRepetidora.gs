/* Cria a aba "Repetidora" na planilha de um batalhão, no mesmo padrão
   visual das abas Hidrantes e Saúde. O app lê esta aba e mostra cada antena
   no mapa (sempre visível, só informativa) com o canal ao lado.

   Colunas:
   - Local:        nome do ponto (ex.: "Morro da Antena"). Opcional.
   - Coordenadas:  local exato da antena, ex.: -28.939028, -49.476444. Obrigatória.
   - Batalhão:     dono da repetidora. Em branco = o batalhão desta planilha.
   - Canal:        canal de rádio em que ela opera. Obrigatório.
   - Observações:  aparece no app (ex.: alcance, horário). Opcional.

   Não apaga nada: se a aba já existir, só confere o cabeçalho.
   Para incluir outro batalhão, acrescente uma linha em PLANILHAS. */

const PLANILHAS = {
  '17º BBM': '1MPN93U730i8wVSoFUOGP0NWa22noiBrnHAMbIjIuN1c',
  '4º BBM': '1r4l1EQOIQNy0CF_t6A2HoP2JU3BSGgJ4zxmOJojj64U',
};
const ABA = 'Repetidora';
const COLUNAS = ['Local', 'Coordenadas', 'Batalhão', 'Canal', 'Observações'];
const LARGURAS = [220, 190, 110, 90, 280];
const NOTAS = [
  'Nome do ponto da antena (ex.: Morro da Antena). Opcional.',
  'Local exato da antena. Copie do Google Maps: -28.939028, -49.476444. Sem coordenadas a repetidora não aparece no app.',
  'Batalhão dono da repetidora. Em branco = o batalhão desta planilha.',
  'Canal de rádio em que a repetidora opera. Sem canal ela não aparece no app.',
  'Aparece no app. Opcional.'
];

function criarAbaRepetidora() {
  const relatorio = [];
  for (const [nome, id] of Object.entries(PLANILHAS)) {
    try {
      relatorio.push(nome + ': ' + criarEm_(SpreadsheetApp.openById(id)));
    } catch (e) {
      relatorio.push(nome + ': ERRO - ' + e.message);
    }
  }
  const msg = relatorio.join('\n');
  Logger.log(msg);
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) {}
}

function criarEm_(ss) {
  let sh = ss.getSheetByName(ABA);
  if (!sh) {
    sh = ss.insertSheet(ABA, ss.getSheets().length); // no fim, depois da Saúde
    formatar_(sh);
    return 'aba "' + ABA + '" criada. Preencha uma repetidora por linha a partir da linha 2.';
  }
  const atual = sh.getRange(1, 1, 1, COLUNAS.length).getValues()[0].map(v => String(v).trim());
  if (atual.join('|') === COLUNAS.join('|')) {
    return 'a aba "' + ABA + '" já existe e está no formato certo. Nada foi alterado.';
  }
  if (atual.every(v => !v) && sh.getLastRow() <= 1) {
    formatar_(sh);
    return 'a aba "' + ABA + '" já existia vazia; cabeçalho criado.';
  }
  return 'a aba "' + ABA + '" já existe com outro cabeçalho (' + atual.join(', ') +
    '). Nada foi alterado. O cabeçalho deve ser: ' + COLUNAS.join(', ') + '.';
}

function formatar_(sh) {
  const n = COLUNAS.length;
  const cab = sh.getRange(1, 1, 1, n);
  cab.setValues([COLUNAS])
    .setBackground('#1F6FB2').setFontColor('#FFFFFF').setFontWeight('bold')
    .setFontFamily('Arial').setFontSize(10)
    .setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true)
    .setBorder(true, true, true, true, true, true);
  NOTAS.forEach((t, i) => sh.getRange(1, i + 1).setNote(t));
  sh.setRowHeight(1, 32);
  sh.setFrozenRows(1);
  LARGURAS.forEach((w, i) => sh.setColumnWidth(i + 1, w));

  const corpo = sh.getRange(2, 1, 999, n);
  corpo.setFontFamily('Arial').setFontSize(10).setVerticalAlignment('top').setWrap(true);
  // Coordenadas e Canal como texto: evita que o Google converta "05" em 5 ou mexa nas coordenadas.
  sh.getRange(2, 2, 999, 1).setNumberFormat('@');
  sh.getRange(2, 4, 999, 1).setNumberFormat('@');

  // Filtro no cabeçalho, como nas outras abas.
  if (!sh.getFilter()) sh.getRange(1, 1, 1000, n).createFilter();
}
