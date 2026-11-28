# Fontes locais (Missão 66)

Cinzel e EB Garamond, ambas sob SIL Open Font License 1.1 (textos completos em `OFL-Cinzel.txt` e `OFL-EBGaramond.txt`).

- Origem: repositório oficial `google/fonts` (`ofl/cinzel/Cinzel[wght].ttf`, `ofl/ebgaramond/EBGaramond[wght].ttf`, `ofl/ebgaramond/EBGaramond-Italic[wght].ttf`), commit 5026800714d07231937d92eb4cceabf06e05d74e.
- Processamento: `pyftsubset` (fontTools 4.67) com subconjunto Latin/Latin-1 + pontuação geral, recursos `kern,liga,clig,calt,lnum,onum,smcp`, formato WOFF (zlib). Eixo de peso variável preservado.
- Motivo: eliminar a dependência do CDN do Google Fonts (fallback serif observado nas capturas da Missão 64/65).
- WOFF2 não foi gerado porque o compressor Brotli não está disponível no ambiente e a missão proíbe instalar dependências. Converter para WOFF2 é melhoria futura (reduz ~30%).
