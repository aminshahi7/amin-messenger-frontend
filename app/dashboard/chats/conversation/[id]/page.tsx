import { Suspense } from "react";
import ConversationClient from "./ConversationClient";

type Props = {
    params: Promise<{
        id: string;
    }>;
};

export default function ConversationPage({ params }: Props) {
    return (
        <Suspense fallback={<div>Loading conversation...</div>}>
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