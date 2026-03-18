"use client";

import { useRef, useState, useTransition } from "react";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useStorageUrl } from "@/lib/utils";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface InitialEventData {
  _id: Id<"events">;
  name: string;
  description: string;
  eventDate: number;
  imageStorageId?: Id<"_storage">;
  category: string;
  time: string;
  active?: boolean;
  showTicketCount?: boolean;
  venue: {
    name: string;
    location: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
  };
}

interface EventFormProps {
  event?: InitialEventData;
  mode: "create" | "edit";
}

const categories = [
  "Music",
  "Theater",
  "Sports",
  "Comedy",
  "Art",
  "Conference",
  "Workshop",
  "Festival",
  "Dance",
  "Film",
  "Food",
  "Other",
];

export function EventForm({ mode, event }: EventFormProps) {
  const { user } = useUser();
  const router = useRouter();
  const createEvent = useMutation(api.events.create);
  const updateEvent = useMutation(api.events.updateEvent);
  const [isPending, startTransition] = useTransition();

  // Image upload
  const currentImageUrl = useStorageUrl(event?.imageStorageId);
  const imageInput = useRef<HTMLInputElement>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const generateUploadUrl = useMutation(api.storage.generateUploadUrl);
  const updateEventImage = useMutation(api.storage.updateEventImage);
  const deleteImage = useMutation(api.storage.deleteImage);
  const [removedCurrentImage, setRemovedCurrentImage] = useState(false);
  const [showTicketCount, setShowTicketCount] = useState<boolean>(
    event?.showTicketCount !== false
  );

  const [formData, setFormData] = useState({
    title: event?.name || "",
    category: event?.category || "",
    date: event?.eventDate || "",
    time: event?.time || "",
    venueName: event?.venue.name || "",
    venueLocation: event?.venue.location || "",
    venueAddress: event?.venue.address || "",
    venueCity: event?.venue.city || "",
    venueState: event?.venue.state || "",
    venueZipCode: event?.venue.zipCode || "",
    image: event?.imageStorageId || "",
    description: event?.description || "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) newErrors.title = "Event title is required";
    if (!formData.category) newErrors.category = "Category is required";
    if (!formData.date) newErrors.date = "Date is required";
    if (!formData.time) newErrors.time = "Time is required";
    if (!formData.venueName.trim())
      newErrors.venueName = "Venue name is required";
    if (!formData.venueCity.trim()) newErrors.venueCity = "City is required";
    if (!formData.venueState.trim()) newErrors.venueState = "State is required";
    if (!formData.description.trim())
      newErrors.description = "Description is required";

    // Validate date is not in the past
    const eventDate = new Date(formData.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (eventDate < today) {
      newErrors.date = "Event date cannot be in the past";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;

    if (!validateForm()) {
      toast.error("Please fix the errors in the form");
      return;
    }

    const transformedEventDate = new Date(formData.date).getTime();

    const payload = {
      name: formData.title,
      description: formData.description,
      eventDate: transformedEventDate,
      userId: user.id,
      category: formData.category,
      time: formData.time,
      active: false,
      showTicketCount,
      venue: {
        name: formData.venueName,
        location: formData.venueLocation,
        address: formData.venueAddress,
        city: formData.venueCity,
        state: formData.venueState,
        zipCode: formData.venueZipCode,
      },
    };

    startTransition(async () => {
      try {
        let imageStorageId = null;

        // Upload new image if selected
        if (selectedImage) {
          imageStorageId = await handleImageUpload(selectedImage);
        }

        // Delete old image if replaced or removed in edit mode
        if (
          mode === "edit" &&
          event?.imageStorageId &&
          (removedCurrentImage || selectedImage)
        ) {
          await deleteImage({ storageId: event.imageStorageId });
        }

        if (mode === "create") {
          const eventId = await createEvent(payload);

          if (imageStorageId) {
            await updateEventImage({
              eventId,
              storageId: imageStorageId as Id<"_storage">,
            });
          }

          router.push(`/seller`);
        } else {
          if (!event) {
            throw new Error("Initial event data is required for updates");
          }

          await updateEvent({
            eventId: event._id,
            ...payload,
            active: event.active ?? false,
          });

          if (imageStorageId || removedCurrentImage) {
            await updateEventImage({
              eventId: event._id,
              storageId: imageStorageId
                ? (imageStorageId as Id<"_storage">)
                : null,
            });
          }

          toast.success("Your event has been successfully updated.");
          router.push(`/events/${event._id}`);
        }
      } catch (error) {
        toast.error("There was a problem with your request.");
        console.error(error);
      }
    });
  };

  async function handleImageUpload(file: File): Promise<string | null> {
    try {
      const postUrl = await generateUploadUrl();
      const result = await fetch(postUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const { storageId } = await result.json();
      return storageId;
    } catch (error) {
      console.error("Failed to upload image:", error);
      return null;
    }
  }

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (file.size > maxSize) {
      toast.error("Image too large. Please select an image smaller than 5MB");
      event.target.value = ""; // Clear the input
      return;
    }

    // Validate file type
    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      toast.error("Invalid file type. Please select a JPG, PNG, or WebP image");
      event.target.value = ""; // Clear the input
      return;
    }

    // Validate image dimensions (optional but recommended)
    const img = new window.Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      // Check max dimensions (2000x2000px)
      if (img.width > 2000 || img.height > 2000) {
        toast.error("Image dimensions too large. Please select an image smaller than 2000x2000 pixels");
        event.target.value = ""; // Clear the input
        return;
      }

      // All validations passed
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      toast.error("Invalid image. Unable to load the selected image");
      event.target.value = ""; // Clear the input
    };

    img.src = objectUrl;
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Event Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => handleInputChange("title", e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent ${
                errors.title ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter event title"
            />
            {errors.title && (
              <p className="text-red-500 text-sm mt-1">{errors.title}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Category *
            </label>
            <select
              value={formData.category}
              onChange={(e) => handleInputChange("category", e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent ${
                errors.category ? "border-red-500" : "border-gray-300"
              }`}
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="text-red-500 text-sm mt-1">{errors.category}</p>
            )}
          </div>
        </div>

        {/* Date and Time */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Date *
            </label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => handleInputChange("date", e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent ${
                errors.date ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.date && (
              <p className="text-red-500 text-sm mt-1">{errors.date}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Time *
            </label>
            <div className="grid grid-cols-3 gap-2">
              <select
                value={
                  formData.time
                    ? (() => {
                        const [hours] = formData.time.split(":");
                        const hour = parseInt(hours);
                        return hour === 0 ? "12" : hour > 12 ? String(hour - 12) : String(hour);
                      })()
                    : ""
                }
                onChange={(e) => {
                  const hour = parseInt(e.target.value);
                  const [, minutes] = formData.time ? formData.time.split(":") : ["", "00"];
                  const currentHour = formData.time ? parseInt(formData.time.split(":")[0]) : 0;
                  const isPM = currentHour >= 12;
                  const hour24 = isPM
                    ? hour === 12 ? 12 : hour + 12
                    : hour === 12 ? 0 : hour;
                  handleInputChange("time", `${String(hour24).padStart(2, "0")}:${minutes || "00"}`);
                }}
                className={`px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent ${
                  errors.time ? "border-red-500" : "border-gray-300"
                }`}
              >
                <option value="">Hour</option>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((hour) => (
                  <option key={hour} value={hour}>
                    {hour}
                  </option>
                ))}
              </select>
              <select
                value={formData.time ? formData.time.split(":")[1] || "" : ""}
                onChange={(e) => {
                  const minutes = e.target.value;
                  const [hours] = formData.time ? formData.time.split(":") : ["00"];
                  handleInputChange("time", `${hours || "00"}:${minutes}`);
                }}
                className={`px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent ${
                  errors.time ? "border-red-500" : "border-gray-300"
                }`}
              >
                <option value="">Min</option>
                {Array.from({ length: 60 }, (_, i) => i).map((minute) => (
                  <option key={minute} value={String(minute).padStart(2, "0")}>
                    {String(minute).padStart(2, "0")}
                  </option>
                ))}
              </select>
              <select
                value={
                  formData.time
                    ? parseInt(formData.time.split(":")[0]) >= 12 ? "PM" : "AM"
                    : ""
                }
                onChange={(e) => {
                  const isPM = e.target.value === "PM";
                  const [hours, minutes] = formData.time ? formData.time.split(":") : ["00", "00"];
                  let hour = parseInt(hours);
                  if (isPM) {
                    hour = hour < 12 ? hour + 12 : hour;
                  } else {
                    hour = hour >= 12 ? hour - 12 : hour;
                  }
                  handleInputChange("time", `${String(hour).padStart(2, "0")}:${minutes || "00"}`);
                }}
                className={`px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent ${
                  errors.time ? "border-red-500" : "border-gray-300"
                }`}
              >
                <option value="">--</option>
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </select>
            </div>
            {errors.time && (
              <p className="text-red-500 text-sm mt-1">{errors.time}</p>
            )}
          </div>
        </div>

        {/* Venue Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Venue Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Venue Name *
              </label>
              <input
                type="text"
                value={formData.venueName}
                onChange={(e) => handleInputChange("venueName", e.target.value)}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent ${
                  errors.venueName ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter venue name"
              />
              {errors.venueName && (
                <p className="text-red-500 text-sm mt-1">{errors.venueName}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Location/Area
              </label>
              <input
                type="text"
                value={formData.venueLocation}
                onChange={(e) =>
                  handleInputChange("venueLocation", e.target.value)
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="e.g., Wuse 2, Maitama"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Address
            </label>
            <input
              type="text"
              value={formData.venueAddress}
              onChange={(e) =>
                handleInputChange("venueAddress", e.target.value)
              }
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="Enter street address"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                City *
              </label>
              <input
                type="text"
                value={formData.venueCity}
                onChange={(e) => handleInputChange("venueCity", e.target.value)}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent ${
                  errors.venueCity ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter city"
              />
              {errors.venueCity && (
                <p className="text-red-500 text-sm mt-1">{errors.venueCity}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                State *
              </label>
              <input
                type="text"
                value={formData.venueState}
                onChange={(e) =>
                  handleInputChange("venueState", e.target.value)
                }
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent ${
                  errors.venueState ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="e.g., ABUJA, LAGOS"
              />
              {errors.venueState && (
                <p className="text-red-500 text-sm mt-1">{errors.venueState}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                ZIP Code
              </label>
              <input
                type="text"
                value={formData.venueZipCode}
                onChange={(e) =>
                  handleInputChange("venueZipCode", e.target.value)
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Enter ZIP code"
              />
            </div>
          </div>
        </div>

        {/* Event Details */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Event Details</h3>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Event Image
            </label>
            <div className="mt-1 flex items-center gap-4">
              {imagePreview || (!removedCurrentImage && currentImageUrl) ? (
                <div className="relative w-32 aspect-square bg-gray-100 rounded-lg">
                  <Image
                    src={imagePreview || currentImageUrl!}
                    alt="Preview"
                    fill
                    className="object-contain rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedImage(null);
                      setImagePreview(null);
                      setRemovedCurrentImage(true);
                      if (imageInput.current) {
                        imageInput.current.value = "";
                      }
                    }}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 transition-colors"
                  >
                    ×
                  </button>
                </div>
              ) : (
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  ref={imageInput}
                  className="block w-full text-sm text-gray-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-full file:border-0
                    file:text-sm file:font-semibold
                    file:bg-blue-50 file:text-blue-700
                    hover:file:bg-blue-100"
                />
              )}
            </div>
            {errors.image && (
              <p className="text-red-500 text-sm mt-1">{errors.image}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              rows={4}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent ${
                errors.description ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Describe your event..."
            />
            {errors.description && (
              <p className="text-red-500 text-sm mt-1">{errors.description}</p>
            )}
          </div>
        </div>

        {/* Ticket Settings */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Ticket Settings
          </h3>
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div>
              <p className="text-sm font-semibold text-gray-700">
                Show available ticket count
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                When enabled, attendees can see how many tickets are still available
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={showTicketCount}
              onClick={() => setShowTicketCount((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
                showTicketCount ? "bg-primary" : "bg-gray-300"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  showTicketCount ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex gap-4 pt-6 border-t">
          <Button
            type="button"
            onClick={() => router.push("/seller")}
            className="px-6 py-3 border bg-muted border-muted text-muted-foreground rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isPending}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {mode === "create" ? "Creating Event..." : "Updating Event..."}
              </>
            ) : mode === "create" ? (
              "Create Event"
            ) : (
              "Update Event"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
