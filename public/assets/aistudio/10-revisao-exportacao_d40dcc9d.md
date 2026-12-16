# 10 — Revisão e entrega

Revisar antes de mostrar uma prévia e novamente antes de chamar o arquivo final de concluído. Uma captura estática não prova continuidade. Uma transcrição limpa não prova ausência de repetição no áudio. Uma prévia bonita não comprova que bordas ou travas desaparecerão no MP4.

## Passada 1 — Fala

Rodar `medir_respiros.py` na base (meta: até 0,08 s por junção, nenhuma acima de 0,10 s, fala desde os primeiros 0,10 s; ver [03](03-cortes-transcricao.md)) e ouvir cada junção que ele apontar. Ouvir a montagem inteira, se houver ferramenta de escuta, com atenção adicional a cada junção e à conclusão. Comparar a fonte com as tomadas descartadas em casos ambíguos. Verificar sílabas, repetições, intervalos, sentido e sincronismo. Corrigir a montagem antes de tentar disfarçar problema com motion. Ouvir com atenção redobrada o **começo de cada trecho** logo depois do hook e de cada corte: falso começo interno ("E eu que… E eu que sou…") é o erro que mais escapa da transcrição; `scripts/reinicios.py` aponta os casos antes do corte, e `scripts/conferir_repeticoes.py` confere na base pronta (frase dita duas vezes, inclusive quando a transcrição do trecho inteiro esconde a repetição). Sem escuta disponível, registrar a revisão auditiva como pendente e solicitar verificação humana; não afirmar que ouviu.

## Passada 2 — Texto e composição

Conferir nomes, números, acentos, legendas e títulos. Inspecionar frames de entrada, máxima abertura/giro, leitura e saída. Conferir oclusão pelas peças, sombra, máscara e palavras adjacentes. Texto importante deve permanecer inteiro e legível na fase de leitura; nenhum elemento pode cobri-lo acidentalmente. Regra geral: nada sobreposto (legenda, motion, efeito) — zonas em [13](13-padrao-motion.md) (seção "Regra de não sobreposição").

Conferir rosto centralizado, olhos altos em solo, centro do rosto no meio da metade inferior no split. No estilo EDITRON ([21](21-estilo-editron.md)): olhos em y≈1060 no cartão sem cortar o cabelo, legenda logo acima do cartão (y≈745) sem cobrir o apresentador nem os gráficos, nada das cenas abaixo de y≈700, 5–6 momentos com o apresentador sozinho, nenhum texto branco chapado ou pílula clara sobre ele, e o 1º quadro do hook com as caixas já entrando; num still do meio do hook, as caixas centradas na divisão, sem cortar o rosto da imagem de cima nem cobrir a cabeça do apresentador (3.1). Motion superior equilibrado, sem grudar no topo. Legenda não encobre olhos e não fica nas bordas. A máscara do split é fina, não faixa larga cinza. Conferir laterais no render.

## Passada 3 — Movimento e mídia

Reproduzir todas as mudanças de perspectiva. Procurar salto de crop, frame congelado, duplicação da pessoa, imagem esticada, clipe de apoio terminando antes da transição e reaparecimento tardio de elementos. Elemento da cena anterior que continua visível depois do pico da transição é falha. Buscar tempos fora de ordem para detectar animação não determinística.

**Quadro que pisca (4.0):** nenhum quadro com enquadramento errado nas emendas (o 1º quadro de um trecho com o recorte do trecho anterior, um plano de 1 a 3 quadros de outra câmera). No Corte de Podcast, rode `python3 -I scripts/podcast.py piscadas saida/video.mp4 [quadros do clarão]`: ele acusa duas trocas de imagem seguidas. Olhe os quadros apontados: gesto rápido da pessoa não é defeito. Em vídeo com cenas de motion (estilo EDITRON, Conteúdo Minimalista), a entrada animada de cada cena também aparece na lista; ali a conferência é pelos stills de cada troca.

Zoom chega e permanece; tracking não treme. B-roll: pelo menos 2 de vídeo do Pexels (fora o hook), mais quando a fala trouxer exemplos visuais, representa a fala, preenche a área sem crop ruim e não se repete. **B-roll do gancho:** mostra o tema em 1 segundo sem som, tem ação no primeiro meio segundo e nota 8 ou mais ([08](08-audio-midias.md#b-roll-do-gancho)); se não passar, o vídeo não é entregue. Encerramento tem acabamento quando há apresentação/CTA. Não deixar a última parte sem revisão porque o hook ficou bom.

## Passada 4 — Mixagem

**Texto: rodar `node <skill>/scripts/verificar-texto.mjs src/index.ts <Composição>` antes do render final** (ele lê a composição, não precisa do vídeo pronto; ver "Conferir antes, renderizar uma vez" no SKILL) (a composição precisa terminar com `<VerificaTexto />`); qualquer palavra quebrada ou texto cortado bloqueia a entrega até corrigir e rodar de novo. Fala sem erro de gravação: palavra trocada ou frase repetida dentro de um trecho sai no corte (conferir ouvindo as emendas e lendo a transcrição da base final). Voz inteligível, sem saturação ou efeitos excessivos. Whoosh acompanha movimento; clique só em interação-chave. Não há efeitos duplicados na mesma troca. Se houver riser, termina junto ao hook. Reel: a 1ª música entra no fim do hook, troca a cada bloco de assunto e fica bem abaixo da voz (fala sempre clara por cima); outros formatos: sem música por padrão. Ouvir no contexto, não só cada arquivo isolado.

## Verificação técnica do arquivo

Confirmar existência, tamanho plausível, streams de vídeo/áudio, codecs, resolução, fps, duração e sincronismo. Decodificar e reproduzir início, transições críticas e final; revisão completa é preferível. Testar amostras não equivale a afirmar reprodução integral.

Um comando diagnóstico possível, se ffprobe estiver disponível:

```sh
ffprobe -v error -show_entries format=duration:stream=index,codec_name,width,height,avg_frame_rate -of json "CAMINHO_DO_MP4"
```

Substituir o caminho. Um probe sem erro não comprova qualidade perceptiva. Bordas, palavras encobertas e enquadramento precisam de observação visual.

## Portões de entrega

Usar [REVISAO.md](../templates/REVISAO.md) para registrar aprovado / falhou / não verificado, com trecho ou evidência. Não transformar itens não verificados em aprovados por conveniência.

- **Prévia:** versão identificada, decisões ainda abertas e trecho indicado.
- **Final:** arquivo concluído, revisão registrada e limitações declaradas.
- **Bloqueio:** informar exatamente o que falta; não dizer que está renderizando sem processo ativo.

Entregar link/caminho do MP4 quando exportado, acesso ao projeto editável quando disponível, versão, duração e observações realmente relevantes. Hook escolhido e alternativas podem acompanhar por texto. Créditos necessários acompanham a entrega.

Preservar original e versões anteriores; não sobrescrever final aprovado sem pedido. Se o usuário pedir somente MP4 de uma versão pronta, não reeditar, trocar música ou atualizar dependências. Se pedir retirar música, remover apenas essa camada, preservando voz e efeitos, e comparar a nova saída.
