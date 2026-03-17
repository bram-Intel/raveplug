"use client";

import { useState, useRef } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  Send,
  Sparkles,
  Eye,
  Code,
  Users,
  History,
  Loader2,
  ChevronRight,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import { sendBulkEmail } from "@/app/actions/sendBulkEmail";

type TargetType = "all_users" | "event_buyers";

export default function MailingPage() {
  // Compose state
  const [step, setStep] = useState(1);
  const [targetType, setTargetType] = useState<TargetType | "">("");
  const [selectedEventId, setSelectedEventId] = useState<string>("");
  const [selectedTicketId, setSelectedTicketId] = useState<string>("");
  const [subject, setSubject] = useState("");
  const [htmlContent, setHtmlContent] = useState("");
  const [aiPrompt, setAiPrompt] = useState("");
  const [showPreview, setShowPreview] = useState(true);
  const [isSending, setIsSending] = useState(false);

  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Convex queries
  const recipientEmails = useQuery(
    api.campaigns.getRecipientEmails,
    targetType
      ? {
          targetType: targetType as TargetType,
          eventId: selectedEventId
            ? (selectedEventId as Id<"events">)
            : undefined,
          ticketId:
            selectedTicketId && selectedTicketId !== "all"
              ? (selectedTicketId as Id<"tickets">)
              : undefined,
        }
      : "skip",
  );

  const events = useQuery(api.campaigns.getEventsForSelect);
  const tickets = useQuery(
    api.campaigns.getTicketsForEvent,
    selectedEventId
      ? { eventId: selectedEventId as Id<"events"> }
      : "skip",
  );
  const campaigns = useQuery(api.campaigns.getCampaigns);

  const createCampaign = useMutation(api.campaigns.createCampaign);
  const updateCampaignStatus = useMutation(api.campaigns.updateCampaignStatus);

  // AI streaming
  const [isGenerating, setIsGenerating] = useState(false);

  const streamGenerate = async (body: Record<string, string>) => {
    setIsGenerating(true);
    setHtmlContent("");

    try {
      const res = await fetch("/api/admin/generate-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        toast.error("AI generation failed");
        return;
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        setHtmlContent(accumulated);
      }
    } catch {
      toast.error("AI generation failed");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerate = async () => {
    if (!aiPrompt.trim()) {
      toast.error("Please enter a prompt");
      return;
    }
    await streamGenerate({ prompt: aiPrompt });
  };

  const handleRefine = async () => {
    if (!aiPrompt.trim()) {
      toast.error("Please enter a refinement prompt");
      return;
    }
    await streamGenerate({ prompt: aiPrompt, existingHtml: htmlContent });
  };

  const handleSend = async () => {
    if (!recipientEmails || recipientEmails.length === 0) {
      toast.error("No recipients selected");
      return;
    }
    if (!subject.trim()) {
      toast.error("Please enter a subject");
      return;
    }
    if (!htmlContent.trim()) {
      toast.error("Please generate or write email content");
      return;
    }

    setIsSending(true);

    try {
      // Create campaign record
      const campaignId = await createCampaign({
        subject,
        htmlContent,
        recipientCount: recipientEmails.length,
        targetType: targetType as TargetType,
        targetEventId: selectedEventId
          ? (selectedEventId as Id<"events">)
          : undefined,
        targetTicketId:
          selectedTicketId && selectedTicketId !== "all"
            ? (selectedTicketId as Id<"tickets">)
            : undefined,
      });

      // Send emails
      const result = await sendBulkEmail({
        emails: recipientEmails,
        subject,
        htmlContent,
      });

      if (result.errors.length > 0) {
        await updateCampaignStatus({
          campaignId,
          status: "failed",
          sentAt: Date.now(),
          errorMessage: result.errors.join("; "),
        });
        toast.error(`Sent ${result.totalSent}/${result.totalEmails} emails. Some failed.`);
      } else {
        await updateCampaignStatus({
          campaignId,
          status: "sent",
          sentAt: Date.now(),
        });
        toast.success(`Successfully sent ${result.totalSent} emails!`);
      }

      // Reset form
      setStep(1);
      setTargetType("");
      setSelectedEventId("");
      setSelectedTicketId("");
      setSubject("");
      setHtmlContent("");
      setAiPrompt("");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to send emails",
      );
    } finally {
      setIsSending(false);
    }
  };

  const recipientCount = recipientEmails?.length ?? 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-red-500 to-white bg-clip-text text-transparent">
          Mailing
        </h1>
        <p className="text-gray-400 mt-2">
          Compose and send bulk emails to your users
        </p>
      </div>

      <Tabs defaultValue="compose">
        <TabsList className="bg-gray-800 border border-gray-700">
          <TabsTrigger
            value="compose"
            className="data-[state=active]:bg-red-600 data-[state=active]:text-white"
          >
            <Send className="h-4 w-4 mr-2" />
            Compose
          </TabsTrigger>
          <TabsTrigger
            value="history"
            className="data-[state=active]:bg-red-600 data-[state=active]:text-white"
          >
            <History className="h-4 w-4 mr-2" />
            Campaign History
          </TabsTrigger>
        </TabsList>

        {/* ─── Compose Tab ─── */}
        <TabsContent value="compose" className="mt-6">
          {/* Step indicators */}
          <div className="flex items-center gap-2 mb-6">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (s < step) setStep(s);
                  }}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                    s === step
                      ? "bg-red-600 text-white"
                      : s < step
                        ? "bg-green-600 text-white cursor-pointer"
                        : "bg-gray-700 text-gray-400"
                  }`}
                >
                  {s}
                </button>
                <span
                  className={`text-sm ${s === step ? "text-white" : "text-gray-500"}`}
                >
                  {s === 1
                    ? "Recipients"
                    : s === 2
                      ? "Compose"
                      : "Review & Send"}
                </span>
                {s < 3 && <ChevronRight className="h-4 w-4 text-gray-600" />}
              </div>
            ))}
          </div>

          {/* Step 1: Recipient Selection */}
          {step === 1 && (
            <Card className="bg-gray-900/50 border-gray-800">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Select Recipients
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-gray-300">Target Audience</Label>
                  <Select
                    value={targetType}
                    onValueChange={(val) => {
                      setTargetType(val as TargetType);
                      setSelectedEventId("");
                      setSelectedTicketId("");
                    }}
                  >
                    <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                      <SelectValue placeholder="Select target audience" />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-700">
                      <SelectItem value="all_users" className="text-gray-200">
                        All Users
                      </SelectItem>
                      <SelectItem value="event_buyers" className="text-gray-200">
                        Event Ticket Buyers
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {targetType === "event_buyers" && (
                  <div className="space-y-2">
                    <Label className="text-gray-300">Event</Label>
                    <Select
                      value={selectedEventId}
                      onValueChange={(val) => {
                        setSelectedEventId(val);
                        setSelectedTicketId("");
                      }}
                    >
                      <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                        <SelectValue placeholder="Select an event" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        {events?.map((event) => (
                          <SelectItem
                            key={event._id}
                            value={event._id}
                            className="text-gray-200"
                          >
                            {event.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {targetType === "event_buyers" && selectedEventId && (
                  <div className="space-y-2">
                    <Label className="text-gray-300">
                      Ticket Type (optional)
                    </Label>
                    <Select
                      value={selectedTicketId}
                      onValueChange={setSelectedTicketId}
                    >
                      <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                        <SelectValue placeholder="All ticket types" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        <SelectItem value="all" className="text-gray-200">
                          All ticket types
                        </SelectItem>
                        {tickets?.map((ticket) => (
                          <SelectItem
                            key={ticket._id}
                            value={ticket._id}
                            className="text-gray-200"
                          >
                            {ticket.name || ticket.type} -{" "}
                            {ticket.price
                              ? `₦${ticket.price.toLocaleString()}`
                              : "Free"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {targetType && (
                  <div className="flex items-center justify-between pt-4 border-t border-gray-800">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-red-600">
                        {recipientEmails === undefined
                          ? "Loading..."
                          : `${recipientCount} recipients`}
                      </Badge>
                    </div>
                    <Button
                      onClick={() => setStep(2)}
                      disabled={recipientCount === 0}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      Next: Compose Email
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Step 2: Compose */}
          {step === 2 && (
            <div className="space-y-6">
              <Card className="bg-gray-900/50 border-gray-800">
                <CardContent className="pt-6 space-y-4">
                  <div className="space-y-2">
                    <Label className="text-gray-300">Subject</Label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Email subject line..."
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-gray-300">AI Prompt</Label>
                    <div className="flex gap-2">
                      <textarea
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        placeholder="Describe the email you want to generate..."
                        rows={3}
                        className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                      />
                      <div className="flex flex-col gap-2">
                        <Button
                          onClick={handleGenerate}
                          disabled={isGenerating}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          {isGenerating ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Sparkles className="h-4 w-4" />
                          )}
                          <span className="ml-1">Generate</span>
                        </Button>
                        {htmlContent && (
                          <Button
                            onClick={handleRefine}
                            disabled={isGenerating}
                            variant="outline"
                            className="border-gray-600 text-gray-300 bg-transparent hover:bg-gray-800"
                          >
                            <Sparkles className="h-4 w-4 mr-1" />
                            Refine
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Editor / Preview split */}
              <Card className="bg-gray-900/50 border-gray-800">
                <CardHeader className="border-b border-gray-800">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-white text-sm">
                      Email Content
                    </CardTitle>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant={!showPreview ? "default" : "outline"}
                        onClick={() => setShowPreview(false)}
                        className={
                          !showPreview
                            ? "bg-red-600 hover:bg-red-700"
                            : "border-gray-600 text-gray-300 bg-transparent hover:bg-gray-800"
                        }
                      >
                        <Code className="h-4 w-4 mr-1" />
                        HTML
                      </Button>
                      <Button
                        size="sm"
                        variant={showPreview ? "default" : "outline"}
                        onClick={() => setShowPreview(true)}
                        className={
                          showPreview
                            ? "bg-red-600 hover:bg-red-700"
                            : "border-gray-600 text-gray-300 bg-transparent hover:bg-gray-800"
                        }
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Preview
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="grid grid-cols-1 lg:grid-cols-2 divide-x divide-gray-800 min-h-[500px]">
                    {/* HTML Editor */}
                    <div className={showPreview ? "hidden lg:block" : ""}>
                      <textarea
                        value={htmlContent}
                        onChange={(e) => setHtmlContent(e.target.value)}
                        placeholder="HTML email content will appear here..."
                        className="w-full h-full min-h-[500px] p-4 bg-transparent text-gray-300 font-mono text-sm resize-none focus:outline-none"
                        spellCheck={false}
                      />
                    </div>
                    {/* Preview */}
                    <div className={!showPreview ? "hidden lg:block" : ""}>
                      {htmlContent ? (
                        <iframe
                          ref={iframeRef}
                          srcDoc={htmlContent}
                          className="w-full h-full min-h-[500px] bg-white"
                          sandbox="allow-same-origin"
                          title="Email Preview"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full min-h-[500px] text-gray-500">
                          Preview will appear here
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-between">
                <Button
                  onClick={() => setStep(1)}
                  variant="outline"
                  className="border-gray-600 text-gray-300 bg-transparent hover:bg-gray-800"
                >
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Back
                </Button>
                <Button
                  onClick={() => setStep(3)}
                  disabled={!subject.trim() || !htmlContent.trim()}
                  className="bg-red-600 hover:bg-red-700"
                >
                  Next: Review & Send
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Review & Send */}
          {step === 3 && (
            <div className="space-y-6">
              <Card className="bg-gray-900/50 border-gray-800">
                <CardHeader>
                  <CardTitle className="text-white">Campaign Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-400">Recipients</p>
                      <p className="text-lg font-semibold text-white">
                        {recipientCount}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Target</p>
                      <p className="text-lg font-semibold text-white">
                        {targetType === "all_users"
                          ? "All Users"
                          : "Event Buyers"}
                      </p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-sm text-gray-400">Subject</p>
                      <p className="text-lg font-semibold text-white">
                        {subject}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gray-900/50 border-gray-800">
                <CardHeader className="border-b border-gray-800">
                  <CardTitle className="text-white text-sm">
                    Email Preview
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <iframe
                    srcDoc={htmlContent}
                    className="w-full min-h-[400px] bg-white"
                    sandbox="allow-same-origin"
                    title="Email Preview"
                  />
                </CardContent>
              </Card>

              <div className="flex justify-between">
                <Button
                  onClick={() => setStep(2)}
                  variant="outline"
                  className="border-gray-600 text-gray-300 bg-transparent hover:bg-gray-800"
                >
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Back to Edit
                </Button>
                <Button
                  onClick={handleSend}
                  disabled={isSending}
                  className="bg-red-600 hover:bg-red-700"
                >
                  {isSending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Send Campaign ({recipientCount} recipients)
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </TabsContent>

        {/* ─── Campaign History Tab ─── */}
        <TabsContent value="history" className="mt-6">
          <Card className="bg-gray-900/50 border-gray-800">
            <CardHeader className="border-b border-gray-800">
              <CardTitle className="text-white">Campaign History</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-800/50 border-b border-gray-700">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                        Subject
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                        Recipients
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                        Target
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                        Status
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                        Sent At
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {!campaigns ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-6 py-12 text-center text-gray-400"
                        >
                          Loading...
                        </td>
                      </tr>
                    ) : campaigns.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-6 py-12 text-center text-gray-400"
                        >
                          No campaigns sent yet
                        </td>
                      </tr>
                    ) : (
                      campaigns.map((campaign) => (
                        <tr
                          key={campaign._id}
                          className="border-b border-gray-800 hover:bg-gray-800/30 transition-colors"
                        >
                          <td className="px-6 py-4 text-sm text-white font-medium">
                            {campaign.subject}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-300">
                            {campaign.recipientCount}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-300">
                            {campaign.targetType === "all_users"
                              ? "All Users"
                              : campaign.eventName || "Event Buyers"}
                          </td>
                          <td className="px-6 py-4">
                            <Badge
                              className={
                                campaign.status === "sent"
                                  ? "bg-green-600"
                                  : campaign.status === "failed"
                                    ? "bg-red-600"
                                    : campaign.status === "sending"
                                      ? "bg-yellow-600"
                                      : "bg-gray-600"
                              }
                            >
                              {campaign.status}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-400">
                            {campaign.sentAt
                              ? new Date(campaign.sentAt).toLocaleDateString(
                                  "en-NG",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  },
                                )
                              : "—"}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
