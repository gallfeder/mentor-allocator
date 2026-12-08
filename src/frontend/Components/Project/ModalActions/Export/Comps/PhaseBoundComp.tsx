import {DaltonPhase} from "../../../../../../shared/export";
import {ChangeEvent, Dispatch, SetStateAction} from "react";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import trashcanIcon from "../../../../../public/trashcan.svg";

interface Props {
    daltonPhases: DaltonPhase[];
    setDaltonPhases: Dispatch<SetStateAction<DaltonPhase[]>>
    idx: number;
}

const PhaseBoundComp = (props: Props) => {

    function changeMinimumBounds(e: ChangeEvent<HTMLInputElement, HTMLInputElement>) {
        props.setDaltonPhases((previousPhases: DaltonPhase[]) => {
            const phases: DaltonPhase[] = [...previousPhases];
            phases[props.idx] = [Number(e.target.value), phases[props.idx][1]];
            return phases;
        })
    }

    function changeMaximumBounds(e: ChangeEvent<HTMLInputElement, HTMLInputElement>) {
        props.setDaltonPhases((previousPhases: DaltonPhase[]) => {
            const phases: DaltonPhase[] = [...previousPhases];
            phases[props.idx] = [phases[props.idx][0], Number(e.target.value)];
            return phases;
        })
    }

    function deletePhaseBound() {
        if (props.daltonPhases.length <= 1) {
            return;
        }

        props.setDaltonPhases((previousPhases: DaltonPhase[]) => {
            return previousPhases.filter((_, idx: number) => idx !== props.idx);
        });
    }

    return (
        <div className="phase-bound">
            <p>{props.idx + 1}</p>
            <input type="number" min={0} onChange={changeMinimumBounds} value={props.daltonPhases[props.idx][0]}/>
            <input type="number" min={0} onChange={changeMaximumBounds} value={props.daltonPhases[props.idx][1]}/>
            <img onClick={deletePhaseBound} src={trashcanIcon} aria-disabled={props.daltonPhases.length <= 1} alt="Delete" className="icon clickable"/>
        </div>
    )

}

export default PhaseBoundComp;