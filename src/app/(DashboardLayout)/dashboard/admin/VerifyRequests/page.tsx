import { getPendingRequests } from "@/server/admin/admin.service";
import PendingRequestsTable from "./_components/PendingRequestsTable";

export const metadata = {
  title: "Manage Requests | Dashboard",
  description: "Manage manage requests in the dashboard",
};

const page = async () => {
  const response = await getPendingRequests();

  return <PendingRequestsTable requests={response.data ?? []} />;
};

export default page;
