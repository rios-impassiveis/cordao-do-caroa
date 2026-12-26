# Site do Reisado Brincantes Cordão do Caroá

Site estático feito com [Eleventy](https://www.11ty.dev/), publicado no GitHub Pages e editado pelo painel em `/admin/` ([Sveltia CMS](https://sveltiacms.app/)).

## Colocar no ar

1. No GitHub, abra **Settings > Pages** e, em **Source**, escolha **GitHub Actions**.
2. Abra **Actions > Publicar site > Run workflow**.

O endereço provisório será `https://USUARIO.github.io/cordao-do-caroa/`. Daí em diante, cada alteração salva publica o site sozinha, em um ou dois minutos.

## Usar cordaodocaroa.com.br

1. Registre o domínio no [Registro.br](https://registro.br).
2. No GitHub, em **Settings > Pages > Custom domain**, escreva `cordaodocaroa.com.br` e salve. Faça isso antes do DNS, para ninguém ocupar o endereço.
3. No Registro.br, abra o domínio, entre na edição da zona DNS e crie:

| Tipo | Nome | Valor |
| --- | --- | --- |
| A | (vazio) | 185.199.108.153 |
| A | (vazio) | 185.199.109.153 |
| A | (vazio) | 185.199.110.153 |
| A | (vazio) | 185.199.111.153 |
| CNAME | www | USUARIO.github.io |

4. Quando o GitHub validar o DNS (pode levar até um dia), marque **Enforce HTTPS**.
5. Rode **Actions > Publicar site > Run workflow** mais uma vez, para os links passarem a usar o domínio novo.

## Editar pelo painel

Entre em `/admin/`.

**Uma pessoa editando:** clique em **Sign In Using Access Token** e siga as instruções. O token deve valer só para este repositório, com permissão **Contents: Read and write**.

**Equipe editando:** instale o [Sveltia CMS Additions](https://sveltiacms.app/en/docs/additions), que roda de graça no Cloudflare Workers e permite entrar sem conta no GitHub. O domínio não precisa ir para o Cloudflare. Depois, siga a documentação deles para ligar o login em `src/admin/config.njk`.

## Onde fica cada coisa

- `src/agenda/`: um arquivo por evento. O que já passou vai sozinho para "Já aconteceu".
- `src/blog/`: um arquivo por texto.
- `src/assets/palco.js`: mapa de palco (`/mapa-de-palco/`). Os modelos do reisado e da banda cabaçal ficam no começo do arquivo.
- `src/historia.md` e `src/_data/`: história, linha do tempo, pesquisas, acervo e contatos.
- `identidade/`: guia da identidade visual e desenhos originais em SVG. Leia antes de mexer no visual.
- `src/assets/identidade/`: cores, fontes, componentes e imagens que o site usa.

## Rodar no computador

```bash
npm install
npm start
```

## Fotos

O painel reduz cada foto antes de enviar: WebP, até 1600 px no lado maior, sem dados de localização. Arquivos que continuem acima de 3 MB são recusados. Guarde os originais fora do site (Google Drive e um HD) e os vídeos no YouTube. Foto enviada direto pelo GitHub, sem passar pelo painel, não é reduzida.
