import en from "../../public/lang/en_us.json"
import de from "../../public/lang/de_de.json"
import {Language} from "./LanguageContext";

const translations: Record<Language, Record<string, unknown>> = {
    en_us: en,
    de_de: de,
};

type Join<K, P> = K extends string | number ?
    P extends string | number ? `${K}${"" extends P ? "" : "."}${P}` : never : never;

type NestedPaths<T> = T extends object ?
    { [K in keyof T]-?: Join<K, NestedPaths<T[K]>> }[keyof T] : "";

export type TranslationKey = NestedPaths<typeof en>

export function getTranslated(key: TranslationKey, language: Language = "de_de"): string {
    const keys: string[] = key.split(".");
    let result: unknown = translations[language] ?? translations.en_us;

    for (const k of keys) {
        if (result && typeof result === "object") {
            result = (result as Record<string, unknown>)[k];
        } else {
            return key;
        }
    }

    return typeof result === "string" ? result : key;
}