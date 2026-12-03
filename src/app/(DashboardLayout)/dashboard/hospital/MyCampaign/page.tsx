import { myCampaign } from "@/server/campaign/campaign.service";
import MyCampaignsList from "../../admin/MyCampaign/_components/MyCampaignsList";

export const metadata = {
  title: "My Campaigns | Dashboard",
  description: "My campaigns page",
};

const page = async () => {
  const response = await myCampaign();

  return <MyCampaignsList campaigns={response.data} />;
};

export default page;
