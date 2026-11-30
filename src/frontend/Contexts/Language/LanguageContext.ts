import {createContext} from "react";
import {TranslationKey} from "./Translation";

export type Language = "de_de" | "en_us";

export type GetTranslatedSignature = (key: TranslationKey) => string;

export interface LanguageState {
    language: Language
    setLanguage(language: Language): void
    getTranslated: GetTranslatedSignature
}

const DefaultLanguageState: LanguageState = { language: "de_de", setLanguage: () => {}, getTranslated: () => "" }

export const LanguageContext = createContext<LanguageState>(DefaultLanguageState);