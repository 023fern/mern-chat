import { useEffect, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import SidebarSkeleton from "./skeletons/SidebarSkeleton";
import { Users } from "lucide-react";
import { formatMessageTime } from "../lib/utils";

const Sidebar = () => {
    const {
        getUsers,
        users,
        selectedUser,
        setSelectedUser,
        isUsersLoading,
        subscribeToSidebarMessages,
        unsubscribeFromSidebarMessages,
    } = useChatStore();

    const { onlineUsers } = useAuthStore();
    const [showOnlineOnly, setShowOnlineOnly] = useState(false);

    useEffect(() => {
        getUsers();
        subscribeToSidebarMessages();

        return () => {
            unsubscribeFromSidebarMessages();
        };
    }, [getUsers, subscribeToSidebarMessages, unsubscribeFromSidebarMessages]);

    const filteredUsers = showOnlineOnly
        ? users.filter((user) => onlineUsers.includes(user._id))
        : users;

    if (isUsersLoading) return <SidebarSkeleton />;

    return (
      <aside className="h-full w-full lg:w-80 border-r border-base-300 flex flex-col bg-base-100">
        {/* HEADER */}
        <div className="border-b border-base-300 p-5 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-lg font-semibold">
            <Users className="size-5" />
            Contacts
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer text-sm">
              <input
                type="checkbox"
                checked={showOnlineOnly}
                onChange={(e) => setShowOnlineOnly(e.target.checked)}
                className="checkbox checkbox-xs"
              />
              Show online only
            </label>

            <span className="text-xs text-zinc-500">
              {onlineUsers.length - 1} online
            </span>
          </div>
        </div>

        {/* USERS */}
        <div className="overflow-y-auto flex-1 py-2">
          {filteredUsers.map((user) => (
            <button
              key={user._id}
              onClick={() => setSelectedUser(user)}
              className={`
            w-full px-4 py-3 flex items-center gap-3
            transition-all duration-200
            hover:bg-base-200

            ${user.unreadCount > 0 ? "bg-primary/10" : ""}
            ${selectedUser?._id === user._id
                ? "bg-base-200 border-l-4 border-primary"
                : ""
            }
          `}
            >
              {/* Avatar */}
              <div className="relative">
                <img
                  src={user.profilePic || "/avatar.png"}
                  alt={user.fullName}
                  className="size-12 rounded-full object-cover ring ring-base-300"
                />

                {onlineUsers.includes(user._id) && (
                  <span className="absolute bottom-0 right-0 size-3 bg-green-500 rounded-full ring-2 ring-base-100" />
                )}
              </div>

              {/* Info */}
              <div className="flex flex-col flex-1 min-w-0">
                {/* name + time */}
                <div className="flex justify-between items-center t">
                  <span className="font-extralight truncate ">{user.fullName}</span>

                  {user.latestMessage && (
                    <span className="text-xs text-zinc-400 ml-2">
                      {formatMessageTime(user.latestMessage.createdAt)}
                    </span>
                  )}
                </div>

                {/* message preview */}
                <div className="flex justify-between items-center">
                  <span className="text-sm text-zinc-500 truncate">
                    {user.latestMessage?.text ||
                      (user.latestMessage?.image
                        ? "📷 Image"
                        : onlineUsers.includes(user._id)
                          ? "Online"
                          : "Offline")}
                  </span>

                  {user.unreadCount > 0 && (
                    <span className="ml-2 bg-primary text-primary-content text-xs px-2 py-0.5 rounded-full">
                      {user.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}

          {filteredUsers.length === 0 && (
            <div className="text-center text-zinc-400 py-10 text-sm">
              No users online
            </div>
          )}
        </div>
      </aside>
    );
};

export default Sidebar;
