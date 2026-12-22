# Oficina visual mSq

Os SVGs do perfil são gerados localmente e contêm a geometria, os contornos tipográficos e as animações. Não dependem de JavaScript, serviços externos ou fontes instaladas para aparecer no GitHub.

## Gerar os SVGs

Com Node.js instalado, entre em `visual` e execute `npm install` e `npm run generate`. O gerador escreve os arquivos em `../assets`.

`generate.cjs` usa vetores e transformações de Three.js para projetar os modelos. Motion fornece a curva de interpolação. Os quadros de geometria são interpolados por animações SVG, e os logos percorrem uma faixa contínua.

## Faixa do mSq Intelligence

Execute `npm run generate:intelligence` dentro de `visual`. O gerador usa a logo e a fonte Chakra Petch da pasta `../marca` e escreve a versão animada e a estática.

## Tipografia

Os títulos usam Space Grotesk em contornos. No Windows, execute `./type-outlines.ps1` para reconstruir `type-outlines.json` a partir de `texts.json` e dos arquivos em `fonts`. O JSON gerado também está versionado para permitir a geração dos SVGs em outros sistemas.

## Fontes e créditos

- Space Grotesk vem do [projeto original](https://github.com/floriankarsten/space-grotesk). A licença OFL está em `licenses/SPACE-GROTESK-OFL.txt`.
- Os logos vêm de [Devicon](https://github.com/devicons/devicon). A licença da coleção está em `licenses/DEVICON-LICENSE.txt`. As marcas pertencem aos respectivos titulares.
- As formas, a composição e o código de geração foram criados para este perfil.

## Blender

`blender/gerar_nucleo.py` é um exemplo procedural independente para Blender 4.x. Execute `blender -b -P blender/gerar_nucleo.py` nesta pasta para gerar um arquivo editável. O script ainda não foi executado em Blender neste ambiente. Os SVGs publicados são gerados pelo fluxo Node.js descrito acima.

## Movimento reduzido

Os SVGs incluem uma apresentação estática quando a preferência de movimento reduzido é respeitada pelo navegador. A grade de logos também está disponível em `../assets/msq-linguagens-estatico.svg`.

## Animações das seções

Para gerar apenas os novos SVGs das seções, execute `npm run generate:sections` dentro de `visual`. O gerador escreve somente arquivos com prefixo `secao-`.

No Windows, os contornos podem ser reconstruídos com `./section-outlines.ps1` a partir de `section-texts.json`. Cada seção inclui uma versão estática para movimento reduzido.
