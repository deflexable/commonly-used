import importer from "./importer";

const { IS_DEV, DEV_PUBLIC_IP_ADDRESS, IP_NODE } = await importer('./env.js', '../env.js');

export const cleanseIP = (ip) => {
    if (typeof ip === 'string')
        ip = ip.split(',')[0].trim();
    return ip;
};

export const getIpAddress = headers =>
    IS_DEV
        ? DEV_PUBLIC_IP_ADDRESS
        : (
            cleanseIP(headers?.[IP_NODE]) ||
            cleanseIP(headers?.['x-forwarded-for']) ||
            cleanseIP(headers?.['x-real-ip'])
        );

export const useRequestIpAssigner = (req, _, next) => {
    req.cip = getIpAddress(req.headers);
    if (req.headers) req.headers.cip = req.cip;
    next();
};