import { getDeletedUsers } from "@/server/admin/admin.service";
import DeletedUsersTable from "./_components/DeletedUsersTable";
import { IDeleteUser } from "@/types/admin/admin";

export const metadata = {
  title: "Deleted Users | Dashboard",
  description: "Manage deleted users in the dashboard",
};

const page = async () => {
  const response = await getDeletedUsers();
  const deletedUsers = (response.data ? Array.isArray(response.data)
    ? response.data
    : [response.data]
    : []) as unknown as IDeleteUser[];

  return <DeletedUsersTable users={deletedUsers} />;
};

export default page;
