import { PLANS } from '@invoice/core';
/** Older versions saved this made-up owner in every workspace. */
const SAMPLE_OWNER_EMAIL = 'admin@acmedesign.io';
/** The workspace owner, who is the only person who can sign in. */
function getOwner(tenantId) {
    let user = null;
    try {
        user = JSON.parse(localStorage.getItem('billcraft_current_user') || 'null');
    }
    catch { }
    // Workspace IDs hold the time they were created.
    const created = new Date(Number(/^tenant_(\d{13})$/.exec(tenantId)?.[1]) || Date.now());
    return {
        id: `mem_owner_${tenantId}`,
        tenantId,
        email: user?.email || '',
        name: user?.name || user?.email || 'Workspace Owner',
        role: 'owner',
        status: 'active',
        joinedAt: created.toISOString().slice(0, 10),
    };
}
export class TeamApi {
    static getMembersKey(tenantId) {
        return `billcraft_team_members_${tenantId}`;
    }
    static getInvitesKey(tenantId) {
        return `billcraft_team_invites_${tenantId}`;
    }
    static getPlanKey(tenantId) {
        return `billcraft_tenant_plan_${tenantId}`;
    }
    static getMembers(tenantId) {
        if (typeof window === 'undefined')
            return [];
        let members = [];
        try {
            const parsed = JSON.parse(localStorage.getItem(this.getMembersKey(tenantId)) || '[]');
            if (Array.isArray(parsed))
                members = parsed;
        }
        catch (e) {
            console.error('Failed to get team members:', e);
        }
        if (members.some((m) => m.role === 'owner' && m.email && m.email !== SAMPLE_OWNER_EMAIL))
            return members;
        const owner = getOwner(tenantId);
        const list = [owner, ...members.filter((m) => m.role !== 'owner')];
        if (owner.email) {
            try {
                localStorage.setItem(this.getMembersKey(tenantId), JSON.stringify(list));
            }
            catch { }
        }
        return list;
    }
    static getInvites(tenantId) {
        if (typeof window === 'undefined')
            return [];
        try {
            const stored = localStorage.getItem(this.getInvitesKey(tenantId));
            if (stored) {
                const parsed = JSON.parse(stored);
                if (Array.isArray(parsed))
                    return parsed;
            }
        }
        catch (e) { }
        return [];
    }
    static inviteMember(tenantId, email, role, invitedBy = 'Owner') {
        const currentMembers = this.getMembers(tenantId);
        const plan = this.getTenantPlan(tenantId);
        const planLimits = PLANS[plan];
        if (currentMembers.length >= planLimits.maxMembers) {
            return {
                success: false,
                error: `Your current plan (${planLimits.name}) allows up to ${planLimits.maxMembers} seat(s). Please upgrade to invite more members.`,
            };
        }
        if (currentMembers.some((m) => m.email.toLowerCase() === email.toLowerCase())) {
            return {
                success: false,
                error: 'A team member with this email address already belongs to this workspace.',
            };
        }
        const invites = this.getInvites(tenantId);
        if (invites.some((i) => i.email.toLowerCase() === email.toLowerCase() && i.status === 'pending')) {
            return {
                success: false,
                error: 'An active invitation is already pending for this email.',
            };
        }
        const newInvite = {
            id: `inv_${Date.now()}`,
            tenantId,
            email,
            role,
            invitedBy,
            invitedAt: new Date().toISOString(),
            status: 'pending',
        };
        const updatedInvites = [...invites, newInvite];
        if (typeof window !== 'undefined') {
            localStorage.setItem(this.getInvitesKey(tenantId), JSON.stringify(updatedInvites));
        }
        return { success: true, invite: newInvite };
    }
    static cancelInvite(tenantId, inviteId) {
        const invites = this.getInvites(tenantId);
        const updated = invites.filter((i) => i.id !== inviteId);
        if (typeof window !== 'undefined') {
            localStorage.setItem(this.getInvitesKey(tenantId), JSON.stringify(updated));
        }
        return true;
    }
    static removeMember(tenantId, memberId) {
        const members = this.getMembers(tenantId);
        const target = members.find((m) => m.id === memberId);
        if (target?.role === 'owner') {
            return false; // Cannot remove owner
        }
        const updated = members.filter((m) => m.id !== memberId);
        if (typeof window !== 'undefined') {
            localStorage.setItem(this.getMembersKey(tenantId), JSON.stringify(updated));
        }
        return true;
    }
    static updateMemberRole(tenantId, memberId, role) {
        const members = this.getMembers(tenantId);
        const updated = members.map((m) => (m.id === memberId ? { ...m, role } : m));
        if (typeof window !== 'undefined') {
            localStorage.setItem(this.getMembersKey(tenantId), JSON.stringify(updated));
        }
        return true;
    }
    static getTenantPlan(tenantId) {
        if (typeof window === 'undefined')
            return 'starter';
        try {
            const stored = localStorage.getItem(this.getPlanKey(tenantId));
            if (stored && ['starter', 'pro', 'enterprise'].includes(stored)) {
                return stored;
            }
        }
        catch { }
        return 'starter';
    }
    static updateTenantPlan(tenantId, planId) {
        if (typeof window !== 'undefined') {
            try {
                localStorage.setItem(this.getPlanKey(tenantId), planId);
                return true;
            }
            catch { }
        }
        return false;
    }
}
