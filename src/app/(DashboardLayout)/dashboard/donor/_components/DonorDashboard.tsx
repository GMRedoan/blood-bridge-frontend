/* eslint-disable react-hooks/purity */
"use client";

import { useMemo } from "react";
import {
  Activity,
  CalendarClock,
  Droplets,
  HandCoins,
  HeartPulse,
  MapPin,
  Siren,
} from "lucide-react";
import { formatDate } from "@/components/Reusable/FormatDate";
import { IContribution } from "@/types/contribution/contribution";
import { myBloodRequests } from "@/types/patient/patient";
import { formatMoney } from "@/lib/formatMoney";
import {
  bucketByMonth,
  countBy,
  DAY,
  formatGroup,
  sortByDateDesc,
} from "@/components/Shared/utils";
import { colorOfUrgency } from "@/components/Shared/Constants";
import {
  ChartCard,
  Donut,
  ListCard,
  StatGrid,
  TrendChart,
  WelcomeBanner,
} from "@/components/dashboard/DashboardUI";
import { IDonationItem } from "@/types/donor/donor";

interface Props {
  name: string;
  bloodGroup: string | null;
  donations: IDonationItem[];
  contributions: IContribution[];
  requests: myBloodRequests[];
}

const WAIT_DAYS = 90;
const URGENCY_RANK = ["urgent", "normal"];
const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const DonorDashboard = ({
  name,
  bloodGroup,
  donations,
  contributions,
  requests,
}: Props) => {
  const paid = useMemo(
    () => contributions.filter((c) => c.status === "SUCCEEDED"),
    [contributions],
  );

  const eligibility = useMemo(() => {
    const last = donations.length
      ? Math.max(...donations.map((d) => new Date(d.date).getTime()))
      : null;
    const daysSince = last ? Math.floor((Date.now() - last) / DAY) : null;
    const daysLeft =
      daysSince === null ? 0 : Math.max(0, WAIT_DAYS - daysSince);
    const progress =
      daysSince === null
        ? 100
        : Math.min(100, Math.round((daysSince / WAIT_DAYS) * 100));

    return { last, daysLeft, progress, eligible: daysLeft === 0 };
  }, [donations]);
  const totalUnits = donations.reduce((s, d) => s + d.units, 0);
  const totalGiven = paid.reduce((s, c) => s + c.amount, 0);
  const givingByMonth = useMemo(
    () =>
      bucketByMonth(
        paid,
        (c) => c.createdAt,
        (c) => c.amount,
      ),
    [paid],
  );
  const donationsByMonth = useMemo(
    () => bucketByMonth(donations, (d) => d.date),
    [donations],
  );
  const urgencyData = useMemo(
    () => countBy(requests, (r) => r.urgency?.toLowerCase()),
    [requests],
  );

  const recentDonations = sortByDateDesc(donations, (d) => d.date).slice(0, 5);
  const topRequests = [...requests]
    .sort(
      (a, b) =>
        URGENCY_RANK.indexOf(a.urgency.toLowerCase()) -
        URGENCY_RANK.indexOf(b.urgency.toLowerCase()),
    )
    .slice(0, 5);

  const cards = [
    {
      icon: Droplets,
      label: "Total donations",
      value: donations.length,
      hint: `${totalUnits} unit${totalUnits === 1 ? "" : "s"} given`,
    },
    {
      icon: HandCoins,
      label: "Contributed",
      value: formatMoney(totalGiven),
      hint: "To campaigns",
    },
    {
      icon: Siren,
      label: "Matching requests",
      value: requests.length,
      hint: bloodGroup ? `For ${formatGroup(bloodGroup)}` : "Near you",
    },
    {
      icon: CalendarClock,
      label: "Last donation",
      value: eligibility.last
        ? formatDate(new Date(eligibility.last).toISOString())
        : "None yet",
      hint: eligibility.eligible
        ? "You can donate now"
        : `${eligibility.daysLeft} days to go`,
    },
  ];

  return (
    <div className="space-y-6 p-6">
       <WelcomeBanner
        icon={HeartPulse}
        badge="Donor dashboard"
        title={`Welcome back, ${name}`}
        subtitle={
          eligibility.eligible
            ? "You are eligible to donate. Someone may need you today."
            : `You can donate again in ${eligibility.daysLeft} days. Thank you for your last gift.`
        }
      >
        {bloodGroup && (
          <div className="flex w-fit items-center gap-3 rounded-2xl border bg-background/70 px-5 py-3 backdrop-blur">
            <Droplets className="h-8 w-8 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Blood group</p>
              <p className="text-3xl font-black leading-none text-primary">
                {formatGroup(bloodGroup)}
              </p>
            </div>
          </div>
        )}
      </WelcomeBanner>

      <StatGrid items={cards} />

      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard
          title="Campaign contributions"
          sub="Last 6 months"
          className="lg:col-span-2"
        >
          <TrendChart
            data={givingByMonth}
            label="Contributed"
            format={formatMoney}
            height="h-64"
          />
        </ChartCard>

        <ChartCard
          title="Donation readiness"
          sub="Recovery since your last donation"
        >
          <div className="flex flex-col items-center text-center">
            <div className="relative h-40 w-40">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                <circle
                  cx="60"
                  cy="60"
                  r={RADIUS}
                  fill="none"
                  stroke="var(--secondary)"
                  strokeWidth="10"
                />
                <circle
                  cx="60"
                  cy="60"
                  r={RADIUS}
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={
                    CIRCUMFERENCE - (CIRCUMFERENCE * eligibility.progress) / 100
                  }
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-foreground">
                  {eligibility.progress}%
                </span>
                <span className="text-xs text-muted-foreground">recovered</span>
              </div>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              {eligibility.eligible
                ? "Ready to donate"
                : `${eligibility.daysLeft} days until next donation`}
            </p>
          </div>
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Donations per month" sub="Last 6 months">
          <TrendChart data={donationsByMonth} kind="bar" label="Donations" />
        </ChartCard>

        <ChartCard title="Requests by urgency" sub="Matching your blood group">
          <Donut data={urgencyData} colorOf={colorOfUrgency} />
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ListCard
          title="Requests that need you"
          icon={Siren}
          isEmpty={!topRequests.length}
          empty="Nothing urgent right now."
        >
          {topRequests.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between gap-3 rounded-xl border p-3"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-foreground">
                  {r.patientName}
                </p>
                <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3 shrink-0" />
                  {r.hospitalName}
                  {r.city ? `, ${r.city}` : ""}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-bold text-primary">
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
          title="Recent donations"
          icon={Activity}
          isEmpty={!recentDonations.length}
          empty="No donations yet. Your first one will show here."
        >
          {recentDonations.map((d) => (
            <div
              key={d.id}
              className="flex items-center justify-between gap-3 rounded-xl border p-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Droplets className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">
                    {d.hospital}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(d.date)}
                  </p>
                </div>
              </div>
              <span className="shrink-0 text-sm font-semibold text-foreground">
                {d.units} unit{d.units === 1 ? "" : "s"}
              </span>
            </div>
          ))}
        </ListCard>
      </div>
    </div>
  );
};

export default DonorDashboard;