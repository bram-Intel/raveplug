import { EventForm } from "@/components/EventForm";
import { redirect } from "next/navigation";

export default function Page() {
  async function onSubmit() {
    "use server";
    redirect("/seller");
  }
  return (
    <div className="mt-40 md:mt-32 p-2">
      <div className="flex items-center gap-4 mb-8">
        <form action={onSubmit}>
          <button
            type="submit"
            className="text-primary hover:underline flex items-center gap-2"
          >
            ← Back to Dashboard
          </button>
        </form>
        <h1 className="sm:text-3xl font-bold text-gray-900">
          Create New Event
        </h1>
      </div>
      <EventForm mode="create" />
    </div>
  );
}
