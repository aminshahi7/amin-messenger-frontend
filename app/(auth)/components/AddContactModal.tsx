import { useState } from "react";
import LoadingSpinner from "@/app/components/LoadingSpinner";
import LoadingOverlay from "@/app/components/LoadingOverlay";

type Props = {
  onClose: () => void;
  onAdd: () => void;
};

export default function AddContactModal({ onClose, onAdd }: Props) {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlesubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const Response = await fetch(
        "https://amin-messenger-backend-1-1.onrender.com/dashboard/add-contact",
        {
          method: "POST",
          headers: {
            "Content-Type": "text/plain",
          },
          credentials: "include",
          body: email,
        },
      );

      if (Response.ok) {
        onAdd();
        onClose();
      } else {
        console.log("Contact konnte nicht hinzugefügt werden");
      }
    } catch (error) {
      console.log("Fehler:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="relative w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <button onClick={onClose} className="absolute right-4 top-4">
          ✕
        </button>

        <h2 className="mb-4 text-xl font-bold">Add Contact</h2>

        <form onSubmit={handlesubmit}>
          <input
            onChange={(e) => setEmail(e.target.value)}
            type="text"
            placeholder="search e-mail..."
            className="w-full rounded-lg border p-3"
          />

          <button
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 p-3 text-white disabled:cursor-not-allowed disabled:opacity-70"
            type="submit"
          >
            {isSubmitting ? (
              <>
                <LoadingSpinner
                  label="Kontakt wird hinzugefügt"
                  size="sm"
                  compact
                  className="text-white"
                />
                Wird hinzugefügt …
              </>
            ) : (
              "Add"
            )}
          </button>
        </form>
      </div>
    </div>
    {isSubmitting && <LoadingOverlay label="Kontakt wird hinzugefügt …" />}
    </>
  );
}
