import "../../Header/Header.css"
import {useNavigate} from "react-router-dom";
import ThemeSwitcherComp from "../../Theme/ThemeSwitcherComp";
import {GetTranslatedSignature} from "../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../Contexts/Language/Hooks";

const HomepageHeaderComp = () => {

    const navigate = useNavigate();
    const getTranslated: GetTranslatedSignature = useTranslation();

    function backToHomepage() {
        navigate("/");
    }

    return (
        <nav className="header panel">
            <h2 onClick={backToHomepage}>{getTranslated("name")}</h2>
            <ThemeSwitcherComp/>
        </nav>
    )

}

export default HomepageHeaderComp;