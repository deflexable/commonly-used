import { useSearchSuggestionCore } from "../shared/search-core";
import { TIMESTAMP, GEO_JSON } from "mosquito-transport-js";
import { getAnalytics, logEvent } from "firebase/analytics";
import firebase_app from "./firebase_app";
import mserver from "./client_server";

export const useSearchSuggestion =
    useSearchSuggestionCore({
        GEO_JSON,
        TIMESTAMP,
        logEvent,
        getAnalytics: () => getAnalytics(firebase_app),
        mserver
    });