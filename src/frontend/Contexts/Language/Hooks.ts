import {GetTranslatedSignature, LanguageContext} from "./LanguageContext";
import {useContext} from "react";

export function useTranslation(): GetTranslatedSignature {
    return useContext(LanguageContext).getTranslated;
}