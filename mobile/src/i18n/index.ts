import { getLocales } from "expo-localization"

const en = {
    loading: "Saving",
    done: "Link copied",
    error: "Couldn't save to Feridinha",
    unsupported: "This isn't a post from X, Instagram, TikTok or Reddit",
    noConnection: "No connection to Feridinha",
    retry: "Try again",
    save: "Save to gallery",
    saved: "Saved to gallery",
    share: "Share",
    copy: "Copy link",
    noPermission: "Allow access to files to save",
    downloadError: "The download failed",
    pasteLink: "Paste a link",
    addTile: "Add to Quick Settings",
    pin: "Pin to the Share menu",
    pinHint: "Hold Feridinha and tap Pin",
}

const pt: typeof en = {
    loading: "Salvando",
    done: "Link copiado",
    error: "Não deu para salvar no Feridinha",
    unsupported: "Isso não é um post do X, Instagram, TikTok ou Reddit",
    noConnection: "Sem conexão com o Feridinha",
    retry: "Tentar de novo",
    save: "Salvar na galeria",
    saved: "Salvo na galeria",
    share: "Enviar",
    copy: "Copiar link",
    noPermission: "Permita o acesso aos arquivos para salvar",
    downloadError: "O download falhou",
    pasteLink: "Colar um link",
    addTile: "Pôr nas Configurações rápidas",
    pin: "Fixar no menu Compartilhar",
    pinHint: "Segure o Feridinha e toque em Fixar",
}

export const languageTag = getLocales()[0]?.languageTag ?? "en"
export const messages = languageTag.startsWith("pt") ? pt : en
