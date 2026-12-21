<div align="center">
  <img src="./assets/msq-3d.gif" width="100%" alt="Braian Mesquita — núcleo metálico 3D em rotação, renderizado em Three.js." />
  <p><strong>Braian Mesquita · mSq</strong><br/>Engenharia de software, sistemas de agentes e experiências digitais.</p>
  <p><a href="#projetos">Projetos</a> · <a href="#arquitetura">Arquitetura</a> · <a href="#linguagens">Linguagens</a> · <a href="#experiencia-visual">Experiência visual</a> · <a href="#contato">Contato</a></p>
</div>

## O que construo

Trabalho na passagem entre uma ideia, um sistema funcionando e uma experiência que alguém consegue usar. Gosto de investigar o problema, tornar as decisões rastreáveis e entregar interfaces que expressem o conteúdo com clareza.

Hoje, meu foco está em ferramentas para agentes de programação, conhecimento reutilizável e experiências digitais com movimento. Estudo como combinar arquitetura, código e direção visual sem perder de vista o comportamento real do produto.

## Projetos

### mSq Intelligence · em desenvolvimento local

Um sistema extensível de capacidades ao redor do Codex. A proposta é preservar conhecimento com procedência, explorar alternativas, planejar a colaboração entre agentes e verificar se a entrega corresponde ao pedido.

<img src="./assets/msq-camadas.gif" width="100%" alt="Quatro camadas conceituais do mSq Intelligence se afastam e se aproximam em 3D." />

- **Knowledge Engine** organiza registros locais com fontes e revisão para recuperar conhecimento relevante.
- **Creative Engine** estrutura a comparação de abordagens em tarefas abertas.
- **Agent Orchestrator** ajuda a planejar responsabilidades e detectar conflitos de arquivos.
- **Delivery Verification** compara entregáveis e evidências com os requisitos.
- **Evolution Engine** registra propostas e exige aprovação antes de aplicar mudanças.

Os componentes apoiam o trabalho do agente. Os resultados dependem das instruções, das ferramentas e da execução observada. Os experimentos comparativos continuam em andamento.

<img src="./assets/msq-fluxo.gif" width="100%" alt="Fluxo ilustrativo entre conhecimento, exploração, orquestração e verificação." />

### [Evidence-driven Engineering](https://github.com/mSq-b12/evidence-driven-engineering)

Skill e plugin portátil para orientar agentes de programação. O fluxo começa pela leitura do contexto, passa pela investigação do comportamento e termina com verificações proporcionais ao que mudou.

A documentação inclui instalação e uso em Codex. O [site do projeto](https://msq-b12.github.io/evidence-driven-engineering-site/) apresenta a proposta separadamente do repositório da skill.

### [Portfólio de Victor Mesquita](https://victor-mesquita-portfolio.vercel.app/)

Projeto colaborativo de apresentação de design esportivo e audiovisual. A experiência reúne cases, mídia, navegação por seções e cenas 3D. O código combina Three.js para a cena, Motion para movimentos de interface e recursos produzidos em Blender.

[Visitar o portfólio do Victor ↗](https://victor-mesquita-portfolio.vercel.app/)

## Arquitetura

### Da investigação à entrega

Em uma tarefa de engenharia, começo identificando entradas, saídas, restrições e pontos de falha. Depois separo responsabilidades, implemento a menor mudança que resolve o problema e verifico o caminho que o usuário percorre. Quando a tarefa envolve várias frentes, distribuo o trabalho por limites claros e integro os resultados.

### Conhecimento e agentes

No mSq Intelligence, um registro útil precisa de origem e evidência. A busca recupera registros para uma tarefa posterior. A coordenação ajuda a escolher especialistas e declarar arquivos de trabalho. A avaliação registra resultados para comparação ao longo do tempo.

### Interfaces e movimento

Em uma experiência visual, a cena 3D cuida de geometria, câmera, luz e materiais. A camada de movimento conecta estados e orienta a atenção. A interface mantém conteúdo e navegação disponíveis quando o dispositivo pede movimento reduzido ou não oferece WebGL.

## Oficina visual e engenharia

### Blender · construção de recursos 3D

Uma cena começa com geometria, escala e uma intenção de enquadramento. No fluxo de produção, Blender permite modelar, ajustar materiais, posicionar luzes e preparar a câmera. O recurso editável preserva as decisões de composição para revisões posteriores.

No portfólio do Victor, o arquivo `tools/media-transfer.blend` é a fonte do perfil usado na cena de encerramento. Neste repositório, escrevi um gerador procedural independente para o núcleo visual. Ele cria a malha, aplica um material metálico, posiciona a iluminação e configura a câmera. A geração do arquivo `.blend` ainda precisa ser executada em Blender.

### Three.js · cena e imagem

Three.js organiza a cena em objetos, câmera, luzes e materiais. No render deste perfil, uma geometria tubular se orienta no espaço enquanto pequenos elementos percorrem sua órbita. A câmera ortográfica mantém a leitura do nome e a iluminação muda a aparência do metal conforme a superfície gira.

A segunda cena usa placas com contornos para representar componentes. A separação entre elas torna a estrutura legível. O texto e a composição permanecem em uma camada 2D para preservar a nitidez na imagem final.

### Motion · ritmo e continuidade

Motion oferece funções de interpolação e recursos de animação para conectar estados de interface. A cena em camadas deste perfil usa uma curva cúbica de Motion para distribuir a abertura das placas ao longo do ciclo. O movimento volta ao estado inicial para permitir repetição contínua.

No portfólio do Victor, Motion participa das entradas e transições da interface. A navegação mantém o conteúdo utilizável com movimento reduzido e quando a cena 3D não está disponível.

### Do código ao resultado

O render deste perfil roda em Chromium, captura quadros da cena e os transforma em GIF. O README exibe esses arquivos prontos. Os scripts e a cena estão em [visual](./visual/README.md), com instruções para reproduzir o processo. Para uma imagem sem movimento, abra a [capa estática](./assets/msq-profile.svg).

## Linguagens

| Linguagem | Onde entra no trabalho |
| --- | --- |
| **JavaScript** | Ferramentas locais, módulos de agentes, lógica de interface e cenas com Three.js. |
| **HTML** | Estrutura semântica, conteúdo e pontos de montagem das experiências web. |
| **CSS** | Composição responsiva, estados visuais, tipografia e transições. |
| **SQL** | Persistência e consulta de registros nos componentes que usam SQLite. |
| **PowerShell** | Comandos e utilitários locais no ambiente Windows. |
| **Python** | Scripts de geração de cenas no Blender. O exemplo deste perfil é opcional e requer Blender para execução. |
| **Markdown** | Documentação de projetos, instruções de skills e registro de decisões. |

## Ferramentas e ecossistema

| Ferramenta | Papel |
| --- | --- |
| **Node.js** | Execução de scripts e ferramentas de desenvolvimento JavaScript. |
| **Three.js** | Geometria, materiais, luzes, câmera e renderização das cenas deste perfil. |
| **Motion** | Curvas de movimento e transições de interface. A cena em camadas usa uma curva de Motion. |
| **Blender** | Edição e produção de recursos 3D. O portfólio do Victor inclui uma cena editável em Blender. O gerador deste perfil está em [visual/blender](./visual/blender/gerar_nucleo.py). |
| **SQLite** | Armazenamento local de conhecimento no mSq Intelligence. |
| **esbuild** | Ferramenta de empacotamento presente no projeto do portfólio do Victor. |
| **Codex** | Ambiente de trabalho para skills, ferramentas e experimentos de coordenação de agentes. |

## Experiência visual

A abertura deste perfil é um render de 32 quadros de uma geometria procedural. A câmera ortográfica, as luzes coloridas e o material metálico definem o núcleo. As placas da seção de projetos representam componentes do sistema e se movem com uma curva de Motion.

O GitHub exibe os GIFs já renderizados. A cena Three.js, a configuração de materiais e o código de geração estão em [visual](./visual/README.md). O script opcional para Blender está incluído como fonte editável e ainda requer validação em uma instalação do Blender.

## Skills e métodos

- [**Evidence-driven Engineering**](https://github.com/mSq-b12/evidence-driven-engineering) — organiza investigação, alteração e verificação com evidências.
- **Engineering Method** — método local para orientar leitura de contexto, implementação proporcional e verificação de comportamento.
- **mSq Intelligence** — reúne experimentos locais de conhecimento, criação, coordenação e avaliação.

## Contato

[Instagram · @braian_omesquita](https://instagram.com/braian_omesquita) · [GitHub · mSq-b12](https://github.com/mSq-b12)

Salvador, Bahia · Brasil
