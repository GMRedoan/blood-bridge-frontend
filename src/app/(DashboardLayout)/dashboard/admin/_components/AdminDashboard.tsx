"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  Ban,
  BadgeCheck,
  Clock,
  Droplets,
  HandCoins,
  HeartHandshake,
  ShieldCheck,
  Siren,
  Trash2,
  Users,
} from "lucide-react";
import { formatDate } from "@/components/Reusable/FormatDate";
import { IGetUserProfile } from "@/types/user/user";
import { IContribution } from "@/types/contribution/contribution";
import { ICampaign } from "@/types/campaign/campaign";
import { myBloodRequests } from "@/types/patient/patient";
import { formatMoney } from "@/lib/formatMoney";
import {
  bucketByMonth,
  countBy,
  formatGroup,
  sortByDateDesc,
} from "@/components/Shared/utils";
import {
  colorOfStatus,
  colorOfUrgency,
  PALETTE,
} from "@/components/Shared/Constants";
import {
  ChartCard,
  Donut,
  ListCard,
  ProgressList,
  StatGrid,
  TrendChart,
  WelcomeBanner,
} from "@/components/dashboard/DashboardUI";

interface Props {
  name: string;
  users: IGetUserProfile[];
  deletedUsers: unknown[];
  contributions: IContribution[];
  campaigns: ICampaign[];
  pendingCampaigns: ICampaign[];
  pendingRequests: myBloodRequests[];
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const AdminDashboard = ({
  name,
  users,
  deletedUsers,
  contributions,
  campaigns,
  pendingCampaigns,
  pendingRequests,
}: Props) => {
  const paid = useMemo(
    () => contributions.filter((c) => c.status === "SUCCEEDED"),
    [contributions],
  );
  const activeCampaigns = useMemo(
    () => campaigns.filter((c) => c.status === "ACTIVE"),
    [campaigns],
  );
  const totalRaised = paid.reduce((s, c) => s + c.amount, 0);
  const banned = users.filter((u) => u.status === "BANNED").length;
  const pendingTotal = pendingRequests.length + pendingCampaigns.length;
  const raisedByMonth = useMemo(
    () =>
      bucketByMonth(
        paid,
        (c) => c.createdAt,
        (c) => c.amount,
      ),
    [paid],
  );
  const signUpsByMonth = useMemo(
    () => bucketByMonth(users, (u) => u.createdAt),
    [users],
  );
  const roleData = useMemo(() => countBy(users, (u) => u.role), [users]);
  const statusData = useMemo(() => countBy(users, (u) => u.status), [users]);
  const urgencyData = useMemo(
    () => countBy(pendingRequests, (r) => r.urgency?.toLowerCase()),
    [pendingRequests],
  );
  const donorGroups = useMemo(
    () =>
      countBy(
        users,
        (u) =>
          u.donorProfile?.bloodGroup && formatGroup(u.donorProfile.bloodGroup),
      ).sort((a, b) => b.value - a.value),
    [users],
  );
  const topCities = useMemo(
    () =>
      countBy(users, (u) => u.city?.trim().toLowerCase())
        .sort((a, b) => b.value - a.value)
        .slice(0, 6)
        .map((c) => ({ name: capitalize(c.name), value: c.value })),
    [users],
  );

  const topCampaigns = [...activeCampaigns]
    .sort((a, b) => b.raisedAmount - a.raisedAmount)
    .slice(0, 4);
  const recentContributions = sortByDateDesc(paid, (c) => c.createdAt).slice(
    0,
    5,
  );
  const latestRequests = sortByDateDesc(
    pendingRequests,
    (r) => r.createdAt,
  ).slice(0, 4);

  const cards = [
    {
      icon: Users,
      label: "Total users",
      value: users.length,
      hint: `${banned} banned`,
    },
    {
      icon: HandCoins,
      label: "Total raised",
      value: formatMoney(totalRaised),
      hint: `${paid.length} contributions`,
    },
    {
      icon: HeartHandshake,
      label: "Active campaigns",
      value: activeCampaigns.length,
      hint: `${pendingCampaigns.length} pending`,
    },
    {
      icon: Trash2,
      label: "Deleted users",
      value: deletedUsers.length,
      hint: "Can be restored",
    },
  ];

  return (
    <div className="space-y-6 p-6">

      <WelcomeBanner
        icon={ShieldCheck}
        badge="Admin dashboard"
        title={`Welcome back, ${name}`}
        subtitle={
          pendingTotal > 0
            ? `${pendingTotal} item${pendingTotal === 1 ? " is" : "s are"} waiting for your review.`
            : "You are all caught up. Nothing is waiting for review."
        }
      >
        <div className="flex gap-3">
          <Link
            href="/dashboard/admin/VerifyRequests"
            className="flex items-center gap-3 rounded-2xl border bg-background/70 px-4 py-3 backdrop-blur transition-colors hover:border-primary/50"
          >
            <Siren className="h-6 w-6 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Requests</p>
              <p className="text-2xl font-black leading-none text-foreground">
                {pendingRequests.length}
              </p>
            </div>
          </Link>
          <Link
            href="/dashboard/admin/VerifyCampaigns"
            className="flex items-center gap-3 rounded-2xl border bg-background/70 px-4 py-3 backdrop-blur transition-colors hover:border-primary/50"
          >
            <Clock className="h-6 w-6 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Campaigns</p>
              <p className="text-2xl font-black leading-none text-foreground">
                {pendingCampaigns.length}
              </p>
            </div>
          </Link>
        </div>
      </WelcomeBanner>

      <StatGrid items={cards} />

      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard
          title="Funds raised"
          sub="Successful contributions, last 6 months"
          className="lg:col-span-2"
        >
          <TrendChart
            data={raisedByMonth}
            label="Raised"
            format={formatMoney}
            height="h-64"
          />
        </ChartCard>

        <ChartCard title="Users by role" sub="Everyone on the platform">
          <Donut
            data={roleData}
            colorOf={(_, i) => PALETTE[i % PALETTE.length]}
          />
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="New users" sub="Registrations, last 6 months">
          <TrendChart data={signUpsByMonth} kind="bar" label="Users" />
        </ChartCard>

        <ChartCard
          title="Donors by blood group"
          sub="Registered donor profiles"
        >
          <TrendChart
            data={donorGroups}
            kind="bar"
            xKey="name"
            label="Donors"
          />
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard
          title="Pending by urgency"
          sub="Requests awaiting verification"
        >
          <Donut data={urgencyData} colorOf={colorOfUrgency} />
        </ChartCard>

        <ChartCard title="Account status" sub="Active vs banned">
          <Donut data={statusData} colorOf={colorOfStatus} />
        </ChartCard>

        <ChartCard title="Top cities" sub="Users by location">
          <TrendChart data={topCities} kind="bar" xKey="name" label="Users" />
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ListCard
          title="Requests to verify"
          icon={BadgeCheck}
          href="/dashboard/admin/verifyRequests"
          isEmpty={!latestRequests.length}
          empty="No pending requests."
        >
          {latestRequests.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between gap-3 rounded-xl border p-3"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-foreground">
                  {r.patientName}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {r.hospitalName}
                  {r.city ? `, ${r.city}` : ""}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="flex items-center justify-end gap-1 font-bold text-primary">
                  <Droplets className="h-3.5 w-3.5" />
                  {formatGroup(r.bloodGroup)}
                </p>
                <p className="text-xs capitalize text-muted-foreground">
                  {r.urgency} · {r.unitsNeeded}u
                </p>
              </div>
            </div>
          ))}
        </ListCard>

        <ListCard
          title="Top campaigns"
          icon={HeartHandshake}
          isEmpty={!topCampaigns.length}
          empty="No active campaigns."
        >
          <ProgressList campaigns={topCampaigns} />
        </ListCard>
      </div>

      <ListCard
        title="Recent contributions"
        icon={HandCoins}
        isEmpty={!recentContributions.length}
        empty="No contributions yet."
      >
        <div className="grid gap-3 md:grid-cols-2">
          {recentContributions.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between gap-3 rounded-xl border p-3"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-foreground">
                  {c.contributor?.name ?? "Anonymous"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {c.campaign?.title ?? "Campaign"} · {formatDate(c.createdAt)}
                </p>
              </div>
              <span className="shrink-0 font-bold text-primary">
                {formatMoney(c.amount)}
              </span>
            </div>
          ))}
        </div>
      </ListCard>

      {banned > 0 && (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Ban className="h-4 w-4" />
          {banned} account{banned === 1 ? " is" : "s are"} currently banned.
        </p>
      )}
    </div>
  );
};

export default AdminDashboard;