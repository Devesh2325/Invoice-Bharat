import { z } from 'zod';
import type { DocumentModel } from '../types/document';
/** Messages exchanged between the /embed page and the site hosting it. */
export declare const EMBED_MESSAGES: {
    /** Embed to host, sent once the editor can receive messages. Carries no invoice data. */
    readonly ready: "invoice:ready";
    /** Host to embed. Names the host's origin and optionally prefills the invoice. */
    readonly init: "invoice:init";
    /** Embed to host, after every edit. */
    readonly change: "invoice:change";
    /** Embed to host, when the user clicks Save. */
    readonly save: "invoice:save";
    /** Embed to host, when a prefill was rejected. */
    readonly error: "invoice:error";
};
export declare const EmbedPrefillSchema: z.ZodObject<{
    type: z.ZodOptional<z.ZodEnum<["invoice", "estimate", "purchase_order", "pro_forma", "receipt", "credit_note", "debit_note"]>>;
    number: z.ZodOptional<z.ZodString>;
    reference: z.ZodOptional<z.ZodString>;
    issueDate: z.ZodOptional<z.ZodString>;
    dueDate: z.ZodOptional<z.ZodString>;
    currency: z.ZodOptional<z.ZodString>;
    template: z.ZodOptional<z.ZodString>;
    accentColor: z.ZodOptional<z.ZodString>;
    logoUrl: z.ZodOptional<z.ZodString>;
    sender: z.ZodOptional<z.ZodObject<{
        name: z.ZodOptional<z.ZodString>;
        email: z.ZodOptional<z.ZodString>;
        phone: z.ZodOptional<z.ZodString>;
        taxId: z.ZodOptional<z.ZodString>;
        address: z.ZodOptional<z.ZodObject<{
            street: z.ZodOptional<z.ZodString>;
            city: z.ZodOptional<z.ZodString>;
            state: z.ZodOptional<z.ZodString>;
            postalCode: z.ZodOptional<z.ZodString>;
            country: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            country?: string | undefined;
            city?: string | undefined;
            street?: string | undefined;
            state?: string | undefined;
            postalCode?: string | undefined;
        }, {
            country?: string | undefined;
            city?: string | undefined;
            street?: string | undefined;
            state?: string | undefined;
            postalCode?: string | undefined;
        }>>;
    }, "strip", z.ZodTypeAny, {
        name?: string | undefined;
        email?: string | undefined;
        phone?: string | undefined;
        taxId?: string | undefined;
        address?: {
            country?: string | undefined;
            city?: string | undefined;
            street?: string | undefined;
            state?: string | undefined;
            postalCode?: string | undefined;
        } | undefined;
    }, {
        name?: string | undefined;
        email?: string | undefined;
        phone?: string | undefined;
        taxId?: string | undefined;
        address?: {
            country?: string | undefined;
            city?: string | undefined;
            street?: string | undefined;
            state?: string | undefined;
            postalCode?: string | undefined;
        } | undefined;
    }>>;
    client: z.ZodOptional<z.ZodObject<{
        name: z.ZodOptional<z.ZodString>;
        email: z.ZodOptional<z.ZodString>;
        phone: z.ZodOptional<z.ZodString>;
        taxId: z.ZodOptional<z.ZodString>;
        address: z.ZodOptional<z.ZodObject<{
            street: z.ZodOptional<z.ZodString>;
            city: z.ZodOptional<z.ZodString>;
            state: z.ZodOptional<z.ZodString>;
            postalCode: z.ZodOptional<z.ZodString>;
            country: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            country?: string | undefined;
            city?: string | undefined;
            street?: string | undefined;
            state?: string | undefined;
            postalCode?: string | undefined;
        }, {
            country?: string | undefined;
            city?: string | undefined;
            street?: string | undefined;
            state?: string | undefined;
            postalCode?: string | undefined;
        }>>;
    }, "strip", z.ZodTypeAny, {
        name?: string | undefined;
        email?: string | undefined;
        phone?: string | undefined;
        taxId?: string | undefined;
        address?: {
            country?: string | undefined;
            city?: string | undefined;
            street?: string | undefined;
            state?: string | undefined;
            postalCode?: string | undefined;
        } | undefined;
    }, {
        name?: string | undefined;
        email?: string | undefined;
        phone?: string | undefined;
        taxId?: string | undefined;
        address?: {
            country?: string | undefined;
            city?: string | undefined;
            street?: string | undefined;
            state?: string | undefined;
            postalCode?: string | undefined;
        } | undefined;
    }>>;
    items: z.ZodOptional<z.ZodArray<z.ZodObject<{
        description: z.ZodDefault<z.ZodString>;
        hsnCode: z.ZodOptional<z.ZodString>;
        unit: z.ZodOptional<z.ZodString>;
        quantity: z.ZodDefault<z.ZodNumber>;
        unitPrice: z.ZodDefault<z.ZodNumber>;
        taxRate: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        description: string;
        quantity: number;
        unitPrice: number;
        hsnCode?: string | undefined;
        unit?: string | undefined;
        taxRate?: number | undefined;
    }, {
        description?: string | undefined;
        hsnCode?: string | undefined;
        unit?: string | undefined;
        quantity?: number | undefined;
        unitPrice?: number | undefined;
        taxRate?: number | undefined;
    }>, "many">>;
    shippingFee: z.ZodOptional<z.ZodNumber>;
    notes: z.ZodOptional<z.ZodString>;
    paymentTerms: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    number?: string | undefined;
    currency?: string | undefined;
    type?: "invoice" | "estimate" | "purchase_order" | "receipt" | "credit_note" | "debit_note" | "pro_forma" | undefined;
    issueDate?: string | undefined;
    dueDate?: string | undefined;
    sender?: {
        name?: string | undefined;
        email?: string | undefined;
        phone?: string | undefined;
        taxId?: string | undefined;
        address?: {
            country?: string | undefined;
            city?: string | undefined;
            street?: string | undefined;
            state?: string | undefined;
            postalCode?: string | undefined;
        } | undefined;
    } | undefined;
    client?: {
        name?: string | undefined;
        email?: string | undefined;
        phone?: string | undefined;
        taxId?: string | undefined;
        address?: {
            country?: string | undefined;
            city?: string | undefined;
            street?: string | undefined;
            state?: string | undefined;
            postalCode?: string | undefined;
        } | undefined;
    } | undefined;
    items?: {
        description: string;
        quantity: number;
        unitPrice: number;
        hsnCode?: string | undefined;
        unit?: string | undefined;
        taxRate?: number | undefined;
    }[] | undefined;
    shippingFee?: number | undefined;
    notes?: string | undefined;
    paymentTerms?: string | undefined;
    reference?: string | undefined;
    template?: string | undefined;
    accentColor?: string | undefined;
    logoUrl?: string | undefined;
}, {
    number?: string | undefined;
    currency?: string | undefined;
    type?: "invoice" | "estimate" | "purchase_order" | "receipt" | "credit_note" | "debit_note" | "pro_forma" | undefined;
    issueDate?: string | undefined;
    dueDate?: string | undefined;
    sender?: {
        name?: string | undefined;
        email?: string | undefined;
        phone?: string | undefined;
        taxId?: string | undefined;
        address?: {
            country?: string | undefined;
            city?: string | undefined;
            street?: string | undefined;
            state?: string | undefined;
            postalCode?: string | undefined;
        } | undefined;
    } | undefined;
    client?: {
        name?: string | undefined;
        email?: string | undefined;
        phone?: string | undefined;
        taxId?: string | undefined;
        address?: {
            country?: string | undefined;
            city?: string | undefined;
            street?: string | undefined;
            state?: string | undefined;
            postalCode?: string | undefined;
        } | undefined;
    } | undefined;
    items?: {
        description?: string | undefined;
        hsnCode?: string | undefined;
        unit?: string | undefined;
        quantity?: number | undefined;
        unitPrice?: number | undefined;
        taxRate?: number | undefined;
    }[] | undefined;
    shippingFee?: number | undefined;
    notes?: string | undefined;
    paymentTerms?: string | undefined;
    reference?: string | undefined;
    template?: string | undefined;
    accentColor?: string | undefined;
    logoUrl?: string | undefined;
}>;
export type EmbedPrefill = z.infer<typeof EmbedPrefillSchema>;
/**
 * Turns a validated prefill into the starting document for the editor. Fields left out use the
 * editor's normal defaults. Totals are not accepted from the host: the engine always works them out.
 */
export declare function buildDocumentFromPrefill(prefill: EmbedPrefill): DocumentModel;
