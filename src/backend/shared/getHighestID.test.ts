import {expect, describe, it} from "vitest";
import getHighestID from "./getHighestID";

describe('get highest ID', () => {
    it('should 0 on empty array', () => {
        const id = getHighestID<number>([], e => e);

        expect(id).toBe(0);
    });

    it('should evaluate correct id on filled array', () => {
        const id = getHighestID<number>([1, 2, 3], e => e);

        expect(id).toBe(3);
    });

    it('should evaluate correct id on array with gaps', () => {
        const id = getHighestID<number>([1, 2, 3, 5], e => e);

        expect(id).toBe(5);
    });

    it('should evaluate correct id on array with offset', () => {
        const id = getHighestID<number>([10, 20, 31], e => e);

        expect(id).toBe(31);
    });
});
