import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { sidebarSectionsData, type NavBadge } from "@/config/navigation";
import { Button } from "@routeiq/ui";
import { IoMdArrowDropleftCircle, IoMdArrowDroprightCircle } from "react-icons/io";

export const AppSidebar: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const location = useLocation();

  const renderBadge = (badge?: NavBadge) => {
    if (!badge || !isExpanded) return null;

    let badgeClass = "bg-blue-100 text-blue-600";

    if (badge.type === "pink") {
      badgeClass = "bg-rose-200 text-destructive font-semibold";
    } else if (badge.type === "live") {
      badgeClass = "bg-success text-emerald-700 font-bold tracking-wider";
    } else if (badge.type === "blue") {
      badgeClass = "bg-blue-100/80 text-ring font-semibold";
    }

    return (
      <span className={`ml-auto px-2 py-0.5 text-[11px] rounded-sm leading-none shrink-0 ${badgeClass}`}>
        {badge.text}
      </span>
    );
  };

  return (
    <aside
      className={`h-screen bg-primary-foreground border-r border-slate-200/80 flex flex-col justify-between shrink-0 select-none transition-all duration-300 ease-in-out ${
        isExpanded ? "md:w-50 lg:w-64 2xl:w-80" : "md:w-16 lg:w-16.5 w-19"
      }`}
    >
      <div className="flex flex-col flex-1 min-h-0">
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-200">
          {sidebarSectionsData.map((section, idx) => (
            <div key={idx} className="space-y-1">
              {isExpanded && (
                <p className="text-[10px] font-semibold text-border uppercase tracking-wider px-3 mb-1.5 whitespace-nowrap">
                  {section.title}
                </p>
              )}

              {section.items.map((item) => {
                const IconComponent = item.icon;
                const isActive =
                  location.pathname === item.path ||
                  (item.path === "/app/dashboard" && location.pathname === "/");

                return (
                  <Link
                    key={item.id}
                    to={item.path}
                    title={!isExpanded ? item.name : undefined}
                    className={`flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                      isActive
                        ? "bg-primary text-primary-foreground shadow-md shadow-blue-500/20"
                        : "text-border hover:text-dark hover:bg-foreground"
                    }`}
                  >
                    <IconComponent
                      size={18}
                      className={`shrink-0 ${
                        isActive ? "text-primary-foreground" : "text-gray-400"
                      }`}
                    />

                    {isExpanded && (
                      <span className="truncate whitespace-nowrap flex-1">
                        {item.name}
                      </span>
                    )}
                    {renderBadge(item.badge)}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      <div className="p-3 border-t border-slate-200/80 bg-slate-100/50 space-y-2 shrink-0 flex justify-between gap-1.5">
        <div className="flex items-center gap-2 py-1">
          <span className="w-2 h-2 rounded-full bg-success shrink-0 animate-pulse" />
          {isExpanded && (
            <span className="text-[11px] font-semibold text-slate-600 truncate">
              Engine Online
            </span>
          )}
        </div>
        <Button
            type="button"
            variant="modalbutton"
            onClick={() => setIsExpanded((prev) => !prev)}
            className="hover:bg-secondary-foreground -mt-2"
            icon={isExpanded ? (
                <span className="text-base"><IoMdArrowDropleftCircle/></span>
            ) : (
                <span className="text-base"><IoMdArrowDroprightCircle/></span>
            )}
        />
      </div>
    </aside>
  );
};

export default AppSidebar;