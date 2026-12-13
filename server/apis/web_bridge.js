import { COMMON_OBJECT_EXTRACTIONS, DbPath } from "core/common_values";
import { simplifyCaughtError } from "simplify-error";
import { callInternalApi } from "../monkey_patch_mhttp";
import importer from "../importer";

const { INTER_SERVER_PASSKEY, IS_DEV } = await importer('./env.js');
const mserver = (await importer('./mserver.js')).default;

const AsyncFunction = Object.getPrototypeOf(async function () { }).constructor;

const AllowedIps = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);

mserver.listenHttpsRequest('server_bridging', async (req, res) => {
    const { apiCommand, mserverCommand } = req.body;

    try {
        if (
            !AllowedIps.has(req.ip) ||
            req.hostname !== 'localhost' ||
            req.headers.password !== INTER_SERVER_PASSKEY
        ) {
            throw 'unauthorize server bridge access';
        }

        let data;
        if (apiCommand) {
            const { route, obj } = apiCommand;
            data = await callInternalApi(route, obj);
        } else if (mserverCommand) {
            const { executor, info } = mserverCommand;
            data = await new AsyncFunction('server', `return (${executor})(server)`)({
                mserver,
                collection: (...args) => mserver.db.collection(...args),
                info,
                DbPath,
                extractor: COMMON_OBJECT_EXTRACTIONS
            });
        }
        res.status(200).send({ data, success: true });
    } catch (error) {
        if (IS_DEV) console.error('web_bridging err:', error);
        if (typeof error !== 'string') {
            const { error: e, message } = simplifyCaughtError(error).simpleError;
            error = `${e || 'Error'}: ${message}`;
        }
        res.status(200).send({ data: `${error}`, success: false });
    }
});