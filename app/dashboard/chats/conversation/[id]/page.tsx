import { Suspense } from "react";
import ConversationClient from "./ConversationClient";
import LoadingOverlay from "@/app/components/LoadingOverlay";

type Props = {
    params: Promise<{
        id: string;
    }>;
};

export default function ConversationPage({ params }: Props) {
    return (
        <Suspense fallback={<LoadingOverlay label="Chat wird geladen …" />}>
            <ConversationContent params={params} />
        </Suspense>
    );
}

async function ConversationContent({ params }: Props) {
    const { id } = await params;

    return (
        <ConversationClient conversationId={id} />
    );
}