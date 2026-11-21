import { type PlanId, type PlanLimits } from '../types/team';
/**
 * CENTRAL APPLICATION CONFIGURATION (Single Source of Truth)
 * Governs platform brand identity, trial allowances, subscription tiers,
 * document terminology, and multi-tenant defaults across frontend & backend.
 */
export interface AppConfig {
    brandName: string;
    brandTagline: string;
    brandDescription: string;
    brandDomain: string;
    supportEmail: string;
    trialInvoiceLimit: number;
    trialWarningThresholds: number[];
    superAdmin: {
        email: string;
        role: string;
    };
    plans: {
        anonymous: {
            id: string;
            name: string;
            invoiceLimit: number;
            allowedTemplateIds: string[];
            canSave: boolean;
            inventory: boolean;
            whiteLabel: boolean;
            integrationDocs: boolean;
        };
        starter: {
            id: string;
            name: string;
            price: number;
            invoiceLimit: number;
            allowedTemplateIds: string[];
            canSave: boolean;
            inventory: boolean;
            whiteLabel: boolean;
            integrationDocs: boolean;
        };
        pro: {
            id: string;
            name: string;
            price: number;
            invoiceLimit: number;
            allowedTemplateIds: 'all';
            canSave: boolean;
            inventory: boolean;
            whiteLabel: boolean;
            integrationDocs: boolean;
        };
        enterprise: {
            id: string;
            name: string;
            price: number;
            invoiceLimit: number;
            allowedTemplateIds: 'all';
            canSave: boolean;
            inventory: boolean;
            whiteLabel: boolean;
            integrationDocs: boolean;
        };
    };
    defaultTerminology: Record<string, string>;
    appwrite: {
        defaultEndpoint: string;
        defaultDatabaseId: string;
        collections: {
            tenants: string;
            parties: string;
            products: string;
            documents: string;
            payments: string;
            auditLogs: string;
            brandSettings: string;
        };
        buckets: {
            assets: string;
        };
    };
}
/** Returns the current ID for a template, whether it's given an old ID or a current one. */
export declare function resolveTemplateId(templateId: string): string;
/**
 * The currency each country's tax design is made for. Tax labels, ID fields and the state list all
 * follow the currency, so a country design with another country's currency would mix the two.
 * Designs not listed here work in any currency.
 */
export declare const TEMPLATE_CURRENCIES: Record<string, string>;
export declare function getTemplateCurrency(templateId: string): string | undefined;
/** The given template, or that currency's usual one if the template belongs to another country. */
export declare function templateForCurrency(templateId: string, currency: string): string;
export declare const APP_CONFIG: AppConfig;
/**
 * Returns true if a given template ID is permitted under the user's plan.
 */
export declare function isTemplateAllowedForPlan(planId: string | undefined, templateId: string): boolean;
/** The plans as shipped, for resetting a plan in the super admin. */
export declare const DEFAULT_PLANS: Record<PlanId, PlanLimits>;
/** The parts of a plan the super admin can change. */
export type PlanOverrides = Partial<Record<PlanId, Partial<Pick<PlanLimits, 'priceMonthly' | 'priceYearly' | 'maxMembers' | 'maxInvoicesPerMonth' | 'hasAllTemplates' | 'canRemoveWatermark' | 'hasPrioritySupport' | 'hasIntegrationDocs' | 'hasWhiteLabel'>>>>;
/**
 * Applies the super admin's plan settings everywhere at once. Both plan lists are updated in place,
 * because limits are read by code that runs outside React, such as TenantApi.saveDocument.
 */
export declare function applyPlanOverrides(overrides: PlanOverrides): void;
