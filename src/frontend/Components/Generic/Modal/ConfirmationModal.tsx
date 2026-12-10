import Modal from "./Modal";
import {GetTranslatedSignature} from "../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../Contexts/Language/Hooks";

interface Props {
    onConfirm: () => void;
    onCancel: () => void;
    onClosed: () => void;
    isCancelPrimary?: boolean;
    confirmationHeader?: string;
    confirmationDescription?: string;
    confirmationButton?: string;
}

const ConfirmationModal = (props: Props) => {

    const getTranslated: GetTranslatedSignature = useTranslation();

    return (
        <Modal onClosed={props.onClosed} modalSize="modal-small"
               header={
                   <h2>{props.confirmationHeader ?? getTranslated("actions.confirm_action")}</h2>
               }
               footer={
                   <>
                       <button onClick={props.onConfirm} className={`button${props.isCancelPrimary ? " normal" : " primary"}`}>{props.confirmationButton ?? getTranslated("actions.confirm_action")}</button>
                       <button onClick={props.onCancel} className={`button${props.isCancelPrimary ? " primary" : "normal"}`}>{getTranslated("actions.cancel")}</button>
                   </>
               }
        >
            <>
                {props.confirmationDescription && <p>{props.confirmationDescription}</p>}
            </>
        </Modal>
    )

}

export default ConfirmationModal;