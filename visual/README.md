# Renderização das animações

Os GIFs do perfil são arquivos pré-renderizados. O GitHub não executa Three.js dentro do README. A cena é construída em Three.js e capturada em quadros por Chromium. O fluxo é uma animação 2D ilustrativa. A cena em camadas usa a curva cúbica de Motion para controlar a abertura das placas.

Para reproduzir com Node.js e Edge no Windows, entre nesta pasta, execute `npm install` e depois `npm run render`. Em outro navegador Chromium, defina `BROWSER_PATH` com o caminho do executável. Os GIFs são gravados em `../assets`.

A cena, a iluminação, a câmera, os materiais e os movimentos estão em `scene.html`. O codificador GIF está em `render.cjs`.

`blender/gerar_nucleo.py` oferece uma cena procedural editável para Blender 4.x. Execute `blender -b -P blender/gerar_nucleo.py` a partir desta pasta para gerar o .blend ao lado do script. Esse caminho é opcional e não foi executado no ambiente de criação dos GIFs. Os GIFs publicados foram renderizados em Three.js e Motion.
