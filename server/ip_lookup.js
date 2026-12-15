
const DEFAULT_OBJ = {
    fake: true,
    country: 'US',
    timezone: 'America/New_York',
    city: 'Fake New York',
    ll: [40.7128, -74.0060]
}

const geoip = await import('geoip-lite').catch(() => null);

export default function ip_lookup(headers) {
    const obj = {};

    [
        ['cf-ipcity', 'city'],
        ['cf-ipcountry', 'country'],
        ['cf-timezone', 'timezone']
    ].forEach(([node, key]) => {
        obj[key] = headers[node];
    });

    obj.ll =
        ['cf-iplatitude', 'cf-iplongitude']
            .map(v => headers[v] * 1);

    if (obj.ll.some(v => isNaN(v)) || !obj.country || !obj.timezone) {

        if (geoip && headers.cip) {
            try {
                const hot = geoip.default.lookup(headers.cip);

                if (hot) {
                    return {
                        city: hot.city,
                        country: hot.country,
                        timezone: hot.timezone,
                        ll: hot.ll
                    };
                }
            } catch (error) {
                console.error('geoip lookup err:', error);
            }
        }

        return DEFAULT_OBJ;
    }

    return obj;
};