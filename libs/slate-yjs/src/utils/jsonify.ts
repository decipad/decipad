export const jsonify = <T>(o: T): T => JSON.parse(JSON.stringify(o));
