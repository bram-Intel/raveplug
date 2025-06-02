import { api } from "@/convex/_generated/api";
import { Doc, Id } from "@/convex/_generated/dataModel";
import { useUser } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EllipsisVertical } from "lucide-react";
import { useRouter } from "next/navigation";
import { formatValue } from "@/lib/helper";

interface TicketManagementProps {
  event: Doc<"events">;
}

interface TicketFormData {
  name: string;
  price: number;
  available?: boolean;
  totalQuantity: number;
  soldQuantity?: number;
  type: "standard" | "vip" | "premium";
}

export default function TicketManagement({ event }: TicketManagementProps) {
  const { user } = useUser();
  const tickets = useQuery(api.tickets.getEventTickets, { eventId: event._id });
  const createTicket = useMutation(api.tickets.createTicket);
  const updateTicket = useMutation(api.tickets.updateTicket);
  const deleteTicket = useMutation(api.tickets.deleteTicket);
  const router = useRouter();

  const [showForm, setShowForm] = useState(false);
  const [editingTicket, setEditingTicket] = useState<Doc<"tickets"> | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<TicketFormData>({
    name: "",
    price: 0,
    type: "standard",
    totalQuantity: 1,
  });

  const resetForm = () => {
    setFormData({
      name: "",
      price: 0,
      type: "standard",
      totalQuantity: 1,
    });
    setEditingTicket(null);
    setShowForm(false);
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.name ||
      !formData.type ||
      formData.price <= 0 ||
      formData.totalQuantity <= 0
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsLoading(true);
    if (user?.id == event.userId) {
      try {
        if (editingTicket) {
          await updateTicket({
            ticketId: editingTicket._id,
            userId: user?.id,
            name: formData.name,
            price: formData.price,
            totalQuantity: formData.totalQuantity,
          });
          toast.success("Ticket updated successfully!");
        } else {
          await createTicket({
            eventId: event._id,
            userId: user.id,
            name: formData.name,
            price: formData.price,
            type: formData.type,
            totalQuantity: formData.totalQuantity,
          });
          toast.success("Ticket created successfully!");
        }

        resetForm();
      } catch (error) {
        toast.error("Failed to save ticket");
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleEditTicket = (ticket: Doc<"tickets">) => {
    setFormData({
      name: ticket.name || "",
      price: ticket.price || 0,
      type: ticket.type,
      totalQuantity: ticket.totalQuantity || 0,
    });
    setEditingTicket(ticket);
    setShowForm(true);
  };

  const handleDeleteTicket = async (ticketId: string) => {
    if (!confirm("Are you sure you want to delete this ticket type?")) {
      return;
    }

    try {
      if (user?.id) {
        await deleteTicket({
          ticketId: ticketId as Id<"tickets">,
          userId: user.id,
        });
        toast.success("Ticket deleted successfully");
      } else {
        toast.error("unable to delete ticket");
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      toast.error(error.message || "Failed to delete ticket");
      console.error(error);
    }
  };

  if (!tickets) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const totalTickets = tickets.reduce(
    (sum, ticket) => sum + (ticket.totalQuantity || 0),
    0,
  );
  const availableTickets = tickets.reduce(
    (sum, ticket) =>
      sum + ((ticket.totalQuantity || 0) - (ticket.soldQuantity || 0)),
    0,
  );
  const soldTickets = tickets.reduce(
    (sum, ticket) => sum + (ticket.soldQuantity || 0),
    0,
  );

  return (
    <div className="max-w-6xl mx-auto p-2">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => router.push("/seller")}
          className="text-primary hover:underline flex items-center gap-2"
        >
          ← Back to Events
        </button>
        <div>
          <h1 className="md:text-3xl font-bold text-gray-900">
            Manage Tickets
          </h1>
          <p className="text-gray-600">{event.name}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Tickets</p>
              <p className="text-2xl font-bold text-gray-900">{totalTickets}</p>
            </div>
            <div className="text-3xl">🎫</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Available</p>
              <p className="text-2xl font-bold text-green-600">
                {availableTickets}
              </p>
            </div>
            <div className="text-3xl">✅</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Sold</p>
              <p className="text-2xl font-bold text-red-600">{soldTickets}</p>
            </div>
            <div className="text-3xl">💰</div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-4">
          <button
            onClick={() => {
              if (showForm) {
                resetForm();
              } else {
                setShowForm(true);
              }
            }}
            className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary-hover transition-colors"
          >
            {showForm ? "Cancel" : "+ Add Ticket Type"}
          </button>
        </div>
      </div>

      {/* Add/Edit Ticket Form */}
      {showForm && (
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {editingTicket ? "Edit Ticket Type" : "Add New Ticket Type"}
          </h3>
          <form
            onSubmit={handleCreateTicket}
            className="grid grid-cols-1 md:grid-cols-5 gap-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ticket Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="e.g., VIP Section A"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type
              </label>
              <select
                value={formData.type}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    type: e.target.value as any,
                  }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-primary focus:border-transparent"
                disabled={!!editingTicket} // Can't change type when editing
              >
                <option value="standard">Standard</option>
                <option value="premium">Premium</option>
                <option value="vip">VIP</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Price (₦)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.price}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    price: parseFloat(e.target.value) || 0,
                  }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-primary focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Quantity
              </label>
              <input
                type="number"
                min="1"
                value={formData.totalQuantity}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    totalQuantity: parseInt(e.target.value) || 1,
                  }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-primary focus:border-transparent"
                required
              />
            </div>

            <div className="md:col-span-5">
              <button
                type="submit"
                disabled={isLoading}
                className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary-hover transition-colors disabled:opacity-50"
              >
                {isLoading
                  ? "Saving..."
                  : editingTicket
                    ? "Update Ticket"
                    : "Create Ticket"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tickets List */}
      {tickets.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border p-12 text-center">
          <div className="text-6xl mb-4">🎫</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No ticket types created yet
          </h3>
          <p className="text-gray-600">
            Add ticket types to start selling for this event
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          <div className="px-6 py-4 border-b bg-gray-50">
            <h2 className="text-lg font-semibold text-gray-900">
              Ticket Types
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ticket Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Available / Total
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sold
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {tickets.map((ticket) => {
                  const available =
                    (ticket.totalQuantity || 0) - (ticket.soldQuantity || 0);
                  const soldPercentage =
                    ((ticket.soldQuantity || 0) / (ticket.totalQuantity || 1)) *
                    100;

                  return (
                    <tr key={ticket._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {ticket.name || "Unnamed Ticket"}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${ticket.type === "vip"
                              ? "bg-purple-100 text-purple-800"
                              : ticket.type === "premium"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-green-100 text-green-800"
                            }`}
                        >
                          {ticket.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {`₦${formatValue((ticket.price ?? 0).toFixed(2))}`}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex items-center gap-2">
                          <span
                            className={
                              available > 0 ? "text-green-600" : "text-red-600"
                            }
                          >
                            {available}
                          </span>
                          <span className="text-gray-400">/</span>
                          <span>{ticket.totalQuantity || 0}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                          <div
                            className="bg-primary h-1.5 rounded-full"
                            style={{ width: `${soldPercentage}%` }}
                          ></div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {ticket.soldQuantity || 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <DropdownMenu>
                          <DropdownMenuTrigger>
                            <EllipsisVertical />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            <DropdownMenuItem>
                              <button
                                onClick={() => handleEditTicket(ticket)}
                                className="text-primary hover:text-primary-hover transition-colors p-2 hover:bg-blue-50 rounded"
                                title="Edit ticket"
                              >
                                Edit Ticket
                              </button>
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <button
                                onClick={() => handleDeleteTicket(ticket._id)}
                                className="text-red-600 hover:text-red-800 transition-colors p-2 hover:bg-red-50 rounded"
                                title="Delete ticket"
                                disabled={(ticket.soldQuantity || 0) > 0}
                              >
                                Delete Ticket
                              </button>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
