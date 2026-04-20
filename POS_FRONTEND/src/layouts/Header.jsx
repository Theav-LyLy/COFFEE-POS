import { Calendar } from "lucide-react";
import { useState } from "react";

function Header() {
  const today = new Date();
  const [user, setUser] = useState(null);

  const formattedDate = today.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="flex justify-between bg-white p-4 mb-4">
      <div className="flex items-center gap-x-2">
        <Calendar className="w-4 h-4 text-gray-500" />
        <p className="text-sm text-gray-500">{formattedDate}</p>
      </div>
    </div>
  );
}

export default Header;
