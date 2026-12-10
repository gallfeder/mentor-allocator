import Modal from "./Modal";
import {GetTranslatedSignature} from "../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../Contexts/Language/Hooks";

interface Props {
    onConfirm: () => void;
    onCancel: () => void;
    onClosed: () => void;
    isCancelPrimary?: boolean;
    confirmationDescription?: string;
}

const ConfirmationModal = (props: Props) => {

    const getTranslated: GetTranslatedSignature = useTranslation();

    return (
        <Modal onClosed={props.onClosed} modalSize="modal-small"
               header={
                   <h2>{getTranslated("actions.confirm_action")}</h2>
               }
               footer={
                   <>
                       <button onClick={props.onConfirm} className={`button${props.isCancelPrimary ? " normal" : " primary"}`}>{getTranslated("actions.confirm_action")}</button>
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