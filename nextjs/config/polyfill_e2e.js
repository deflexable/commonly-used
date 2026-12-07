"use client"

import tweetnacl from "tweetnacl-functional";
import { initializeTweetNACL } from "mosquito-transport-js";
import { isBrowser } from "../is_browser";

if (isBrowser()) initializeTweetNACL(tweetnacl);

export default function Stub() {
    return null;
}