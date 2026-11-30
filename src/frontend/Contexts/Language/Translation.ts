import en from "../../public/lang/en_us.json"
import de from "../../public/lang/de_de.json"
import {Language} from "./LanguageContext";

export const translations: Record<Language, Record<string, unknown>> = {
    en_us: en,
    de_de: de,
};

type Join<K, P> = K extends string | number ?
    P extends string | number ? `${K}${"" extends P ? "" : "."}${P}` : never : never;

type NestedPaths<T> = T extends object ?
    { [K in keyof T]-?: Join<K, NestedPaths<T[K]>> }[keyof T] : "";

export type TranslationKey = NestedPaths<typeof en>