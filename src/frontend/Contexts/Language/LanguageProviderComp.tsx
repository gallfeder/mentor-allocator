import {ReactNode, useState} from "react";
import {Language, LanguageContext} from "./LanguageContext";
import {TranslationKey, translations} from "./Translation";

interface Props {
    children: ReactNode;
}

const LanguageProviderComp = (props: Props) => {

    const [language, setLanguage] = useState<Language>("en_us");

    function getTranslatedFromKey(key: TranslationKey) {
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

    return (
        <LanguageContext.Provider value={{ language: language, setLanguage, getTranslated: getTranslatedFromKey }}>
            {props.children}
        </LanguageContext.Provider>
    )

}

export default LanguageProviderComp;