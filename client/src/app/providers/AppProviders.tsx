import { useEffect, type ReactNode } from "react";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { connectSocket, disconnectSocket, getSocket } from "@routeiq/socket";
import { store } from "@/app/store/store";
import { useAppSelector } from "@/app/store/hooks";

function SocketLifecycle() {
  const user = useAppSelector((state) => state.auth.user);

  useEffect(() => {
    if (!user) {
      disconnectSocket();
      return;
    }

    const socket = getSocket();
    const handleConnectError = (error: Error) => {
      console.error("Realtime socket connection failed:", error.message);
    };

    socket.on("connect_error", handleConnectError);
    connectSocket();

    return () => {
      socket.off("connect_error", handleConnectError);
      disconnectSocket();
    };
  }, [user]);

  return null;
}

export default function AppProviders({ children }: { children: ReactNode }) {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <SocketLifecycle />
        {children}
      </BrowserRouter>
    </Provider>
  );
}
