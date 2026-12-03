"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  Clock,
  Droplets,
  HandCoins,
  HeartHandshake,
  Plus,
  Siren,
  UserRound,
} from "lucide-react";
import { formatDate } from "@/components/Reusable/FormatDate";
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
import { colorOfStatus, colorOfUrgency } from "@/components/Shared/Constants";
import {
  ChartCard,
  Donut,
  Empty,
  ListCard,
  ProgressList,
  StatGrid,
  TrendChart,
  WelcomeBanner,
} from "@/components/dashboard/DashboardUI";

interface Props {
  variant: "patient" | "hospital";
  name: string;
  requests: myBloodRequests[];
  contributions: IContribution[];
  campaigns?: ICampaign[];
}

const CONFIG = {
  patient: {
    badge: "Patient dashboard",
    icon: UserRound,
    newRequest: "/dashboard/patient/createBloodRequest",
    requests: "/dashboard/patient/myBloodRequests",
    campaigns: undefined,
  },
  hospital: {
    badge: "Hospital dashboard",
    icon: Building2,
    newRequest: "/dashboard/hospital/createBloodRequest",
    requests: "/dashboard/hospital/myBloodRequests",
    campaigns: "/dashboard/hospital/MyCampaign",
  },
} as const;

const VERIFIED_STATUSES = ["VERIFIED", "APPROVED", "FULFILLED", "COMPLETED"];

const RequesterDashboard = ({
  variant,
  name,
  requests,
  contributions,
  campaigns = [],
}: Props) => {
  const isHospital = variant === "hospital";
  const config = CONFIG[variant];
  const paid = useMemo(
    () => contributions.filter((c) => c.status === "SUCCEEDED"),
    [contributions],
  );
  const totalGiven = paid.reduce((s, c) => s + c.amount, 0);
  const totalRaised = campaigns.reduce((s, c) => s + c.raisedAmount, 0);
  const unitsTotal = requests.reduce((s, r) => s + r.unitsNeeded, 0);
  const pending = requests.filter((r) => r.status === "PENDING").length;
  const verified = requests.filter((r) =>
    VERIFIED_STATUSES.includes(r.status),
  ).length;
  const requestsByMonth = useMemo(
    () => bucketByMonth(requests, (r) => r.createdAt),
    [requests],
  );
  const givingByMonth = useMemo(
    () =>
      bucketByMonth(
        paid,
        (c) => c.createdAt,
        (c) => c.amount,
      ),
    [paid],
  );
  const statusData = useMemo(
    () => countBy(requests, (r) => r.status),
    [requests],
  );
  const urgencyData = useMemo(
    () => countBy(requests, (r) => r.urgency?.toLowerCase()),
    [requests],
  );
  const groupData = useMemo(
    () =>
      countBy(requests, (r) => r.bloodGroup && formatGroup(r.bloodGroup)).sort(
        (a, b) => b.value - a.value,
      ),
    [requests],
  );
  const campaignStatus = useMemo(
    () => countBy(campaigns, (c) => c.status),
    [campaigns],
  );
  const recentRequests = sortByDateDesc(requests, (r) => r.createdAt).slice(
    0,
    5,
  );
  const recentContributions = sortByDateDesc(paid, (c) => c.createdAt).slice(
    0,
    5,
  );
  const topCampaigns = [...campaigns]
    .sort((a, b) => b.raisedAmount - a.raisedAmount)
    .slice(0, 4);

  const cards = [
    {
      icon: Siren,
      label: "Blood requests",
      value: requests.length,
      hint: `${unitsTotal} unit${unitsTotal === 1 ? "" : "s"} requested`,
    },
    {
      icon: Clock,
      label: "Awaiting review",
      value: pending,
      hint: "Pending admin verification",
    },
    {
      icon: CheckCircle2,
      label: "Verified",
      value: verified,
      hint: "Visible to donors",
    },
    isHospital
      ? {
          icon: HeartHandshake,
          label: "My campaigns",
          value: campaigns.length,
          hint: `${formatMoney(totalRaised)} raised`,
        }
      : {
          icon: HandCoins,
          label: "Contributed",
          value: formatMoney(totalGiven),
          hint: `${paid.length} contribution${paid.length === 1 ? "" : "s"}`,
        },
  ];

  return (
    <div className="space-y-6 p-6">
      <WelcomeBanner
        icon={config.icon}
        badge={config.badge}
        title={`Welcome back, ${name}`}
        subtitle={
          pending > 0
            ? `${pending} request${pending === 1 ? " is" : "s are"} waiting for admin verification.`
            : "Track your requests and see how donors are responding."
        }
      >
        <Link
          href={config.newRequest}
          className="inline-flex w-fit items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          New blood request
        </Link>
      </WelcomeBanner>

      <StatGrid items={cards} />

      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard
          title="Requests over time"
          sub="Last 6 months"
          className="lg:col-span-2"
        >
          <TrendChart data={requestsByMonth} label="Requests" height="h-64" />
        </ChartCard>

        <ChartCard title="Request status" sub="Where your requests stand">
          <Donut data={statusData} colorOf={colorOfStatus} />
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard title="By blood group" sub="Groups you requested">
          {groupData.length === 0 ? (
            <Empty text="No requests yet." />
          ) : (
            <TrendChart
              data={groupData}
              kind="bar"
              xKey="name"
              label="Requests"
            />
          )}
        </ChartCard>

        <ChartCard title="By urgency" sub="How urgent your cases are">
          <Donut data={urgencyData} colorOf={colorOfUrgency} />
        </ChartCard>

        {isHospital ? (
          <ChartCard title="Campaign status" sub="Your fundraising campaigns">
            <Donut data={campaignStatus} colorOf={colorOfStatus} />
          </ChartCard>
        ) : (
          <ChartCard title="My contributions" sub="Last 6 months">
            <TrendChart
              data={givingByMonth}
              kind="bar"
              label="Contributed"
              format={formatMoney}
            />
          </ChartCard>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ListCard
          title="Recent requests"
          icon={Siren}
          href={config.requests}
          isEmpty={!recentRequests.length}
          empty="No requests yet. Create your first one."
        >
          {recentRequests.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between gap-3 rounded-xl border p-3"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-foreground">
                  {r.patientName}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {r.hospitalName} · {formatDate(r.createdAt)}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="flex items-center justify-end gap-1 font-bold text-primary">
                  <Droplets className="h-3.5 w-3.5" />
                  {formatGroup(r.bloodGroup)}
                </p>
                <span
                  className="mt-0.5 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize"
                  style={{
                    color: colorOfStatus(r.status),
                    background:
                      "color-mix(in srgb, currentColor 14%, transparent)",
                  }}
                >
                  {r.status.toLowerCase()}
                </span>
              </div>
            </div>
          ))}
        </ListCard>

        {isHospital ? (
          <ListCard
            title="My campaigns"
            icon={HeartHandshake}
            href={config.campaigns}
            isEmpty={!topCampaigns.length}
            empty="No campaigns yet."
          >
            <ProgressList campaigns={topCampaigns} />
          </ListCard>
        ) : (
          <ListCard
            title="Recent contributions"
            icon={HandCoins}
            isEmpty={!recentContributions.length}
            empty="No contributions yet."
          >
            {recentContributions.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-3 rounded-xl border p-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">
                    {c.campaign?.title ?? "Campaign"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(c.createdAt)}
                  </p>
                </div>
                <span className="shrink-0 font-bold text-primary">
                  {formatMoney(c.amount)}
                </span>
              </div>
            ))}
          </ListCard>
        )}
      </div>
    </div>
  );
};

export default RequesterDashboard;