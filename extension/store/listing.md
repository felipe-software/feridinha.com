# Fichas das lojas

Confira os nomes dos campos no painel: alguns só aparecem depois de enviar o zip.

## Campos comuns

| Campo | Valor |
|---|---|
| Nome | Feridinha.com |
| Site | https://feridinha.com |
| Suporte | https://feridinha.com/faq |
| Política de privacidade (en) | https://feridinha.com/termos-de-servico-en.html |
| Política de privacidade (pt-BR) | https://feridinha.com/termos-de-servico.html |
| Categoria no Chrome | Social Networking |
| Categorias no Firefox e no Firefox para Android | Photos, Music & Videos; Social & Communication |
| Pagamento, conteúdo adulto, experimental | Não |

## Resumo

Já vem do pacote.

- **pt-BR:** Envie posts, reels e stories para o Feridinha.com e copie o link, direto do X, Instagram, TikTok e Reddit.
- **en:** Send posts, reels and stories to Feridinha.com and copy the link, right from X, Instagram, TikTok and Reddit.

## Descrição em pt-BR

```text
Um botão que salva a foto ou o vídeo do post no Feridinha e já copia o link pra você colar onde quiser.

Como funciona
1. Abra um post no X, Instagram, TikTok ou Reddit.
2. Aperte o F, junto dos botões de curtir e compartilhar.
3. O link do arquivo já está copiado.

Com ou sem conta
Funciona sem cadastro. Se você entrar em feridinha.com, os envios ficam guardados na sua conta.

O que é enviado
Só quando você aperta o botão: o link do post, o idioma do navegador, a identificação de que o envio veio da extensão e, se você estiver conectado, o seu login do Feridinha. Medimos quantos envios dão certo ou errado. Quem tiver o link consegue abrir o arquivo.

Salve só o que você tem direito de usar e respeite quem criou.

A extensão é gratuita e não tem vínculo com X, Instagram, TikTok ou Reddit.
```

## Descrição em inglês

```text
One button that saves a post's photo or video to Feridinha and copies the link, ready to paste anywhere.

How it works
1. Open a post on X, Instagram, TikTok or Reddit.
2. Press the F next to the like and share buttons.
3. The file link is already copied.

With or without an account
No sign-up needed. If you log in at feridinha.com, uploads are kept in your account.

What is sent
Only when you press the button: the post link, your browser language, a label saying the upload came from the extension and, if you are logged in, your Feridinha login. We measure how many uploads succeed or fail. Anyone with the link can open the file.

Only save what you have the right to use, and respect creators.

The extension is free and is not affiliated with X, Instagram, TikTok or Reddit.
```

## Chrome: aba de privacidade

**Single purpose**

```text
Saves the photo or video of a social media post chosen by the user to Feridinha.com, a file hosting service, and copies the resulting link.
```

**storage**

```text
Keeps the user's Feridinha.com session token on the device, so uploads go to their own account. Without an account nothing is stored.
```

**clipboardWrite**

```text
Copies the link of the saved file after the user presses the button. The upload takes a few seconds, so the copy happens after the click has expired.
```

**Host permissions**

```text
api.feridinha.com: receives the post link when the user presses the button. It is the only server the extension calls.
x.com, twitter.com, instagram.com, tiktok.com and reddit.com: add the button to posts and read the link of the post whose button was pressed. On Instagram and TikTok, a script in the page context reads that post's ID, because the page does not expose it elsewhere.
feridinha.com: reads the session token of our own site, so the user does not log in twice.
```

**Remote code:** No.

**Data usage:** marque "Authentication information" (login do Feridinha) e "Website content" (link do post). Marque também "Location", que inclui o endereço IP, registrado pelo servidor. Marque as três certificações.

## Notas para o revisor

No Chrome o campo é opcional, tem limite de 500 caracteres e só salva junto com usuário e senha de teste:

```text
No account is needed.
1. Install. It opens feridinha.com/?extension.
2. Open a public photo or video post, e.g. on https://x.com/NASA or https://www.reddit.com/r/aww.
3. Press the F button in the post's action bar. When it turns into a check, the file link is in the clipboard.
4. Paste it in a new tab to see the file.
Instagram requires an Instagram login. Logging in at feridinha.com is optional and only links uploads to the user's account.
```

No Firefox:

```text
No account is needed to test.

1. Install the extension. It opens feridinha.com/?extension.
2. Open a public post with a photo or video, for example from https://x.com/NASA or https://www.reddit.com/r/aww.
3. Press the F button in the post's action bar. When it turns into a check, the file link is in the clipboard.
4. Paste it in a new tab to see the saved file.

Instagram requires being logged in to Instagram.
Logging in at feridinha.com is optional and only links uploads to the user's account. The extension reads the session token of our own site and sends it only to api.feridinha.com.
Test account: [FILL IN, or remove this line]
```

E também:

```text
In private windows, uploads are always anonymous and the session token is neither read nor stored.
Source code: build steps are in SOURCE_CODE_REVIEW.md, at the root of the source package. Bun 1.4.0 runs through npx, so Node.js 24 and npm are enough.
```

## Arquivos

| Loja | Pacote | Código-fonte | Imagens |
|---|---|---|---|
| Chrome | `extension-0.1.0-chrome.zip` | Não pede | `pt_BR/`, `en/` e as duas `promo-*.jpg` |
| Firefox | `extension-0.1.0-firefox.zip` | `extension-0.1.0-sources.zip` | `en/` (só aceita um conjunto) |

Os zips ficam em `extension/.output/`, gerados por `bun run zip` e `bun run zip:firefox`.
