import { getPendingCampaigns } from "@/server/campaign/campaign.service";
import PendingCampaignsList from "./_components/PendingCampaignsList";

export const metadata = {
  title: "Manage Campaigns | Dashboard",
  description: "Manage manage campaigns in the dashboard",
};

const page = async () => {
  const response = await getPendingCampaigns();
  const pendingCampaigns = response.data ?? [];

  return <PendingCampaignsList campaigns={pendingCampaigns} />;
};

export default page;
