import { inngest } from "./client";
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const generatePdfReport = inngest.createFunction(
  {
    id: "generate-pdf-report",
    retries: 2,
    concurrency: { limit: 3 },
    triggers: [{ event: "report/generate.requested" }],
  },
  async ({ event, step }) => {
    const { productId, brandId } = event.data as {
      productId: string;
      brandId: string;
    };

    const pdfBuffer = await step.run("render-pdf", async () => {
      const executablePath = await chromium.executablePath();
      const browser = await puppeteer.launch({
        args: chromium.args,
        defaultViewport: { width: 794, height: 1123 },
        executablePath,
        headless: true,
      });

      const page = await browser.newPage();
      await page.goto(`${APP_URL}/print/report/${productId}`, {
        waitUntil: "networkidle0",
        timeout: 12000,
      });

      const pdf = await page.pdf({
        format: "A4",
        printBackground: true,
        margin: { top: "0", right: "0", bottom: "0", left: "0" },
      });

      await browser.close();
      return Buffer.from(pdf).toString("base64");
    });

    const storageKey = await step.run("upload-to-r2", async () => {
      const key = `reports/${brandId}/${productId}/${Date.now()}.pdf`;
      const r2Url = process.env.R2_ENDPOINT;
      const r2Bucket = process.env.R2_BUCKET;
      const r2AccessKey = process.env.R2_ACCESS_KEY_ID;
      const r2SecretKey = process.env.R2_SECRET_ACCESS_KEY;

      if (!r2Url || !r2Bucket || !r2AccessKey || !r2SecretKey) {
        return key;
      }

      const r2PublicUrl = `${r2Url}/${r2Bucket}`;
      const pdfBytes = Buffer.from(pdfBuffer, "base64");

      await fetch(`${r2PublicUrl}/${key}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/pdf",
          Authorization: `Bearer ${r2AccessKey}`,
        },
        body: pdfBytes,
      });

      return key;
    });

    return { storageKey, productId };
  }
);
