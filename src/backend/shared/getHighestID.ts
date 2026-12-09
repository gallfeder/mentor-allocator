
export default function <T>(elems: T[], getElementID: (e: T) => number): number {
    let highest = -Infinity;
    for (const elem of elems) {
        const id = getElementID(elem);
        if (id > highest) {
            highest = id;
        }
    }
    return highest == -Infinity ? 0 : highest;
}