// Faixa do mSq Intelligence: a logo da marca e a peça passando pelos três resultados.
import fs from 'node:fs';
import opentype from 'opentype.js';
const raiz = new URL('../', import.meta.url);
const fonte = peso => { const b = fs.readFileSync(new URL(`marca/fonte/ChakraPetch-${peso}.ttf`, raiz)); return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const media = fonte('Medium'), forte = fonte('Bold');
const texto = (t, x, y, tam, cor, f = media) => `<path fill="${cor}" d="${f.getPath(t, x, y, tam).toPathData(2)}"/>`;

const logo = fs.readFileSync(new URL('marca/logo/logo-com-frase-fundo-escuro.svg', raiz), 'utf8');
const [, vx, vy, vw] = logo.match(/viewBox="(\S+) (\S+) (\S+) \S+"/).map(Number);
const miolo = logo.slice(logo.indexOf('</title>') + 8, logo.lastIndexOf('</svg>'));
const escala = 370 / vw;

const M = 'M6 90V32H62L76 46V90H62V51L57 46H48V90H34V51L29 46H20V90Z';
const ESTADOS = [
  ['nao', 'Não verificado', 'M68 6H90V28H68ZM73 11V23H85V11Z'],
  ['meio', 'Incompleto', 'M68 6L90 28H68Z'],
  ['tudo', 'Completo', 'M68 6H90V28H68Z'],
];
const COMPONENTES = [['Conhecimento', '#3DB8FF'], ['Criação', '#FF5CC8'], ['Orquestração', '#FFC01F'], ['Verificação', '#19E3D0'], ['Juiz', '#FF6A3D'], ['Evolução', '#A98BFF']];
const COLUNAS = [46, 200, 326];

const componentes = COMPONENTES.map(([nome, cor], i) => {
  const x = COLUNAS[i % 3], y = 247 + Math.floor(i / 3) * 27;
  return `<path fill="${cor}" d="M${x} ${y - 10}h10v10h-10z"/>${texto(nome, x + 18, y, 16, '#C9CDC9')}`;
}).join('');

const S = 2.05, X = 676, Y = 28; // símbolo grande
const estados = animada => ESTADOS.filter(([id]) => animada || id === 'tudo').map(([id, nome, d]) =>
  `<g class="${id}"><g class="cai"><path fill="#00FF41" fill-rule="evenodd" transform="translate(${X} ${Y}) scale(${S})" d="${d}"/></g>${texto(nome, X + 6 * S, 258, 25, '#EDEDED', forte)}</g>`).join('');

// Cada resultado fica 3 s; a peça chega de cima e assenta no lugar.
const estilo = `<style>
.nao,.meio,.tudo{animation:9s linear infinite both}
.nao{animation-name:n}.meio{animation-name:m}.tudo{animation-name:t}
@keyframes n{0%,33%{opacity:1}33.4%,99.6%{opacity:0}100%{opacity:1}}
@keyframes m{0%,33%{opacity:0}33.4%,66%{opacity:1}66.4%,100%{opacity:0}}
@keyframes t{0%,66%{opacity:0}66.4%,99.6%{opacity:1}100%{opacity:0}}
.cai{animation:c 3s cubic-bezier(.2,.8,.2,1) infinite}
@keyframes c{0%{transform:translateY(-22px)}18%,100%{transform:none}}
@media(prefers-reduced-motion:reduce){.nao,.meio,.tudo,.cai{animation:none}.nao,.meio{display:none}}
</style>`;

const faixa = animada => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 300" role="img" aria-labelledby="title desc"><title id="title">mSq Intelligence</title><desc id="desc">Confira o pedido antes do pronto. O quadrado da logo mostra o resultado: não verificado, incompleto ou completo.</desc>${animada ? estilo : ''}<defs><clipPath id="clip"><rect width="1000" height="300" rx="16"/></clipPath></defs><g clip-path="url(#clip)"><rect width="1000" height="300" fill="#080808"/><path d="M0 0H1000" stroke="#00FF41" stroke-width="5"/><g transform="translate(46 32) scale(${escala.toFixed(4)}) translate(${-vx} ${-vy})">${miolo}</g>${componentes}<path fill="#EDEDED" transform="translate(${X} ${Y}) scale(${S})" d="${M}"/>${estados(animada)}</g></svg>\n`;

fs.writeFileSync(new URL('assets/project-intelligence-motion.svg', raiz), faixa(true));
fs.writeFileSync(new URL('assets/project-intelligence-motion-estatico.svg', raiz), faixa(false));
