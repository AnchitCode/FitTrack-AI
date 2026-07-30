import React from "react";
import { useNavigate } from "react-router-dom";
import { getUser, setToken, setUser } from "../services/api";
import { motion } from "framer-motion";
import ProfileHeroSection from "../components/ProfileHeroSection";
import ProfileIdentityCard from "../components/ProfileIdentityCard";
import FitnessSummaryWidget from "../components/FitnessSummaryWidget";
import AccountInfoCard from "../components/AccountInfoCard";
import SecuritySessionCard from "../components/SecuritySessionCard";

export default function Profile() {
  const navigate = useNavigate();
  const user = getUser();

  // Keep existing backend logic pure
  function logout() {
    setToken(null);
    setUser(null);
    navigate("/login", { replace: true });
  }

  // Format date helper consistent with previous iteration
  const joinDate = user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : null;

  return (
    <div className="max-w-[1024px] mx-auto pb-12 pt-4 px-4 sm:px-6">
      <motion.div
         initial={{ opacity: 0, y: -20 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ duration: 0.5, ease: "easeOut" }}
      >
         <ProfileHeroSection name={user?.name} joinDate={joinDate} />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 relative z-10">

          {/* Left Column: Deep Identity and Summary */}
          <motion.div
             className="col-span-1 lg:col-span-5 flex flex-col gap-6 sm:gap-8"
             initial={{ opacity: 0, x: -20 }}
             animate={{ opacity: 1, x: 0 }}
             transition={{ duration: 0.5, delay: 0.2 }}
          >
             <ProfileIdentityCard name={user?.name} email={user?.email} joinDate={joinDate} />
             <FitnessSummaryWidget />
          </motion.div>

          {/* Right Column: Information Data and Security Control */}
          <motion.div
             className="col-span-1 lg:col-span-7 flex flex-col gap-6 sm:gap-8"
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             transition={{ duration: 0.5, delay: 0.3 }}
          >
             <div className="flex-1">
                 <AccountInfoCard name={user?.name} email={user?.email} joinDate={joinDate} />
             </div>
             <div>
                 <SecuritySessionCard logoutAction={logout} />
             </div>
          </motion.div>

      </div>
    </div>
  );
}
