import { EventForm } from "@/components/EventForm";
import { redirect } from "next/navigation";

export default function Page() {
  async function onSubmit() {
    "use server";
    redirect("/seller");
  }
  return (
    <div className="p-2">
      <div className="flex items-center gap-4 mb-8">
        <form action={onSubmit}>
          <button
            type="submit"
            className="text-secondary hover:underline flex items-center gap-2"
          >
            ← Back to Dashboard
          </button>
        </form>
        <h1 className="sm:text-3xl font-bold text-secondary">
          Create New Event
        </h1>
      </div>
      <EventForm mode="create" />
    </div>
  );
}
