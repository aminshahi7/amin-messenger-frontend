"use client";

type Props = {
    params: Promise<{
        id: string;
    }>;
};

export default async function ConversationPage({ params }: Props) {

    const { id } = await params;

    return (
        <div>
            <h1>Conversation ID: {id}</h1>
        </div>
    );
}

export const instant = false;