import { AdminUser, AdminInquiry, AdminSystemAuditLog, GeneratorFieldSettings, AdminTeam, PlanId, PlanLimits } from "@invoice/core";
export declare class AdminApi {
    static getDashboardMetrics(): {
        totalUsers: number;
        activeSubscribers: number;
        monthlyRecurringRevenue: number;
        documentsCount: number;
        userGrowth: {
            month: string;
            count: number;
        }[];
    };
    static getUsers(): AdminUser[];
    static updateUser(userId: string, patch: Partial<AdminUser>): boolean;
    static banUser(userId: string): boolean;
    static unbanUser(userId: string): boolean;
    static deleteUser(userIdOrEmail: string): boolean;
    static getPlans(): Record<PlanId, PlanLimits>;
    static updatePlan(planId: PlanId, limits: Partial<PlanLimits>): boolean;
    static getDisabledTemplateIds(): string[];
    static setTemplateEnabled(templateId: string, enabled: boolean): void;
    static getTeams(): AdminTeam[];
    static createTeam(params: {
        name: string;
        ownerEmail: string;
        ownerPassword?: string;
        plan?: PlanId;
        currency?: string;
        isWhiteLabel?: boolean;
        companyDisplayName?: string;
        logoUrl?: string;
        primaryColor?: string;
        supportEmail?: string;
        websiteUrl?: string;
        footerText?: string;
        customDomain?: string;
    }): AdminTeam;
    static updateTeam(teamId: string, patch: Partial<AdminTeam> & {
        ownerPassword?: string;
        companyDisplayName?: string;
        logoUrl?: string;
    }): boolean;
    static getInquiries(): AdminInquiry[];
    static updateInquiry(inquiryId: string, status: "new" | "in_progress" | "resolved", notes?: string): boolean;
    static deleteInquiry(inquiryId: string): boolean;
    static getSystemAuditLogs(): AdminSystemAuditLog[];
    static recordAuditLog(action: string, target: string, actor?: string): void;
    static getGeneratorSettings(): GeneratorFieldSettings;
    static updateGeneratorSettings(settings: Partial<GeneratorFieldSettings>): GeneratorFieldSettings;
}
