import { myBloodRequests } from "@/server/patient/patient.service";
import MyRequests from "./_components/myRequest";

export const metadata = {
  title: "My Requests | Dashboard",
  description: "My blood requests page",
};

const Page = async () => {
  const response = await myBloodRequests();

  return (
    <MyRequests
      requests={
        response?.success && Array.isArray(response.data) ? response.data : []
      }
    />
  );
};

export default Page;
