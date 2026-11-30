import {ReactNode, useState} from "react";
import {Language, LanguageContext} from "./LanguageContext";
import {getTranslated, TranslationKey} from "./Translation";

interface Props {
    children: ReactNode;
}

const LanguageProviderComp = (props: Props) => {

    const [language, setLanguage] = useState<Language>("de_de");

    function getTranslatedFromKey(key: TranslationKey) {
        return getTranslated(key, language);
    }

    return (
        <LanguageContext.Provider value={{ language: language, setLanguage, getTranslated: getTranslatedFromKey }}>
            {props.children}
        </LanguageContext.Provider>
    )

}

export default LanguageProviderComp;