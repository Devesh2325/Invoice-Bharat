'use client';

import { usePlatformPlans } from '@/lib/platform/platform-provider';
import React, { useState, useEffect } from 'react';
import { useTenant } from '@/lib/auth/tenant-context';
import { TeamApi } from '@invoice/api';
import { TeamMember, TeamInvite, TeamRole, PLANS } from '@invoice/core';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { UpgradePlanModal } from '@/components/modals/upgrade-plan-modal';
import {
  Users,
  UserPlus,
  Trash2,
  CheckCircle2,
  Clock,
  Info,
  ShieldCheck,
  Check,
  X,
} from 'lucide-react';

export default function TeamManagementPage() {
  usePlatformPlans();
  const { activeTenant } = useTenant();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [invites, setInvites] = useState<TeamInvite[]>([]);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  // Invite Form State
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<TeamRole>('editor');
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviteSuccess, setInviteSuccess] = useState(false);

  const tenantId = activeTenant?.id || 'default_tenant';
  const currentPlanId = TeamApi.getTenantPlan(tenantId);
  const currentPlan = PLANS[currentPlanId];

  const loadTeamData = () => {
    setMembers(TeamApi.getMembers(tenantId));
    setInvites(TeamApi.getInvites(tenantId));
  };

  useEffect(() => {
    loadTeamData();
  }, [tenantId]);

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    setInviteError(null);

    const res = TeamApi.inviteMember(tenantId, inviteEmail, inviteRole);
    if (!res.success) {
      if (res.error?.includes('upgrade')) {
        setInviteModalOpen(false);
        setUpgradeModalOpen(true);
      } else {
        setInviteError(res.error || 'Could not add this person.');
      }
      return;
    }

    setInviteSuccess(true);
    setInviteEmail('');
    loadTeamData();
    setTimeout(() => {
      setInviteSuccess(false);
      setInviteModalOpen(false);
    }, 1500);
  };

  const handleRemoveMember = (memberId: string) => {
    if (confirm('Are you sure you want to remove this member from the workspace?')) {
      TeamApi.removeMember(tenantId, memberId);
      loadTeamData();
    }
  };

  const handleCancelInvite = (inviteId: string) => {
    TeamApi.cancelInvite(tenantId, inviteId);
    loadTeamData();
  };

  const roleBadge = (role: TeamRole) => {
    switch (role) {
      case 'owner':
        return <Badge className="bg-amber-500/10 text-amber-600 border-amber-300">Owner</Badge>;
      case 'admin':
        return <Badge className="bg-indigo-500/10 text-indigo-600 border-indigo-300">Admin</Badge>;
      case 'editor':
        return <Badge className="bg-blue-500/10 text-blue-600 border-blue-300">Editor</Badge>;
      case 'viewer':
        return <Badge className="bg-slate-500/10 text-slate-600 border-slate-300">Viewer</Badge>;
    }
  };

  const permissionsMatrix = [
    { action: 'Create & Edit Invoices, POs, Estimates', owner: true, admin: true, editor: true, viewer: false },
    { action: 'Record Payments & Issue Refunds', owner: true, admin: true, editor: true, viewer: false },
    { action: 'View Invoices, Reports & PDFs', owner: true, admin: true, editor: true, viewer: true },
    { action: 'Manage Client & Product Catalog', owner: true, admin: true, editor: true, viewer: false },
    { action: 'Invite & Manage Team Members', owner: true, admin: true, editor: false, viewer: false },
    { action: 'Configure Bank Details & UPI QR', owner: true, admin: true, editor: false, viewer: false },
    { action: 'Manage Workspace Billing & Plan', owner: true, admin: false, editor: false, viewer: false },
  ];

  return (
    <>
      <div className="p-6 lg:p-10 space-y-8 max-w-6xl mx-auto w-full">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">
              Team
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Keep a list of the people you work with and the role each one will have.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              size="sm"
              onClick={() => {
                if (members.length >= currentPlan.maxMembers) {
                  setUpgradeModalOpen(true);
                } else {
                  setInviteModalOpen(true);
                }
              }}
              className="text-xs font-bold flex items-center gap-1.5 shadow-xs"
            >
              <UserPlus className="h-4 w-4" /> Add member
            </Button>
          </div>
        </div>

        <p role="note" className="flex items-start gap-3 rounded-xl border border-amber-300/60 bg-amber-500/10 p-4 text-sm text-foreground">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <span>Team sign-in isn’t available yet. People you add here are only saved in this list: they don’t get an email and can’t sign in.</span>
        </p>

        {/* Team list size */}
        <Card className="border-border bg-card p-4 sm:p-5 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-foreground">Team list:</span>
              <span className="text-xs tabular-nums font-bold text-primary">
                {members.length} / {currentPlan.maxMembers === 999 ? 'Unlimited' : currentPlan.maxMembers}
              </span>
              <Badge variant="outline" className="text-xs uppercase font-bold">
                {currentPlan.name} Plan
              </Badge>
            </div>
            <div className="w-48 sm:w-64 h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all"
                style={{
                  width: `${Math.min(
                    100,
                    (members.length / (currentPlan.maxMembers === 999 ? 10 : currentPlan.maxMembers)) * 100
                  )}%`,
                }}
              />
            </div>
          </div>
        </Card>

        {/* Members Table */}
        <Card className="border-border bg-card rounded-xl overflow-hidden shadow-xs">
          <CardHeader className="pb-3 border-b border-border bg-muted/20">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" /> Current Team Members ({members.length})
            </CardTitle>
            <CardDescription className="text-xs">
              The owner is the only person who can sign in
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border bg-muted/40 font-bold text-muted-foreground uppercase text-xs tracking-wider">
                    <th className="py-3 px-4">Member</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Joined Date</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {members.map((m) => (
                    <tr key={m.id} className="hover:bg-muted/20 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center shrink-0">
                            {m.name[0] || m.email[0].toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-foreground">{m.name}</div>
                            <div className="text-xs text-muted-foreground tabular-nums">{m.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">{roleBadge(m.role)}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                          <CheckCircle2 className="h-3 w-3" /> Active
                        </span>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground text-xs">{m.joinedAt}</td>
                      <td className="py-3 px-4 text-right">
                        {m.role !== 'owner' ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveMember(m.id)}
                            className="text-xs text-destructive hover:bg-destructive/10 h-7 px-2"
                          >
                            <Trash2 className="h-3.5 w-3.5 mr-1" /> Remove
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground font-semibold">Primary Owner</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Pending Invitations */}
        {invites.length > 0 && (
          <Card className="border-border bg-card rounded-xl overflow-hidden shadow-xs">
            <CardHeader className="pb-3 border-b border-border bg-muted/20">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Clock className="h-4 w-4 text-amber-500" /> Added to your list ({invites.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-border bg-muted/40 font-bold text-muted-foreground uppercase text-xs">
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Added on</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {invites.map((inv) => (
                      <tr key={inv.id}>
                        <td className="py-3 px-4 tabular-nums font-medium">{inv.email}</td>
                        <td className="py-3 px-4">{roleBadge(inv.role)}</td>
                        <td className="py-3 px-4 text-muted-foreground text-xs">
                          {new Date(inv.invitedAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCancelInvite(inv.id)}
                            className="text-xs text-muted-foreground hover:text-destructive h-7 px-2"
                          >
                            Cancel
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Role Permissions Matrix */}
        <Card className="border-border bg-card rounded-xl overflow-hidden shadow-xs">
          <CardHeader className="pb-3 border-b border-border bg-muted/20">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600" /> Planned roles
            </CardTitle>
            <CardDescription className="text-xs">
              What each role will be able to do once team sign-in is available
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border bg-muted/40 font-bold text-muted-foreground uppercase text-xs">
                  <th className="py-2.5 px-4">Platform Capability</th>
                  <th className="py-2.5 px-4 text-center">Owner</th>
                  <th className="py-2.5 px-4 text-center">Admin</th>
                  <th className="py-2.5 px-4 text-center">Editor</th>
                  <th className="py-2.5 px-4 text-center">Viewer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {permissionsMatrix.map((p, i) => (
                  <tr key={i} className="hover:bg-muted/10">
                    <td className="py-2.5 px-4 text-foreground font-medium">{p.action}</td>
                    <td className="py-2.5 px-4 text-center">
                      <Check className="h-3.5 w-3.5 text-emerald-600 mx-auto" />
                    </td>
                    <td className="py-2.5 px-4 text-center">
                      {p.admin ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600 mx-auto" />
                      ) : (
                        <X className="h-3.5 w-3.5 text-muted-foreground/30 mx-auto" />
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-center">
                      {p.editor ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600 mx-auto" />
                      ) : (
                        <X className="h-3.5 w-3.5 text-muted-foreground/30 mx-auto" />
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-center">
                      {p.viewer ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600 mx-auto" />
                      ) : (
                        <X className="h-3.5 w-3.5 text-muted-foreground/30 mx-auto" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>

      {/* Invite Member Modal */}
      <Dialog open={inviteModalOpen} onOpenChange={setInviteModalOpen}>
        <DialogContent className="max-w-md p-6 border-border bg-card rounded-xl">
          <DialogHeader className="pb-3 border-b border-border">
            <DialogTitle className="text-base font-bold text-foreground">Add a team member</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              This adds them to your list. No email is sent.
            </DialogDescription>
          </DialogHeader>

          {inviteSuccess ? (
            <div className="py-6 text-center space-y-2">
              <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
              <div className="font-bold text-sm text-foreground">Added</div>
              <p className="text-xs text-muted-foreground">They are now on your team list.</p>
            </div>
          ) : (
            <form onSubmit={handleSendInvite} className="space-y-4 pt-2 text-xs">
              {inviteError && (
                <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-xs font-semibold">
                  {inviteError}
                </div>
              )}

              <div>
                <label className="font-semibold text-foreground block mb-1">Email Address *</label>
                <Input
                  type="email"
                  required
                  placeholder="teammate@company.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1">Workspace Role *</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as TeamRole)}
                  className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs"
                >
                  <option value="admin">Admin (Can manage settings & invite teammates)</option>
                  <option value="editor">Editor (Can create & edit invoices & items)</option>
                  <option value="viewer">Viewer (Read-only access to invoices)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-border">
                <Button type="button" variant="outline" size="sm" onClick={() => setInviteModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" className="font-bold text-xs">
                  Add to list
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Upgrade Plan Modal */}
      <UpgradePlanModal
        open={upgradeModalOpen}
        onOpenChange={setUpgradeModalOpen}
        title="Your team list is full"
        description={`Your plan’s team list holds up to ${currentPlan.maxMembers}. Bigger plans hold more, but team sign-in isn’t available on any plan yet.`}
      />
    </>
  );
}
