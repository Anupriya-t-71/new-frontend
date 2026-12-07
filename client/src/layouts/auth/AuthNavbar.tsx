import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import { clearAuthStorage } from "@/features/auth/api/token";
import { clearUser } from "@/features/auth/slices/authSlice";
import { Button } from "@routeiq/ui";
import { BsBoxArrowUpRight } from "react-icons/bs";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import { FaRegUser } from "react-icons/fa";

export const AuthNavbar = () => {
  const { pathname } = useLocation();
  const user = useAppSelector((state) => state.auth.user);
  const displayName = user?.name || "Vikram";
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  function handleLogout() {    
    toast.warning("User Logout successfully...", {
      autoClose: 1200,
      onClose: () => {
        clearAuthStorage();
        dispatch(clearUser());
        navigate("/auth/login", { replace: true });
      },
    });
  }

  const onboarding =[
                { name: "Profile", path: "/auth/onboarding" },
                { name: "Fleet", path: "/auth/onboarding/fleet" },
                { name: "Territories", path: "/auth/onboarding/territories" },
                { name: "Integrations", path: "/auth/onboarding/integrations" },
              ]

  //  const organization =[
  //               { name: "Profile", path: "/auth/organizationsetup/companyprofile" },
  //               { name: "Fleet", path: "/auth/organizationsetup/fleettelematics" },
  //               { name: "Territories", path: "/auth/organizationsetup/userandroles" },
  //               { name: "Integrations", path: "/auth/organizationsetup/dispatchroutes" },
  //             ]

              const tabs=  pathname.startsWith("/auth/onboarding")?onboarding :[]
  return (
    <div className="w-full">
      <ToastContainer/>
      <header className="w-full flex items-center justify-between px-5 py-7">
        <div className="flex items-center gap-10">
          <Link to="/auth/login" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-sm">
              <svg
                width="36"
                height="36"
                viewBox="0 0 36 36"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <g filter="url(#filter0_d_1_108)">
                  <rect
                    x="2"
                    y="0.999998"
                    width="32"
                    height="32"
                    rx="6"
                    fill="#2563EB"
                    shape-rendering="crispEdges"
                  />
                  <path
                    d="M10.9167 22C10.9167 23.1498 11.8502 24.0833 13 24.0833C14.1498 24.0833 15.0833 23.1498 15.0833 22C15.0833 20.8502 14.1498 19.9167 13 19.9167C11.8502 19.9167 10.9167 20.8502 10.9167 22V22"
                    stroke-width="1.83333"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke="white"
                  />
                  <path
                    d="M20.9167 12C20.9167 13.1498 21.8502 14.0833 23 14.0833C24.1498 14.0833 25.0833 13.1498 25.0833 12C25.0833 10.8502 24.1498 9.91666 23 9.91666C21.8502 9.91666 20.9167 10.8502 20.9167 12V12"
                    stroke-width="1.83333"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke="white"
                  />
                  <path
                    d="M15.0833 22H18.8333C20.6743 22 22.1667 20.5076 22.1667 18.6667V17.4167C22.1667 15.5757 20.6743 14.0833 18.8333 14.0833H15.5"
                    stroke-width="1.83333"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke="white"
                  />
                  <path
                    d="M17.1667 12L15.0833 14.0833L17.1667 16.1667"
                    stroke-width="1.83333"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke="white"
                  />
                </g>
                <defs>
                  <filter
                    id="filter0_d_1_108"
                    x="0"
                    y="-1.90735e-06"
                    width="36"
                    height="36"
                    filterUnits="userSpaceOnUse"
                    color-interpolation-filters="sRGB"
                  >
                    <feFlood flood-opacity="0" result="BackgroundImageFix" />
                    <feColorMatrix
                      in="SourceAlpha"
                      type="matrix"
                      values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
                      result="hardAlpha"
                    />
                    <feOffset dy="1" />
                    <feGaussianBlur stdDeviation="1" />
                    <feComposite in2="hardAlpha" operator="out" />
                    <feColorMatrix
                      type="matrix"
                      values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.05 0"
                    />
                    <feBlend
                      mode="normal"
                      in2="BackgroundImageFix"
                      result="effect1_dropShadow_1_108"
                    />
                    <feBlend
                      mode="normal"
                      in="SourceGraphic"
                      in2="effect1_dropShadow_1_108"
                      result="shape"
                    />
                  </filter>
                </defs>
              </svg>
            </div>
            <svg
              width="76"
              height="28"
              viewBox="0 0 76 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M1.47998 21V6.8H7.70003C8.74003 6.8 9.64203 6.97333 10.406 7.32C11.17 7.66667 11.7607 8.15733 12.178 8.792C12.5954 9.42667 12.804 10.176 12.804 11.04C12.804 11.696 12.668 12.278 12.396 12.786C12.1241 13.294 11.7507 13.7067 11.276 14.024C10.8014 14.3413 10.2587 14.5413 9.64804 14.624L9.57604 14.432C10.5227 14.432 11.244 14.638 11.74 15.05C12.236 15.462 12.516 16.088 12.58 16.928L12.932 21H9.83596L9.57197 17.408C9.53464 16.8614 9.36664 16.458 9.06798 16.198C8.76931 15.938 8.26265 15.808 7.54799 15.808H4.52006V21H1.47998ZM4.52006 13.252H7.35599C8.09465 13.252 8.66731 13.082 9.07397 12.742C9.48063 12.402 9.68396 11.9213 9.68396 11.3C9.68396 10.6654 9.47797 10.1827 9.06598 9.85204C8.65398 9.52138 8.05466 9.35605 7.268 9.35605H4.52006V13.252ZM19.264 21.24C18.1707 21.24 17.2153 21.0093 16.398 20.548C15.5807 20.0867 14.946 19.4353 14.494 18.594C14.042 17.7527 13.816 16.768 13.816 15.64C13.816 14.5067 14.042 13.5227 14.494 12.688C14.946 11.8533 15.5807 11.2033 16.398 10.738C17.2153 10.2727 18.1707 10.04 19.264 10.04C20.3574 10.04 21.3114 10.2727 22.126 10.738C22.9407 11.2033 23.5741 11.8533 24.0261 12.688C24.4781 13.5227 24.7041 14.5067 24.7041 15.64C24.7041 16.768 24.4781 17.7527 24.0261 18.594C23.5741 19.4353 22.9407 20.0867 22.126 20.548C21.3114 21.0093 20.3574 21.24 19.264 21.24ZM19.264 18.932C20.0133 18.932 20.592 18.644 21 18.068C21.408 17.492 21.612 16.6827 21.612 15.64C21.612 14.6053 21.408 13.798 21 13.218C20.592 12.638 20.0133 12.348 19.264 12.348C18.5147 12.348 17.9347 12.638 17.5241 13.218C17.1134 13.798 16.9081 14.6053 16.9081 15.64C16.9081 16.6827 17.1134 17.492 17.5241 18.068C17.9347 18.644 18.5147 18.932 19.264 18.932ZM29.58 21.24C28.4786 21.24 27.6153 20.8833 26.99 20.17C26.3646 19.4567 26.052 18.4613 26.052 17.184V10.28H29.0521V16.472C29.0521 17.2986 29.1814 17.9033 29.4401 18.286C29.6987 18.6686 30.1 18.8599 30.644 18.8599C31.26 18.8599 31.736 18.6499 32.072 18.23C32.408 17.81 32.576 17.1786 32.576 16.336V10.28H35.5761V21H32.848L32.764 17.912L33.132 17.992C32.9827 19.0666 32.608 19.8767 32.008 20.422C31.408 20.9673 30.5987 21.24 29.58 21.24ZM41.728 21C40.616 21 39.8 20.742 39.28 20.226C38.76 19.71 38.5 18.8933 38.5 17.776V7.76399H41.5001V17.424C41.5001 17.936 41.6087 18.2873 41.8261 18.478C42.0434 18.6686 42.3761 18.764 42.8241 18.764H44.3201V21H41.728ZM36.772 12.516V10.28H44.3201V12.516H36.772ZM50.228 21.24C49.132 21.24 48.1787 21.0093 47.368 20.548C46.5573 20.0867 45.9293 19.4353 45.484 18.594C45.0387 17.7527 44.816 16.768 44.816 15.64C44.816 14.512 45.0387 13.5307 45.484 12.696C45.9293 11.8613 46.5547 11.21 47.36 10.742C48.1653 10.274 49.1107 10.04 50.196 10.04C51.26 10.04 52.1874 10.2727 52.9781 10.738C53.7687 11.2033 54.3787 11.8693 54.8081 12.736C55.2374 13.6027 55.4521 14.6373 55.4521 15.84V16.448H47.9201C47.9627 17.2933 48.1941 17.9247 48.6141 18.342C49.0341 18.7593 49.588 18.968 50.276 18.968C50.7854 18.968 51.2113 18.8586 51.554 18.64C51.8967 18.4213 52.1387 18.0933 52.28 17.656L55.3041 17.832C55.0161 18.9067 54.4201 19.7433 53.5161 20.342C52.612 20.9407 51.516 21.24 50.228 21.24ZM47.9201 14.608H52.388C52.348 13.8213 52.1293 13.234 51.732 12.846C51.3347 12.458 50.8227 12.264 50.196 12.264C49.5747 12.264 49.0607 12.468 48.6541 12.876C48.2474 13.284 48.0027 13.8613 47.9201 14.608Z"
                fill="white"
              />
              <path
                d="M56.96 21V6.8H60.0001V21H56.96ZM71.992 22.236L70.896 20.86C70.592 21.0013 70.2227 21.1133 69.788 21.196C69.3534 21.2787 68.8747 21.32 68.352 21.32C66.952 21.32 65.7393 21.004 64.714 20.372C63.6887 19.74 62.8967 18.866 62.338 17.75C61.7793 16.634 61.5 15.3573 61.5 13.92C61.5 12.5093 61.762 11.244 62.286 10.124C62.81 9.004 63.584 8.11666 64.608 7.462C65.632 6.80733 66.88 6.48 68.352 6.48C69.8347 6.48 71.086 6.80733 72.106 7.462C73.126 8.11666 73.8967 9.004 74.418 10.124C74.9394 11.244 75.2001 12.5093 75.2001 13.92C75.2001 15.2347 74.9767 16.3927 74.53 17.394C74.0834 18.3953 73.4481 19.2293 72.6241 19.896L74.5041 22.236H71.992ZM68.352 18.7639C68.5333 18.7639 68.6973 18.7533 68.844 18.7319C68.9907 18.7106 69.1267 18.6759 69.252 18.628L67.288 16.204H69.8L70.84 17.5799C71.2373 17.2039 71.5413 16.7193 71.752 16.126C71.9626 15.5326 72.068 14.7973 72.068 13.92C72.068 13.0507 71.938 12.2467 71.678 11.508C71.418 10.7694 71.0146 10.1727 70.468 9.71805C69.9213 9.26338 69.216 9.03605 68.352 9.03605C67.488 9.03605 66.782 9.26338 66.2341 9.71805C65.6861 10.1727 65.2821 10.7694 65.0221 11.508C64.7621 12.2467 64.6321 13.0507 64.6321 13.92C64.6321 14.776 64.7641 15.5733 65.0281 16.312C65.2921 17.0506 65.6994 17.644 66.2501 18.092C66.8007 18.5399 67.5014 18.7639 68.352 18.7639Z"
                fill="#60A5FA"
              />
            </svg>
          </Link>

          {tabs.length>0 && (
            <nav className="flex items-center gap-6">
              {tabs.map((tab) => {
                const isActive = pathname === tab.path;
                return (
                  <Link
                    key={tab.name}
                    to={tab.path}
                    className={`text-sm font-medium transition-colors ${
                      isActive
                        ? "text-blue-500 font-semibold border-b-2 border-blue-500 pb-1"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {tab.name}
                  </Link>
                );
              })}
            </nav>
          )}
        </div>

        {pathname.startsWith("/auth/selecthub") ? (
          <div className="flex gap-4 items-center text-center">
            <p>Signed in ad {displayName}</p>
            <Button
              type="button"
              variant="modalbutton"
              children="Signed out"
              className="text-secondary-foreground"
              onClick={handleLogout}
            />
          </div>
        ) : pathname.startsWith("/auth/onboarding") ? (
            <div className="flex items-center space-x-3">
                <Link to="" className="text-xs font-medium transition-colors flex items-center gap-2">
                Save and exit
                </Link>
                <div className="w-7 h-7 rounded-full bg-primary text-primary-foreground font-bold flex items-center justify-center text-xs shawdow-xs">
                <FaRegUser/>
                </div>
            </div>
        ) : (
          <div className="text-primary-foreground hover:scale-95">
            <Link to={""} className="text-xs font-medium transition-colors flex items-center gap-2">
              Support <BsBoxArrowUpRight className="font-bold" />{" "}
            </Link>
          </div>
        )
    }
      </header>
      </div>
  );
};

export default AuthNavbar;
