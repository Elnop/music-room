import {
	APPLE_COMPANY_ID,
	IBEACON_LENGTH,
	IBEACON_TYPE,
} from '@/domains/events/shared/features/beacon/ibeaconConfig';
import { parseIBeacon } from '@/domains/events/features/nearby/lib/parseIBeacon';

const UUID = 'f7826da6-4fa2-4e98-8024-bc5b71e0893e';
const UUID_BYTES = [
	0xf7, 0x82, 0x6d, 0xa6, 0x4f, 0xa2, 0x4e, 0x98, 0x80, 0x24, 0xbc, 0x5b, 0x71, 0xe0, 0x89, 0x3e,
];

function frameBytes(major: number, minor: number, measuredPower: number) {
	return [
		APPLE_COMPANY_ID & 0xff,
		APPLE_COMPANY_ID >> 8,
		IBEACON_TYPE,
		IBEACON_LENGTH,
		...UUID_BYTES,
		major >> 8,
		major & 0xff,
		minor >> 8,
		minor & 0xff,
		measuredPower & 0xff,
	];
}

describe('parseIBeacon', () => {
	it('reads the uuid, major, minor and measured power of an iBeacon frame', () => {
		expect(parseIBeacon(frameBytes(1, 513, -59))).toStrictEqual({
			uuid: UUID,
			major: 1,
			minor: 513,
			measuredPower: -59,
		});
	});

	it("ignores another company's data, a non-iBeacon frame and a short one", () => {
		const frame = frameBytes(1, 1, -59);
		expect(parseIBeacon([0x06, 0x00, ...frame.slice(2)])).toBeNull();
		expect(parseIBeacon([...frame.slice(0, 2), 0x10, ...frame.slice(3)])).toBeNull();
		expect(parseIBeacon(frame.slice(0, 12))).toBeNull();
	});
});
