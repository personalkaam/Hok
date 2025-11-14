import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Download, Share2, ArrowLeft, CheckCircle } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { Sale, SaleItem } from "@shared/schema";

interface InvoiceData extends Sale {
  items: SaleItem[];
}

export default function Invoice() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [invoiceImage, setInvoiceImage] = useState<string | null>(null);

  const { data: invoice, isLoading } = useQuery<InvoiceData>({
    queryKey: [`/api/sales/${id}`],
    enabled: !!id,
  });

  useEffect(() => {
    if (invoice && canvasRef.current) {
      generateInvoiceImage();
    }
  }, [invoice]);

  const generateInvoiceImage = () => {
    if (!invoice || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = 800;
    canvas.height = 1000;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let y = 50;

    ctx.fillStyle = "#8B5CF6";
    ctx.font = "bold 36px Inter, sans-serif";
    ctx.fillText("INVOICE", 50, y);
    y += 60;

    ctx.fillStyle = "#374151";
    ctx.font = "16px Inter, sans-serif";
    ctx.fillText(`Invoice #: ${invoice.invoiceNumber}`, 50, y);
    ctx.fillText(
      `Date: ${new Date(invoice.createdAt).toLocaleDateString()}`,
      500,
      y
    );
    y += 40;

    ctx.font = "bold 18px Inter, sans-serif";
    ctx.fillText("BILL TO:", 50, y);
    y += 30;
    ctx.font = "16px Inter, sans-serif";
    ctx.fillText(`Phone: ${invoice.customerPhone}`, 50, y);
    y += 60;

    ctx.fillStyle = "#8B5CF6";
    ctx.fillRect(50, y, 700, 40);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 14px Inter, sans-serif";
    ctx.fillText("Item", 60, y + 25);
    ctx.fillText("Qty", 450, y + 25);
    ctx.fillText("Price", 550, y + 25);
    ctx.fillText("Total", 680, y + 25);
    y += 40;

    ctx.fillStyle = "#374151";
    ctx.font = "14px Inter, sans-serif";

    invoice.items.forEach((item, index) => {
      y += 30;
      if (index % 2 === 0) {
        ctx.fillStyle = "#F9FAFB";
        ctx.fillRect(50, y - 22, 700, 30);
      }

      ctx.fillStyle = "#374151";
      const itemName =
        item.productName.length > 40
          ? item.productName.substring(0, 37) + "..."
          : item.productName;
      ctx.fillText(itemName, 60, y);
      ctx.fillText(item.quantity.toString(), 460, y);
      ctx.fillText(formatCurrency(Number(item.sellingPrice)), 550, y);
      ctx.fillText(formatCurrency(Number(item.subtotal)), 680, y);
    });

    y += 50;

    ctx.fillStyle = "#8B5CF6";
    ctx.fillRect(550, y, 200, 45);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px Inter, sans-serif";
    ctx.fillText("TOTAL:", 560, y + 28);
    ctx.fillText(formatCurrency(Number(invoice.totalAmount)), 680, y + 28);

    y += 80;
    ctx.fillStyle = "#6B7280";
    ctx.font = "14px Inter, sans-serif";
    ctx.fillText("Thank you for your business!", 50, y);

    const dataURL = canvas.toDataURL("image/png");
    setInvoiceImage(dataURL);
  };

  const downloadInvoice = () => {
    if (!invoiceImage || !invoice) return;

    const link = document.createElement("a");
    link.download = `invoice-${invoice.invoiceNumber}.png`;
    link.href = invoiceImage;
    link.click();

    toast({
      title: "Downloaded!",
      description: "Invoice has been downloaded successfully",
    });
  };

  const shareWhatsApp = () => {
    if (!invoice) return;

    const message = `Thank you for your purchase! Your invoice ${invoice.invoiceNumber} for ${formatCurrency(Number(invoice.totalAmount))} has been generated. Total items: ${invoice.items.length}`;
    const whatsappUrl = `https://wa.me/${invoice.customerPhone.replace(/\+/g, "")}?text=${encodeURIComponent(message)}`;

    window.open(whatsappUrl, "_blank");

    toast({
      title: "Opening WhatsApp",
      description: "Note: Image sharing requires WhatsApp Business API credentials",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-4 md:p-6">
        <div className="max-w-3xl mx-auto space-y-6">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="min-h-screen bg-background p-4 md:p-6">
        <div className="max-w-3xl mx-auto">
          <Card className="p-8 text-center">
            <p className="text-lg font-medium">Invoice not found</p>
            <Button className="mt-4" onClick={() => setLocation("/")}>
              Go to Dashboard
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setLocation("/")}
            data-testid="button-back"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight" data-testid="text-invoice-title">
              Invoice Generated
            </h1>
            <p className="text-muted-foreground">#{invoice.invoiceNumber}</p>
          </div>
        </div>

        <Card className="border-green-500 bg-green-50 dark:bg-green-950/20">
          <CardContent className="p-4 flex items-center gap-3">
            <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-500" />
            <div>
              <p className="font-medium text-green-700 dark:text-green-400">
                Sale Completed Successfully
              </p>
              <p className="text-sm text-green-600 dark:text-green-500">
                Invoice created for {invoice.customerPhone}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Invoice Preview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <canvas ref={canvasRef} className="hidden" />
            {invoiceImage && (
              <div className="border rounded-lg overflow-hidden">
                <img
                  src={invoiceImage}
                  alt="Invoice"
                  className="w-full"
                  data-testid="img-invoice-preview"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button
                size="lg"
                variant="outline"
                onClick={downloadInvoice}
                data-testid="button-download-invoice"
              >
                <Download className="h-5 w-5 mr-2" />
                Download Invoice
              </Button>
              <Button
                size="lg"
                onClick={shareWhatsApp}
                data-testid="button-share-whatsapp"
              >
                <Share2 className="h-5 w-5 mr-2" />
                Share via WhatsApp
              </Button>
            </div>

            <p className="text-xs text-muted-foreground text-center">
              Note: WhatsApp image sharing requires Twilio credentials. Currently opens WhatsApp with text message.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sale Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Invoice Number:</span>
              <span className="font-medium">{invoice.invoiceNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Date:</span>
              <span className="font-medium">
                {new Date(invoice.createdAt).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Customer:</span>
              <span className="font-medium">{invoice.customerPhone}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Items:</span>
              <span className="font-medium">{invoice.items.length}</span>
            </div>
            <div className="border-t pt-3 flex justify-between">
              <span className="font-medium">Total Amount:</span>
              <span className="text-xl font-bold">
                {formatCurrency(Number(invoice.totalAmount))}
              </span>
            </div>
            <div className="flex justify-between text-green-600 dark:text-green-500">
              <span className="font-medium">Profit:</span>
              <span className="font-bold">
                +{formatCurrency(Number(invoice.profit))}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
