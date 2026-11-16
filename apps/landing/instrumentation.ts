// SPDX-License-Identifier: AGPL-3.0-only

/**
 * @module instrumentation
 *
 * Next.js instrumentation hook. `registerOTel` from `@vercel/otel` sends
 * Next.js request, render, and fetch spans to Vercel (the `"auto"` processor:
 * the runtime exporter and any configured trace drain). `LangfuseSpanProcessor`
 * sits beside it and keeps its default filter, so only Langfuse and AI SDK
 * spans are exported to Langfuse. Next.js calls `register()` once at startup.
 *
 * Depends on: @vercel/otel, @langfuse/otel, @langfuse/vercel-ai-sdk, ai
 * Used by: Next.js runtime; api/chat imports `langfuseSpanProcessor` for flush
 */

import { registerTelemetry } from 'ai';
import { LangfuseSpanProcessor } from '@langfuse/otel';
import { LangfuseVercelAiSdkIntegration } from '@langfuse/vercel-ai-sdk';
import { registerOTel } from '@vercel/otel';

/**
 * Exported for serverless flush after streaming responses (see api/chat).
 * exportMode 'immediate' sends each Langfuse span as it ends rather than
 * waiting for a batch flush.
 */
export const langfuseSpanProcessor = new LangfuseSpanProcessor({
    exportMode: 'immediate',
});

export function register() {
    registerOTel({
        // Match the service name Vercel uses for default tracing, so these
        // spans stay on the same service once instrumentation.ts takes over.
        serviceName: process.env.VERCEL_PROJECT_NAME ?? 'landing',
        spanProcessors: ['auto', langfuseSpanProcessor],
    });
    registerTelemetry(new LangfuseVercelAiSdkIntegration());
    console.log('[otel] registered - langfuse:', process.env.LANGFUSE_BASE_URL);
}
