import { getMyContributionHistory } from "@/server/contribution/contribution.service";
import { getMatchingRequest, myDonations } from "@/server/donor/donor.service";
import { getUser } from "@/server/user/user.service";
import DonorDashboard from "./_components/DonorDashboard";
import { safe, toArray } from "@/lib/safe";
import { IDonationItem, IDonationRaw } from "@/types/donor/donor";

export const metadata = {
  title: "Donor Dashboard | Dashboard",
  description: "Donor dashboard page",
};

const toDonation = (d: IDonationRaw): IDonationItem => ({
  id: d.id,
  date: d.donationDate ?? d.donatedAt ?? d.createdAt,
  units: Number(d.units ?? d.unitsDonated ?? 1),
  hospital: d.hospitalName ?? d.request?.hospitalName ?? "Hospital",
  status: d.status ?? "COMPLETED",
});

const Page = async () => {
  const [userRes, contribRes, matchRes, donationRes] = await Promise.all([
    safe(getUser()),
    safe(getMyContributionHistory()),
    safe(getMatchingRequest()),
    safe(myDonations()),
  ]);

  const donations = toArray<IDonationRaw>(donationRes?.data).map(toDonation);

  return (
    <DonorDashboard
      name={userRes?.data?.name ?? "Donor"}
      bloodGroup={userRes?.data?.donorProfile?.bloodGroup ?? null}
      donations={donations}
      contributions={toArray(contribRes?.data)}
      requests={toArray(matchRes?.data)}
    />
  );
};

export default Page;