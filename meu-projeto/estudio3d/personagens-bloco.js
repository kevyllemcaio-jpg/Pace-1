// Personagens originais no estilo avatar em blocos (fichas fixas: NÃO mudar cores/acessórios nos vídeos).
// Ficha completa e prompts em inglês: publicacao/PERSONAGENS-BLOCO.md

/** ZECA — 12 anos, aventureiro elétrico. */
export const ZECA = {
  nome: 'Zeca',
  pele: '#E8B48A',
  cabelo: '#2B1A10', cabeloTipo: 'topete',
  olhos: '#3E8EDE', // azul
  camisa: '#FF8A1F', camisa2: '#E0661A', // moletom laranja
  calca: '#2D3B55', // calça jeans escura
  tenis: '#F4F4F4', sola: '#22B573', // tênis branco com sola verde
  fone: '#1E1E24', // fone preto no pescoço/cabeça
  mochila: '#22B573',
  sardas: true,
  estampa: (g) => { g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(64, 10); g.lineTo(40, 70); g.lineTo(62, 70); g.lineTo(50, 118); g.lineTo(92, 50); g.lineTo(68, 50); g.lineTo(84, 10); g.closePath(); g.fill(); }, // raio branco no peito
};

/** LIA — 13 anos, a cabeça do grupo: calma, esperta, ri das trapalhadas do Zeca. */
export const LIA = {
  nome: 'Lia',
  pele: '#B97A55',
  cabelo: '#24140C', cabeloTipo: 'longo',
  olhos: '#3FA36B', // verdes
  camisa: '#8E5BE8', camisa2: '#6E3FCC', // moletom roxo
  calca: '#1F2230',
  tenis: '#F4F4F4', sola: '#FF5A8A', // sola rosa
  estampa: (g) => { g.fillStyle = '#FFFFFF'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 22 : 52; g.lineTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r); } g.closePath(); g.fill(); }, // estrela branca
};

// ---- Série "Nota Zero" (fichas fixas; boca SEMPRE fechada) ----
const base = { capuz: false, mangaCurta: true, bocaFechada: true, tenis: '#F4F4F4', sola: '#2D2D33' };
/** RAFA — protagonista/narrador: cabelo azul espetado, camiseta branca lisa, calça preta. */
export const RAFA = { ...base, nome: 'Rafa', pele: '#F2C29B', cabelo: '#2F7BFF', cabeloTipo: 'espetado', olhos: '#4A3020', camisa: '#F7F7F7', camisa2: '#E6E6E6', calca: '#1C1C22' };
/** LEO — irmão: cabelo castanho, camisa xadrez verde. */
export const LEO = { ...base, nome: 'Leo', pele: '#E8B48A', cabelo: '#6B3F1F', cabeloTipo: 'topete', olhos: '#4A3020', camisa: '#2E9E4F', camisa2: '#2E9E4F', xadrez: '#145A2A', calca: '#33476B' };
/** NINA — prima: cabelo rosa, vestido azul liso. */
export const NINA = { ...base, nome: 'Nina', pele: '#F2C29B', cabelo: '#FF6FB5', cabeloTipo: 'longo', olhos: '#3E6FD8', camisa: '#2F6FE0', camisa2: '#2F6FE0', vestido: true, sola: '#2F6FE0' };
/** PAI — cabelo preto curto, camiseta vermelha lisa. */
export const PAI = { ...base, nome: 'Pai', pele: '#D9A57C', cabelo: '#16120F', cabeloTipo: 'curto', olhos: '#3A2616', camisa: '#E0322B', camisa2: '#C42A24', calca: '#4A4F5C' };
/** PROFESSORA — figurante (aparece pouco). */
export const PROFESSORA = { ...base, nome: 'Professora', pele: '#C98B62', cabelo: '#3A2A22', cabeloTipo: 'curto', olhos: '#3A2616', camisa: '#8E5BE8', camisa2: '#7A48D4', mangaCurta: false, calca: '#2A2A35' };
