export const PLANS = {
    starter: {
        id: 'starter',
        name: 'Starter / Free',
        priceMonthly: 0,
        priceYearly: 0,
        maxMembers: 1,
        maxInvoicesPerMonth: 7,
        hasAllTemplates: false,
        canRemoveWatermark: false,
        canUseCustomDomain: false,
        hasPrioritySupport: false,
        hasIntegrationDocs: false,
        hasWhiteLabel: false,
    },
    pro: {
        id: 'pro',
        name: 'Professional',
        priceMonthly: 799,
        priceYearly: 639,
        maxMembers: 5,
        maxInvoicesPerMonth: 99999,
        hasAllTemplates: true,
        canRemoveWatermark: true,
        canUseCustomDomain: false,
        hasPrioritySupport: true,
        hasIntegrationDocs: true,
        hasWhiteLabel: false,
    },
    enterprise: {
        id: 'enterprise',
        name: 'Enterprise',
        priceMonthly: 2499,
        priceYearly: 1999,
        maxMembers: 999,
        maxInvoicesPerMonth: 99999,
        hasAllTemplates: true,
        canRemoveWatermark: true,
        canUseCustomDomain: true,
        hasPrioritySupport: true,
        hasIntegrationDocs: true,
        hasWhiteLabel: true,
    },
};
/** Document limits at or above this count as unlimited. */
export const UNLIMITED_DOCUMENTS = 99999;
/** Whether a plan includes the Integration Docs. Unknown plans don't. */
export function canUseIntegrationDocs(planId) {
    return Boolean(planId && PLANS[planId]?.hasIntegrationDocs);
}
