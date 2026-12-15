"use client"

import { default as NextLink } from "next/link";
import { useSearchParams } from "next/navigation";
import { mutateLink } from "./link-middleware";
import { useNavigation } from '../page_transition';
import { ClickableAnchor } from "../components/ClickableDiv/ClickableDiv";

/**
 * @type {typeof NextLink}
 */
const Link = ({ noindex, ...props }) => {
    const search = useSearchParams();
    const mutatedHref = mutateLink(props.href, search);

    if (mutatedHref) {
        props = {
            ...props,
            href: mutatedHref
        };
    }

    if (noindex) {
        const router = useNavigation();

        const { href, className, ...rest } = props;

        return (
            <ClickableAnchor
                {...rest}
                className={`cursorable ${className || ''}`}
                onClick={() => {
                    router.push(href);
                }} />
        );
    }

    return <NextLink prefetch={false} {...props} />;
}

export default Link;