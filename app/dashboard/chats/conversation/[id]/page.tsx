import { Suspense } from "react";
import ConversationClient from "./ConversationClient";
import LoadingSpinner from "@/app/components/LoadingSpinner";

type Props = {
    params: Promise<{
        id: string;
    }>;
};

export default function ConversationPage({ params }: Props) {
    return (
        <Suspense fallback={<div className="flex justify-center py-8"><LoadingSpinner label="Chat wird geladen …" /></div>}>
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